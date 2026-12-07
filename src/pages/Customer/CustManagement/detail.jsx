import { Tab, Card, AppBar, Button, Divider, CardActions } from '@mui/material';
import {
  getEPF,
  getDetail,
  resetData,
  getAccStatus,
  getPortfolio,
  getRiskProfile,
  unlockCustomer,
} from '@/slices/Customer/CustManagement.slice';
import { getListDoc, resetData as resetDataEcdd } from '@/slices/MyTask/DueDiligence.slice';
import { useEffect, useLayoutEffect, useState } from 'react';
import { TabContext, TabList, TabPanel } from '@mui/lab';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { getCustomerStatus } from '@/slices/Lov.slice';
import { useTranslation } from 'react-i18next';
import { isAnyLoading } from '@/utils/function';
import { DataMenu } from '@/routes/url-path';
import Toast from '@/components/CogoToast';
import PropTypes from 'prop-types';
import PageLoader from '@/components/PageLoader';
import DetailProfile from './detail-profile';
import ListPortfolio from './detail-list-portfolio';
import ContentLayout from '@/components/ContentLayout';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import ProductionQuantityLimitsIcon from '@mui/icons-material/ProductionQuantityLimits';

function Detail(props) {
  const { ableToUpdate } = props;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { id } = useParams();
  const { detail, statusDetail, statusUnlock } = useSelector((state) => state.custManagement);
  const [tabMenu, setTabMenu] = useState('profile'); //portfolio

  useLayoutEffect(() => {
    dispatch(getCustomerStatus());
    dispatch(
      resetData([
        'epf',
        'detail',
        'portfolio',
        'riskProfile',
        'accountStatus',
        'statusAcc',
        'statusEpf',
        'statusDetail',
        'statusUnlock',
        'statusPortfolio',
        'statusRiskProfile',
      ])
    );
    dispatch(resetDataEcdd('listDoc', 'statusListDoc'));
  }, []);

  useEffect(() => {
    if (!id) return;

    const getAllData = async (idMaster) => {
      const resp = await dispatch(getDetail(idMaster)).unwrap();
      if (resp?.ecddStatus?.id) {
        dispatch(getListDoc(resp?.ecddStatus?.id));
      }
      dispatch(getRiskProfile(resp?.masterId));
      dispatch(getAccStatus(resp?.masterId));
      dispatch(getPortfolio(resp?.masterId));
      dispatch(getEPF(resp?.masterId));
    };

    void getAllData(id);
  }, [id]);

  const unlock = async () => {
    const resp = await dispatch(unlockCustomer(detail?.masterId)).unwrap();
    if (resp?.masterId) {
      Toast.success(t('successUnlock'));
      dispatch(getDetail(resp.masterId));
    } else {
      Toast.error(t('masterIdNotFound'));
    }
  };

  return (
    <>
      <PageLoader open={isAnyLoading(statusDetail)} loadingText={t('preparingData')} />
      <ContentLayout>
        <Card>
          <TabContext value={tabMenu}>
            <AppBar
              position="static"
              color="transparent"
              sx={{ boxShadow: 'none', borderBottom: '1px solid rgb(239, 239, 239)' }}
            >
              <TabList
                indicatorColor="primary"
                onChange={(event, newValue) => {
                  setTabMenu(newValue);
                }}
                sx={{ gap: '6.25rem', justifyContent: 'center' }}
              >
                <Tab
                  value="profile"
                  iconPosition="start"
                  label={t('basicProfile')}
                  icon={<PersonOutlineIcon />}
                  sx={{ textTransform: 'none', fontWeight: 600, minHeight: '3.75rem' }}
                />
                <Tab
                  value="portfolio"
                  iconPosition="start"
                  label={t('portfolio')}
                  icon={<ProductionQuantityLimitsIcon />}
                  sx={{ textTransform: 'none', fontWeight: 600, minHeight: '3.75rem' }}
                />
              </TabList>
            </AppBar>
            <TabPanel value={tabMenu}>
              {tabMenu === 'portfolio' ? <ListPortfolio /> : <DetailProfile />}
            </TabPanel>
          </TabContext>
          <Divider />
          <CardActions sx={{ justifyContent: 'end', padding: '1rem !important' }}>
            {tabMenu === 'profile' && ableToUpdate && (
              <>
                <Button
                  variant="contained"
                  disabled={isAnyLoading(statusDetail)}
                  onClick={() => {
                    void navigate(`${DataMenu.MNU_CUST_MANAGEMENT.path}/edit/${detail?.masterId}`);
                  }}
                >
                  {t('edit')}
                </Button>
                {detail?.isLockedForOtp && (
                  <Button
                    onClick={unlock}
                    variant="contained"
                    loading={isAnyLoading(statusUnlock)}
                    disabled={isAnyLoading(statusDetail)}
                  >
                    {t('unlock')}
                  </Button>
                )}
              </>
            )}
            <Button
              variant="contained"
              disabled={isAnyLoading(statusDetail)}
              onClick={() => {
                void navigate(DataMenu.MNU_CUST_MANAGEMENT.path);
              }}
            >
              {t('back')}
            </Button>
          </CardActions>
        </Card>
      </ContentLayout>
    </>
  );
}
Detail.propTypes = {
  ableToUpdate: PropTypes.bool,
};
export default Detail;
