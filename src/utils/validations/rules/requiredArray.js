import i18next from '@/locales';
const required =
  (options) =>
  (items = []) => {
    const errorMessage = () => () => {
      if (items?.length > 0) {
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
