import i18next from '@/locales';

const required = (options) => (text) => {
  const errorMessage = () => () => {
    if (typeof text === 'number') {
      if (text?.toString()) {
        return false;
      }
    }
    if (text) {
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

export default required;
