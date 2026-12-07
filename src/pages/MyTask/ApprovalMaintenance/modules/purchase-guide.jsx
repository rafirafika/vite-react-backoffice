import { Card, CardContent, Typography, Grid, Divider, Paper, Stack } from '@mui/material';
import { ucfirst, c_datetime } from '@/utils/function';
import { useTranslation } from 'react-i18next';
import { VIDEOTYPE } from '@/pages/Marketing/PurchaseGuideConf/detail';
import PropTypes from 'prop-types';
import ShowDetail from '@/components/ShowDetail';
const ApprovalPurchaseGuide = (props) => {
  const { detail } = props;
  const { t } = useTranslation();

  const isEdit = detail?.type === 'update';
  const isCreate = detail?.type === 'create';

  const renderCardInfo = (header, data) => {
    const labelSize = { xs: 12, sm: 3, md: isEdit ? 4 : 3, lg: isEdit ? 3 : 2 };
    const valueSize = { xs: 12, sm: 9, md: isEdit ? 8 : 9, lg: isEdit ? 9 : 10 };

    return (
      <Card variant="outlined" sx={{ borderRadius: '4px' }} id={header}>
        <CardContent sx={{ padding: '0.75rem 1rem' }}>
          <Typography color="primary" variant="subtitle1" sx={{ fontWeight: 600 }}>
            {header}
          </Typography>
        </CardContent>
        <Divider />
        <CardContent>
          <Stack spacing={2}>
            {data.map((item, index) => {
              let labelUrl = 'URL';
              if (item.itemType) {
                labelUrl = item.itemType === VIDEOTYPE ? t('videoUrl') : t('imgUrl');
              }
              const info = [
                { label: t('indexNo'), value: item?.index },
                { label: t('type'), value: item?.itemType },
                { label: labelUrl, value: item?.itemUrl, isLink: true },
                { label: t('createdBy'), value: item?.createdBy },
                {
                  label: t('createdDate'),
                  value: c_datetime(item?.createdDate),
                },
                ...(isCreate
                  ? []
                  : [
                      { label: t('updatedBy'), value: item?.updatedBy },
                      {
                        label: t('updatedDate'),
                        value: c_datetime(item?.lastUpdated),
                        showLine: false,
                      },
                    ]),
              ];
              return (
                <Paper
                  key={item.id}
                  elevation={0}
                  square={false}
                  variant="outlined"
                  sx={{
                    padding: '1rem',
                    background: '#f8fafc',
                    height: '100%',
                    position: 'relative',
                  }}
                >
                  <ShowDetail data={info} labelSize={labelSize} valueSize={valueSize} />
                </Paper>
              );
            })}
          </Stack>
        </CardContent>
      </Card>
    );
  };

  const col = isEdit ? 6 : 12;
  return (
    <Grid container spacing={1}>
      <Grid size={{ xs: 12, sm: 12, md: col, lg: col }}>
        {renderCardInfo(
          isEdit ? t('oldData') : `Detail ${ucfirst(detail?.type)}`,
          detail?.originalData
        )}
      </Grid>
      {isEdit && (
        <Grid size={{ xs: 12, sm: 12, md: col, lg: col }}>
          {renderCardInfo(t('newData'), detail?.updatedData)}
        </Grid>
      )}
    </Grid>
  );
};
ApprovalPurchaseGuide.propTypes = {
  detail: PropTypes.object,
};
export default ApprovalPurchaseGuide;
