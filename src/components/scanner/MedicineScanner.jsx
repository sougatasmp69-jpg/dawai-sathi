import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Camera, RefreshCw, Upload, CheckCircle2, AlertTriangle, Plus, RotateCcw,
  Sparkles, Volume2, Square, Zap, FlipHorizontal2, X, Image
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useMedicines } from '../../context/MedicinesContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import { SAMPLE_STRIPS } from '../../data/sampleScans';
import { playSuccessChime } from '../../utils/audioAlert';
import { speakSentenceSequence, stopSpeaking } from '../../utils/speechUtils';

// ─── Phase machine ────────────────────────────────────────────────────────────
// idle → camera → preview → scanning → result
//       ↘ error (at any stage)

export default function MedicineScanner() {
  const { language, t } = useLanguage();
  const { addMedicine } = useMedicines();
  const { triggerHaptic, calmMode } = useAccessibility();

  // ── Core state ──────────────────────────────────────────────────────────────
  const [phase, setPhase] = useState('idle'); // idle | camera | preview | scanning | result | error
  const [cameraError, setCameraError] = useState({ type: null, message: '' });
  const [capturedImage, setCapturedImage] = useState(null); // base64 data-url JPEG
  const [facingMode, setFacingMode] = useState('environment');
  const [torchOn, setTorchOn] = useState(false);
  const [torchSupported, setTorchSupported] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // ── TTS state ───────────────────────────────────────────────────────────────
  const [isAutoReading, setIsAutoReading] = useState(false);
  const [activeSentenceIndex, setActiveSentenceIndex] = useState(-1);

  // ── Guidance cycling while camera is live ───────────────────────────────────
  const [guidanceStep, setGuidanceStep] = useState(0);

  // ── Refs ────────────────────────────────────────────────────────────────────
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  const guidanceTimerRef = useRef(null);

  // ── Guidance prompts ────────────────────────────────────────────────────────
  const guidancePrompts = [
    { text: t('scanFramePrompt') || 'Keep the medicine name inside the box', icon: '🎯', color: 'text-amber-500' },
    { text: t('moveCloser') || 'Move closer to the strip', icon: '🔍', color: 'text-blue-500' },
    { text: t('holdSteady') || 'Hold your phone steady', icon: '✨', color: 'text-emerald-500' },
    { text: t('goodLight') || 'Use good light', icon: '☀️', color: 'text-yellow-500' },
  ];

  // ── Guidance cycling ────────────────────────────────────────────────────────
  useEffect(() => {
    if (phase === 'camera') {
      guidanceTimerRef.current = setInterval(() => {
        setGuidanceStep(prev => (prev + 1) % guidancePrompts.length);
      }, 2400);
    } else {
      if (guidanceTimerRef.current) clearInterval(guidanceTimerRef.current);
      setGuidanceStep(0);
    }
    return () => { if (guidanceTimerRef.current) clearInterval(guidanceTimerRef.current); };
  }, [phase]);

  // ── Cleanup on unmount ──────────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      stopCameraStream();
      stopSpeaking();
      if (guidanceTimerRef.current) clearInterval(guidanceTimerRef.current);
    };
  }, []);

  // ── Camera helpers ──────────────────────────────────────────────────────────
  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
  }, []);

  const startCamera = useCallback(async (facing = 'environment') => {
    stopCameraStream();
    setCameraError({ type: null, message: '' });
    setTorchOn(false);
    setTorchSupported(false);

    // Guard: insecure context (camera API not available outside localhost/https)
    if (!navigator.mediaDevices?.getUserMedia) {
      if (location.protocol !== 'https:' && location.hostname !== 'localhost') {
        setCameraError({
          type: 'insecure',
          message: 'The camera needs a secure (https) connection. Please open this app over https.',
        });
      } else {
        setCameraError({
          type: 'notfound',
          message: 'No camera found on this device. Please upload a photo instead.',
        });
      }
      setPhase('error');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: facing },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      streamRef.current = stream;

      // Check torch support
      const track = stream.getVideoTracks()[0];
      const caps = track.getCapabilities?.();
      setTorchSupported(!!(caps?.torch));

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        // autoPlay + playsInline handles play() — no manual .play() call needed
      }

      setFacingMode(facing);
      setPhase('camera');
    } catch (err) {
      const name = err?.name || '';
      let type = 'unknown';
      let message = '';

      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        type = 'denied';
        message = 'Please allow camera access. Tap the lock icon near the address bar, then choose Allow.';
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        type = 'notfound';
        message = 'No camera found on this device. Please upload a photo instead.';
      } else if (name === 'NotReadableError' || name === 'TrackStartError') {
        type = 'busy';
        message = 'Another app is using the camera. Close it and try again.';
      } else if (location.protocol !== 'https:' && location.hostname !== 'localhost') {
        type = 'insecure';
        message = 'The camera needs a secure (https) connection.';
      } else {
        type = 'unknown';
        message = err.message || 'Camera could not be opened. Please upload a photo instead.';
      }

      setCameraError({ type, message });
      setPhase('error');
    }
  }, [stopCameraStream]);

  const toggleTorch = useCallback(async () => {
    if (!streamRef.current) return;
    const track = streamRef.current.getVideoTracks()[0];
    try {
      await track.applyConstraints({ advanced: [{ torch: !torchOn }] });
      setTorchOn(prev => !prev);
    } catch (e) {
      console.warn('Torch toggle failed:', e);
    }
  }, [torchOn]);

  const switchCamera = useCallback(() => {
    triggerHaptic(20);
    const next = facingMode === 'environment' ? 'user' : 'environment';
    startCamera(next);
  }, [facingMode, startCamera, triggerHaptic]);

  // ── Image compression helper ────────────────────────────────────────────────
  const compressToJpeg = (sourceElement, maxPx = 1280) => {
    const canvas = document.createElement('canvas');
    let w = sourceElement.videoWidth || sourceElement.naturalWidth || sourceElement.width;
    let h = sourceElement.videoHeight || sourceElement.naturalHeight || sourceElement.height;

    if (!w || !h) return null;

    if (w > maxPx || h > maxPx) {
      if (w >= h) { h = Math.round(h * maxPx / w); w = maxPx; }
      else { w = Math.round(w * maxPx / h); h = maxPx; }
    }

    canvas.width = w;
    canvas.height = h;
    canvas.getContext('2d').drawImage(sourceElement, 0, 0, w, h);

    // Reduce quality until under ~1.5 MB (base64 is ~1.37× raw binary)
    let quality = 0.85;
    let dataUrl = canvas.toDataURL('image/jpeg', quality);
    while (dataUrl.length > 1.5 * 1024 * 1024 * 1.37 && quality > 0.4) {
      quality -= 0.1;
      dataUrl = canvas.toDataURL('image/jpeg', quality);
    }
    return dataUrl;
  };

  // ── Capture photo from live video ───────────────────────────────────────────
  const capturePhoto = useCallback(() => {
    triggerHaptic([30, 40, 30]);
    const video = videoRef.current;
    if (!video) return;

    const dataUrl = compressToJpeg(video);
    if (!dataUrl) return;

    stopCameraStream();
    setCapturedImage(dataUrl);
    setPhase('preview');
  }, [stopCameraStream, triggerHaptic]);

  // ── File upload ─────────────────────────────────────────────────────────────
  const handleFileUpload = useCallback((e) => {
    triggerHaptic(20);
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new window.Image();
      img.onload = () => {
        const dataUrl = compressToJpeg(img);
        if (!dataUrl) return;
        setCapturedImage(dataUrl);
        setPhase('preview');
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
    // Reset the input so the same file can be re-selected
    e.target.value = '';
  }, [triggerHaptic]);

  // ── Sample strip select ─────────────────────────────────────────────────────
  const handleSelectSample = useCallback((sample) => {
    triggerHaptic(25);
    stopCameraStream();
    setCapturedImage(sample.svgDataUri);
    // Skip preview for samples – go straight to scanning
    processImageForMedicine(sample.svgDataUri, sample.sampleHint);
  }, [stopCameraStream, triggerHaptic]);

  // ── Process image via AI backend ────────────────────────────────────────────
  const processImageForMedicine = async (imageData, hint = '') => {
    setPhase('scanning');
    setScanResult(null);
    setSavedSuccess(false);
    stopSpeaking();
    setActiveSentenceIndex(-1);

    try {
      const response = await fetch('/api/scan-medicine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: imageData,
          language: language,
          medicineHint: hint,
        }),
      });

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      let result;
      try {
        result = await response.json();
      } catch {
        throw new Error('Could not read the medicine. Please try again.');
      }

      setScanResult(result);
      setPhase('result');
      playSuccessChime();
      triggerHaptic([50, 40, 50]);
      triggerAutoRead(result);
    } catch (err) {
      console.error('[Scanner] Processing error:', err);
      // Show a user-friendly error card instead of crashing
      setScanResult(null);
      setCameraError({
        type: 'scan_failed',
        message: 'Could not read the medicine. Please try again or upload a clearer photo.',
      });
      setPhase('error');
    }
  };

  // ── TTS helpers ─────────────────────────────────────────────────────────────
  const getSentencesFromResult = (res) => {
    if (!res) return [];
    if (res.confidence === 'unclear') {
      return [
        res.name,
        res.usedFor || t('unclearScanWarning'),
        res.howToTake || t('holdSteady'),
        res.warnings || '',
      ].filter(Boolean);
    }
    return [
      `${res.name}. ${res.genericName || ''}`,
      `${t('resultUsedFor') || 'What it is used for'}: ${res.usedFor}`,
      `${t('resultHowToTake') || 'How to take it'}: ${res.howToTake}`,
      `${t('resultSideEffects') || 'Problems it may cause'}: ${res.sideEffects}`,
      `${t('resultWarnings') || 'Warnings'}: ${res.warnings}`,
      res.missedDose ? `${t('resultMissedDose') || 'If you miss a dose'}: ${res.missedDose}` : null,
    ].filter(Boolean);
  };

  const triggerAutoRead = (res) => {
    const sentences = getSentencesFromResult(res);
    setIsAutoReading(true);
    speakSentenceSequence(
      sentences,
      language,
      (idx) => setActiveSentenceIndex(idx),
      () => { setIsAutoReading(false); setActiveSentenceIndex(-1); }
    );
  };

  const handleStopSpeech = () => {
    stopSpeaking();
    setIsAutoReading(false);
    setActiveSentenceIndex(-1);
  };

  // ── Save to schedule ────────────────────────────────────────────────────────
  const handleSaveToSchedule = () => {
    triggerHaptic([40, 60]);
    if (!scanResult) return;
    addMedicine({
      name: scanResult.name,
      genericName: scanResult.genericName,
      dosage: '1 tablet',
      timing: 'morning',
      foodTiming: scanResult.howToTake?.toLowerCase().includes('before') ? 'beforeFood' : 'afterFood',
      notes: scanResult.usedFor,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 4000);
  };

  // ── Full reset ──────────────────────────────────────────────────────────────
  const handleReset = () => {
    triggerHaptic(20);
    stopSpeaking();
    stopCameraStream();
    setCapturedImage(null);
    setScanResult(null);
    setSavedSuccess(false);
    setCameraError({ type: null, message: '' });
    setActiveSentenceIndex(-1);
    setIsAutoReading(false);
    setPhase('idle');
  };

  // ── Common Tailwind class helpers ───────────────────────────────────────────
  const cardCls = `rounded-3xl p-6 md:p-8 border-3 shadow-sm transition-colors
    theme-warm:bg-white theme-warm:border-slate-300
    theme-dark:bg-[#161F30] theme-dark:border-slate-700
    theme-contrast:bg-black theme-contrast:border-[#FFE600]`;

  const primaryBtnCls = `w-full min-h-[64px] py-4 px-6 rounded-2xl font-black text-xl
    flex items-center justify-center space-x-3 shadow-lg active:scale-95 touch-target
    theme-warm:bg-brand-600 theme-warm:text-white theme-warm:hover:bg-brand-700
    theme-dark:bg-emerald-500 theme-dark:text-slate-950 theme-dark:hover:bg-emerald-400
    theme-contrast:bg-[#FFE600] theme-contrast:text-black`;

  const secondaryBtnCls = `min-h-[64px] py-3 px-5 rounded-2xl border-2 font-bold text-base
    flex items-center justify-center space-x-2 touch-target active:scale-95
    theme-warm:border-slate-300 theme-warm:bg-slate-100 theme-warm:hover:bg-slate-200
    theme-dark:border-slate-700 theme-dark:bg-slate-800 theme-dark:hover:bg-slate-700
    theme-contrast:border-[#FFE600] theme-contrast:bg-black theme-contrast:text-[#FFE600]`;

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6 pb-24 animate-fade-in">

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className={cardCls}>
        <div className="flex items-center space-x-3 mb-2">
          <div className="p-3 rounded-2xl bg-brand-500/20 text-brand-600 dark:text-emerald-400 theme-contrast:text-[#FFE600]">
            <Camera className="w-8 h-8 stroke-[2.5]" />
          </div>
          <div>
            <h2 className="text-2xl md:text-3xl font-black">{t('scannerTitle')}</h2>
            <p className="text-sm md:text-base font-semibold opacity-85">{t('scannerInstruction')}</p>
          </div>
        </div>
        <div className="mt-3 py-2 px-3.5 rounded-xl border-2 flex items-center space-x-2 text-xs md:text-sm font-bold
          theme-warm:bg-amber-50 theme-warm:border-amber-300 theme-warm:text-amber-950
          theme-dark:bg-amber-950/40 theme-dark:border-amber-800 theme-dark:text-amber-200
          theme-contrast:bg-black theme-contrast:border-[#FFE600] theme-contrast:text-[#FFE600]"
        >
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-500" />
          <span>{t('confirmWithDoctor')}</span>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          PHASE: idle
      ══════════════════════════════════════════════════════════════════════ */}
      {phase === 'idle' && (
        <div className={cardCls}>
          <div className="space-y-6">
            {/* Primary action buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Open camera */}
              <button onClick={() => { triggerHaptic(20); startCamera(); }} className={primaryBtnCls}>
                <Camera className="w-7 h-7 stroke-[2.5]" />
                <span>{t('openCamera') || 'Open camera'}</span>
              </button>

              {/* Upload photo */}
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button onClick={() => fileInputRef.current?.click()} className={`${secondaryBtnCls} w-full`}>
                  <Upload className="w-7 h-7 stroke-[2.5]" />
                  <span>{t('uploadPhoto') || 'Upload a photo'}</span>
                </button>
              </div>
            </div>

            {/* Camera tips */}
            <div className="rounded-2xl p-4 border-2
              theme-warm:bg-slate-50 theme-warm:border-slate-200
              theme-dark:bg-slate-900 theme-dark:border-slate-800
              theme-contrast:bg-black theme-contrast:border-[#FFE600]/60"
            >
              <p className="font-black text-sm md:text-base mb-2 opacity-70">Tips for a good scan:</p>
              <ul className="space-y-1 text-sm md:text-base font-semibold">
                <li>🎯 Keep the medicine name inside the box</li>
                <li>☀️ Use good light</li>
                <li>✋ Hold your phone steady</li>
              </ul>
            </div>

            {/* Sample test strips */}
            {SAMPLE_STRIPS?.length > 0 && (
              <div className="pt-4 border-t-2 border-dashed
                theme-warm:border-slate-300 theme-dark:border-slate-800 theme-contrast:border-[#FFE600]"
              >
                <div className="flex items-center space-x-2 mb-3">
                  <Sparkles className="w-5 h-5 text-amber-500" />
                  <h3 className="text-base md:text-lg font-black tracking-tight">
                    {t('trySampleScans') || 'Try a sample scan'}
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {SAMPLE_STRIPS.map((sample) => (
                    <button
                      key={sample.id}
                      onClick={() => handleSelectSample(sample)}
                      className="p-4 rounded-2xl border-2 text-left transition-all active:scale-95 flex flex-col justify-between touch-target card-hover-lift
                        theme-warm:border-slate-200 theme-warm:bg-slate-50 theme-warm:hover:border-brand-500 theme-warm:hover:bg-white
                        theme-dark:border-slate-800 theme-dark:bg-slate-900 theme-dark:hover:border-emerald-500
                        theme-contrast:border-[#FFE600]/60 theme-contrast:bg-black theme-contrast:hover:border-[#FFE600]"
                    >
                      <div>
                        <span className="inline-block px-2.5 py-0.5 mb-1.5 text-xs font-black rounded-lg bg-black/10 dark:bg-white/10">
                          {sample.badge}
                        </span>
                        <h4 className="font-black text-base md:text-lg leading-tight">
                          {language === 'hi' ? sample.title_hi : sample.title}
                        </h4>
                        <p className="text-xs md:text-sm font-medium opacity-75 mt-1">
                          {language === 'hi' ? sample.description_hi : sample.description}
                        </p>
                      </div>
                      <span className="mt-3 text-xs font-bold text-brand-600 dark:text-emerald-400 theme-contrast:text-[#FFE600]">
                        👉 {t('tapToTestSample') || 'Tap to test'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          PHASE: camera
      ══════════════════════════════════════════════════════════════════════ */}
      {phase === 'camera' && (
        <div className={cardCls}>
          <div className="space-y-4">
            {/* Video viewfinder */}
            <div className="relative aspect-video max-h-[400px] w-full bg-black rounded-3xl overflow-hidden border-4 border-brand-500 shadow-2xl">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />

              {/* Moving green scan laser */}
              {!calmMode && (
                <div className="absolute left-6 right-6 h-1 bg-gradient-to-r from-emerald-400 via-amber-300 to-emerald-400 shadow-[0_0_12px_#10b981] pointer-events-none animate-scan-laser" />
              )}

              {/* Animated corner brackets */}
              <div className="absolute inset-8 sm:inset-12 pointer-events-none flex flex-col justify-between">
                <div className="flex justify-between">
                  <div className="w-10 h-10 border-t-[6px] border-l-[6px] rounded-tl-2xl border-amber-400 animate-bracket-pulse" />
                  <div className="w-10 h-10 border-t-[6px] border-r-[6px] rounded-tr-2xl border-amber-400 animate-bracket-pulse" />
                </div>

                {/* Real-time guidance pill */}
                <div className="self-center px-4 py-2 rounded-2xl bg-black/80 backdrop-blur-md border-2 border-amber-400/80 text-white font-black text-sm md:text-base flex items-center space-x-2 shadow-lg">
                  <span className="text-lg">{guidancePrompts[guidanceStep].icon}</span>
                  <span>{guidancePrompts[guidanceStep].text}</span>
                </div>

                <div className="flex justify-between">
                  <div className="w-10 h-10 border-b-[6px] border-l-[6px] rounded-bl-2xl border-amber-400 animate-bracket-pulse" />
                  <div className="w-10 h-10 border-b-[6px] border-r-[6px] rounded-br-2xl border-amber-400 animate-bracket-pulse" />
                </div>
              </div>
            </div>

            {/* Camera tips below viewfinder */}
            <div className="text-center text-sm md:text-base font-semibold opacity-70 space-y-0.5">
              <p>🎯 Keep the medicine name inside the box</p>
              <p>☀️ Use good light &nbsp;·&nbsp; ✋ Hold your phone steady</p>
            </div>

            {/* Action buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Big round capture button */}
              <button
                onClick={capturePhoto}
                className={primaryBtnCls}
                aria-label="Take photo"
              >
                <div className="w-8 h-8 rounded-full border-4 border-white bg-white/20 flex items-center justify-center">
                  <div className="w-4 h-4 rounded-full bg-white" />
                </div>
                <span>{t('capturePhoto') || 'Take photo'}</span>
              </button>

              <div className="flex gap-2">
                {/* Switch camera */}
                <button onClick={switchCamera} className={`${secondaryBtnCls} flex-1`}>
                  <FlipHorizontal2 className="w-5 h-5 stroke-[2.5]" />
                  <span className="hidden sm:inline">{t('switchCamera') || 'Switch camera'}</span>
                </button>

                {/* Flash toggle — only when torch is supported */}
                {torchSupported && (
                  <button
                    onClick={toggleTorch}
                    className={`${secondaryBtnCls} ${torchOn ? 'ring-2 ring-yellow-400' : ''}`}
                    title={torchOn ? 'Flash off' : 'Flash on'}
                  >
                    <Zap className={`w-5 h-5 stroke-[2.5] ${torchOn ? 'text-yellow-400 fill-yellow-300' : ''}`} />
                  </button>
                )}

                {/* Upload fallback */}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className={secondaryBtnCls}
                  title="Upload a photo instead"
                >
                  <Image className="w-5 h-5 stroke-[2.5]" />
                </button>

                {/* Close camera */}
                <button
                  onClick={() => { stopCameraStream(); setPhase('idle'); }}
                  className="min-h-[64px] px-5 rounded-2xl border-2 border-red-500 text-red-600 dark:text-red-400 font-bold hover:bg-red-50 dark:hover:bg-red-950/30 touch-target flex items-center justify-center"
                >
                  <X className="w-5 h-5 stroke-[2.5]" />
                </button>
              </div>
            </div>

            {/* Hidden file input (always present for the upload button in camera phase) */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          PHASE: preview  — show captured image, let user decide
      ══════════════════════════════════════════════════════════════════════ */}
      {phase === 'preview' && capturedImage && (
        <div className={cardCls}>
          <div className="space-y-5">
            <h3 className="text-xl md:text-2xl font-black text-center">
              Does the medicine name look clear?
            </h3>

            {/* Preview image */}
            <div className="rounded-2xl overflow-hidden border-4 border-brand-500 shadow-xl">
              <img
                src={capturedImage}
                alt="Captured medicine photo"
                className="w-full max-h-[380px] object-contain bg-black"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Use this photo → start scanning */}
              <button
                onClick={() => processImageForMedicine(capturedImage)}
                className={primaryBtnCls}
              >
                <CheckCircle2 className="w-6 h-6 stroke-[2.5]" />
                <span>Use this photo</span>
              </button>

              {/* Retake */}
              <button
                onClick={() => { setCapturedImage(null); startCamera(facingMode); }}
                className={secondaryBtnCls}
              >
                <RotateCcw className="w-5 h-5 stroke-[2.5]" />
                <span>Retake photo</span>
              </button>
            </div>

            {/* Tip */}
            <p className="text-center text-sm md:text-base font-semibold opacity-70">
              💡 If the name is blurry, tap Retake and use good light.
            </p>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          PHASE: scanning  — loading state
      ══════════════════════════════════════════════════════════════════════ */}
      {phase === 'scanning' && (
        <div className="rounded-3xl p-8 border-4 shadow-xl text-center space-y-6 relative overflow-hidden
          theme-warm:bg-white theme-warm:border-brand-600
          theme-dark:bg-[#161F30] theme-dark:border-emerald-500
          theme-contrast:bg-black theme-contrast:border-[#FFE600]"
        >
          {/* Laser beam */}
          {!calmMode && (
            <div className="absolute left-0 right-0 h-1 bg-gradient-to-r from-emerald-400 via-amber-300 to-emerald-400 shadow-[0_0_15px_#10b981] animate-scan-laser" />
          )}

          <div className="w-20 h-20 mx-auto rounded-3xl flex items-center justify-center bg-brand-500/20 animate-spin">
            <RefreshCw className="w-10 h-10 stroke-[2.5] text-brand-600 dark:text-emerald-400 theme-contrast:text-[#FFE600]" />
          </div>

          <div className="space-y-2">
            <h3 className="text-2xl md:text-3xl font-black">{t('scanningMedicine') || 'Reading your medicine...'}</h3>
            <p className="text-base md:text-lg font-bold text-emerald-600 dark:text-emerald-400 theme-contrast:text-[#FFE600] animate-pulse">
              ⚡ {t('scanReadingLine') || 'Please wait a moment'}
            </p>
          </div>

          {/* Skeleton placeholders */}
          <div className="max-w-md mx-auto space-y-3 pt-2 opacity-50">
            <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded-xl animate-pulse" />
            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded-lg w-3/4 mx-auto animate-pulse" />
            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded-lg w-1/2 mx-auto animate-pulse" />
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          PHASE: error
      ══════════════════════════════════════════════════════════════════════ */}
      {phase === 'error' && (
        <div className="rounded-3xl p-7 border-4 border-amber-500 shadow-xl space-y-5
          theme-warm:bg-amber-50 theme-dark:bg-amber-950/30 theme-contrast:bg-black"
        >
          <div className="flex items-start space-x-3">
            <AlertTriangle className="w-9 h-9 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xl md:text-2xl font-black text-amber-900 dark:text-amber-200 theme-contrast:text-[#FFE600]">
                Something went wrong
              </h3>
              <p className="text-base md:text-lg font-semibold text-amber-900 dark:text-amber-300 theme-contrast:text-[#FFE600] mt-1">
                {cameraError.message || 'An error occurred. Please try again.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Retry camera (only if not a scan failure) */}
            {cameraError.type !== 'scan_failed' && cameraError.type !== 'notfound' && cameraError.type !== 'insecure' && (
              <button onClick={() => startCamera(facingMode)} className={primaryBtnCls}>
                <RotateCcw className="w-6 h-6 stroke-[2.5]" />
                <span>Try again</span>
              </button>
            )}

            {/* Upload fallback — always shown */}
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                onClick={() => { fileInputRef.current?.click(); }}
                className={`${secondaryBtnCls} w-full`}
              >
                <Upload className="w-6 h-6 stroke-[2.5]" />
                <span>Upload a photo instead</span>
              </button>
            </div>

            {/* Go back to idle */}
            <button onClick={handleReset} className={`${secondaryBtnCls} sm:col-span-2 w-full justify-center`}>
              <X className="w-5 h-5 stroke-[2.5]" />
              <span>Go back</span>
            </button>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          PHASE: result  — structured result cards
      ══════════════════════════════════════════════════════════════════════ */}
      {phase === 'result' && scanResult && (
        <div className="rounded-3xl p-6 md:p-8 border-4 shadow-2xl space-y-6 animate-scale-up
          theme-warm:bg-white theme-warm:border-brand-600
          theme-dark:bg-[#161F30] theme-dark:border-emerald-500
          theme-contrast:bg-black theme-contrast:border-[#FFE600]"
        >
          {/* ── Medicine name + TTS button ──────────────────────────────────── */}
          <div className={`p-4 rounded-2xl border-2 transition-all duration-300 animate-reveal-1 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4
            ${activeSentenceIndex === 0
              ? 'bg-amber-100 dark:bg-amber-950/60 border-amber-500 shadow-lg scale-[1.01]'
              : 'theme-warm:border-slate-200 theme-dark:border-slate-800 theme-contrast:border-[#FFE600]'
            }`}
          >
            <div>
              {/* Badges */}
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className={`px-3 py-1 rounded-xl text-xs md:text-sm font-black tracking-wider
                  ${scanResult.isPrescriptionOnly ? 'bg-red-600 text-white' : 'bg-emerald-600 text-white'}`}
                >
                  {scanResult.isPrescriptionOnly
                    ? (t('prescriptionRequired') || 'Prescription needed')
                    : (t('overTheCounter') || 'Available without prescription')}
                </span>

                {/* Confidence badge */}
                {scanResult.confidence && (
                  <span className={`px-3 py-1 rounded-xl text-xs md:text-sm font-black
                    ${scanResult.confidence === 'high'
                      ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                      : scanResult.confidence === 'unclear' || scanResult.confidence === 'low'
                      ? 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200'
                      : 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {scanResult.confidence === 'high'
                      ? `✓ ${t('confidenceHigh') || 'High confidence'}`
                      : scanResult.confidence === 'unclear' || scanResult.confidence === 'low'
                      ? `⚠️ ${t('confidenceUnclear') || 'Not sure — please check'}`
                      : (t('confidenceMedium') || 'Medium confidence')}
                  </span>
                )}
              </div>

              <h3 className="text-2xl md:text-4xl font-black tracking-tight leading-tight">
                {scanResult.name}
              </h3>
              <p className="text-base md:text-lg font-bold opacity-80 mt-1">
                {scanResult.genericName}{scanResult.strength ? ` · ${scanResult.strength}` : ''}
                {scanResult.manufacturer ? ` · ${scanResult.manufacturer}` : ''}
              </p>
            </div>

            {/* Read aloud / stop button */}
            <div className="shrink-0">
              {isAutoReading ? (
                <button
                  onClick={handleStopSpeech}
                  className="min-h-[52px] px-5 py-2.5 rounded-2xl bg-amber-500 text-slate-950 border-2 border-amber-600 font-black flex items-center space-x-2 shadow-sm animate-elder-pulse touch-target"
                >
                  <Square className="w-5 h-5 fill-current" />
                  <span>{t('stopReading') || 'Stop reading'}</span>
                </button>
              ) : (
                <button
                  onClick={() => triggerAutoRead(scanResult)}
                  className="min-h-[52px] px-5 py-2.5 rounded-2xl border-2 font-black flex items-center space-x-2 shadow-sm touch-target active:scale-95
                    theme-warm:bg-slate-100 theme-warm:border-slate-300 theme-warm:text-slate-900
                    theme-dark:bg-slate-800 theme-dark:border-slate-700 theme-dark:text-white
                    theme-contrast:bg-black theme-contrast:border-[#FFE600] theme-contrast:text-[#FFE600]"
                >
                  <Volume2 className="w-6 h-6 stroke-[2.5] text-brand-600 dark:text-emerald-400 theme-contrast:text-[#FFE600]" />
                  <span>{t('readAloud') || 'Read aloud'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Low confidence / unclear warning */}
          {(scanResult.confidence === 'unclear' || scanResult.confidence === 'low') && (
            <div className="p-4 rounded-2xl border-3 border-amber-500 bg-amber-50 dark:bg-amber-950/60 text-amber-950 dark:text-amber-200 space-y-2">
              <div className="flex items-center space-x-2 font-black text-lg">
                <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0" />
                <span>
                  {t('unclearScanWarning') || 'We are not sure about this medicine. Please ask your pharmacist.'}
                </span>
              </div>
              {scanResult.unclearReason && (
                <p className="text-sm md:text-base font-semibold">{scanResult.unclearReason}</p>
              )}
              <p className="text-sm md:text-base font-semibold">
                {t('unclearTips') || 'Please retake the photo with good lighting and a steady hand.'}
              </p>
            </div>
          )}

          {/* ── Detail cards ───────────────────────────────────────────────── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Used for */}
            <ResultCard
              sentenceIdx={1} activeSentenceIndex={activeSentenceIndex}
              color="blue"
              icon="🎯"
              label={t('resultUsedFor') || 'What it is used for'}
              text={scanResult.usedFor}
              animClass="animate-reveal-2"
            />

            {/* How to take */}
            <ResultCard
              sentenceIdx={2} activeSentenceIndex={activeSentenceIndex}
              color="emerald"
              icon="🥄"
              label={t('resultHowToTake') || 'How to take it'}
              text={scanResult.howToTake}
              animClass="animate-reveal-3"
            />

            {/* Side effects */}
            {scanResult.sideEffects && (
              <ResultCard
                sentenceIdx={3} activeSentenceIndex={activeSentenceIndex}
                color="purple"
                icon="⚠️"
                label={t('resultSideEffects') || 'Problems it may cause'}
                text={Array.isArray(scanResult.sideEffects) ? scanResult.sideEffects.join(' · ') : scanResult.sideEffects}
                animClass="animate-reveal-4"
              />
            )}

            {/* Warnings */}
            {scanResult.warnings && (
              <ResultCard
                sentenceIdx={4} activeSentenceIndex={activeSentenceIndex}
                color="red"
                icon="🛑"
                label={t('resultWarnings') || 'Important warnings'}
                text={Array.isArray(scanResult.warnings) ? scanResult.warnings.join(' · ') : scanResult.warnings}
                animClass="animate-reveal-4"
              />
            )}
          </div>

          {/* Missed dose */}
          {scanResult.missedDose && (
            <div className="p-4 rounded-2xl border-2
              theme-warm:bg-slate-50 theme-warm:border-slate-300
              theme-dark:bg-slate-900 theme-dark:border-slate-800
              theme-contrast:border-[#FFE600] theme-contrast:bg-black"
            >
              <h4 className="font-black text-base md:text-lg mb-1">
                ⏰ {t('resultMissedDose') || 'If you miss a dose'}
              </h4>
              <p className="text-base md:text-lg font-medium leading-relaxed">{scanResult.missedDose}</p>
            </div>
          )}

          {/* Storage */}
          {scanResult.storage && (
            <div className="p-4 rounded-2xl border-2
              theme-warm:bg-slate-50 theme-warm:border-slate-300
              theme-dark:bg-slate-900 theme-dark:border-slate-800
              theme-contrast:border-[#FFE600] theme-contrast:bg-black"
            >
              <h4 className="font-black text-base md:text-lg mb-1">📦 How to store it</h4>
              <p className="text-base md:text-lg font-medium leading-relaxed">{scanResult.storage}</p>
            </div>
          )}

          {/* Avoid if */}
          {scanResult.avoidIf && (Array.isArray(scanResult.avoidIf) ? scanResult.avoidIf.length > 0 : scanResult.avoidIf) && (
            <div className="p-4 rounded-2xl border-2 border-red-300 bg-red-50 dark:bg-red-950/30 dark:border-red-900 theme-contrast:border-[#FFE600] theme-contrast:bg-black">
              <h4 className="font-black text-base md:text-lg mb-1 text-red-800 dark:text-red-300 theme-contrast:text-[#FFE600]">
                🚫 Who should not take this
              </h4>
              <p className="text-base md:text-lg font-medium leading-relaxed">
                {Array.isArray(scanResult.avoidIf) ? scanResult.avoidIf.join(' · ') : scanResult.avoidIf}
              </p>
            </div>
          )}

          {/* Disclaimer */}
          <div className="p-3 rounded-xl border border-dashed
            theme-warm:border-slate-300 theme-warm:text-slate-500
            theme-dark:border-slate-700 theme-dark:text-slate-400
            theme-contrast:border-[#FFE600]/50 theme-contrast:text-[#FFE600]/80
            text-xs md:text-sm font-semibold text-center"
          >
            ℹ️ This information is for general knowledge only. Always follow your doctor's or pharmacist's advice.
          </div>

          {/* Save success */}
          {savedSuccess && (
            <div className="p-4 rounded-2xl bg-emerald-600 text-white font-black text-lg flex items-center justify-center space-x-2 animate-celebrate">
              <CheckCircle2 className="w-6 h-6 stroke-[3]" />
              <span>{t('savedSuccess') || 'Saved to your medicines!'}</span>
            </div>
          )}

          {/* Action buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {scanResult.confidence !== 'unclear' && scanResult.confidence !== 'low' && (
              <button onClick={handleSaveToSchedule} className={primaryBtnCls}>
                <Plus className="w-6 h-6 stroke-[3]" />
                <span>{t('saveToSchedule') || 'Save to my medicines'}</span>
              </button>
            )}

            <button
              onClick={handleReset}
              className={`${secondaryBtnCls} ${scanResult.confidence === 'unclear' || scanResult.confidence === 'low' ? 'sm:col-span-2' : ''} w-full justify-center`}
            >
              <RotateCcw className="w-6 h-6 stroke-[2.5]" />
              <span>{t('retakePhoto') || 'Scan another medicine'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Small helper component for result detail cards ───────────────────────────
function ResultCard({ sentenceIdx, activeSentenceIndex, color, icon, label, text, animClass }) {
  if (!text) return null;

  const colorMap = {
    blue:    { bg: 'theme-warm:bg-blue-50/60 theme-warm:border-blue-200 theme-dark:bg-blue-950/30 theme-dark:border-blue-900',    label: 'text-blue-800 dark:text-blue-300' },
    emerald: { bg: 'theme-warm:bg-emerald-50/60 theme-warm:border-emerald-200 theme-dark:bg-emerald-950/30 theme-dark:border-emerald-900', label: 'text-emerald-800 dark:text-emerald-300' },
    purple:  { bg: 'theme-warm:bg-purple-50/60 theme-warm:border-purple-200 theme-dark:bg-purple-950/30 theme-dark:border-purple-900',  label: 'text-purple-800 dark:text-purple-300' },
    red:     { bg: 'theme-warm:bg-red-50/60 theme-warm:border-red-200 theme-dark:bg-red-950/30 theme-dark:border-red-900',          label: 'text-red-800 dark:text-red-300' },
  };

  const c = colorMap[color] || colorMap.blue;
  const isActive = activeSentenceIndex === sentenceIdx;

  return (
    <div className={`p-5 rounded-2xl border-2 transition-all duration-300 ${animClass}
      ${isActive
        ? 'bg-amber-100 dark:bg-amber-950/70 border-amber-500 shadow-md ring-4 ring-amber-400/40 scale-[1.01]'
        : `${c.bg} theme-contrast:border-[#FFE600] theme-contrast:bg-black`
      }`}
    >
      <h4 className={`font-black text-base md:text-lg mb-1 theme-contrast:text-[#FFE600] ${c.label}`}>
        {icon} {label}
      </h4>
      <p className="text-base md:text-lg font-medium leading-relaxed">{text}</p>
    </div>
  );
}
