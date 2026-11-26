import React, { createContext, useContext, useState, useEffect } from 'react';
import translations from '../i18n/translations.json';

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('dawaisathi_lang') || 'en';
  });

  useEffect(() => {
    localStorage.setItem('dawaisathi_lang', language);
    document.documentElement.lang = language;
  }, [language]);

  const toggleLanguage = () => {
    setLanguage(prev => (prev === 'en' ? 'hi' : 'en'));
  };

  // Translation helper function
  const t = (key) => {
    if (!translations[language] || translations[language][key] === undefined) {
      // Fallback to English
      return translations.en[key] !== undefined ? translations.en[key] : key;
    }
    return translations[language][key];
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
