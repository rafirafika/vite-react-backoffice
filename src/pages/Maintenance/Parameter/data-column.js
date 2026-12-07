import { c_datetime } from '@/utils/function';
import i18next from '@/locales';

export const dataColumn = (detail, category, showCreateInfo = false, showUpdateInfo = false) => {
  const mainData = [
    { label: i18next.t('parameter'), value: category.name },
    ...(detail?.hasParent || detail?.parentLov
      ? [
          {
            label: category?.parent?.name ?? 'Parent',
            value: detail?.parent?.name,
          },
        ]
      : []),
    { label: i18next.t('code'), value: detail?.code ?? detail?.lovCode },
    { label: i18next.t('name'), value: detail?.name ?? detail?.lovName },
    {
      label: i18next.t('desc'),
      value: detail?.description ?? detail?.lovDescription,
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
