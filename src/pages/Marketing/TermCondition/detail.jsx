import { Card, Button, Divider, CardContent, CardActions } from '@mui/material';
import { getDetail, resetData, deleteData } from '@/slices/Marketing/TermConditions.slice';
import { useEffect, useLayoutEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { c_dateStr, isAnyLoading } from '@/utils/function';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { DataMenu } from '@/routes/url-path';
import { confirm } from '@/components/Confirmation';
import Toast from '@/components/CogoToast';
import PropTypes from 'prop-types';
import ShowDetail from '@/components/ShowDetail';
import ContentLayout from '@/components/ContentLayout';

function Detail(props) {
  const { ableToDelete, ableToUpdate } = props;

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { id } = useParams();
  const { detail, statusDetail, statusDelete } = useSelector((state) => state.termConditions);

  useLayoutEffect(() => {
    dispatch(resetData(['statusDetail', 'detail']));
  }, []);

  useEffect(() => {
    if (!id) return;
    dispatch(getDetail(id));
  }, [id]);

  const onDelete = () => {
    confirm({
      message: t('confirmDelete'),
      onConfirm: async () => {
        await dispatch(deleteData(detail.id)).unwrap();
        Toast.success(t('successDelete'));
        void navigate(DataMenu.MNU_MKT_TERMCOND.path);
        dispatch(resetData('statusDelete'));
      },
    }).catch(() => {});
  };

  const generateData = () => {
    return [
      { label: t('code'), value: detail.id },
      { label: t('name'), value: detail.nameEn },
      { label: t('articleUrl'), value: detail.articleUrlEn, isLink: false },
      { label: t('publishDateFrom'), value: c_dateStr(detail.publishDateFrom) },
      { label: t('publishDateTo'), value: c_dateStr(detail.publishDateTo), showLine: false },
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
                void navigate(`${DataMenu.MNU_MKT_TERMCOND.path}/edit/${detail.id}`);
              }}
              disabled={isAnyLoading(statusDetail, statusDelete)}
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
              disabled={isAnyLoading(statusDetail)}
            >
              {t('remove')}
            </Button>
          )}
          <Button
            variant="contained"
            disabled={isAnyLoading(statusDetail, statusDelete)}
            onClick={() => {
              void navigate(DataMenu.MNU_MKT_TERMCOND.path);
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
