import { Stack, Box, Typography, Divider } from '@mui/material';
import { isAnyLoading, ucfirst } from '@/utils/function';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useMemo } from 'react';
import Plan from './components/plan';
import Loader from '@/components/Loader';
import ShowDetail from '@/components/ShowDetail';

function ListPortfolio() {
  const { t } = useTranslation();
  const {
    epf,
    detail,
    portfolio,
    riskProfile,
    accountStatus,

    statusAcc,
    statusEpf,
    statusPortfolio,
    statusRiskProfile,
  } = useSelector((state) => state.custManagement);

  const loadData = useMemo(() => {
    return isAnyLoading(statusRiskProfile, statusAcc);
  }, [statusRiskProfile, statusAcc]);

  const loadPortfolio = useMemo(() => {
    return isAnyLoading(statusEpf, statusPortfolio);
  }, [statusEpf, statusPortfolio]);

  const renderLoading = () => {
    return (
      <>
        <Divider />
        <Stack justifyContent={'center'} textAlign={'center'} my={'3rem'}>
          <Loader type="digital" />
          <Typography variant="overline" color="textDisabled" fontWeight={500}>
            Loading portfolio…
          </Typography>
        </Stack>
      </>
    );
  };

  const generateData = () => {
    return [
      { label: t('custRiskProfile'), value: riskProfile?.resultNameEn },
      { label: t('mFundAcctNo'), value: accountStatus?.accountNo },
      { label: t('referralCode'), value: detail?.referralCode },
      {
        label: t('status'),
        value: ucfirst(accountStatus?.sts),
        showLine: false,
      },
    ];
  };

  return (
    <Stack gap={'1rem'}>
      <Box sx={{ padding: '0.5rem 1rem' }}>
        <ShowDetail
          data={generateData()}
          loading={loadData}
          labelSize={{ xs: 12, sm: 6, md: 4, lg: 3 }}
          valueSize={{ xs: 12, sm: 6, md: 8, lg: 9 }}
        />
      </Box>

      {loadPortfolio ? (
        renderLoading()
      ) : (
        <Box>
          {portfolio?.portfolioDetails?.length > 0 && (
            <Plan type="CASH" loading={isAnyLoading(statusPortfolio)} data={portfolio} />
          )}
          {epf?.portfolioDetails?.length > 0 && (
            <Plan type="EPF" loading={isAnyLoading(portfolio)} data={epf} />
          )}
        </Box>
      )}
    </Stack>
  );
}
export default ListPortfolio;
