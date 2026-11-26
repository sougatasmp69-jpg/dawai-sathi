import React, { useState } from 'react';
import { Search, Mic, MicOff, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { startVoiceRecognition } from '../../utils/speechUtils';

export default function VoiceSearchInput({ value, onChange, onClear, placeholder }) {
  const { language, t } = useLanguage();
  const [listening, setListening] = useState(false);
  const [recognitionInstance, setRecognitionInstance] = useState(null);

  const toggleListening = () => {
    if (listening && recognitionInstance) {
      try {
        recognitionInstance.stop();
      } catch (e) {}
      setListening(false);
      setRecognitionInstance(null);
      return;
    }

    const rec = startVoiceRecognition({
      language,
      onResult: (text) => {
        onChange(text);
        setListening(false);
        setRecognitionInstance(null);
      },
      onError: (err) => {
        console.warn('Voice recognition error:', err);
        setListening(false);
        setRecognitionInstance(null);
      },
      onEnd: () => {
        setListening(false);
        setRecognitionInstance(null);
      }
    });

    if (rec) {
      setRecognitionInstance(rec);
      setListening(true);
    }
  };

  return (
    <div className="relative w-full">
      <div className="relative flex items-center">
        {/* Search Icon */}
        <div className="absolute left-4 pointer-events-none opacity-60">
          <Search className="w-6 h-6 stroke-[2.5]" />
        </div>

        {/* Big Input Box */}
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={listening ? t('listening') : placeholder || t('searchConditionPlaceholder')}
          className={`w-full min-h-[58px] pl-13 pr-28 py-3.5 rounded-2xl border-3 text-lg md:text-xl font-semibold transition-all duration-150 focus:outline-none
            ${
              listening
                ? 'border-red-500 bg-red-50 dark:bg-red-950/40 animate-elder-pulse'
                : `theme-warm:bg-white theme-warm:border-slate-300 theme-warm:text-slate-900 theme-warm:focus:border-brand-600
                   theme-dark:bg-[#161F30] theme-dark:border-slate-700 theme-dark:text-white theme-dark:focus:border-emerald-500
                   theme-contrast:bg-black theme-contrast:border-[#FFE600] theme-contrast:text-[#FFE600] theme-contrast:focus:border-white`
            }`}
        />

        {/* Clear Button */}
        {value && !listening && (
          <button
            onClick={onClear}
            className="absolute right-20 p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl opacity-60 hover:opacity-100"
            aria-label="Clear search input"
          >
            <X className="w-5 h-5 stroke-[2.5]" />
          </button>
        )}

        {/* Big Tactile Microphone Button */}
        <button
          onClick={toggleListening}
          className={`absolute right-2 px-3 py-2 min-h-[46px] rounded-xl font-black text-sm md:text-base flex items-center space-x-1.5 shadow-sm transition-all duration-150 active:scale-95
            ${
              listening
                ? 'bg-red-600 text-white'
                : `theme-warm:bg-brand-50 theme-warm:text-brand-800 theme-warm:border-2 theme-warm:border-brand-600
                   theme-dark:bg-emerald-950 theme-dark:text-emerald-300 theme-dark:border-2 theme-dark:border-emerald-500
                   theme-contrast:bg-[#FFE600] theme-contrast:text-black`
            }`}
          title={listening ? t('listening') : t('speakToSearch')}
          aria-label={listening ? t('listening') : t('speakToSearch')}
        >
          {listening ? (
            <>
              <MicOff className="w-5 h-5 animate-bounce" />
              <span>{t('listening')}</span>
            </>
          ) : (
            <>
              <Mic className="w-5 h-5 stroke-[2.5]" />
              <span>{t('speakToSearch')}</span>
            </>
          )}
        </button>
      </div>

      {listening && (
        <p className="mt-2 text-sm md:text-base font-bold text-red-600 dark:text-red-400 animate-pulse pl-2">
          🎙️ {t('speakNowPrompt')}
        </p>
      )}
    </div>
  );
}
