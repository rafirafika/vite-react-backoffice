import { Card, Button, Divider, CardContent, CardActions } from '@mui/material';
import { useEffect, useLayoutEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { getDetail, resetData } from '@/slices/Maintenance/SysConfig.slice';
import { useTranslation } from 'react-i18next';
import { isAnyLoading } from '@/utils/function';
import { dataColumn } from './data-column';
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
  const { detail, statusDetail } = useSelector((state) => state.sysConfig);

  useLayoutEffect(() => {
    dispatch(resetData(['statusDetail', 'detail']));
  }, []);

  useEffect(() => {
    if (!id) return;
    dispatch(getDetail(id));
  }, [id]);

  return (
    <ContentLayout>
      <Card variant="outlined">
        <CardContent sx={{ padding: '1.5rem' }}>
          <ShowDetail data={dataColumn(detail)} loading={isAnyLoading(statusDetail)} />
        </CardContent>
        <Divider />
        <CardActions sx={{ justifyContent: 'end', padding: '1rem !important' }}>
          {ableToUpdate && (
            <Button
              variant="contained"
              onClick={() => {
                void navigate(`${DataMenu.MNU_MNT_SYS_CONFIG.path}/edit/${detail.code}`);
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
              void navigate(DataMenu.MNU_MNT_SYS_CONFIG.path);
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
