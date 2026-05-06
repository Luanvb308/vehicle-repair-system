"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { translations } from '@/lib/translations';

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState('vi'); // Default to Vietnamese
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Check local storage for language preference
    const storedLang = localStorage.getItem('language');
    if (storedLang && (storedLang === 'vi' || storedLang === 'en')) {
      setLanguage(storedLang);
    }
    setMounted(true);
  }, []);

  const changeLanguage = (lang) => {
    setLanguage(lang);
    localStorage.setItem('language', lang);
  };

  // Simple translation function
  const t = (key) => {
    const keys = key.split('.');
    let value = translations[language];
    for (const k of keys) {
      if (value === undefined) return key;
      value = value[k];
    }
    return value || key;
  };

  // To prevent hydration mismatches, we only render children after mounting
  // For SEO this is not ideal, but for simple client-side toggle it works
  if (!mounted) {
    return <div className="min-h-screen bg-background flex justify-center items-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
    </div>;
  }

  return (
    <LanguageContext.Provider value={{ language, changeLanguage, t }}>
      <div lang={language}>
        {children}
      </div>
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
