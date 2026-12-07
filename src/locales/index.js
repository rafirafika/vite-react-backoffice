import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import translationEN from './lang/en.json';
import translationMY from './lang/ms.json';

const resources = {
  en: {
    translation: translationEN,
  },
  ms: {
    translation: translationMY,
  },
};

export const getLocalLang = () => {
  const lang = localStorage.getItem('lang');
  let temp = 'en';
  if (lang) {
    temp = lang;
  } else {
    localStorage.setItem('lang', temp);
  }
  return temp;
};

i18n.use(initReactI18next).init({
  resources,
  lng: getLocalLang(),
  keySeparator: false,
  interpolation: {
    escapeValue: false,
  },
});

export default i18n; // NOSONAR
