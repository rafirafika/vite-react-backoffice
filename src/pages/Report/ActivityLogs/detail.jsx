import { Card, Button, Divider, CardContent, CardActions, Typography, Grid } from '@mui/material';
import { useEffect, useLayoutEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { c_datetime, isAnyLoading } from '@/utils/function';
import { useNavigate, useParams } from 'react-router-dom';
import { getDetail, resetData } from '@/slices/Report/ActivityLogs.slice';
import { useTranslation } from 'react-i18next';
import { DataMenu } from '@/routes/url-path';
import PropTypes from 'prop-types';
import ShowDetail from '@/components/ShowDetail';
import DetailArray from './detail/detail-array';
import DetailObject from './detail/detail-obj';
import ContentLayout from '@/components/ContentLayout';
import DetailCustomerMng from './detail/detail-cust-mng';
import DetailRiskProfile from './detail/detail-risk-profile';
import DetailTempNotification from './detail/detail-temp-notif';

function Detail() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { id } = useParams();
  const { detail, statusDetail } = useSelector((state) => state.activityLogs);

  useLayoutEffect(() => {
    dispatch(resetData(['statusDetail', 'detail']));
  }, []);

  useEffect(() => {
    if (!id) return;
    dispatch(getDetail(id));
  }, [id]);

  const renderBodyType = () => {
    const module = detail?.module?.toLowerCase() ?? '';
    if (module.includes('questionnaire')) {
      return <DetailRiskProfile detail={detail} />;
    } else if (module.includes('template notification')) {
      return <DetailTempNotification detail={detail} />;
    } else if (module.includes('customer management')) {
      return <DetailCustomerMng detail={detail} />;
    } else if (Array.isArray(detail.oldValue) || Array.isArray(detail.newValue)) {
      return <DetailArray detail={detail} />;
    } else {
      return <DetailObject detail={detail} />;
    }
  };

  const generateData = () => {
    return [
      { label: t('activityDate'), value: c_datetime(detail.createdDate) },
      { label: t('actionBy'), value: detail.actionBy },
      { label: t('module'), value: detail.module },
      { label: t('action'), value: detail.action },
      { label: t('refId'), value: detail.referenceId, showLine: false },
    ];
  };

  return (
    <ContentLayout>
      <Card variant="outlined">
        <CardContent sx={{ padding: '1.5rem' }}>
          <ShowDetail data={generateData()} loading={isAnyLoading(statusDetail)} />
          {!isAnyLoading(statusDetail) && (detail?.fields ?? []).length > 0 && renderBodyType()}
        </CardContent>
        <Divider />
        <CardActions sx={{ justifyContent: 'end', padding: '1rem !important' }}>
          <Button
            variant="contained"
            disabled={isAnyLoading(statusDetail)}
            onClick={() => {
              void navigate(DataMenu.MNU_RPT_ACTIVITY_LOGS.path);
            }}
          >
            {t('back')}
          </Button>
        </CardActions>
      </Card>
    </ContentLayout>
  );
}
export default Detail;

export const RenderInfo = (props) => {
  const { title, data, showLine = true } = props;
  let infoComp = <Typography variant="subtitle1">{data || '-'}</Typography>;

  return (
    <Grid container columnSpacing={2} alignItems="center">
      <Grid size={{ xs: 12, sm: 3, md: 3, lg: 3 }}>
        <Typography variant="subtitle1" fontWeight={500}>
          {title}
        </Typography>
      </Grid>
      <Grid size={{ xs: 12, sm: 9, md: 9, lg: 9 }}>{infoComp}</Grid>
      {showLine && (
        <Grid size={12}>
          <Divider sx={{ marginTop: '0.75rem', borderColor: 'rgb(239, 239, 239)' }} />
        </Grid>
      )}
    </Grid>
  );
};

RenderInfo.propTypes = {
  title: PropTypes.string,
  data: PropTypes.any,
  showLine: PropTypes.bool,
};
