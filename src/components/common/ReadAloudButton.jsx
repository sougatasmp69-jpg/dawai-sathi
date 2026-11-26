import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Square } from 'lucide-react';
import { speakText, stopSpeaking, isSpeaking } from '../../utils/speechUtils';
import { useLanguage } from '../../context/LanguageContext';

export default function ReadAloudButton({ textToRead, label = null, className = '' }) {
  const { language, t } = useLanguage();
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const handleToggle = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
    } else {
      speakText(
        textToRead,
        language,
        () => setSpeaking(true),
        () => setSpeaking(false)
      );
    }
  };

  return (
    <button
      onClick={handleToggle}
      className={`min-h-[52px] px-5 py-2.5 rounded-2xl border-2 font-black flex items-center space-x-2.5 shadow-sm transition-all duration-150 touch-target active:scale-95
        ${
          speaking
            ? 'bg-amber-500 text-slate-950 border-amber-600 animate-elder-pulse'
            : `theme-warm:bg-slate-100 theme-warm:border-slate-300 theme-warm:text-slate-900 theme-warm:hover:bg-slate-200
               theme-dark:bg-slate-800 theme-dark:border-slate-700 theme-dark:text-white theme-dark:hover:bg-slate-700
               theme-contrast:bg-black theme-contrast:border-[#FFE600] theme-contrast:text-[#FFE600] theme-contrast:hover:bg-[#FFE600]/20`
        } ${className}`}
      aria-label={speaking ? t('stopReading') : t('readAloud')}
      title={speaking ? t('stopReading') : t('readAloud')}
    >
      {speaking ? (
        <>
          <Square className="w-5 h-5 fill-current" />
          <span className="text-base md:text-lg">{t('stopReading')}</span>
        </>
      ) : (
        <>
          <Volume2 className="w-6 h-6 stroke-[2.5] text-brand-600 dark:text-emerald-400 theme-contrast:text-[#FFE600]" />
          <span className="text-base md:text-lg">{label || t('readAloud')}</span>
        </>
      )}
    </button>
  );
}
