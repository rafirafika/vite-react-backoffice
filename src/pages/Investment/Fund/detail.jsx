import { Card, Button, Divider, CardContent, CardActions } from '@mui/material';
import { dataGeneralInfo, dataTrxCharge, dataLinkDoc } from './data-column';
import { getDetail, resetData, deleteData } from '@/slices/Investment/Fund.slice';
import { useEffect, useLayoutEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { isAnyLoading } from '@/utils/function';
import { DataMenu } from '@/routes/url-path';
import { confirm } from '@/components/Confirmation';
import Toast from '@/components/CogoToast';
import Accordion from '@/components/Accordion';
import PropTypes from 'prop-types';
import ShowDetail from '@/components/ShowDetail';
import ContentLayout from '@/components/ContentLayout';

function Detail(props) {
  const { ableToDelete, ableToUpdate } = props;

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { id } = useParams();
  const { detail, statusDetail, statusDelete } = useSelector((state) => state.fundMng);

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
        await dispatch(deleteData(detail.code)).unwrap();
        Toast.success(t('waitingApproval'));
        void navigate(DataMenu.MNU_INV_FUND.path);
        dispatch(resetData('statusDelete'));
      },
    }).catch(() => {});
  };

  return (
    <ContentLayout>
      <Card variant="outlined">
        <CardContent sx={{ padding: '1.5rem' }}>
          <Accordion header="General Information">
            <ShowDetail
              data={dataGeneralInfo(detail)}
              loading={isAnyLoading(statusDetail)}
              labelSize={{ xs: 12, sm: 12, md: 4, lg: 3 }}
              valueSize={{ xs: 12, sm: 12, md: 8, lg: 9 }}
            />
          </Accordion>
          <Accordion header="Transaction & Charge Information">
            <ShowDetail
              data={dataTrxCharge(detail)}
              loading={isAnyLoading(statusDetail)}
              labelSize={{ xs: 12, sm: 12, md: 4, lg: 3 }}
              valueSize={{ xs: 12, sm: 12, md: 8, lg: 9 }}
            />
          </Accordion>
          <Accordion header="Link Documents">
            <ShowDetail
              data={dataLinkDoc(detail)}
              loading={isAnyLoading(statusDetail)}
              labelSize={{ xs: 12, sm: 12, md: 4, lg: 3 }}
              valueSize={{ xs: 12, sm: 12, md: 8, lg: 9 }}
            />
          </Accordion>
        </CardContent>
        <Divider />
        <CardActions sx={{ justifyContent: 'end', padding: '1rem !important' }}>
          {ableToUpdate && (
            <Button
              variant="contained"
              onClick={() => {
                void navigate(`${DataMenu.MNU_INV_FUND.path}/edit/${detail.code}`);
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
              void navigate(DataMenu.MNU_INV_FUND.path);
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
