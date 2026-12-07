import { Card, CardContent, Typography, Grid, Divider } from '@mui/material';
import { getDetailParent, getDetailParameter } from '@/slices/Maintenance/Parameter.slice';
import { useDispatch, useSelector } from 'react-redux';
import { isAnyLoading, ucfirst } from '@/utils/function';
import { useTranslation } from 'react-i18next';
import { dataColumn } from '@/pages/Maintenance/Parameter/data-column';
import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import ShowDetail from '@/components/ShowDetail';

const ApprovalParameterMtc = (props) => {
  const { detail } = props;
  const { t } = useTranslation();
  const { statusDetailParent, statusDetailParam, detailParam } = useSelector(
    (state) => state.parameter
  );
  const [updatedData, setUpdatedData] = useState({});
  const [originalData, setOriginalData] = useState({});

  const dispatch = useDispatch();
  const isEdit = detail?.type === 'update';
  const isCreate = detail?.type === 'create';

  useEffect(() => {
    const exec = async () => {
      const dataMapping = [
        { data: 'originalData', setter: setOriginalData },
        { data: 'updatedData', setter: setUpdatedData },
      ];
      for (const item of dataMapping) {
        const base = detail?.[item.data] ?? {};
        if (base.parentLov) {
          const parentUpdated = await dispatch(getDetailParent(base.parentLov)).unwrap(); //NOSONAR
          item.setter({
            ...structuredClone(base),
            parent: structuredClone(parentUpdated),
          });
        } else {
          item.setter(structuredClone(base));
        }
      }

      if (detail?.originalData?.lovCategory) {
        dispatch(getDetailParameter(detail.originalData.lovCategory));
      }
    };

    void exec();
  }, [detail]);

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
          <ShowDetail
            labelSize={labelSize}
            valueSize={valueSize}
            data={dataColumn(data, detailParam, true, !isCreate)}
            loading={isAnyLoading(statusDetailParam, statusDetailParent)}
          />
        </CardContent>
      </Card>
    );
  };

  const col = isEdit ? 6 : 12;
  return (
    <Grid container spacing={1}>
      <Grid size={{ xs: 12, sm: 12, md: col, lg: col }}>
        {renderCardInfo(isEdit ? t('oldData') : `Detail ${ucfirst(detail?.type)}`, originalData)}
      </Grid>
      {isEdit && (
        <Grid size={{ xs: 12, sm: 12, md: col, lg: col }}>
          {renderCardInfo(t('newData'), updatedData)}
        </Grid>
      )}
    </Grid>
  );
};
ApprovalParameterMtc.propTypes = {
  detail: PropTypes.object,
};
export default ApprovalParameterMtc;
