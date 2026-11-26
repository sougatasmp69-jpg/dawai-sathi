import React, { useState, useMemo } from 'react';
import database from '../../data/medicineDatabase.json';
import { useLanguage } from '../../context/LanguageContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import VoiceSearchInput from '../common/VoiceSearchInput';
import ReadAloudButton from '../common/ReadAloudButton';
import { AlertOctagon, ChevronDown, ChevronUp, ChevronRight, X, HeartPulse, Pill, Home, Sparkles } from 'lucide-react';

export default function ConditionGuide() {
  const { language, t } = useLanguage();
  const { triggerHaptic } = useAccessibility();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBodyPart, setSelectedBodyPart] = useState('all');
  const [selectedCondition, setSelectedCondition] = useState(null);

  // Accordion open/close states inside modal
  const [openSection, setOpenSection] = useState({
    redFlags: true,
    medicines: true,
    homeCare: true
  });

  const conditions = database.conditions || [];
  const allMedicines = database.medicines || [];

  const bodyParts = [
    { id: 'all', label: t('allBodyParts'), icon: '🌟' },
    { id: 'head', label: t('headAndEyes'), icon: '🧠' },
    { id: 'chest', label: t('chestAndThroat'), icon: '🫁' },
    { id: 'stomach', label: t('stomachAndDigestion'), icon: '🥣' },
    { id: 'joints', label: t('jointsAndBack'), icon: '🦴' },
    { id: 'body', label: t('wholeBody'), icon: '🌡️' }
  ];

  // Filtered conditions by body part and search query
  const filteredConditions = useMemo(() => {
    let result = conditions;

    if (selectedBodyPart !== 'all') {
      result = result.filter(c => c.body_part === selectedBodyPart);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(c =>
        c.name_en.toLowerCase().includes(q) ||
        c.name_hi.includes(q) ||
        c.summary_en.toLowerCase().includes(q) ||
        c.summary_hi.includes(q)
      );
    }

    return result;
  }, [conditions, selectedBodyPart, searchQuery]);

  const toggleAccordion = (key) => {
    triggerHaptic(15);
    setOpenSection(prev => ({ ...prev, [key]: !prev[key] }));
  };

  // Compile speech for condition details
  const getConditionSpeechText = (c) => {
    if (!c) return '';
    const isHi = language === 'hi';
    const name = isHi ? c.name_hi : c.name_en;
    const summary = isHi ? c.summary_hi : c.summary_en;
    const redFlags = isHi ? c.red_flags_hi.join('. ') : c.red_flags_en.join('. ');
    const homeCare = isHi ? c.home_care_hi.join('. ') : c.home_care_en.join('. ');
    return `${name}. ${summary}. ${t('redFlagsTitle')}: ${redFlags}. ${t('homeCareTips')}: ${homeCare}. ${t('confirmWithDoctor')}.`;
  };

  return (
    <div className="space-y-6 pb-24 animate-fade-in">
      {/* Search Bar Header */}
      <div className="rounded-3xl p-6 border-3 shadow-sm transition-colors
        theme-warm:bg-white theme-warm:border-slate-300
        theme-dark:bg-[#161F30] theme-dark:border-slate-700
        theme-contrast:bg-black theme-contrast:border-[#FFE600]"
      >
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-3 rounded-2xl bg-blue-500/20 text-blue-600 dark:text-blue-400 theme-contrast:text-[#FFE600]">
            <HeartPulse className="w-8 h-8 stroke-[2.5]" />
          </div>
          <div>
            <h2 className="text-2xl md:text-3xl font-black">
              {t('allConditions')}
            </h2>
            <p className="text-sm md:text-base font-semibold opacity-80">
              {t('selectConditionHint')}
            </p>
          </div>
        </div>

        <VoiceSearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          onClear={() => setSearchQuery('')}
        />

        {/* 🌟 Friendly Body-Part Selector Step ("Where are you feeling discomfort?") */}
        <div className="mt-5 pt-4 border-t-2 theme-warm:border-slate-200 theme-dark:border-slate-800 theme-contrast:border-[#FFE600]">
          <label className="block text-sm md:text-base font-black opacity-90 mb-2">
            📍 {t('feelingStepTitle')}
          </label>
          <div className="flex flex-wrap gap-2">
            {bodyParts.map((bp) => {
              const isSelected = selectedBodyPart === bp.id;
              return (
                <button
                  key={bp.id}
                  onClick={() => {
                    triggerHaptic(20);
                    setSelectedBodyPart(bp.id);
                  }}
                  className={`min-h-[50px] px-3.5 py-2 rounded-2xl border-2 font-black text-sm md:text-base flex items-center space-x-1.5 transition-all touch-target active:scale-95
                    ${
                      isSelected
                        ? 'bg-brand-600 text-white border-brand-700 shadow-md ring-2 ring-brand-500/30'
                        : `theme-warm:bg-slate-100 theme-warm:border-slate-300 theme-warm:hover:bg-slate-200
                           theme-dark:bg-slate-800 theme-dark:border-slate-700 theme-dark:text-white
                           theme-contrast:bg-black theme-contrast:border-[#FFE600]/60 theme-contrast:text-[#FFE600]`
                    }`}
                >
                  <span className="text-lg">{bp.icon}</span>
                  <span>{bp.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Grid of Large Animated Condition Cards (Grow on hover/tap) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {filteredConditions.map((condition) => {
          const name = language === 'hi' ? condition.name_hi : condition.name_en;
          const summary = language === 'hi' ? condition.summary_hi : condition.summary_en;
          const isSelected = selectedCondition?.id === condition.id;

          return (
            <button
              key={condition.id}
              onClick={() => {
                triggerHaptic(25);
                setSelectedCondition(condition);
              }}
              className={`p-5 rounded-3xl border-3 text-left transition-all duration-200 active:scale-95 flex flex-col justify-between shadow-sm touch-target card-hover-lift
                ${
                  isSelected
                    ? 'border-brand-600 bg-brand-50/70 dark:bg-emerald-950/40 ring-4 ring-brand-500/30'
                    : `theme-warm:bg-white theme-warm:border-slate-300 theme-warm:hover:border-brand-500 theme-warm:hover:bg-slate-50
                       theme-dark:bg-[#161F30] theme-dark:border-slate-700 theme-dark:hover:border-emerald-500
                       theme-contrast:bg-black theme-contrast:border-[#FFE600]/70 theme-contrast:hover:border-[#FFE600]`
                }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-3xl p-1">{condition.icon}</span>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-xl bg-black/5 dark:bg-white/10 opacity-80">
                    {language === 'hi' ? condition.name_en : condition.name_hi}
                  </span>
                </div>
                <h3 className="text-xl md:text-2xl font-black tracking-tight leading-tight mb-1">
                  {name}
                </h3>
                <p className="text-xs md:text-sm font-medium opacity-80 line-clamp-2">
                  {summary}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t flex items-center justify-between text-xs md:text-sm font-bold opacity-85 theme-warm:border-slate-200 theme-dark:border-slate-800 theme-contrast:border-[#FFE600]">
                <span>{t('tapForDetails')}</span>
                <ChevronRight className="w-5 h-5 stroke-[2.5]" />
              </div>
            </button>
          );
        })}
      </div>

      {filteredConditions.length === 0 && (
        <div className="p-8 text-center rounded-3xl border-2 border-dashed theme-warm:border-slate-300 theme-dark:border-slate-700">
          <p className="text-lg md:text-xl font-bold opacity-80">
            {language === 'hi'
              ? 'इस श्रेणी में कोई बीमारी नहीं मिली। कृपया "सभी" चुनें या दूसरा नाम खोजें।'
              : 'No conditions found for this filter. Try selecting "All" or typing in the search box.'}
          </p>
        </div>
      )}

      {/* Selected Condition Detail Modal with Smooth Accordions & Pulsing Red-Flag Box */}
      {selectedCondition && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
          <div className="max-w-2xl w-full my-auto rounded-3xl p-6 md:p-8 border-4 shadow-2xl max-h-[92vh] overflow-y-auto space-y-5
            theme-warm:bg-white theme-warm:border-brand-600 theme-warm:text-slate-900
            theme-dark:bg-[#161F30] theme-dark:border-emerald-500 theme-dark:text-white
            theme-contrast:bg-black theme-contrast:border-[#FFE600] theme-contrast:text-[#FFE600]"
          >
            {/* Header of Modal */}
            <div className="flex items-start justify-between gap-4 pb-3 border-b-2 theme-warm:border-slate-200 theme-dark:border-slate-800 theme-contrast:border-[#FFE600]">
              <div className="flex items-center space-x-3">
                <span className="text-4xl">{selectedCondition.icon}</span>
                <div>
                  <h3 className="text-2xl md:text-3xl font-black">
                    {language === 'hi' ? selectedCondition.name_hi : selectedCondition.name_en}
                  </h3>
                  <p className="text-sm md:text-base font-bold opacity-75">
                    {language === 'hi' ? selectedCondition.name_en : selectedCondition.name_hi}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <ReadAloudButton
                  textToRead={getConditionSpeechText(selectedCondition)}
                />
                <button
                  onClick={() => {
                    triggerHaptic(20);
                    setSelectedCondition(null);
                  }}
                  className="p-2.5 min-w-[48px] min-h-[48px] rounded-2xl border-2 hover:bg-black/10 dark:hover:bg-white/10 flex items-center justify-center touch-target"
                  aria-label="Close details"
                >
                  <X className="w-6 h-6 stroke-[3]" />
                </button>
              </div>
            </div>

            {/* Condition Overview */}
            <p className="text-base md:text-lg font-medium leading-relaxed p-4 rounded-2xl theme-warm:bg-slate-100 theme-dark:bg-slate-900 theme-contrast:border-2 theme-contrast:border-[#FFE600]">
              {language === 'hi' ? selectedCondition.summary_hi : selectedCondition.summary_en}
            </p>

            {/* 1. 🚨 RED FLAG - SEE DOCTOR IMMEDIATELY IF... (Pulsing Red Border) */}
            <div className="p-5 rounded-2xl border-4 border-red-500 bg-red-50 dark:bg-red-950/40 text-red-950 dark:text-red-200 theme-contrast:border-[#FFE600] theme-contrast:bg-black theme-contrast:text-[#FFE600] space-y-3 animate-red-flag-glow shadow-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2.5 font-black text-lg md:text-xl text-red-700 dark:text-red-400 theme-contrast:text-[#FFE600]">
                  <AlertOctagon className="w-7 h-7 stroke-[2.5] shrink-0" />
                  <span>{t('redFlagsTitle')}</span>
                </div>
                <button
                  onClick={() => toggleAccordion('redFlags')}
                  className="p-1 min-w-[40px] flex items-center justify-center"
                >
                  {openSection.redFlags ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                </button>
              </div>

              {openSection.redFlags && (
                <ul className="list-disc pl-6 space-y-1.5 text-base md:text-lg font-black animate-reveal-1">
                  {(language === 'hi' ? selectedCondition.red_flags_hi : selectedCondition.red_flags_en).map((rf, idx) => (
                    <li key={idx}>{rf}</li>
                  ))}
                </ul>
              )}
            </div>

            {/* 2. 💊 Accordion: Commonly Used Medicines */}
            <div className="p-4 rounded-2xl border-2 theme-warm:bg-slate-50 theme-warm:border-slate-300 theme-dark:bg-slate-900 theme-dark:border-slate-800 theme-contrast:border-[#FFE600] theme-contrast:bg-black">
              <div
                onClick={() => toggleAccordion('medicines')}
                className="flex items-center justify-between cursor-pointer select-none"
              >
                <div className="flex items-center space-x-2 font-black text-lg md:text-xl">
                  <Pill className="w-6 h-6 text-brand-600 dark:text-emerald-400 theme-contrast:text-[#FFE600]" />
                  <span>{t('commonlyUsedMedicines')}</span>
                </div>
                <button className="p-1 min-w-[40px] flex items-center justify-center">
                  {openSection.medicines ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                </button>
              </div>

              {openSection.medicines && (
                <div className="space-y-3 mt-3 pt-3 border-t theme-warm:border-slate-200 theme-dark:border-slate-800 theme-contrast:border-[#FFE600] animate-reveal-2">
                  {selectedCondition.medicine_classes?.map((cls, idx) => (
                    <div key={idx} className="space-y-2">
                      <h4 className="font-bold text-sm md:text-base opacity-85">
                        {language === 'hi' ? cls.class_name_hi : cls.class_name_en}
                      </h4>

                      <div className="space-y-2">
                        {cls.medicines?.map((medId) => {
                          const med = allMedicines.find(m => m.id === medId);
                          if (!med) return null;

                          return (
                            <div key={med.id} className="p-3.5 rounded-xl border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 theme-warm:bg-white theme-dark:bg-slate-800 theme-contrast:bg-black theme-contrast:border-[#FFE600]/60">
                              <div>
                                <div className="flex items-center space-x-2">
                                  <span className="font-black text-base md:text-lg">{med.name}</span>
                                  <span className={`px-2 py-0.5 rounded-lg text-xs font-black
                                    ${med.prescriptionRequired ? 'bg-red-600 text-white' : 'bg-emerald-600 text-white'}`}
                                  >
                                    {med.prescriptionRequired ? t('prescriptionRequired') : t('overTheCounter')}
                                  </span>
                                </div>
                                <p className="text-xs md:text-sm font-semibold opacity-75">
                                  {med.genericName} • {med.strength}
                                </p>
                                <p className="text-xs md:text-sm font-medium mt-1">
                                  {language === 'hi' ? med.howToTake_hi : med.howToTake_en}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                  <p className="text-xs md:text-sm font-bold opacity-75 italic text-center pt-1">
                    {t('confirmWithDoctor')}
                  </p>
                </div>
              )}
            </div>

            {/* 3. 🍵 Accordion: Safe Home Care Tips */}
            <div className="p-4 rounded-2xl border-2 theme-warm:bg-emerald-50/70 theme-warm:border-emerald-300 theme-dark:bg-emerald-950/30 theme-dark:border-emerald-800 theme-contrast:border-[#FFE600] theme-contrast:bg-black">
              <div
                onClick={() => toggleAccordion('homeCare')}
                className="flex items-center justify-between cursor-pointer select-none"
              >
                <div className="flex items-center space-x-2 font-black text-lg md:text-xl text-emerald-800 dark:text-emerald-300 theme-contrast:text-[#FFE600]">
                  <Home className="w-6 h-6 stroke-[2.5]" />
                  <span>{t('homeCareTips')}</span>
                </div>
                <button className="p-1 min-w-[40px] flex items-center justify-center">
                  {openSection.homeCare ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                </button>
              </div>

              {openSection.homeCare && (
                <ul className="list-disc pl-6 space-y-1.5 text-base md:text-lg font-medium mt-3 pt-3 border-t border-emerald-200 dark:border-emerald-900 theme-contrast:border-[#FFE600] animate-reveal-3">
                  {(language === 'hi' ? selectedCondition.home_care_hi : selectedCondition.home_care_en).map((tip, idx) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ul>
              )}
            </div>

            {/* Close Button */}
            <button
              onClick={() => {
                triggerHaptic(20);
                setSelectedCondition(null);
              }}
              className="w-full min-h-[58px] py-4 px-6 rounded-2xl font-black text-lg shadow-md active:scale-95 touch-target
                theme-warm:bg-brand-600 theme-warm:text-white
                theme-dark:bg-emerald-500 theme-dark:text-slate-950
                theme-contrast:bg-[#FFE600] theme-contrast:text-black"
            >
              {t('close')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
