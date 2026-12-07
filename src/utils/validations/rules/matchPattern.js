import i18next from '@/locales';

const matchPattern = (options) => (text) => {
  const errorMessage = () => () => {
    const pattern = options.pattern;
    if (text) {
      if (pattern.test(text)) return false;
    } else {
      return false;
    }

    if (options) {
      if (options.errorMessage) {
        return options.errorMessage;
      }
    }

    return i18next.t('invalidValue');
  };

  return errorMessage();
};

export default matchPattern;
