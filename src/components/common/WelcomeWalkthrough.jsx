import React, { useState, useEffect } from 'react';
import { Camera, BookOpen, Clock, CheckCircle2, ChevronRight, ChevronLeft, Sparkles, X, Heart } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAccessibility } from '../../context/AccessibilityContext';

export default function WelcomeWalkthrough({ forceOpen = false, onClose = null }) {
  const { language, t } = useLanguage();
  const { triggerHaptic } = useAccessibility();

  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    if (forceOpen) {
      setIsOpen(true);
      setCurrentStep(0);
      return;
    }
    const seen = localStorage.getItem('dawaisathi_walkthrough_seen');
    if (!seen) {
      setIsOpen(true);
    }
  }, [forceOpen]);

  const handleFinish = () => {
    triggerHaptic(30);
    localStorage.setItem('dawaisathi_walkthrough_seen', 'true');
    setIsOpen(false);
    if (onClose) onClose();
  };

  const steps = [
    {
      icon: '📷',
      title: t('walkthroughStep1Title'),
      desc: t('walkthroughStep1Desc'),
      tip: t('walkthroughStep1Tip')
    },
    {
      icon: '🩺',
      title: t('walkthroughStep2Title'),
      desc: t('walkthroughStep2Desc'),
      tip: t('walkthroughStep2Tip')
    },
    {
      icon: '⏰',
      title: t('walkthroughStep3Title'),
      desc: t('walkthroughStep3Desc'),
      tip: t('walkthroughStep3Tip')
    }
  ];

  if (!isOpen) return null;

  const current = steps[currentStep];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="max-w-lg w-full rounded-3xl p-6 md:p-8 border-4 shadow-2xl space-y-6
        theme-warm:bg-white theme-warm:border-brand-600 theme-warm:text-slate-900
        theme-dark:bg-[#161F30] theme-dark:border-emerald-500 theme-dark:text-white
        theme-contrast:bg-black theme-contrast:border-[#FFE600] theme-contrast:text-[#FFE600]"
      >
        {/* Header & Character Avatar */}
        <div className="flex items-center justify-between pb-3 border-b-2 theme-warm:border-slate-200 theme-dark:border-slate-800 theme-contrast:border-[#FFE600]">
          <div className="flex items-center space-x-3">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center text-3xl">
              👴🩺
            </div>
            <div>
              <h3 className="text-xl md:text-2xl font-black">
                {t('walkthroughTitle')}
              </h3>
              <p className="text-xs md:text-sm font-bold opacity-75">
                {t('walkthroughSubtitle')}
              </p>
            </div>
          </div>

          <button
            onClick={handleFinish}
            className="p-2 min-w-[44px] min-h-[44px] rounded-xl border flex items-center justify-center touch-target"
            aria-label="Close guide"
          >
            <X className="w-6 h-6 stroke-[3]" />
          </button>
        </div>

        {/* Step Indicator Dots */}
        <div className="flex items-center justify-center space-x-2">
          {steps.map((_, idx) => (
            <div
              key={idx}
              className={`h-3 rounded-full transition-all duration-300
                ${
                  currentStep === idx
                    ? 'w-10 bg-brand-600 dark:bg-emerald-400 theme-contrast:bg-[#FFE600]'
                    : 'w-3 bg-slate-300 dark:bg-slate-700'
                }`}
            />
          ))}
        </div>

        {/* Step Content Card */}
        <div className="p-6 rounded-3xl border-3 text-center space-y-3
          theme-warm:bg-slate-50 theme-warm:border-slate-200
          theme-dark:bg-slate-900 theme-dark:border-slate-800
          theme-contrast:bg-black theme-contrast:border-[#FFE600]"
        >
          <span className="text-6xl inline-block mb-1">{current.icon}</span>
          <h4 className="text-2xl font-black">
            {current.title}
          </h4>
          <p className="text-base md:text-lg font-medium leading-relaxed opacity-90">
            {current.desc}
          </p>
          <div className="pt-2">
            <span className="inline-block px-3 py-1 rounded-xl text-xs md:text-sm font-black bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200">
              💡 {current.tip}
            </span>
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between gap-3 pt-2">
          {currentStep > 0 ? (
            <button
              onClick={() => {
                triggerHaptic(15);
                setCurrentStep(prev => prev - 1);
              }}
              className="min-h-[56px] px-5 py-3 rounded-2xl border-2 font-bold text-base flex items-center space-x-1.5 touch-target active:scale-95"
            >
              <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
              <span>{t('walkthroughBack')}</span>
            </button>
          ) : (
            <button
              onClick={handleFinish}
              className="min-h-[56px] px-4 py-3 rounded-2xl border-2 font-bold text-sm opacity-60 hover:opacity-100 touch-target"
            >
              {t('walkthroughSkip')}
            </button>
          )}

          {currentStep < steps.length - 1 ? (
            <button
              onClick={() => {
                triggerHaptic(20);
                setCurrentStep(prev => prev + 1);
              }}
              className="min-h-[56px] px-6 py-3 rounded-2xl font-black text-lg flex items-center space-x-2 shadow-lg active:scale-95 touch-target
                theme-warm:bg-brand-600 theme-warm:text-white theme-warm:hover:bg-brand-700
                theme-dark:bg-emerald-500 theme-dark:text-slate-950 theme-dark:hover:bg-emerald-400
                theme-contrast:bg-[#FFE600] theme-contrast:text-black"
            >
              <span>{t('walkthroughNext')}</span>
              <ChevronRight className="w-5 h-5 stroke-[3]" />
            </button>
          ) : (
            <button
              onClick={handleFinish}
              className="min-h-[56px] px-6 py-3 rounded-2xl font-black text-lg flex items-center space-x-2 shadow-lg active:scale-95 touch-target
                theme-warm:bg-brand-600 theme-warm:text-white theme-warm:hover:bg-brand-700
                theme-dark:bg-emerald-500 theme-dark:text-slate-950 theme-dark:hover:bg-emerald-400
                theme-contrast:bg-[#FFE600] theme-contrast:text-black"
            >
              <CheckCircle2 className="w-6 h-6 stroke-[3]" />
              <span>{t('walkthroughFinish')}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
