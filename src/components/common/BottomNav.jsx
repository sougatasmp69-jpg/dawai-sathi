import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { Home, Camera, BookOpen, Clock, AlertTriangle } from 'lucide-react';

export default function BottomNav({ activeTab, setActiveTab }) {
  const { t } = useLanguage();

  const tabs = [
    {
      id: 'home',
      label: t('navHome'),
      icon: Home
    },
    {
      id: 'scan',
      label: t('navScan'),
      icon: Camera
    },
    {
      id: 'conditions',
      label: t('navConditions'),
      icon: BookOpen
    },
    {
      id: 'medicines',
      label: t('navMedicines'),
      icon: Clock
    },
    {
      id: 'emergency',
      label: t('navEmergency'),
      icon: AlertTriangle,
      isEmergency: true
    }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t-4 shadow-2xl transition-colors duration-200
      theme-warm:bg-white theme-warm:border-slate-300
      theme-dark:bg-[#121826] theme-dark:border-slate-800
      theme-contrast:bg-black theme-contrast:border-[#FFE600]"
      aria-label="Bottom Navigation"
    >
      <div className="max-w-5xl mx-auto grid grid-cols-5 px-2 py-1.5 gap-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          let btnClass = '';
          if (tab.isEmergency) {
            btnClass = isActive
              ? 'bg-coral-500 text-white border-2 border-coral-600 shadow-md'
              : 'text-coral-600 dark:text-coral-400 theme-contrast:text-coral-500 hover:bg-coral-50 dark:hover:bg-coral-500/10';
          } else {
            btnClass = isActive
              ? 'theme-warm:bg-brand-500 theme-warm:text-white theme-dark:bg-brand-500 theme-dark:text-white theme-contrast:bg-[#FFE600] theme-contrast:text-black font-black shadow-md'
              : 'opacity-70 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/5';
          }

          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`min-h-[60px] py-2 px-1 flex flex-col items-center justify-center rounded-2xl transition-all duration-150 touch-target active:scale-95 ${btnClass}`}
            >
              <Icon className={`w-5 h-5 md:w-6 md:h-6 mb-0.5 stroke-[2.5] ${isActive ? 'scale-110' : ''}`} />
              <span className="text-[10px] md:text-xs font-bold tracking-tight text-center leading-tight">
                {tab.textLabel || tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
