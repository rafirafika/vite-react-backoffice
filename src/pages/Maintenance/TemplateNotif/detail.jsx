import { Card, Stack, Button, Divider, CardContent, CardActions } from '@mui/material';
import { dataColumn, renderTypeEmail, renderTypeOther } from './data-column';
import React, { useEffect, useLayoutEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { getDetail, resetData } from '@/slices/Maintenance/TemplateNotif.slice';
import { useTranslation } from 'react-i18next';
import { isAnyLoading } from '@/utils/function';
import { DataMenu } from '@/routes/url-path';
import PropTypes from 'prop-types';
import ShowDetail from '@/components/ShowDetail';
import ContentLayout from '@/components/ContentLayout';

export const Icons = {
  email: React.lazy(() => import('@mui/icons-material/Mail')),
  mobile: React.lazy(() => import('@mui/icons-material/Smartphone')),
  sms: React.lazy(() => import('@mui/icons-material/Sms')),
  share: React.lazy(() => import('@mui/icons-material/IosShare')),
};

function Detail(props) {
  const { ableToUpdate } = props;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { id } = useParams();
  const { detail, statusDetail } = useSelector((state) => state.templateNotif);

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
        <CardContent sx={{ padding: '1.5rem' }}>
          <Stack spacing={2}>
            {renderTypeEmail(detail, isAnyLoading(statusDetail))}
            {renderTypeOther(detail, isAnyLoading(statusDetail), 'sms')}
            {renderTypeOther(detail, isAnyLoading(statusDetail), 'mobile')}
          </Stack>
        </CardContent>
        <Divider />
        <CardActions sx={{ justifyContent: 'end', padding: '1rem !important' }}>
          {ableToUpdate && (
            <Button
              variant="contained"
              onClick={() => {
                void navigate(`${DataMenu.MNU_MNT_TEMP_NOTIF.path}/edit/${detail.code}`);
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
              void navigate(DataMenu.MNU_MNT_TEMP_NOTIF.path);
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
