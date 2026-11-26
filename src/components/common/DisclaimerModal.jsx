import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { ShieldAlert, CheckCircle2 } from 'lucide-react';

export default function DisclaimerModal() {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const acknowledged = localStorage.getItem('dawaisathi_disclaimer_accepted');
    if (!acknowledged) {
      setIsOpen(true);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('dawaisathi_disclaimer_accepted', 'true');
    setIsOpen(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="max-w-lg w-full rounded-3xl p-6 md:p-8 border-4 shadow-2xl transition-colors
        theme-warm:bg-white theme-warm:border-brand-600 theme-warm:text-slate-900
        theme-dark:bg-[#161F30] theme-dark:border-emerald-500 theme-dark:text-white
        theme-contrast:bg-black theme-contrast:border-[#FFE600] theme-contrast:text-[#FFE600]"
      >
        <div className="flex items-center space-x-4 mb-5">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-amber-500/20 text-amber-500">
            <ShieldAlert className="w-9 h-9 stroke-[2.5]" />
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-black">
              {t('disclaimerModalTitle')}
            </h2>
            <p className="text-sm font-bold opacity-80">
              DawaiSathi • दवाई साथी
            </p>
          </div>
        </div>

        <div className="space-y-4 mb-6 text-base md:text-lg leading-relaxed font-medium">
          <p className="p-4 rounded-2xl border-2
            theme-warm:bg-amber-50 theme-warm:border-amber-200 theme-warm:text-amber-950
            theme-dark:bg-amber-950/40 theme-dark:border-amber-800 theme-dark:text-amber-200
            theme-contrast:bg-black theme-contrast:border-[#FFE600] theme-contrast:text-[#FFE600]"
          >
            {t('disclaimerModalText')}
          </p>
          <ul className="list-disc pl-6 space-y-2 text-sm md:text-base opacity-90">
            <li>{t('disclaimerPoint1')}</li>
            <li>{t('disclaimerPoint2')}</li>
            <li>{t('disclaimerPoint3')}</li>
          </ul>
        </div>

        <button
          onClick={handleAccept}
          className="w-full min-h-[58px] py-4 px-6 rounded-2xl font-black text-lg md:text-xl flex items-center justify-center space-x-3 shadow-lg transition-transform active:scale-95 touch-target
            theme-warm:bg-brand-600 theme-warm:text-white theme-warm:hover:bg-brand-700
            theme-dark:bg-emerald-500 theme-dark:text-slate-950 theme-dark:hover:bg-emerald-400
            theme-contrast:bg-[#FFE600] theme-contrast:text-black theme-contrast:hover:bg-yellow-300"
        >
          <CheckCircle2 className="w-6 h-6 stroke-[3]" />
          <span>{t('disclaimerAcknowledge')}</span>
        </button>
      </div>
    </div>
  );
}
