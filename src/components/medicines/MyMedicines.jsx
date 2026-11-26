import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useMedicines } from '../../context/MedicinesContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import { playReminderChime, playSuccessChime } from '../../utils/audioAlert';
import { speakText } from '../../utils/speechUtils';
import { Clock, Plus, CheckCircle2, AlertTriangle, ShieldCheck, Trash2, Sun, Sunset, Moon, Sunrise, BellRing, X, Award, Flame, Smile, Volume2 } from 'lucide-react';
import VoiceSearchInput from '../common/VoiceSearchInput';

export default function MyMedicines() {
  const { language, t } = useLanguage();
  const { medicines, addMedicine, removeMedicine, toggleTaken, interactionAlerts } = useMedicines();
  const { triggerHaptic } = useAccessibility();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [celebrationModal, setCelebrationModal] = useState(null); // { medName, timeStr }
  const [newMedName, setNewMedName] = useState('');
  const [newMedDosage, setNewMedDosage] = useState('1 tablet');
  const [newMedTiming, setNewMedTiming] = useState('morning');
  const [newMedFood, setNewMedFood] = useState('afterFood');
  const [newMedNotes, setNewMedNotes] = useState('');

  // Weekly streak tracker stored in localStorage
  const [streakDays, setStreakDays] = useState(() => {
    return parseInt(localStorage.getItem('dawaisathi_streak') || '5', 10);
  });

  const slots = [
    {
      id: 'morning',
      label: t('morning'),
      time: '8:00 AM',
      approxHour: 8,
      icon: Sunrise,
      gradient: 'from-amber-500/15 via-orange-500/5 to-transparent',
      borderColor: 'border-amber-400'
    },
    {
      id: 'afternoon',
      label: t('afternoon'),
      time: '1:00 PM',
      approxHour: 13,
      icon: Sun,
      gradient: 'from-sky-500/15 via-amber-500/5 to-transparent',
      borderColor: 'border-sky-400'
    },
    {
      id: 'evening',
      label: t('evening'),
      time: '6:00 PM',
      approxHour: 18,
      icon: Sunset,
      gradient: 'from-orange-500/15 via-rose-500/5 to-transparent',
      borderColor: 'border-orange-400'
    },
    {
      id: 'night',
      label: t('night'),
      time: '9:00 PM',
      approxHour: 21,
      icon: Moon,
      gradient: 'from-indigo-500/15 via-purple-500/5 to-transparent',
      borderColor: 'border-indigo-400'
    }
  ];

  // Calculate daily progress stats
  const totalMeds = medicines.length;
  const takenMeds = medicines.filter(m => m.taken).length;
  const progressPercent = totalMeds > 0 ? Math.round((takenMeds / totalMeds) * 100) : 0;

  // Determine current hour of day to flag overdue slots
  const currentHour = new Date().getHours();

  const handleTakeDose = (med) => {
    triggerHaptic([35, 60, 35]);
    toggleTaken(med.id);

    // If wasn't taken, show friendly celebration
    if (!med.taken) {
      setCelebrationModal({
        medName: med.name,
        timeStr: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
      setTimeout(() => setCelebrationModal(null), 3000);
    }
  };

  const handleCreateMedicine = (e) => {
    e.preventDefault();
    if (!newMedName.trim()) return;

    triggerHaptic(25);
    addMedicine({
      name: newMedName.trim(),
      dosage: newMedDosage,
      timing: newMedTiming,
      foodTiming: newMedFood,
      notes: newMedNotes.trim()
    });

    setNewMedName('');
    setNewMedNotes('');
    setIsAddModalOpen(false);
  };

  const speakSlotReminder = (slot) => {
    triggerHaptic(20);
    const isHi = language === 'hi';
    const text = isHi
      ? `${slot.label} की दवाई लेने का समय हो गया है। कृपया समय पर दवाई लें।`
      : `Time for your ${slot.label} medicine. Please remember to take your dose.`;
    speakText(text, language);
  };

  const getFoodTimingBadge = (foodTiming) => {
    switch (foodTiming) {
      case 'beforeFood':
        return { label: t('beforeFood'), color: 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200' };
      case 'afterFood':
        return { label: t('afterFood'), color: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200' };
      case 'withFood':
        return { label: t('withFood'), color: 'bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-200' };
      default:
        return { label: foodTiming, color: 'bg-slate-100 text-slate-800' };
    }
  };

  return (
    <div className="space-y-6 pb-24 animate-fade-in">
      {/* Top Header with Progress Ring & Streak */}
      <div className="rounded-3xl p-6 border-3 shadow-md transition-colors
        theme-warm:bg-white theme-warm:border-slate-300
        theme-dark:bg-[#161F30] theme-dark:border-slate-700
        theme-contrast:bg-black theme-contrast:border-[#FFE600]"
      >
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center space-x-4">
            {/* SVG Circular Progress Ring */}
            <div className="relative w-20 h-20 shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-slate-200 dark:text-slate-700 stroke-current"
                  strokeWidth="3.5"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-brand-600 dark:text-emerald-400 theme-contrast:text-[#FFE600] stroke-current transition-all duration-700 ease-out"
                  strokeDasharray={`${progressPercent}, 100`}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center font-black text-base">
                {progressPercent}%
              </div>
            </div>

            {/* Title & Stats */}
            <div>
              <h2 className="text-2xl md:text-3xl font-black">
                {t('myMedicinesTitle')}
              </h2>
              <p className="text-base md:text-lg font-bold opacity-85">
                {takenMeds} / {totalMeds} {t('medsTakenCount')}
              </p>
            </div>
          </div>

          {/* Streak Badge & Actions */}
          <div className="flex flex-wrap items-center gap-2 self-stretch sm:self-auto justify-end">
            {/* Streak Badge */}
            <div className="px-3.5 py-2 rounded-2xl border-2 border-amber-400 bg-amber-50 dark:bg-amber-950/40 text-amber-950 dark:text-amber-200 flex items-center space-x-2 font-black text-sm md:text-base shadow-sm">
              <Flame className="w-6 h-6 text-orange-500 fill-current animate-pulse" />
              <span>{streakDays} {t('streakDays')}</span>
            </div>

            {/* Add Medicine Button */}
            <button
              onClick={() => {
                triggerHaptic(20);
                setIsAddModalOpen(true);
              }}
              className="min-h-[52px] px-5 py-2.5 rounded-2xl font-black text-base flex items-center space-x-2 shadow-md active:scale-95 touch-target
                theme-warm:bg-brand-600 theme-warm:text-white theme-warm:hover:bg-brand-700
                theme-dark:bg-emerald-500 theme-dark:text-slate-950 theme-dark:hover:bg-emerald-400
                theme-contrast:bg-[#FFE600] theme-contrast:text-black"
            >
              <Plus className="w-6 h-6 stroke-[3]" />
              <span>{t('addMedicineButton')}</span>
            </button>
          </div>
        </div>

        {/* 100% Celebration Banner */}
        {totalMeds > 0 && takenMeds === totalMeds && (
          <div className="mt-4 p-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black text-base md:text-lg text-center flex items-center justify-center space-x-2 animate-celebrate shadow-lg">
            <Award className="w-7 h-7 stroke-[2.5]" />
            <span>{t('allDoneCelebration')}</span>
          </div>
        )}
      </div>

      {/* ⚠️ INTERACTION CHECK BANNER */}
      {interactionAlerts.length > 0 ? (
        <div className="rounded-3xl p-5 border-4 border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-950 dark:text-amber-200 space-y-3">
          <div className="flex items-center space-x-2.5 font-black text-xl text-amber-700 dark:text-amber-400">
            <AlertTriangle className="w-7 h-7 stroke-[2.5] shrink-0" />
            <span>{t('interactionAlertTitle')}</span>
          </div>
          <p className="text-base md:text-lg font-bold">
            {t('interactionWarningAdvice')}
          </p>
          <div className="space-y-2 mt-2">
            {interactionAlerts.map((alert, idx) => (
              <div key={idx} className="p-3 rounded-2xl border-2 border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-900 text-sm md:text-base font-bold">
                ⚠️ {language === 'hi' ? alert.warning_hi : alert.warning_en}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-3xl p-4 border-2 border-emerald-500/50 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200 flex items-center space-x-3 text-base md:text-lg font-bold">
          <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0 stroke-[2.5]" />
          <span>{t('noInteractions')}</span>
        </div>
      )}

      {/* Sun-to-Moon Visual Timeline Slots */}
      <div className="space-y-6">
        {slots.map((slot) => {
          const SlotIcon = slot.icon;
          const slotMedicines = medicines.filter(m => m.timing === slot.id);
          const hasUntaken = slotMedicines.some(m => !m.taken);
          // Highlight overdue if current hour is past slot hour and medicines are untaken
          const isOverdue = hasUntaken && currentHour > (slot.approxHour + 2);

          return (
            <div
              key={slot.id}
              className={`rounded-3xl p-5 md:p-6 border-3 shadow-md transition-all duration-300 space-y-4 bg-gradient-to-r ${slot.gradient}
                ${
                  isOverdue
                    ? 'border-amber-500 ring-4 ring-amber-400/30 animate-pulse'
                    : `theme-warm:border-slate-300 theme-dark:border-slate-700 theme-contrast:border-[#FFE600]`
                }
                theme-warm:bg-white theme-dark:bg-[#161F30] theme-contrast:bg-black`}
            >
              {/* Slot Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b-2 gap-2 theme-warm:border-slate-200 theme-dark:border-slate-800 theme-contrast:border-[#FFE600]">
                <div className="flex items-center space-x-3">
                  <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/10">
                    <SlotIcon className="w-8 h-8 stroke-[2.5]" />
                  </div>
                  <div>
                    <h3 className="text-xl md:text-2xl font-black">
                      {slot.label}
                    </h3>
                    <p className="text-xs md:text-sm font-bold opacity-75">
                      Approx. {slot.time}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  {/* Overdue Alert Voice Button */}
                  {isOverdue && (
                    <button
                      onClick={() => speakSlotReminder(slot)}
                      className="px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-black text-xs md:text-sm flex items-center space-x-1.5 shadow-sm active:scale-95 touch-target"
                      title={t('remindMeVoice')}
                    >
                      <Volume2 className="w-4 h-4 stroke-[3]" />
                      <span>{t('overdueAlert')}</span>
                    </button>
                  )}

                  <span className="text-xs md:text-sm font-bold px-3 py-1.5 rounded-xl bg-black/5 dark:bg-white/10">
                    {slotMedicines.length} {language === 'hi' ? 'दवाएं' : 'medicines'}
                  </span>
                </div>
              </div>

              {/* Medicines in this slot */}
              {slotMedicines.length > 0 ? (
                <div className="space-y-3">
                  {slotMedicines.map((med) => {
                    const foodBadge = getFoodTimingBadge(med.foodTiming);

                    return (
                      <div
                        key={med.id}
                        className={`p-4 md:p-5 rounded-2xl border-3 transition-all duration-300 flex flex-col md:flex-row md:items-center justify-between gap-4 card-hover-lift
                          ${
                            med.taken
                              ? 'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/40 opacity-95 shadow-sm'
                              : 'theme-warm:bg-slate-50 theme-warm:border-slate-200 theme-dark:bg-slate-900 theme-dark:border-slate-800 theme-contrast:border-[#FFE600] theme-contrast:bg-black'
                          }`}
                      >
                        {/* Medicine Details */}
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-lg md:text-2xl font-black tracking-tight">
                              {med.name}
                            </span>
                            <span className={`px-2.5 py-0.5 rounded-xl text-xs font-black ${foodBadge.color}`}>
                              {foodBadge.label}
                            </span>
                            <span className="text-xs md:text-sm font-bold px-2 py-0.5 rounded-lg bg-black/10 dark:bg-white/10">
                              {med.dosage || '1 tablet'}
                            </span>
                          </div>

                          {med.notes && (
                            <p className="text-xs md:text-sm font-medium opacity-80">
                              {med.notes}
                            </p>
                          )}

                          {med.taken && (
                            <p className="text-xs md:text-sm font-black text-emerald-700 dark:text-emerald-300 flex items-center space-x-1">
                              <span>✓ {t('takenAt')} {med.takenAt}</span>
                            </p>
                          )}
                        </div>

                        {/* Actions: Big Animated TAKEN Button + Delete */}
                        <div className="flex items-center space-x-3 shrink-0">
                          {/* Giant 58px+ Touch Target Taken Button with smooth checkmark and fill */}
                          <button
                            onClick={() => handleTakeDose(med)}
                            className={`min-h-[58px] px-6 py-3 rounded-2xl font-black text-base md:text-lg flex items-center justify-center space-x-2.5 shadow-md active:scale-95 touch-target transition-all duration-300
                              ${
                                med.taken
                                  ? 'bg-emerald-600 text-white hover:bg-emerald-700 ring-2 ring-emerald-500/50'
                                  : `theme-warm:bg-brand-600 theme-warm:text-white theme-warm:hover:bg-brand-700
                                     theme-dark:bg-emerald-500 theme-dark:text-slate-950 theme-dark:hover:bg-emerald-400
                                     theme-contrast:bg-[#FFE600] theme-contrast:text-black`
                              }`}
                          >
                            <CheckCircle2 className={`w-6 h-6 stroke-[3] transition-transform duration-300 ${med.taken ? 'scale-110 text-white' : ''}`} />
                            <span>
                              {med.taken
                                ? (language === 'hi' ? 'खा ली (पूर्ण) ✓' : 'Taken ✓')
                                : t('markAsTaken')}
                            </span>
                          </button>

                          {/* Delete button */}
                          <button
                            onClick={() => {
                              triggerHaptic(20);
                              removeMedicine(med.id);
                            }}
                            className="p-3 min-w-[50px] min-h-[58px] rounded-2xl border-2 border-red-300 dark:border-red-900 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center justify-center touch-target"
                            aria-label={t('deleteMedicine')}
                            title={t('deleteMedicine')}
                          >
                            <Trash2 className="w-5 h-5 stroke-[2.5]" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm md:text-base font-semibold opacity-60 italic py-2">
                  {t('noMedsInSlot')}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* 🎉 Friendly Dose Celebration Popup (Confetti + Warm Smiley) */}
      {celebrationModal && (
        <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center p-4">
          <div className="p-6 rounded-3xl bg-slate-950/90 text-white border-4 border-emerald-400 shadow-2xl flex flex-col items-center space-y-2 animate-celebrate text-center max-w-sm">
            <span className="text-5xl animate-bounce">😊🎉</span>
            <h4 className="text-2xl font-black text-emerald-400">
              {language === 'hi' ? 'शाबाश! बहुत अच्छे!' : 'Well Done!'}
            </h4>
            <p className="text-base font-bold">
              {celebrationModal.medName}
            </p>
            <p className="text-xs opacity-80">
              {t('takenAt')} {celebrationModal.timeStr}
            </p>
          </div>
        </div>
      )}

      {/* Add Medicine Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="max-w-lg w-full rounded-3xl p-6 md:p-8 border-4 shadow-2xl max-h-[90vh] overflow-y-auto space-y-5
            theme-warm:bg-white theme-warm:border-brand-600 theme-warm:text-slate-900
            theme-dark:bg-[#161F30] theme-dark:border-emerald-500 theme-dark:text-white
            theme-contrast:bg-black theme-contrast:border-[#FFE600] theme-contrast:text-[#FFE600]"
          >
            <div className="flex items-center justify-between pb-3 border-b-2 theme-warm:border-slate-200 theme-dark:border-slate-800 theme-contrast:border-[#FFE600]">
              <h3 className="text-2xl font-black">
                {t('addModalTitle')}
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-2 min-w-[44px] min-h-[44px] rounded-xl border flex items-center justify-center touch-target"
              >
                <X className="w-6 h-6 stroke-[3]" />
              </button>
            </div>

            <form onSubmit={handleCreateMedicine} className="space-y-4">
              {/* Medicine Name with Voice Search */}
              <div>
                <label className="block text-base font-bold mb-1">
                  {t('medicineNameLabel')} *
                </label>
                <VoiceSearchInput
                  value={newMedName}
                  onChange={setNewMedName}
                  onClear={() => setNewMedName('')}
                  placeholder={t('medicineNamePlaceholder')}
                />
              </div>

              {/* Dosage */}
              <div>
                <label className="block text-base font-bold mb-1">
                  {t('dosageLabel')}
                </label>
                <input
                  type="text"
                  value={newMedDosage}
                  onChange={(e) => setNewMedDosage(e.target.value)}
                  placeholder="1 tablet, 5ml..."
                  className="w-full min-h-[56px] px-4 py-3 rounded-2xl border-2 text-lg font-bold
                    theme-warm:bg-white theme-warm:border-slate-300
                    theme-dark:bg-slate-900 theme-dark:border-slate-700
                    theme-contrast:bg-black theme-contrast:border-[#FFE600]"
                />
              </div>

              {/* Time of Day */}
              <div>
                <label className="block text-base font-bold mb-1">
                  {t('timingLabel')}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {slots.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setNewMedTiming(s.id)}
                      className={`min-h-[52px] py-2 px-3 rounded-2xl border-2 font-bold text-sm md:text-base flex items-center justify-center space-x-1.5 touch-target active:scale-95
                        ${
                          newMedTiming === s.id
                            ? 'bg-brand-600 text-white border-brand-700 shadow-md'
                            : 'opacity-70 hover:opacity-100 theme-warm:border-slate-300 theme-dark:border-slate-700 theme-contrast:border-[#FFE600]'
                        }`}
                    >
                      <span>{s.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Food Instruction */}
              <div>
                <label className="block text-base font-bold mb-1">
                  {t('foodTimingLabel')}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'beforeFood', label: t('beforeFood') },
                    { id: 'afterFood', label: t('afterFood') },
                    { id: 'withFood', label: t('withFood') }
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setNewMedFood(f.id)}
                      className={`min-h-[52px] py-2 px-2 rounded-2xl border-2 font-bold text-xs md:text-sm flex items-center justify-center text-center touch-target active:scale-95
                        ${
                          newMedFood === f.id
                            ? 'bg-brand-600 text-white border-brand-700 shadow-md'
                            : 'opacity-70 hover:opacity-100 theme-warm:border-slate-300 theme-dark:border-slate-700 theme-contrast:border-[#FFE600]'
                        }`}
                    >
                      <span>{f.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-base font-bold mb-1">
                  {t('notesLabel')}
                </label>
                <input
                  type="text"
                  value={newMedNotes}
                  onChange={(e) => setNewMedNotes(e.target.value)}
                  placeholder={t('notesPlaceholder')}
                  className="w-full min-h-[56px] px-4 py-3 rounded-2xl border-2 text-base font-semibold
                    theme-warm:bg-white theme-warm:border-slate-300
                    theme-dark:bg-slate-900 theme-dark:border-slate-700
                    theme-contrast:bg-black theme-contrast:border-[#FFE600]"
                />
              </div>

              {/* Action buttons */}
              <div className="grid grid-cols-2 gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="min-h-[56px] py-3 px-4 rounded-2xl border-2 font-bold text-base touch-target"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  disabled={!newMedName.trim()}
                  className="min-h-[56px] py-3 px-4 rounded-2xl font-black text-lg shadow-md active:scale-95 disabled:opacity-40 touch-target
                    theme-warm:bg-brand-600 theme-warm:text-white
                    theme-dark:bg-emerald-500 theme-dark:text-slate-950
                    theme-contrast:bg-[#FFE600] theme-contrast:text-black"
                >
                  {t('save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
