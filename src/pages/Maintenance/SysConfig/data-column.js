import { c_datetime, c_ISOtoTime24, c_date } from '@/utils/function';
import { numericFormatter } from 'react-number-format';
import i18next from '@/locales';

export const dataColumn = (detail, showCreateInfo = false, showUpdateInfo = false) => {
  const mainData = [
    { label: i18next.t('code'), value: detail?.code },
    { label: i18next.t('value'), value: getValueSystemConfig(detail) },
    { label: i18next.t('desc'), value: detail?.description, showLine: showCreateInfo },
  ];
  if (showCreateInfo) {
    mainData.push(
      { label: i18next.t('createdBy'), value: detail?.createdBy },
      {
        label: i18next.t('createdDate'),
        value: c_datetime(detail?.createdDate),
        showLine: showUpdateInfo,
      }
    );
  }
  if (showUpdateInfo) {
    mainData.push(
      { label: i18next.t('updatedBy'), value: detail?.updatedBy },
      { label: i18next.t('updatedDate'), value: c_datetime(detail?.lastUpdated), showLine: false }
    );
  }
  return mainData;
};
export const getValueSystemConfig = (detail) => {
  if (detail?.typeFlag === 'time') {
    return c_ISOtoTime24(detail?.value);
  } else if (detail?.typeFlag === 'datetime') {
    return c_datetime(detail?.value);
  } else if (detail?.typeFlag === 'date') {
    return c_date(detail?.value);
  } else if (detail?.typeFlag === 'boolean') {
    return detail?.value === 'true' ? i18next.t('yes') : i18next.t('no');
  } else if (detail?.typeFlag === 'decimal') {
    return numericFormatter(detail?.value, {
      decimalScale: 2,
      thousandSeparator: ',',
      displayType: 'text',
      fixedDecimalScale: false,
    });
  }
  return detail?.value;
};
