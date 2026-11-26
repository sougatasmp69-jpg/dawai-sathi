import React from 'react';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useLanguage } from '../../context/LanguageContext';
import { Sun, Moon, Zap, Volume2, VolumeX, Wind, HelpCircle } from 'lucide-react';
import DawaiSathiLogo from './DawaiSathiLogo';

export default function Header({ onOpenWalkthrough }) {
  const { textSize, increaseTextSize, decreaseTextSize, theme, cycleTheme, soundEnabled, setSoundEnabled, calmMode, toggleCalmMode, triggerHaptic } = useAccessibility();
  const { language, toggleLanguage, t } = useLanguage();

  return (
    <header className="sticky top-0 z-40 shadow-md border-b-2 transition-colors duration-200
      theme-warm:bg-white theme-warm:border-slate-300 theme-warm:text-slate-900
      theme-dark:bg-[#121826] theme-dark:border-slate-800 theme-dark:text-white
      theme-contrast:bg-black theme-contrast:border-[#FFE600] theme-contrast:text-[#FFE600]"
    >
      {/* Top emergency/legal micro-bar */}
      <div className="px-4 py-1.5 text-center text-xs md:text-sm font-semibold tracking-wide
        theme-warm:bg-amber-100 theme-warm:text-amber-950
        theme-dark:bg-amber-950/70 theme-dark:text-amber-200
        theme-contrast:bg-[#FFE600] theme-contrast:text-black"
      >
        {t('disclaimerBanner')}
      </div>

      {/* Main Bar */}
      <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* App Title & Logo Icon */}
        <div
          className="flex items-center space-x-3 cursor-pointer group"
          onClick={() => {
            triggerHaptic(15);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <DawaiSathiLogo size={40} className="rounded-xl shadow-sm transition-transform group-hover:scale-105" />
          <div>
            <h1 className="text-xl md:text-2xl font-black leading-tight tracking-tight">
              {t('appTitle')}
            </h1>
            <p className="text-xs md:text-sm font-medium opacity-80">
              {t('appSubtitle')}
            </p>
          </div>
        </div>

        {/* Accessibility & Language Controls */}
        <div className="flex items-center flex-wrap gap-2">
          {/* Help Walkthrough Guide Button */}
          {onOpenWalkthrough && (
            <button
              onClick={() => {
                triggerHaptic(20);
                onOpenWalkthrough();
              }}
              className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border-2 font-bold transition-all touch-target active:scale-95
                theme-warm:border-slate-300 theme-warm:bg-slate-50 theme-warm:hover:bg-slate-100
                theme-dark:border-slate-700 theme-dark:bg-slate-900 theme-dark:hover:bg-slate-800
                theme-contrast:border-[#FFE600] theme-contrast:bg-black theme-contrast:text-[#FFE600]"
              title="Guide / मार्गदर्शिका"
              aria-label="Open App Walkthrough Guide"
            >
              <HelpCircle className="w-5 h-5 text-amber-500" />
            </button>
          )}

          {/* Text Size Controls (A- / A+) */}
          <div className="flex items-center rounded-xl p-1 border-2
            theme-warm:border-slate-300 theme-warm:bg-slate-50
            theme-dark:border-slate-700 theme-dark:bg-slate-900
            theme-contrast:border-[#FFE600] theme-contrast:bg-black"
            title={t('textSize')}
          >
            <button
              onClick={decreaseTextSize}
              disabled={textSize === 'normal'}
              className="p-2 min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg font-bold disabled:opacity-30 hover:bg-black/10 dark:hover:bg-white/10"
              aria-label="Decrease font size"
            >
              <span className="text-sm font-bold">A-</span>
            </button>
            <span className="px-2 text-xs font-bold tracking-wider opacity-70">
              {textSize === 'normal' ? '1x' : textSize === 'large' ? '1.2x' : '1.4x'}
            </span>
            <button
              onClick={increaseTextSize}
              disabled={textSize === 'xlarge'}
              className="p-2 min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg font-bold disabled:opacity-30 hover:bg-black/10 dark:hover:bg-white/10"
              aria-label="Increase font size"
            >
              <span className="text-lg font-black">A+</span>
            </button>
          </div>

          {/* Calm Mode Toggle Button */}
          <button
            onClick={toggleCalmMode}
            className={`p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border-2 font-bold transition-all touch-target active:scale-95
              ${
                calmMode
                  ? 'bg-blue-600 text-white border-blue-700 shadow-md ring-2 ring-blue-400/40'
                  : `theme-warm:border-slate-300 theme-warm:bg-slate-50 theme-warm:hover:bg-slate-100
                     theme-dark:border-slate-700 theme-dark:bg-slate-900 theme-dark:hover:bg-slate-800
                     theme-contrast:border-[#FFE600] theme-contrast:bg-black theme-contrast:text-[#FFE600]`
              }`}
            title={calmMode ? t('calmModeOn') : t('calmModeOff')}
            aria-label={t('calmMode')}
          >
            <Wind className={`w-5 h-5 ${calmMode ? 'text-white' : 'opacity-70'}`} />
          </button>

          {/* Theme Switcher */}
          <button
            onClick={cycleTheme}
            className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border-2 font-bold transition-all touch-target active:scale-95
              theme-warm:border-slate-300 theme-warm:bg-slate-50 theme-warm:hover:bg-slate-100
              theme-dark:border-slate-700 theme-dark:bg-slate-900 theme-dark:hover:bg-slate-800
              theme-contrast:border-[#FFE600] theme-contrast:bg-black theme-contrast:hover:bg-slate-900"
            title={`${t('contrast')}: ${theme}`}
            aria-label="Switch visual theme"
          >
            {theme === 'warm' && <Sun className="w-5 h-5 text-amber-600" />}
            {theme === 'dark' && <Moon className="w-5 h-5 text-indigo-300" />}
            {theme === 'contrast' && <Zap className="w-5 h-5 text-[#FFE600] fill-current" />}
          </button>

          {/* Sound Chime Toggle */}
          <button
            onClick={() => {
              triggerHaptic(15);
              setSoundEnabled(!soundEnabled);
            }}
            className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border-2 font-bold transition-all touch-target active:scale-95
              theme-warm:border-slate-300 theme-warm:bg-slate-50 theme-warm:hover:bg-slate-100
              theme-dark:border-slate-700 theme-dark:bg-slate-900 theme-dark:hover:bg-slate-800
              theme-contrast:border-[#FFE600] theme-contrast:bg-black"
            title={soundEnabled ? 'Chime alerts on' : 'Chime alerts muted'}
            aria-label="Toggle chime alerts"
          >
            {soundEnabled ? (
              <Volume2 className="w-5 h-5 text-brand-600 dark:text-brand-400 theme-contrast:text-[#FFE600]" />
            ) : (
              <VolumeX className="w-5 h-5 opacity-40" />
            )}
          </button>

          {/* Language Toggle: EN / हिन्दी */}
          <button
            onClick={() => {
              triggerHaptic(20);
              toggleLanguage();
            }}
            className="px-3.5 py-2 min-h-[44px] flex items-center justify-center rounded-xl border-2 font-black text-sm tracking-wide shadow-sm transition-all touch-target active:scale-95
              theme-warm:border-brand-600 theme-warm:bg-brand-50 theme-warm:text-brand-800 theme-warm:hover:bg-brand-100
              theme-dark:border-brand-500 theme-dark:bg-brand-900/60 theme-dark:text-brand-300
              theme-contrast:border-[#FFE600] theme-contrast:bg-[#FFE600] theme-contrast:text-black"
            aria-label="Change language between English and Hindi"
          >
            {language === 'en' ? '🇮🇳 हिन्दी' : '🇬🇧 English'}
          </button>
        </div>
      </div>
    </header>
  );
}
