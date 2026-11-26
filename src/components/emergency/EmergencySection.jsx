import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { Phone, PhoneCall, AlertOctagon, Heart, UserPlus, Trash2, Edit2, ShieldAlert, CheckCircle2, X } from 'lucide-react';
import ReadAloudButton from '../common/ReadAloudButton';

const DEFAULT_CONTACTS = [
  {
    id: 'c-1',
    name: 'Ramesh (Son)',
    relation: 'Son',
    phone: '+919876543210'
  },
  {
    id: 'c-2',
    name: 'Dr. Sharma (Doctor)',
    relation: 'Doctor',
    phone: '+919811122333'
  }
];

export default function EmergencySection() {
  const { language, t } = useLanguage();

  const [contacts, setContacts] = useState(() => {
    const saved = localStorage.getItem('dawaisathi_emergency_contacts');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return DEFAULT_CONTACTS;
      }
    }
    return DEFAULT_CONTACTS;
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactRelation, setContactRelation] = useState('');

  useEffect(() => {
    localStorage.setItem('dawaisathi_emergency_contacts', JSON.stringify(contacts));
  }, [contacts]);

  const handleOpenAdd = () => {
    setEditingId(null);
    setContactName('');
    setContactPhone('');
    setContactRelation('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (c) => {
    setEditingId(c.id);
    setContactName(c.name);
    setContactPhone(c.phone);
    setContactRelation(c.relation || '');
    setIsModalOpen(true);
  };

  const handleSaveContact = (e) => {
    e.preventDefault();
    if (!contactName.trim() || !contactPhone.trim()) return;

    if (editingId) {
      setContacts(prev =>
        prev.map(c =>
          c.id === editingId
            ? { ...c, name: contactName.trim(), phone: contactPhone.trim(), relation: contactRelation.trim() }
            : c
        )
      );
    } else {
      const newContact = {
        id: `c-${Date.now()}`,
        name: contactName.trim(),
        phone: contactPhone.trim(),
        relation: contactRelation.trim()
      };
      setContacts(prev => [...prev, newContact]);
    }

    setIsModalOpen(false);
  };

  const handleDeleteContact = (id) => {
    setContacts(prev => prev.filter(c => c.id !== id));
  };

  // Compile full text for Read Aloud
  const emergencySpeech = `${t('emergencyTitle')}. ${t('emergencySubtitle')}. ${t('call112Now')}. ${t('warningSignsTitle')}: ${t('warningSign1')}. ${t('warningSign2')}. ${t('warningSign3')}. ${t('warningSign4')}.`;

  return (
    <div className="space-y-6 pb-24 animate-fade-in">
      {/* Top Banner with Read Aloud */}
      <div className="rounded-3xl p-6 border-4 border-red-600 bg-red-600 text-white shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 rounded-3xl bg-white/20 flex items-center justify-center shrink-0">
            <AlertOctagon className="w-10 h-10 stroke-[2.5]" />
          </div>
          <div>
            <h2 className="text-2xl md:text-4xl font-black tracking-tight">
              {t('emergencyTitle')}
            </h2>
            <p className="text-sm md:text-base font-bold opacity-90">
              {t('emergencySubtitle')}
            </p>
          </div>
        </div>

        <ReadAloudButton
          textToRead={emergencySpeech}
          className="bg-white text-slate-950 border-white hover:bg-slate-100 shrink-0"
        />
      </div>

      {/* 1-Tap SOS Call Buttons Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Call 112 Button */}
        <a
          href="tel:112"
          className="min-h-[78px] py-4 px-6 rounded-3xl font-black text-xl md:text-2xl flex items-center justify-center space-x-4 shadow-xl active:scale-95 touch-target bg-red-600 hover:bg-red-700 text-white text-center"
        >
          <PhoneCall className="w-8 h-8 stroke-[3] animate-bounce shrink-0" />
          <span>{t('call112Now')}</span>
        </a>

        {/* Call 108 Ambulance Button */}
        <a
          href="tel:108"
          className="min-h-[78px] py-4 px-6 rounded-3xl font-black text-xl md:text-2xl flex items-center justify-center space-x-4 shadow-xl active:scale-95 touch-target bg-amber-500 hover:bg-amber-600 text-slate-950 text-center"
        >
          <Phone className="w-8 h-8 stroke-[3] shrink-0" />
          <span>{t('callAmbulance108')}</span>
        </a>
      </div>

      {/* Warning Signs Card (FAST Stroke, Chest pain, breathlessness) */}
      <div className="rounded-3xl p-6 md:p-8 border-4 border-red-500 bg-red-50 dark:bg-red-950/40 text-red-950 dark:text-red-200 theme-contrast:bg-black theme-contrast:border-[#FFE600] theme-contrast:text-[#FFE600] space-y-4 shadow-md">
        <div className="flex items-center space-x-3 font-black text-xl md:text-2xl text-red-700 dark:text-red-400 theme-contrast:text-[#FFE600]">
          <Heart className="w-8 h-8 stroke-[2.5] shrink-0 text-red-600" />
          <h3>{t('warningSignsTitle')}</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <div className="p-4 rounded-2xl border-2 border-red-200 dark:border-red-900 bg-white dark:bg-slate-900 theme-contrast:border-[#FFE600] theme-contrast:bg-black flex items-start space-x-3">
            <span className="text-2xl">💔</span>
            <p className="text-base md:text-lg font-bold leading-snug">
              {t('warningSign1')}
            </p>
          </div>

          <div className="p-4 rounded-2xl border-2 border-red-200 dark:border-red-900 bg-white dark:bg-slate-900 theme-contrast:border-[#FFE600] theme-contrast:bg-black flex items-start space-x-3">
            <span className="text-2xl">🧠</span>
            <p className="text-base md:text-lg font-bold leading-snug">
              {t('warningSign2')}
            </p>
          </div>

          <div className="p-4 rounded-2xl border-2 border-red-200 dark:border-red-900 bg-white dark:bg-slate-900 theme-contrast:border-[#FFE600] theme-contrast:bg-black flex items-start space-x-3">
            <span className="text-2xl">🫁</span>
            <p className="text-base md:text-lg font-bold leading-snug">
              {t('warningSign3')}
            </p>
          </div>

          <div className="p-4 rounded-2xl border-2 border-red-200 dark:border-red-900 bg-white dark:bg-slate-900 theme-contrast:border-[#FFE600] theme-contrast:bg-black flex items-start space-x-3">
            <span className="text-2xl">🩸</span>
            <p className="text-base md:text-lg font-bold leading-snug">
              {t('warningSign4')}
            </p>
          </div>
        </div>
      </div>

      {/* Personal Contacts List */}
      <div className="rounded-3xl p-6 md:p-8 border-3 shadow-md transition-colors space-y-4
        theme-warm:bg-white theme-warm:border-slate-300
        theme-dark:bg-[#161F30] theme-dark:border-slate-700
        theme-contrast:bg-black theme-contrast:border-[#FFE600]"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b-2 theme-warm:border-slate-200 theme-dark:border-slate-800 theme-contrast:border-[#FFE600]">
          <div>
            <h3 className="text-2xl font-black">
              {t('personalContactsTitle')}
            </h3>
            <p className="text-sm font-semibold opacity-75">
              {t('personalContactsSubtitle')}
            </p>
          </div>

          <button
            onClick={handleOpenAdd}
            className="min-h-[50px] px-5 py-2.5 rounded-2xl font-black text-base flex items-center space-x-2 shadow-sm active:scale-95 touch-target
              theme-warm:bg-brand-600 theme-warm:text-white theme-warm:hover:bg-brand-700
              theme-dark:bg-emerald-500 theme-dark:text-slate-950 theme-dark:hover:bg-emerald-400
              theme-contrast:bg-[#FFE600] theme-contrast:text-black"
          >
            <UserPlus className="w-5 h-5 stroke-[2.5]" />
            <span>{t('addContactButton')}</span>
          </button>
        </div>

        {/* Contacts Cards */}
        <div className="space-y-3">
          {contacts.map((contact) => (
            <div
              key={contact.id}
              className="p-4 rounded-2xl border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 theme-warm:bg-slate-50 theme-warm:border-slate-200 theme-dark:bg-slate-900 theme-dark:border-slate-800 theme-contrast:border-[#FFE600] theme-contrast:bg-black"
            >
              <div>
                <h4 className="text-xl font-black">{contact.name}</h4>
                <p className="text-base font-bold opacity-80">{contact.phone}</p>
                {contact.relation && (
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-black/10 dark:bg-white/10 mt-1 inline-block">
                    {contact.relation}
                  </span>
                )}
              </div>

              <div className="flex items-center space-x-2 shrink-0">
                {/* Giant 1-Tap Call Link */}
                <a
                  href={`tel:${contact.phone}`}
                  className="min-h-[56px] px-6 py-3 rounded-2xl font-black text-lg flex items-center justify-center space-x-2 shadow-md bg-emerald-600 hover:bg-emerald-700 text-white touch-target active:scale-95"
                >
                  <Phone className="w-5 h-5 stroke-[3]" />
                  <span>{t('callNow')}</span>
                </a>

                {/* Edit */}
                <button
                  onClick={() => handleOpenEdit(contact)}
                  className="p-3 min-w-[50px] min-h-[56px] rounded-2xl border flex items-center justify-center opacity-80 hover:opacity-100"
                  aria-label={t('edit')}
                  title={t('edit')}
                >
                  <Edit2 className="w-5 h-5" />
                </button>

                {/* Delete */}
                <button
                  onClick={() => handleDeleteContact(contact.id)}
                  className="p-3 min-w-[50px] min-h-[56px] rounded-2xl border border-red-300 text-red-600 flex items-center justify-center opacity-80 hover:opacity-100"
                  aria-label={t('delete')}
                  title={t('delete')}
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add / Edit Contact Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="max-w-md w-full rounded-3xl p-6 md:p-8 border-4 shadow-2xl space-y-4
            theme-warm:bg-white theme-warm:border-brand-600 theme-warm:text-slate-900
            theme-dark:bg-[#161F30] theme-dark:border-emerald-500 theme-dark:text-white
            theme-contrast:bg-black theme-contrast:border-[#FFE600] theme-contrast:text-[#FFE600]"
          >
            <div className="flex items-center justify-between pb-2 border-b-2 theme-warm:border-slate-200 theme-dark:border-slate-800 theme-contrast:border-[#FFE600]">
              <h3 className="text-xl md:text-2xl font-black">
                {editingId ? t('editContactTitle') : t('addContactTitle')}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 min-w-[44px] min-h-[44px] rounded-xl border flex items-center justify-center"
              >
                <X className="w-6 h-6 stroke-[3]" />
              </button>
            </div>

            <form onSubmit={handleSaveContact} className="space-y-4">
              <div>
                <label className="block text-base font-bold mb-1">
                  {t('contactNameLabel')} *
                </label>
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder={t('contactNamePlaceholder')}
                  className="w-full min-h-[56px] px-4 py-3 rounded-2xl border-2 text-lg font-bold
                    theme-warm:bg-white theme-warm:border-slate-300
                    theme-dark:bg-slate-900 theme-dark:border-slate-700
                    theme-contrast:bg-black theme-contrast:border-[#FFE600]"
                />
              </div>

              <div>
                <label className="block text-base font-bold mb-1">
                  {t('contactPhoneLabel')} *
                </label>
                <input
                  type="tel"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full min-h-[56px] px-4 py-3 rounded-2xl border-2 text-lg font-bold
                    theme-warm:bg-white theme-warm:border-slate-300
                    theme-dark:bg-slate-900 theme-dark:border-slate-700
                    theme-contrast:bg-black theme-contrast:border-[#FFE600]"
                />
              </div>

              <div>
                <label className="block text-base font-bold mb-1">
                  {t('contactRelationLabel')}
                </label>
                <input
                  type="text"
                  value={contactRelation}
                  onChange={(e) => setContactRelation(e.target.value)}
                  placeholder={t('contactRelationPlaceholder')}
                  className="w-full min-h-[56px] px-4 py-3 rounded-2xl border-2 text-base font-semibold
                    theme-warm:bg-white theme-warm:border-slate-300
                    theme-dark:bg-slate-900 theme-dark:border-slate-700
                    theme-contrast:bg-black theme-contrast:border-[#FFE600]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="min-h-[56px] py-3 px-4 rounded-2xl border-2 font-bold text-base touch-target"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  className="min-h-[56px] py-3 px-4 rounded-2xl font-black text-lg shadow-md active:scale-95 touch-target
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
