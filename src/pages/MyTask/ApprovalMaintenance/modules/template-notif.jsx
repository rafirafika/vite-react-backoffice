import { Card, CardContent, Typography, Grid, Divider, Stack } from '@mui/material';
import { useTranslation } from 'react-i18next';
import {
  dataColumn,
  dataDateBy,
  renderTypeEmail,
  renderTypeOther,
} from '@/pages/Maintenance/TemplateNotif/data-column';
import { ucfirst } from '@/utils/function';
import PropTypes from 'prop-types';
import ShowDetail from '@/components/ShowDetail';

const ApprovalTemplateNotif = (props) => {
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
          <ShowDetail data={dataColumn(data)} labelSize={labelSize} valueSize={valueSize} />
        </CardContent>
        <Divider />
        <CardContent sx={{ padding: '1.5rem' }}>
          <Stack spacing={2}>
            {renderTypeEmail(data, false, isEdit)}
            {renderTypeOther(data, false, 'sms', isEdit)}
            {renderTypeOther(data, false, 'mobile', isEdit)}
          </Stack>
        </CardContent>
        <Divider />
        <CardContent sx={{ padding: '1.5rem' }}>
          <ShowDetail
            data={dataDateBy(data, true, !isCreate)}
            labelSize={labelSize}
            valueSize={valueSize}
          />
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
ApprovalTemplateNotif.propTypes = {
  detail: PropTypes.object,
};
export default ApprovalTemplateNotif;
