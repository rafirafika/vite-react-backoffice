import { Card, Button, Divider, Typography, CardContent, CardActions } from '@mui/material';
import {
  getDetail,
  resetData,
  deleteData,
  getDetailParameter,
} from '@/slices/Maintenance/Parameter.slice';
import { useEffect, useLayoutEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { isAnyLoading } from '@/utils/function';
import { DataMenu } from '@/routes/url-path';
import { confirm } from '@/components/Confirmation';
import Toast from '@/components/CogoToast';
import PropTypes from 'prop-types';
import ContentLayout from '@/components/ContentLayout';
import ShowDetail from '@/components/ShowDetail';
import { dataColumn } from './data-column';

function Detail(props) {
  const { ableToDelete, ableToUpdate } = props;

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { id, parameter } = useParams();
  const { detail, statusDetail, detailParam, statusDelete, statusDetailParam } = useSelector(
    (state) => state.parameter
  );

  const otherBreadCrumb = [
    <Typography variant="subtitle1" key="detail">
      {t('detail')}
    </Typography>,
  ];

  useLayoutEffect(() => {
    dispatch(resetData(['detail', 'detailParam', 'statusDetail', 'statusDetailParam']));
  }, []);

  useEffect(() => {
    const exec = async () => {
      if (!parameter || !id) {
        void navigate(DataMenu.MNU_MNT_PARAMETER.path);
        return;
      }
      dispatch(getDetailParameter(parameter)).unwrap();
      if (id) {
        dispatch(getDetail({ parameter, id }));
      }
    };

    void exec();
  }, [parameter, id]);

  const onDelete = () => {
    confirm({
      message: t('confirmDelete'),
      onConfirm: async () => {
        await dispatch(deleteData({ parameter: detailParam.code, code: detail.code })).unwrap();
        Toast.success(t('waitingApproval'));
        void navigate(DataMenu.MNU_MNT_PARAMETER.path);
        dispatch(resetData('statusDelete'));
      },
    }).catch(() => {});
  };

  return (
    <ContentLayout otherBreadCrumb={otherBreadCrumb}>
      <Card variant="outlined">
        <CardContent sx={{ padding: '1.5rem' }}>
          <ShowDetail
            data={dataColumn(detail, detailParam)}
            loading={isAnyLoading(statusDetail, statusDetailParam)}
          />
        </CardContent>
        <Divider />
        <CardActions sx={{ justifyContent: 'end', padding: '1rem !important' }}>
          {ableToUpdate && (
            <Button
              variant="contained"
              onClick={() => {
                void navigate(
                  `${DataMenu.MNU_MNT_PARAMETER.path}/${detailParam.code}/edit/${detail.code}`
                );
              }}
              disabled={isAnyLoading(statusDetail, statusDetailParam, statusDelete)}
            >
              {t('edit')}
            </Button>
          )}
          {ableToDelete && (
            <Button
              variant="contained"
              color="secondary"
              onClick={onDelete}
              loading={isAnyLoading(statusDelete)}
              disabled={isAnyLoading(statusDetail, statusDetailParam)}
            >
              {t('remove')}
            </Button>
          )}
          <Button
            variant="contained"
            disabled={isAnyLoading(statusDetail, statusDetailParam, statusDelete)}
            onClick={() => {
              void navigate(DataMenu.MNU_MNT_PARAMETER.path);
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
  ableToDelete: PropTypes.bool,
  ableToUpdate: PropTypes.bool,
};
export default Detail;
