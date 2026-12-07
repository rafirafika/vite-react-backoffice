import { Card, Button, Divider, CardContent, CardActions, Stack } from '@mui/material';
import { updateTask, getDetail, resetData } from '@/slices/MyTask/ApprovalMaintenance.slice';
import { useEffect, useLayoutEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { ucfirst, isAnyLoading } from '@/utils/function';
import { useTranslation } from 'react-i18next';
import { DataMenu } from '@/routes/url-path';
import { confirm } from '@/components/Confirmation';
import Toast from '@/components/CogoToast';
import PropTypes from 'prop-types';
import ShowDetail from '@/components/ShowDetail';
import ContentLayout from '@/components/ContentLayout';
import DetailModules from './modules';

const DetailApproval = (props) => {
  const { ableToUpdate } = props;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { id } = useParams();

  const { detail, statusDetail, statusSubmit } = useSelector((state) => state.approvalMaintenance);

  useLayoutEffect(() => {
    dispatch(resetData(['statusDetail', 'detail', 'statusSubmit', 'respSubmit']));
  }, []);

  useEffect(() => {
    if (!id) return;
    dispatch(getDetail(id));
  }, [id]);

  const onActionTask = (act) => {
    const txt = act === 'approve' ? t('confirmApproveTask') : t('confirmRejectTask');
    confirm({
      message: txt,
      onConfirm: async () => {
        const isApprove = act === 'approve';
        const dataToSend = {
          status: isApprove ? '2' : '3',
        };
        console.log(dataToSend);
        await dispatch(updateTask({ id: detail.id, data: dataToSend })).unwrap();
        Toast.success(t(isApprove ? 'successApprove' : 'successReject'));
        dispatch(resetData('statusSubmit'));
        void navigate(DataMenu.MNU_TASK_APPRV_MAINTENACE.path);
      },
    }).catch(() => {});
  };

  const generateData = () => {
    return [
      { label: t('module'), value: detail.moduleDesc },
      { label: t('action'), value: ucfirst(detail.type) },
    ];
  };

  return (
    <ContentLayout>
      <Card variant="outlined">
        <CardContent sx={{ padding: '1.5rem' }}>
          <Stack gap={'2rem'}>
            <ShowDetail data={generateData()} loading={isAnyLoading(statusDetail)} />
            {!isAnyLoading(statusDetail) && detail?.id && <DetailModules detail={detail} />}
          </Stack>
        </CardContent>
        <Divider />
        <CardActions sx={{ justifyContent: 'end', padding: '1rem !important' }}>
          {ableToUpdate && (
            <>
              <Button
                variant="contained"
                disabled={isAnyLoading(statusDetail)}
                loading={isAnyLoading(statusSubmit)}
                onClick={() => onActionTask('approve')}
              >
                {t('approve')}
              </Button>
              <Button
                variant="contained"
                color="error"
                disabled={isAnyLoading(statusDetail)}
                onClick={() => onActionTask('reject')}
              >
                {t('reject')}
              </Button>
            </>
          )}
          <Button
            variant="contained"
            disabled={isAnyLoading(statusDetail)}
            onClick={() => {
              void navigate(DataMenu.MNU_TASK_APPRV_MAINTENACE.path);
            }}
          >
            {t('back')}
          </Button>
        </CardActions>
      </Card>
    </ContentLayout>
  );
};
DetailApproval.propTypes = {
  ableToUpdate: PropTypes.bool,
};
export default DetailApproval;
