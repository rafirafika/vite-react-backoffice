import { Card, CardContent, Typography, Grid, Divider } from '@mui/material';
import { ucfirst, c_datetime } from '@/utils/function';
import { useTranslation } from 'react-i18next';
import PropTypes from 'prop-types';
import ShowDetail from '@/components/ShowDetail';

const ApprovalCustomer = (props) => {
  const { detail } = props;
  const { t } = useTranslation();

  const isEdit = detail?.type === 'update';

  const renderCardInfo = (header, data) => {
    const labelSize = { xs: 12, sm: 3, md: isEdit ? 4 : 3, lg: isEdit ? 3 : 2 };
    const valueSize = { xs: 12, sm: 9, md: isEdit ? 8 : 9, lg: isEdit ? 9 : 10 };
    const mailing = data?.contacts?.[0] ?? {};
    const info = [
      {
        label: t('mobileNumber'),
        value: `(${data?.mobileNo?.areaCode}) ${data?.mobileNo?.phoneNumber}`,
      },
      { label: t('emailAddress'), value: data?.email },
      { label: t('country'), value: mailing?.countryDesc || mailing?.country },
      { label: t('state'), value: mailing?.stateDesc || mailing?.state },
      { label: t('city'), value: mailing?.city },
      { label: t('postCode'), value: mailing?.postCode },
      { label: t('address'), value: mailing?.line1 },
      { label: t('createdBy'), value: data?.createdBy },
      {
        label: t('createdDate'),
        value: c_datetime(data?.createdDate),
      },
      { label: t('updatedBy'), value: data?.updatedBy },
      { label: t('updatedDate'), value: c_datetime(data?.lastUpdated), showLine: false },
    ];

    return (
      <Card variant="outlined" sx={{ borderRadius: '4px' }} id={header}>
        <CardContent sx={{ padding: '0.75rem 1rem' }}>
          <Typography color="primary" variant="subtitle1" sx={{ fontWeight: 600 }}>
            {header}
          </Typography>
        </CardContent>
        <Divider />
        <CardContent>
          <ShowDetail data={info} labelSize={labelSize} valueSize={valueSize} />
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
ApprovalCustomer.propTypes = {
  detail: PropTypes.object,
};
export default ApprovalCustomer;
