import i18next from '@/locales';

const required = () => (text) => {
  const errorMessage = () => () => {
    if (text === '' || text === null || text === undefined) {
      return i18next.t('required');
    }

    const numberValue = Number(text);
    if (Number.isNaN(numberValue) || numberValue <= 0) {
      return i18next.t('mustBeMoreZero');
    }

    return false;
  };

  return errorMessage();
};

export default required;
