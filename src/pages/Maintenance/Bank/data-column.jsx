import { c_datetime } from '@/utils/function';
import { Chip } from '@mui/material';
import i18next from '@/locales';
export const dataColumn = (detail, showCreateInfo = false, showUpdateInfo = false) => {
  const mainData = [
    { label: i18next.t('code'), value: detail?.code },
    { label: i18next.t('name'), value: detail?.name },
    { label: i18next.t('swiftCode'), value: detail?.swiftCode },
    {
      label: i18next.t('redeemable'),
      value: (
        <Chip
          color={detail?.isRedeemable ? 'success' : 'error'}
          label={detail?.isRedeemable ? i18next.t('yes') : i18next.t('no')}
        />
      ),
    },
    {
      label: i18next.t('buyable'),
      value: (
        <Chip
          color={detail?.isBuyable ? 'success' : 'error'}
          label={detail?.isBuyable ? i18next.t('yes') : i18next.t('no')}
        />
      ),
    },
    { label: i18next.t('fpxBankCode'), value: detail?.fpxBankCode },

    { label: i18next.t('logo'), value: detail?.logo, isLink: false },
    { label: i18next.t('desc'), value: detail?.description, showLine: showCreateInfo },
  ];
  if (showCreateInfo) {
    mainData.push(
      { label: i18next.t('createdBy'), value: detail?.createdBy },
      {
        label: i18next.t('createdDate'),
        value: c_datetime(detail?.createdDate),
        showLine: showCreateInfo,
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
