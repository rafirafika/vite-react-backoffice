import { Grid, Stack, Typography, Paper } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { getSummaryTrx } from '@/slices/Transaction/TrxInquiry.slice';
import RedeemIcon from '@mui/icons-material/Redeem';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import MultipleStopIcon from '@mui/icons-material/MultipleStop';
import AssignmentLateIcon from '@mui/icons-material/AssignmentLate';

const Summary = () => {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const { summaryTrx } = useSelector((state) => state.trxInquiry);

  useEffect(() => {
    dispatch(getSummaryTrx());
    const interval = setInterval(() => {
      dispatch(getSummaryTrx());
    }, [10000]);

    return () => {
      clearInterval(interval);
    };
  }, []);

  const data = useMemo(
    () => [
      {
        value: summaryTrx?.pendingEcddApproval || 0,
        label: t('totalEcddApprv'),
        icon: AssignmentLateIcon,
        size: { xs: 12, sm: 12, md: 12, lg: 3 },
      },
      {
        value: summaryTrx?.transactionBuy || 0,
        label: t('totalPurchase'),
        icon: ShoppingCartIcon,
        size: { xs: 12, sm: 12, md: 6, lg: 3 },
      },
      {
        value: summaryTrx?.transactionSwitch || 0,
        label: t('totalSwitch'),
        icon: MultipleStopIcon,
        size: { xs: 12, sm: 12, md: 6, lg: 3 },
      },
      {
        value: summaryTrx?.transactionSell || 0,
        label: t('totalRedeem'),
        icon: RedeemIcon,
        size: { xs: 12, sm: 12, md: 12, lg: 3 },
      },
    ],
    [summaryTrx]
  );

  const renderCard = (value, label, icon) => {
    const Icon = icon;
    return (
      <Paper
        elevation={0}
        sx={{
          padding: '1rem',
          background: 'linear-gradient(89.71deg, rgb(137, 35, 49) 0.25%, rgb(74, 74, 74) 126.11%)',
          color: '#ffffff',
        }}
      >
        <Stack gap={'0.5rem'}>
          <Typography variant="h4" fontWeight={700}>
            {value}
          </Typography>
          <Stack direction={'row'} gap={'0.2rem'}>
            <Icon sx={{ color: '#f6a0bd' }} />
            <Typography variant="body1" sx={{ color: '#f6a0bd' }}>
              {label}
            </Typography>
          </Stack>
        </Stack>
      </Paper>
    );
  };
  return (
    <Grid container spacing={1}>
      {data?.map((item) => (
        <Grid size={item.size} key={item.label}>
          {renderCard(item.value, item.label, item.icon)}
        </Grid>
      ))}
    </Grid>
  );
};

export default Summary;
