import React, { useState } from 'react';
import Header from './components/common/Header';
import BottomNav from './components/common/BottomNav';
import HomeScreen from './components/common/HomeScreen';
import DisclaimerModal from './components/common/DisclaimerModal';
import WelcomeWalkthrough from './components/common/WelcomeWalkthrough';
import VoiceAssistant from './components/common/VoiceAssistant';
import MedicineScanner from './components/scanner/MedicineScanner';
import ConditionGuide from './components/conditions/ConditionGuide';
import MyMedicines from './components/medicines/MyMedicines';
import EmergencySection from './components/emergency/EmergencySection';
import { useLanguage } from './context/LanguageContext';
import { ShieldAlert } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [showWalkthrough, setShowWalkthrough] = useState(false);
  const { t } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-200">
      {/* First-launch legal consent modal */}
      <DisclaimerModal />

      {/* 3-Step Illustrated Helper Walkthrough */}
      <WelcomeWalkthrough
        forceOpen={showWalkthrough}
        onClose={() => setShowWalkthrough(false)}
      />

      {/* Global Accessibility Header */}
      <Header onOpenWalkthrough={() => setShowWalkthrough(true)} />

      {/* Main Tab Content Area with Smooth Page Transition */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 pt-5 pb-28">
        <div key={activeTab} className="animate-fade-in transition-all duration-300">
          {activeTab === 'home' && <HomeScreen onNavigate={setActiveTab} />}
          {activeTab === 'scan' && <MedicineScanner />}
          {activeTab === 'conditions' && <ConditionGuide />}
          {activeTab === 'medicines' && <MyMedicines />}
          {activeTab === 'emergency' && <EmergencySection />}
        </div>

        {/* Global Footer Legal Disclaimer & Care Note */}
        <footer className="mt-12 pt-6 pb-12 border-t-2 text-center text-xs md:text-sm font-semibold opacity-75 space-y-2
          theme-warm:border-slate-200 theme-dark:border-slate-800 theme-contrast:border-[#FFE600]"
        >
          <div className="flex items-center justify-center space-x-2 text-amber-600 dark:text-amber-400 theme-contrast:text-[#FFE600]">
            <ShieldAlert className="w-5 h-5" />
            <span className="font-bold">{t('confirmWithDoctor')}</span>
          </div>
          <p className="max-w-xl mx-auto leading-relaxed">
            {t('footerNotice')}
          </p>
          <p className="text-xs opacity-60">
            {t('footerLove')}
          </p>
        </footer>
      </main>

      {/* Floating Sathi Voice Assistant */}
      <VoiceAssistant onNavigateTab={(tab) => setActiveTab(tab)} />

      {/* 5-Item Large Touch Bottom Navigation */}
      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
}
