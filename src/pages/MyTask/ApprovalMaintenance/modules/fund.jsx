import {
  dataDateBy,
  dataLinkDoc,
  dataTrxCharge,
  dataGeneralInfo,
} from '@/pages/Investment/Fund/data-column';
import { Card, CardContent, Typography, Grid, Divider } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { ucfirst } from '@/utils/function';
import PropTypes from 'prop-types';
import ShowDetail from '@/components/ShowDetail';

const ApprovalFund = (props) => {
  const { detail } = props;
  const { t } = useTranslation();

  const isEdit = detail?.type === 'update';
  const isCreate = detail?.type === 'create';

  const renderCardInfo = (header, data) => {
    const labelSize = { xs: 12, sm: 3, md: isEdit ? 5 : 3, lg: isEdit ? 5 : 3 };
    const valueSize = { xs: 12, sm: 9, md: isEdit ? 7 : 9, lg: isEdit ? 7 : 9 };
    return (
      <Card variant="outlined" sx={{ borderRadius: '4px' }} id={header}>
        <CardContent sx={{ padding: '0.75rem 1rem' }}>
          <Typography color="primary" variant="subtitle1" sx={{ fontWeight: 600 }}>
            {header}
          </Typography>
        </CardContent>
        <Divider />
        <CardContent>
          <ShowDetail data={dataGeneralInfo(data)} labelSize={labelSize} valueSize={valueSize} />
        </CardContent>
        <Divider />
        <CardContent>
          <ShowDetail data={dataTrxCharge(data)} labelSize={labelSize} valueSize={valueSize} />
        </CardContent>
        <Divider />
        <CardContent>
          <ShowDetail data={dataLinkDoc(data)} labelSize={labelSize} valueSize={valueSize} />
        </CardContent>
        <Divider />
        <CardContent>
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
ApprovalFund.propTypes = {
  detail: PropTypes.object,
};
export default ApprovalFund;
