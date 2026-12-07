import { c_datetime, c_date } from '@/utils/function';
import { Render } from '@measured/puck';
import { Box } from '@mui/material';
import i18next from '@/locales';
import createPuckConfig from '@/lib/create-puck-config';

export const dataColumn = (detail, showCreateInfo = false, showUpdateInfo = false) => {
  const jsonData = detail?.bannerContent ? JSON.parse(detail?.bannerContent || '{"root":[]}') : {};
  const config = createPuckConfig({
    startDate: detail?.startDate ?? '',
    endDate: detail?.endDate ?? '',
  });
  const mainData = [
    { label: i18next.t('code'), value: detail?.id },
    { label: i18next.t('name'), value: detail?.name },
    { label: i18next.t('type'), value: detail?.type },
    { label: i18next.t('URL'), value: detail?.extUrl, isLink: false },
    { label: i18next.t('publishDateFrom'), value: c_date(detail?.startDate) },
    { label: i18next.t('publishDateTo'), value: c_date(detail?.endDate) },
    { label: i18next.t('desc'), value: detail?.desc },
    {
      label: i18next.t('previewUI'),
      showLine: showCreateInfo,
      value: (
        <Box
          sx={{
            overflow: 'auto',
            maxHeight: 'none',
            fontFamily: 'Poppins',
            width: {
              xs: '100%',
              lg: detail?.type === 'Mobile' ? '90%' : '100%',
            },
          }}
        >
          <a href={detail?.extUrl} target="_blank">
            <Render config={config} data={jsonData} />
          </a>
        </Box>
      ),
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
