import { getLocales } from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './en';
import vi from './vi';

const device = getLocales()[0]?.languageCode === 'en' ? 'en' : 'vi';

i18n.use(initReactI18next).init({
  resources: { vi: { translation: vi }, en: { translation: en } },
  lng: device,
  fallbackLng: 'vi',
  interpolation: { escapeValue: false },
});

export default i18n;
