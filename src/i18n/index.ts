import i18n from 'i18next';
import {initReactI18next} from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';

import en from './en.json';
import yo from './yo.json';

const LANGUAGE_STORAGE_KEY = 'tomatoai_language';

type SupportedLanguage = 'en' | 'yo';

// reads persisted preference or falls back to english
async function getPersistedLanguage(): Promise<SupportedLanguage> {
  const stored = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
  if (stored === 'yo') {
    return 'yo';
  }
  return 'en';
}

// initialises i18next with persisted language and bundled resources.
// must be called once before rendering the navigator.
export async function initI18n(): Promise<void> {
  const language = await getPersistedLanguage();

  await i18n.use(initReactI18next).init({
    resources: {
      en: {translation: en},
      yo: {translation: yo},
    },
    lng: language,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });
}

// changes the active language and persists the choice
export async function setLanguage(language: SupportedLanguage): Promise<void> {
  await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  await i18n.changeLanguage(language);
}

export type {SupportedLanguage};
export default i18n;
