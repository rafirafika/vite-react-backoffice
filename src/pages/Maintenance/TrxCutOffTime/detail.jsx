import { Card, Button, Divider, CardContent, CardActions } from '@mui/material';
import { getDetail, resetData } from '@/slices/Maintenance/TrxCutOffTime.slice';
import { useNavigate, useParams } from 'react-router-dom';
import { useEffect, useLayoutEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { c_time12, isAnyLoading } from '@/utils/function';
import { useTranslation } from 'react-i18next';
import { DataMenu } from '@/routes/url-path';
import PropTypes from 'prop-types';
import ShowDetail from '@/components/ShowDetail';
import ContentLayout from '@/components/ContentLayout';

function Detail(props) {
  const { ableToUpdate } = props;

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { id } = useParams();
  const { detail, statusDetail } = useSelector((state) => state.trxCutOffTime);

  useLayoutEffect(() => {
    dispatch(resetData(['statusDetail', 'detail']));
  }, []);

  useEffect(() => {
    if (!id) return;
    dispatch(getDetail(id));
  }, [id]);

  const generateData = () => {
    return [
      { label: t('trxName'), value: detail.transactionType },
      { label: t('startTime'), value: c_time12(detail.startTime) },
      { label: t('endTime'), value: c_time12(detail.endTime), showLine: false },
    ];
  };

  return (
    <ContentLayout>
      <Card variant="outlined">
        <CardContent sx={{ padding: '1.5rem' }}>
          <ShowDetail data={generateData()} loading={isAnyLoading(statusDetail)} />
        </CardContent>
        <Divider />
        <CardActions sx={{ justifyContent: 'end', padding: '1rem !important' }}>
          {ableToUpdate && (
            <Button
              variant="contained"
              onClick={() => {
                void navigate(`${DataMenu.MNU_MNT_CUT_OFF_TIME.path}/edit/${detail.id}`);
              }}
              disabled={isAnyLoading(statusDetail)}
            >
              {t('edit')}
            </Button>
          )}
          <Button
            variant="contained"
            disabled={isAnyLoading(statusDetail)}
            onClick={() => {
              void navigate(DataMenu.MNU_MNT_CUT_OFF_TIME.path);
            }}
          >
            {t('back')}
          </Button>
        </CardActions>
      </Card>
    </ContentLayout>
  );
}
Detail.propTypes = {
  ableToUpdate: PropTypes.bool,
};
export default Detail;
