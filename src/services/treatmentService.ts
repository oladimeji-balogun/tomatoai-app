// singleton service that looks up treatment data from the bundled
// treatment database for a given disease and locale

import {type DiseaseKey} from '../utils/labels';

const treatmentData = require('../assets/data/treatment_rules.json');

type Severity = 'High' | 'Medium' | 'Low' | 'None';
type SupportedLocale = 'en' | 'yo';

export interface TreatmentEntry {
  name: string;
  severity: Severity;
  description: string;
  treatment: string[];
  localProducts: string[];
}

interface DiseaseRecord {
  class_name: string;
  severity: string;
  en: LocaleStrings;
  yo: LocaleStrings;
}

interface LocaleStrings {
  name: string;
  description: string;
  symptoms: string[];
  treatment: string[];
  prevention: string[];
}

// maps raw severity strings from json to typed severity values
const severityMap: Record<string, Severity> = {
  high: 'High',
  moderate: 'Medium',
  low: 'Low',
  none: 'None',
};

class TreatmentService {
  private diseases: DiseaseRecord[];

  constructor() {
    this.diseases = treatmentData.diseases as DiseaseRecord[];
  }

  // returns treatment entry for a disease in the requested locale.
  // throws if the disease key is not found in the database.
  // falls back to english if the locale is unsupported.
  lookup(diseaseKey: DiseaseKey, locale: SupportedLocale): TreatmentEntry {
    const record = this.diseases.find(d => d.class_name === diseaseKey);

    if (!record) {
      throw new Error(
        `treatmentService: disease key "${diseaseKey}" not found in treatment database`,
      );
    }

    const resolvedLocale = this.resolveLocale(locale);
    const localeData = record[resolvedLocale];

    return {
      name: localeData.name,
      severity: severityMap[record.severity] ?? 'None',
      description: localeData.description,
      treatment: localeData.treatment,
      localProducts: localeData.prevention,
    };
  }

  // validates locale, falls back to en with a dev warning if unsupported
  private resolveLocale(locale: SupportedLocale): 'en' | 'yo' {
    if (locale === 'en' || locale === 'yo') {
      return locale;
    }

    if (__DEV__) {
      console.warn(
        `treatmentService: unsupported locale "${locale}", falling back to "en"`,
      );
    }

    return 'en';
  }
}

export const treatmentService = new TreatmentService();
