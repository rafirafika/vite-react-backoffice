import {
  Box,
  Card,
  Grid,
  Stack,
  Button,
  Divider,
  useTheme,
  CardContent,
  CardActions,
  useMediaQuery,
  Typography,
} from '@mui/material';
import { getStatusTrx, typeTrx, getStatusRefund } from './constant';
import { useEffect, useLayoutEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { c_datetime, isAnyLoading } from '@/utils/function';
import { useNavigate, useParams } from 'react-router-dom';
import { getDetail, resetData } from '@/slices/Transaction/TrxInquiry.slice';
import { useTranslation } from 'react-i18next';
import { DataMenu } from '@/routes/url-path';
import Loader from '@/components/Loader';
import Accordion from '@/components/Accordion';
import RenderInfo from '@/components/RenderInfo';
import TextCurrency from '@/components/TextCurrency/TextCurrency';
import ContentLayout from '@/components/ContentLayout';
import TablePagination from '@/components/TablePagination';

function Detail() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const theme = useTheme();
  const { t } = useTranslation();
  const { id } = useParams();
  const { statusDetail, detail } = useSelector((state) => state.trxInquiry);
  const data = detail?.details?.[0] || {};
  const dataSO = detail?.details?.find(
    (item) => item.type.toLowerCase() === 'switchout' || item.type.toLowerCase() === 'switchall'
  );
  const dataSI = detail?.details?.find((item) => item.type.toLowerCase() === 'switchin');

  const mdDown = useMediaQuery(theme.breakpoints.down('md'));

  useLayoutEffect(() => {
    dispatch(resetData(['statusDetail', 'detail']));
  }, []);

  useEffect(() => {
    dispatch(getDetail(id));
  }, [id]);

  const renderCardInfo = (header, dataLeft, dataRight, isTable = false) => {
    return (
      <Accordion header={header}>
        {(() => {
          if (isTable) {
            return dataLeft;
          }

          return (
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6, lg: 6 }}>
                {dataLeft.map((item) => {
                  let cls = item.hideLine ? 'styleLastRow' : 'styleRow';
                  return (
                    <Box className={mdDown ? 'styleRow' : cls} key={item.title}>
                      <RenderInfo
                        label={item.title}
                        value={item.value}
                        loading={isAnyLoading(statusDetail)}
                      />
                    </Box>
                  );
                })}
              </Grid>

              <Grid size={{ xs: 12, md: 6, lg: 6 }}>
                {dataRight.map((item) => (
                  <Box className={item.hideLine ? 'styleLastRow' : 'styleRow'} key={item.title}>
                    <RenderInfo
                      label={item.title}
                      value={item.value}
                      loading={isAnyLoading(statusDetail)}
                    />
                  </Box>
                ))}
              </Grid>
            </Grid>
          );
        })()}
      </Accordion>
    );
  };

  const renderCustomerInfo = () => {
    const dataLeft = [
      {
        title: t('identityNumber'),
        value: detail?.customer?.idNo,
        hideLine: true,
      },
    ];
    const dataRight = [
      {
        title: t('customerName'),
        value: detail?.customer?.name,
        hideLine: true,
      },
    ];
    return renderCardInfo(t('customerInfo'), dataLeft, dataRight);
  };

  const renderTableHistory = (data) => {
    const filtered = data?.filter((item) => item?.changedValues?.status);
    return (
      <TablePagination
        keyBody="id"
        disabledClick={true}
        dataRaw={filtered ?? []}
        loading={isAnyLoading(statusDetail)}
        dataMaping={[
          {
            label: t('date'),
            width: 150,
            key: 'lastUpdated',
            child: (row) => c_datetime(row.lastUpdated),
          },

          {
            label: t('host'),
            width: 150,
            key: 'host',
            child: (row) => row.changedValues?.host,
          },
          {
            label: t('desc'),
            width: 170,
            key: 'desc',
            child: (row) => row.changedValues?.description,
          },
          {
            label: t('hostRefNo'),
            width: 210,
            key: 'hostRefNo',
            child: (row) => row.changedValues?.hostRefNo,
          },
          {
            label: t('status'),
            width: 170,
            key: 'status',
            child: (row) => getStatusTrx(row?.changedValues?.status),
          },
          {
            label: t('error'),
            width: 150,
            key: 'error',
            child: (row) => row.changedValues?.error,
          },
        ]}
      />
    );
  };

  const getBankAcc = () => {
    const bankAccName = detail?.bankAccountName;
    const bankAccNo = detail?.bankAccountNo;
    const bankAcc = [bankAccName, bankAccNo].filter(Boolean).join(' / ');
    return bankAcc;
  };

  const dataTrxSwitchOut = () => {
    const unit = Number(dataSO?.compUnit ?? dataSO?.actUnit ?? dataSO?.unit) || 0;
    const nav = dataSO?.status === '5' ? Number(dataSO?.compNav ?? 0) : Number(dataSO?.nav ?? 0);

    const dataLeft = [
      {
        title: t('trxType'),
        value: 'Switch Out',
      },
      {
        title: t('unit'),
        value:
          unit > 0 ? <TextCurrency value={unit} decimalScale={4} fixedDecimalScale={true} /> : '',
      },
      {
        title: t('amount'),
        value: (
          <TextCurrency
            prefix={'RM '}
            decimalScale={2}
            value={dataSO?.compAmount ?? dataSO?.actAmt ?? dataSO?.amount ?? 0}
            fixedDecimalScale={true}
          />
        ),
        hideLine: true,
      },
    ];

    const dataRight = [
      {
        title: t('fundName'),
        value: dataSO?.fundName,
      },

      {
        title: t('nav'),
        value:
          nav > 0 ? (
            <TextCurrency prefix={'RM '} decimalScale={4} value={nav} fixedDecimalScale={true} />
          ) : (
            '-'
          ),
      },
      {
        title: t('agent'),
        value: detail?.agentCode
          ? [detail?.agentCode, detail?.agentName].filter(Boolean).join(' - ')
          : '',
      },
    ];
    return { dataLeft, dataRight };
  };

  const dataTrxSwitchIn = () => {
    const unit = Number(dataSI?.compUnit ?? dataSI?.actUnit ?? dataSI?.unit) || 0;

    const nav =
      dataSI?.status === '5' ? Number(dataSI?.compNavFundTo ?? 0) : Number(dataSI?.navFundTo ?? 0);

    const dataLeft = [
      {
        title: t('trxType'),
        value: 'Switch In',
      },
      {
        title: t('amount'),
        value: (
          <TextCurrency
            prefix={'RM '}
            decimalScale={2}
            value={dataSI?.compAmount ?? dataSI?.actAmt ?? dataSI?.amount ?? 0}
            fixedDecimalScale={true}
          />
        ),
      },
      {
        title: t('unit'),
        value:
          unit > 0 ? <TextCurrency value={unit} decimalScale={4} fixedDecimalScale={true} /> : '',
        hideLine: true,
      },
    ];

    const dataRight = [
      {
        title: t('fundName'),
        value: dataSI?.fundName,
      },

      {
        title: t('nav'),
        value:
          nav > 0 ? (
            <TextCurrency prefix={'RM '} decimalScale={4} value={nav} fixedDecimalScale={true} />
          ) : (
            '-'
          ),
      },
      {
        title: t('agent'),
        value: detail?.agentCode
          ? [detail?.agentCode, detail?.agentName].filter(Boolean).join(' - ')
          : '',
      },
    ];
    return { dataLeft, dataRight };
  };

  const renderTrxSwitch = () => {
    const switchOut = dataTrxSwitchOut();
    const switchIn = dataTrxSwitchIn();
    const dataLeft = [
      {
        title: t('submitDate'),
        value: c_datetime(detail?.createdDate),
        hideLine: true,
      },
    ];
    const dataRight = [
      {
        title: t('reffNo'),
        value: detail?.trxRefNo,
        hideLine: true,
      },
    ];
    return (
      <Accordion header={t('trxDetail')}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6, lg: 6 }}>
            {dataLeft?.map((item) => {
              let cls = item.hideLine ? 'styleLastRow' : 'styleRow';
              return (
                <Box className={mdDown ? 'styleRow' : cls} key={item.title}>
                  <RenderInfo
                    label={item.title}
                    value={item.value}
                    loading={isAnyLoading(statusDetail)}
                  />
                </Box>
              );
            })}
          </Grid>

          <Grid size={{ xs: 12, md: 6, lg: 6 }}>
            {dataRight?.map((item) => (
              <Box className={item.hideLine ? 'styleLastRow' : 'styleRow'} key={item.title}>
                <RenderInfo
                  label={item.title}
                  value={item.value}
                  loading={isAnyLoading(statusDetail)}
                />
              </Box>
            ))}
          </Grid>
        </Grid>
        <Divider />
        <Grid container spacing={2} mt={'2rem'}>
          <Grid size={{ xs: 12, md: 6, lg: 6 }}>
            {switchOut?.dataLeft?.map((item) => {
              let cls = item.hideLine ? 'styleLastRow' : 'styleRow';
              return (
                <Box className={mdDown ? 'styleRow' : cls} key={item.title}>
                  <RenderInfo
                    label={item.title}
                    value={item.value}
                    loading={isAnyLoading(statusDetail)}
                  />
                </Box>
              );
            })}
          </Grid>

          <Grid size={{ xs: 12, md: 6, lg: 6 }}>
            {switchOut?.dataRight?.map((item) => (
              <Box className={item.hideLine ? 'styleLastRow' : 'styleRow'} key={item.title}>
                <RenderInfo
                  label={item.title}
                  value={item.value}
                  loading={isAnyLoading(statusDetail)}
                />
              </Box>
            ))}
          </Grid>
        </Grid>
        <Divider />
        <Grid container spacing={2} mt={'2rem'}>
          <Grid size={{ xs: 12, md: 6, lg: 6 }}>
            {switchIn?.dataLeft?.map((item) => {
              let cls = item.hideLine ? 'styleLastRow' : 'styleRow';
              return (
                <Box className={mdDown ? 'styleRow' : cls} key={item.title}>
                  <RenderInfo
                    label={item.title}
                    value={item.value}
                    loading={isAnyLoading(statusDetail)}
                  />
                </Box>
              );
            })}
          </Grid>

          <Grid size={{ xs: 12, md: 6, lg: 6 }}>
            {switchIn?.dataRight?.map((item) => (
              <Box className={item.hideLine ? 'styleLastRow' : 'styleRow'} key={item.title}>
                <RenderInfo
                  label={item.title}
                  value={item.value}
                  loading={isAnyLoading(statusDetail)}
                />
              </Box>
            ))}
          </Grid>
        </Grid>
      </Accordion>
    );
  };

  const renderTrxPurchase = () => {
    const amount = Number(data?.orderAmt ?? detail?.amount) || 0;
    const netAmount = Number(data?.calculatedTotalAmount) || 0;

    const salesChargePercent = Number(data?.salesChargePercent) || 0;
    const serviceTaxRate = Number(data?.serviceTaxRate) || 0;

    const dataLeft = [
      {
        title: t('submitDate'),
        value: c_datetime(data?.createdDate),
      },
      {
        title: t('trxType'),
        value: typeTrx.find((item) => item.value.toLowerCase() === data.type?.toLowerCase())?.label,
      },
      {
        title: t('fundName'),
        value: data?.fundName,
      },
      {
        title: t('mfundAccount'),
        value: detail?.accountNo,
      },
      {
        title: t('totalAmount'),
        value: (
          <TextCurrency decimalScale={2} fixedDecimalScale={true} value={amount} prefix={'RM '} />
        ),
      },
      {
        title: t('netInvestAmount'),
        value: (
          <TextCurrency
            decimalScale={2}
            fixedDecimalScale={true}
            value={netAmount}
            prefix={'RM '}
          />
        ),
      },
      {
        title: t('salesCharge'),
        value: (
          <Stack direction={'row'} gap={'0.5rem'}>
            <TextCurrency
              prefix={'RM '}
              decimalScale={2}
              value={data?.calculatedSalesChargeAmount}
              fixedDecimalScale={true}
            />
            <span>{`(${salesChargePercent}%)`}</span>
          </Stack>
        ),
      },
      {
        title: t('sst'),
        value: (
          <Stack direction={'row'} gap={'0.5rem'}>
            <TextCurrency
              value={data?.calculatedServiceTaxAmount}
              prefix={'RM '}
              decimalScale={2}
              fixedDecimalScale={true}
            />
            <span>{`(${serviceTaxRate}%)`}</span>
          </Stack>
        ),
        hideLine: true,
      },
    ];

    const unit = Number(data?.compUnit ?? data?.actUnit ?? data?.unit) || 0;
    const adminFee = Number(detail?.feeAmount ?? 0) || 0;
    const nav = data?.status === '5' ? Number(data?.compNav ?? 0) : Number(data?.nav ?? 0);
    const dataRight = [
      {
        title: t('reffNo'),
        value: data?.trxRefNo,
      },
      {
        title: t('nav'),
        value:
          nav > 0 ? (
            <TextCurrency prefix={'RM '} decimalScale={4} value={nav} fixedDecimalScale={true} />
          ) : (
            ''
          ),
      },
      {
        title: t('unit'),
        value:
          unit > 0 ? <TextCurrency value={unit} decimalScale={4} fixedDecimalScale={true} /> : '',
      },
      {
        title: t('adminFee'),
        value:
          adminFee > 0 ? (
            <TextCurrency
              prefix={'RM '}
              decimalScale={2}
              value={adminFee}
              fixedDecimalScale={true}
            />
          ) : (
            ''
          ),
      },
      {
        title: t('promoCode'),
        value: data?.campaignCode,
      },
      {
        title: t('activateRsp'),
        value: detail?.rspRegistration === true ? t('yes') : t('no'),
      },
      {
        title: t('agent'),
        value: detail?.agentCode
          ? [detail?.agentCode, detail?.agentName].filter(Boolean).join(' - ')
          : '',
      },
    ];
    return renderCardInfo(t('trxDetail'), dataLeft, dataRight);
  };

  const renderTrxRedeem = () => {
    const amount = Number(data?.compAmount ?? data?.actAmt ?? detail?.amount) || 0;
    const unit = Number(data?.compUnit ?? data?.actUnit ?? data?.unit) || 0;
    const nav = data?.status === '5' ? Number(data?.compNav ?? 0) : Number(data?.nav ?? 0);
    const dataLeft = [
      {
        title: t('submitDate'),
        value: c_datetime(data?.createdDate),
      },
      {
        title: t('trxType'),
        value: typeTrx.find((item) => item.value.toLowerCase() === data.type?.toLowerCase())?.label,
      },
      {
        title: t('fundName'),
        value: data?.fundName,
      },
      {
        title: t('mfundAccount'),
        value: detail?.accountNo,
      },
      {
        title: t('redeemType'),
        value: data?.inputType || 'Unit',
      },
      {
        title: t('unit'),
        value:
          unit > 0 ? <TextCurrency value={unit} decimalScale={4} fixedDecimalScale={true} /> : '',
      },
      {
        title: t('nav'),
        value:
          nav > 0 ? (
            <TextCurrency prefix={'RM '} decimalScale={4} value={nav} fixedDecimalScale={true} />
          ) : (
            '-'
          ),
      },
      {
        title: t('amount'),
        value: (
          <TextCurrency prefix={'RM '} decimalScale={2} value={amount} fixedDecimalScale={true} />
        ),
        hideLine: true,
      },
    ];

    const dataRight = [
      {
        title: t('reffNo'),
        value: detail?.trxRefNo,
      },
      {
        title: t('bankName'),
        value: detail?.recipientBank,
      },
      {
        title: t('bankAccount'),
        value: getBankAcc(),
      },
      {
        title: t('agent'),
        value: detail?.agentCode
          ? [detail?.agentCode, detail?.agentName].filter(Boolean).join(' - ')
          : '',
      },
    ];
    return renderCardInfo(t('trxDetail'), dataLeft, dataRight);
  };

  const renderTrxDistribution = () => {
    const amount = Number(data?.compAmount ?? data?.actAmt ?? detail?.amount) || 0;

    const dataLeft = [
      {
        title: t('submitDate'),
        value: c_datetime(data?.createdDate),
      },
      {
        title: t('trxType'),
        value: typeTrx.find((item) => item.value.toLowerCase() === data.type?.toLowerCase())?.label,
      },
      {
        title: t('fundName'),
        value: data?.fundName,
      },
      {
        title: t('mfundAccount'),
        value: detail?.accountNo,
      },
      {
        title: t('totalAmount'),
        value: (
          <TextCurrency decimalScale={2} fixedDecimalScale={true} value={amount} prefix={'RM '} />
        ),
        hideLine: true,
      },
    ];

    const unit = Number(data?.compUnit ?? data?.actUnit ?? data?.unit) || 0;
    const nav = data?.status === '5' ? Number(data?.compNav ?? 0) : Number(data?.nav ?? 0);
    const dataRight = [
      {
        title: t('reffNo'),
        value: data?.trxRefNo,
      },
      {
        title: t('nav'),
        value:
          nav > 0 ? (
            <TextCurrency prefix={'RM '} decimalScale={4} value={nav} fixedDecimalScale={true} />
          ) : (
            '-'
          ),
      },
      {
        title: t('unit'),
        value:
          unit > 0 ? <TextCurrency value={unit} decimalScale={4} fixedDecimalScale={true} /> : '',
      },
      ...(detail?.agentCode
        ? [
            {
              title: t('agent'),
              value: detail?.agentCode
                ? [detail?.agentCode, detail?.agentName].filter(Boolean).join(' - ')
                : '',
            },
          ]
        : []),
    ];
    return renderCardInfo(t('trxDetail'), dataLeft, dataRight);
  };
  const renderTrxSummary = () => {
    if (['sell', 'redeem', 'cooloff'].includes(detail?.type?.toLowerCase())) {
      return renderTrxRedeem();
    } else if (['switch'].includes(detail?.type?.toLowerCase())) {
      return renderTrxSwitch();
    } else if (['distribution'].includes(detail?.type?.toLowerCase())) {
      return renderTrxDistribution();
    } else {
      return renderTrxPurchase();
    }
  };

  const renderTrxHistoryDefault = () => {
    let defaultLog = structuredClone(data?.transactionStatusLogs ?? []);
    //add refund status to trx log purchase/buy
    if (['buy'].includes(detail?.type?.toLowerCase()) && detail?.refund?.createDate) {
      const hostRefNo =
        detail?.refund?.status === '6' ? detail?.refund?.paymentId : detail?.refund?.refundId;

      defaultLog.push({
        lastUpdated: detail?.refund?.createDate,
        changedValues: {
          host: 'Payment Gateway',
          description: 'Refund',
          hostRefNo: hostRefNo,
          status: getStatusRefund(detail?.refund?.status),
          error: detail?.refund?.failedReason,
        },
      });
    }
    return renderCardInfo(t('trxHistory'), renderTableHistory(defaultLog), null, true);
  };

  const renderTrxHistorySwitch = () => {
    return (
      <Accordion header={t('trxHistory')}>
        <Stack gap={'1rem'}>
          <Stack gap={'0.5rem'}>
            <Typography variant="subtitle1" fontWeight={500}>
              Switch Out
            </Typography>
            {renderTableHistory(dataSO?.transactionStatusLogs)}
          </Stack>
          <Stack gap={'0.5rem'}>
            <Typography variant="subtitle1" fontWeight={500}>
              Switch In
            </Typography>
            {renderTableHistory(dataSI?.transactionStatusLogs)}
          </Stack>
        </Stack>
      </Accordion>
    );
  };

  const renderTrxHistory = () => {
    if (['switch'].includes(detail?.type?.toLowerCase())) {
      return renderTrxHistorySwitch();
    } else {
      return renderTrxHistoryDefault();
    }
  };

  return (
    <ContentLayout>
      <Card variant="outlined">
        <CardContent sx={{ padding: '1.5rem' }}>
          <Stack gap={2}>
            <Box textAlign={'right'}>
              <Button
                variant="outlined"
                sx={{ minWidth: 120, cursor: 'default', fontWeight: 600, borderWidth: '2px' }}
              >
                {isAnyLoading(statusDetail) ? <Loader /> : getStatusTrx(detail.status)}
              </Button>
            </Box>
            <Box>
              {renderCustomerInfo()}
              {renderTrxSummary()}
              {renderTrxHistory()}
            </Box>
          </Stack>
        </CardContent>
        <Divider />
        <CardActions sx={{ justifyContent: 'end', padding: '1rem !important' }}>
          <Button
            variant="contained"
            disabled={isAnyLoading(statusDetail)}
            onClick={() => {
              void navigate(DataMenu.MNU_TRX_INQUIRY.path);
            }}
          >
            {t('back')}
          </Button>
        </CardActions>
      </Card>
    </ContentLayout>
  );
}
export default Detail;
