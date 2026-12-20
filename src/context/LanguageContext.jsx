import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { TRANSLATIONS } from '../data/translations';

const LanguageContext = createContext();

function resolvePath(obj, path) {
  if (!obj || !path) return undefined;
  if (Object.prototype.hasOwnProperty.call(obj, path)) return obj[path];
  return path.split('.').reduce((acc, part) => (acc !== null && acc !== undefined ? acc[part] : undefined), obj);
}

function interpolate(value, vars) {
  if (typeof value !== 'string' || !vars) return value;
  return value.replace(/\{(\w+)\}/g, (_, k) =>
    vars[k] !== undefined && vars[k] !== null ? String(vars[k]) : `{${k}}`
  );
}

export function LanguageProvider({ children }) {
  const [currentLang, setCurrentLang] = useState(() => {
    if (typeof window !== 'undefined') {
      const paramLang = new URLSearchParams(window.location.search).get('lang');
      if (paramLang && TRANSLATIONS[paramLang]) {
        return paramLang;
      }
    }
    const saved = localStorage.getItem('coopgig_lang');
    return saved && TRANSLATIONS[saved] ? saved : 'en';
  });

  useEffect(() => {
    localStorage.setItem('coopgig_lang', currentLang);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = currentLang;
      const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
      if (dict.appTitle) document.title = dict.appTitle;
    }
  }, [currentLang]);

  const t = useCallback(
    (key, vars) => {
      const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
      const raw = resolvePath(dict, key) ?? resolvePath(TRANSLATIONS.en, key) ?? key;
      return interpolate(raw, vars);
    },
    [currentLang]
  );

  const getServiceText = useCallback(
    (service) => {
      if (!service) return service;
      const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
      const localized = dict.services?.[service.id];
      return {
        ...service,
        localizedName: localized?.name || service.name,
        localizedCategory: localized?.category || dict.categories?.[service.category] || service.category,
        localizedDescription: localized?.description || service.description,
        localizedSampleProblems: localized?.sampleProblems || service.sampleProblems,
      };
    },
    [currentLang]
  );

  const getCategoryLabel = useCallback(
    (category) => {
      const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
      return dict.categories?.[category] || category;
    },
    [currentLang]
  );

  const getNeighborhoodLabel = useCallback(
    (neighborhoodKey, fallback) => {
      const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
      return dict.neighborhoods?.[neighborhoodKey] || fallback || neighborhoodKey;
    },
    [currentLang]
  );

  const getServiceNameByRaw = useCallback(
    (rawName) => {
      if (!rawName) return rawName;
      const enServices = TRANSLATIONS.en.services;
      const targetDict = (TRANSLATIONS[currentLang] || TRANSLATIONS.en).services;
      const matchEntry = Object.entries(enServices).find(
        ([, val]) => val.name.toLowerCase() === rawName.toLowerCase()
      );
      if (matchEntry) {
        return targetDict?.[matchEntry[0]]?.name || rawName;
      }
      return rawName;
    },
    [currentLang]
  );

  const getReminderText = useCallback(
    (reminder) => {
      if (!reminder) return reminder;
      const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
      const localized = dict.reminders?.[reminder.id];
      return {
        ...reminder,
        localizedTitle: localized?.title || reminder.title,
        localizedAction: localized?.recommendedAction || reminder.recommendedAction,
        localizedServiceName: getServiceNameByRaw(reminder.serviceName),
      };
    },
    [currentLang, getServiceNameByRaw]
  );

  return (
    <LanguageContext.Provider
      value={{
        currentLang,
        setCurrentLang,
        t,
        getServiceText,
        getCategoryLabel,
        getNeighborhoodLabel,
        getServiceNameByRaw,
        getReminderText,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

// oxlint-disable-next-line react/only-export-components
export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within a LanguageProvider');
  return context;
}
