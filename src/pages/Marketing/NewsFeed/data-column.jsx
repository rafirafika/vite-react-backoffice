import { c_datetime, c_dateStr } from '@/utils/function';
import { Chip } from '@mui/material';
import i18next from '@/locales';
export const dataColumn = (detail, showCreateInfo = false, showUpdateInfo = false) => {
  const mainData = [
    {
      label: i18next.t('status'),
      value: (
        <Chip
          color={detail?.isActive ? 'success' : ''}
          label={detail?.isActive ? i18next.t('active') : i18next.t('inactive')}
          size="small"
        />
      ),
    },
    { label: i18next.t('code'), value: detail?.id },
    { label: i18next.t('name'), value: detail?.name },
    { label: i18next.t('desc'), value: detail?.descriptionEn },
    { label: i18next.t('imgUrl'), value: detail?.imageUrl, isLink: false },
    { label: i18next.t('articleUrl'), value: detail?.articleUrlEn, isLink: false },
    { label: i18next.t('publishDateFrom'), value: c_dateStr(detail?.publishDateFrom) },
    {
      label: i18next.t('publishDateTo'),
      value: c_dateStr(detail?.publishDateTo),
      showLine: showCreateInfo,
    },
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
