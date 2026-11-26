import React from 'react';
import { Camera, BookOpen, Clock, AlertTriangle } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import DawaiSathiLogo from './DawaiSathiLogo';

export default function HomeScreen({ onNavigate }) {
  const { t, language } = useLanguage();
  const { triggerHaptic, calmMode } = useAccessibility();

  // Time-based greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return { text: t('greetingMorning'), emoji: '🌅' };
    if (hour >= 12 && hour < 17) return { text: t('greetingAfternoon'), emoji: '☀️' };
    if (hour >= 17 && hour < 21) return { text: t('greetingEvening'), emoji: '🌇' };
    return { text: t('greetingNight'), emoji: '🌙' };
  };

  const greeting = getGreeting();

  const cards = [
    {
      id: 'scan',
      icon: Camera,
      title: t('navScan'),
      desc: language === 'hi' ? 'दवाई का पत्ता कैमरे के सामने रखें' : 'Hold your medicine strip in front of the camera',
      color: 'bg-brand-500',
      border: 'border-brand-500',
      iconBg: 'bg-brand-500/15',
      iconColor: 'text-brand-600 dark:text-brand-400',
    },
    {
      id: 'conditions',
      icon: BookOpen,
      title: t('navConditions'),
      desc: language === 'hi' ? 'बीमारियों के बारे में जानें और घरेलू उपाय पाएं' : 'Learn about health problems and home remedies',
      color: 'bg-highlight-500',
      border: 'border-highlight-500',
      iconBg: 'bg-highlight-500/15',
      iconColor: 'text-highlight-600 dark:text-highlight-400',
    },
    {
      id: 'medicines',
      icon: Clock,
      title: t('navMedicines'),
      desc: language === 'hi' ? 'रोज की दवाइयों का हिसाब और याद दिलाना' : 'Track your daily pills and get reminders',
      color: 'bg-blue-500',
      border: 'border-blue-500',
      iconBg: 'bg-blue-500/15',
      iconColor: 'text-blue-600 dark:text-blue-400',
    },
    {
      id: 'emergency',
      icon: AlertTriangle,
      title: t('navEmergency'),
      desc: language === 'hi' ? 'एक ही बटन से 112 पर फोन करें' : 'Call 112 for help with one tap',
      color: 'bg-coral-500',
      border: 'border-coral-500',
      iconBg: 'bg-coral-500/15',
      iconColor: 'text-coral-600 dark:text-coral-400',
      isEmergency: true,
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Greeting + Logo */}
      <div className="text-center space-y-4 pt-2">
        <DawaiSathiLogo size={96} animate={calmMode ? '' : 'float'} className="mx-auto drop-shadow-lg" />

        <div>
          <div className="flex items-center justify-center space-x-2 mb-1">
            <span
              className={`text-3xl ${!calmMode ? 'inline-block animate-wave origin-[70%_70%]' : ''}`}
              role="img"
              aria-label="greeting"
            >
              {greeting.emoji}
            </span>
          </div>
          <h2 className="text-2xl md:text-3xl font-black leading-tight">
            {greeting.text}
          </h2>
          <p className="text-base md:text-lg font-semibold opacity-70 mt-1">
            {language === 'hi' ? 'आज आप क्या करना चाहेंगे?' : 'What would you like to do today?'}
          </p>
        </div>
      </div>

      {/* Four big action cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              onClick={() => {
                triggerHaptic(25);
                onNavigate(card.id);
              }}
              className={`relative overflow-hidden text-left w-full p-5 md:p-6 rounded-3xl border-3 shadow-sm
                transition-all duration-200 active:scale-[0.97] touch-target
                ${card.isEmergency
                  ? 'border-coral-500 theme-warm:bg-coral-50 theme-dark:bg-coral-500/10 theme-contrast:bg-black theme-contrast:border-coral-500'
                  : `theme-warm:bg-white theme-warm:${card.border} theme-dark:bg-slate-900 theme-dark:border-slate-700 theme-contrast:bg-black theme-contrast:border-[#FFE600]`
                }
                ${!calmMode ? 'hover:shadow-lg hover:-translate-y-1' : ''}
              `}
              style={{ animationDelay: `${idx * 80}ms` }}
            >
              {/* Ripple background */}
              <div className={`absolute top-0 right-0 w-24 h-24 rounded-full opacity-10 -translate-y-6 translate-x-6
                ${card.isEmergency ? 'bg-coral-500' : card.color}`}
              />

              <div className="relative z-10 flex items-start space-x-4">
                <div className={`w-14 h-14 shrink-0 rounded-2xl flex items-center justify-center ${card.iconBg}`}>
                  <Icon className={`w-7 h-7 stroke-[2.5] ${card.iconColor} ${card.isEmergency ? 'text-coral-600 dark:text-coral-400 theme-contrast:text-coral-500' : ''}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className={`text-xl md:text-2xl font-black leading-tight
                    ${card.isEmergency ? 'text-coral-700 dark:text-coral-400 theme-contrast:text-coral-500' : ''}`}
                  >
                    {card.title}
                  </h3>
                  <p className="text-sm md:text-base font-medium opacity-70 mt-1 leading-snug">
                    {card.desc}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Disclaimer */}
      <div className="text-center text-xs md:text-sm font-semibold opacity-60 px-4">
        <p>{t('confirmWithDoctor')}</p>
      </div>
    </div>
  );
}
