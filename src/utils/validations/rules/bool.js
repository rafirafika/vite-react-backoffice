import i18next from '@/locales';

const bool = (options) => (text) => {
  const errorMessage = () => () => {
    if (typeof text === 'boolean') {
      return false;
    }
    if (options) {
      if (options.errorMessage) {
        return options.errorMessage;
      }
    }
    return i18next.t('required');
  };

  return errorMessage();
};

export default bool;
