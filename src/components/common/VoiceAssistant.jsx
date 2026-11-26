import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Volume2, Sparkles, X, MessageSquare, AlertCircle } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useMedicines } from '../../context/MedicinesContext';
import { startVoiceRecognition, speakText, stopSpeaking } from '../../utils/speechUtils';

export default function VoiceAssistant({ onNavigateTab }) {
  const { language, t } = useLanguage();
  const { triggerHaptic, calmMode } = useAccessibility();
  const { medicines } = useMedicines();

  const [isOpen, setIsOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [userSpeech, setUserSpeech] = useState('');
  const [assistantReply, setAssistantReply] = useState('');
  const [recognitionRef, setRecognitionRef] = useState(null);

  // Time-of-day greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return t('greetingMorning');
    if (hour >= 12 && hour < 17) return t('greetingAfternoon');
    if (hour >= 17 && hour < 21) return t('greetingEvening');
    return t('greetingNight');
  };

  useEffect(() => {
    setAssistantReply(getGreeting());
  }, [language]);

  const toggleOpen = () => {
    triggerHaptic(25);
    const nextOpen = !isOpen;
    setIsOpen(nextOpen);
    if (nextOpen) {
      const greeting = getGreeting();
      setAssistantReply(greeting);
      speakText(greeting, language);
    } else {
      stopSpeaking();
      if (listening && recognitionRef) {
        recognitionRef.stop();
      }
      setListening(false);
    }
  };

  const handleStartListening = () => {
    triggerHaptic(30);
    stopSpeaking();
    setUserSpeech('');
    setListening(true);

    const rec = startVoiceRecognition({
      language,
      onResult: (text) => {
        setUserSpeech(text);
        setListening(false);
        processCommand(text);
      },
      onError: (err) => {
        console.warn('Voice assistant recognition error:', err);
        setListening(false);
      },
      onEnd: () => {
        setListening(false);
      }
    });

    setRecognitionRef(rec);
  };

  const processCommand = (rawText) => {
    const text = rawText.toLowerCase();

    // 1. SCAN COMMAND
    if (text.includes('scan') || text.includes('camera') || text.includes('स्कैन') || text.includes('फोटो')) {
      const reply = t('assistantOpeningScanner');
      setAssistantReply(reply);
      speakText(reply, language);
      onNavigateTab('scan');
      setTimeout(() => setIsOpen(false), 2200);
      return;
    }

    // 2. EMERGENCY COMMAND
    if (text.includes('emergency') || text.includes('doctor') || text.includes('call') || text.includes('son') || text.includes('इमरजेंसी') || text.includes('फोन') || text.includes('डॉक्टर')) {
      const reply = t('assistantOpeningEmergency');
      setAssistantReply(reply);
      speakText(reply, language);
      onNavigateTab('emergency');
      setTimeout(() => setIsOpen(false), 2200);
      return;
    }

    // 3. CONDITIONS (Fever, Cough, Diabetes, Acidity, etc.)
    if (text.includes('fever') || text.includes('बुखार') || text.includes('cough') || text.includes('खांसी') || text.includes('diabetes') || text.includes('sugar') || text.includes('pain') || text.includes('दर्द')) {
      const reply = t('assistantOpeningConditions');
      setAssistantReply(reply);
      speakText(reply, language);
      onNavigateTab('conditions');
      setTimeout(() => setIsOpen(false), 2200);
      return;
    }

    // 4. SCHEDULE / REMINDERS
    if (text.includes('schedule') || text.includes('medicine') || text.includes('reminder') || text.includes('दवाई') || text.includes('समय')) {
      const reply = t('assistantOpeningMedicines');
      setAssistantReply(reply);
      speakText(reply, language);
      onNavigateTab('medicines');
      setTimeout(() => setIsOpen(false), 2500);
      return;
    }

    // Default Fallback
    const fallback = t('assistantDidNotCatch');
    setAssistantReply(fallback);
    speakText(fallback, language);
  };

  return (
    <>
      {/* Floating Sathi Microphone Button (Fixed above bottom navigation) */}
      <div className="fixed bottom-24 right-4 z-40">
        <button
          onClick={toggleOpen}
          className={`w-16 h-16 rounded-full border-4 shadow-2xl flex items-center justify-center transition-all duration-300 touch-target active:scale-90
            ${
              isOpen
                ? 'bg-amber-500 text-slate-950 border-white ring-4 ring-amber-400/50'
                : `theme-warm:bg-brand-600 theme-warm:text-white theme-warm:border-white theme-warm:hover:bg-brand-700
                   theme-dark:bg-emerald-500 theme-dark:text-slate-950 theme-dark:border-slate-800
                   theme-contrast:bg-[#FFE600] theme-contrast:text-black theme-contrast:border-black animate-elder-pulse`
            }`}
          aria-label={t('assistantName')}
          title={t('assistantName')}
        >
          {isOpen ? (
            <X className="w-8 h-8 stroke-[3]" />
          ) : (
            <div className="flex flex-col items-center justify-center">
              <Mic className="w-7 h-7 stroke-[2.5]" />
              <span className="text-[10px] font-black tracking-tight -mt-0.5">साथी</span>
            </div>
          )}
        </button>
      </div>

      {/* Assistant Voice Modal Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="max-w-md w-full rounded-3xl p-6 md:p-8 border-4 shadow-2xl space-y-5
            theme-warm:bg-white theme-warm:border-brand-600 theme-warm:text-slate-900
            theme-dark:bg-[#161F30] theme-dark:border-emerald-500 theme-dark:text-white
            theme-contrast:bg-black theme-contrast:border-[#FFE600] theme-contrast:text-[#FFE600]"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b-2 theme-warm:border-slate-200 theme-dark:border-slate-800 theme-contrast:border-[#FFE600]">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-500 flex items-center justify-center">
                  <Sparkles className="w-7 h-7 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="text-xl md:text-2xl font-black">
                    {t('assistantName')}
                  </h3>
                  <p className="text-xs md:text-sm font-bold opacity-75">
                    {language === 'hi' ? 'आपकी आवाज में मदद' : 'Your voice helper'}
                  </p>
                </div>
              </div>

              <button
                onClick={toggleOpen}
                className="p-2 min-w-[44px] min-h-[44px] rounded-xl border flex items-center justify-center touch-target"
              >
                <X className="w-6 h-6 stroke-[3]" />
              </button>
            </div>

            {/* Sathi Message Bubble */}
            <div className="p-4 rounded-2xl border-2 space-y-2
              theme-warm:bg-brand-50 theme-warm:border-brand-200 theme-warm:text-brand-950
              theme-dark:bg-emerald-950/40 theme-dark:border-emerald-800 theme-dark:text-emerald-200
              theme-contrast:bg-black theme-contrast:border-[#FFE600] theme-contrast:text-[#FFE600]"
            >
              <div className="flex items-center space-x-2 text-xs font-black opacity-80">
                <Volume2 className="w-4 h-4" />
                <span>{language === 'hi' ? 'साथी:' : 'Sathi:'}</span>
              </div>
              <p className="text-lg md:text-xl font-black leading-snug">
                {assistantReply}
              </p>
            </div>

            {/* User Speech Display */}
            {userSpeech && (
              <div className="p-3 rounded-xl border bg-black/5 dark:bg-white/5 text-sm md:text-base font-semibold">
                🗣️ "{userSpeech}"
              </div>
            )}

            {/* Big Tactile Microphone Button */}
            <div className="text-center space-y-3 pt-2">
              <button
                onClick={handleStartListening}
                className={`w-full min-h-[64px] py-4 px-6 rounded-2xl font-black text-xl flex items-center justify-center space-x-3 shadow-xl active:scale-95 touch-target
                  ${
                    listening
                      ? 'bg-red-600 text-white animate-elder-pulse ring-4 ring-red-400/50'
                      : `theme-warm:bg-brand-600 theme-warm:text-white theme-warm:hover:bg-brand-700
                         theme-dark:bg-emerald-500 theme-dark:text-slate-950 theme-dark:hover:bg-emerald-400
                         theme-contrast:bg-[#FFE600] theme-contrast:text-black`
                  }`}
              >
                {listening ? (
                  <>
                    <MicOff className="w-7 h-7 animate-bounce" />
                    <span>{t('listening')}</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-7 h-7 stroke-[2.5]" />
                    <span>{t('assistantTapPrompt')}</span>
                  </>
                )}
              </button>

              <p className="text-xs md:text-sm font-bold opacity-75">
                💡 {t('assistantExamplePrompt')}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
