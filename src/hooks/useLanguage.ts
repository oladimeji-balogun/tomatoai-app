import {useState, useEffect, useCallback} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {setLanguage, SupportedLanguage} from '../i18n';

const LANGUAGE_STORAGE_KEY = 'tomatoai_language';

interface UseLanguageResult {
  language: SupportedLanguage;
  toggle: () => void;
}

// exposes persisted language state and a toggle that flips between en/yo
export function useLanguage(): UseLanguageResult {
  const [language, setLanguageState] = useState<SupportedLanguage>('en');

  useEffect(() => {
    async function loadPersistedLanguage(): Promise<void> {
      const stored = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (stored === 'yo') {
        setLanguageState('yo');
      }
    }
    loadPersistedLanguage();
  }, []);

  const toggle = useCallback(() => {
    const next: SupportedLanguage = language === 'en' ? 'yo' : 'en';
    setLanguageState(next);
    setLanguage(next);
  }, [language]);

  return {language, toggle};
}
