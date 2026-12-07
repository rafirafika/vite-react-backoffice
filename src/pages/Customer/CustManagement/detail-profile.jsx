import {
  Box,
  Grid,
  Stack,
  Button,
  useTheme,
  Skeleton,
  Typography,
  CardContent,
  useMediaQuery,
} from '@mui/material';
import {
  mailing,
  resident,
  amlEkycInfo,
  contactInfo,
  employement,
  refereeCode,
  bankAccount,
  personalInfo,
  additionalInfo,
  workFlowAction,
  uploadedDocument,
} from './components/generate-data';
import { useSelector, useDispatch } from 'react-redux';
import { downloadFile, resetData } from '@/slices/MyTask/DueDiligence.slice';
import { c_date, isAnyLoading } from '@/utils/function';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import Loader from '@/components/Loader';
import download from 'downloadjs';
import Accordion from '@/components/Accordion';
import RenderInfo from '@/components/RenderInfo';

function DetailProfile() {
  const { t } = useTranslation();
  const { detail, statusDetail } = useSelector((state) => state.custManagement);
  const { stCustomerSt, lovCustomerSt } = useSelector((state) => state.lov);
  const { listDoc, statusListDoc, statusDownload } = useSelector((state) => state.dueDiligence);
  const [idFileDD, setIdFileDD] = useState(''); //id file download
  const theme = useTheme();
  const mdDown = useMediaQuery(theme.breakpoints.down('md'));
  const dispatch = useDispatch();

  const renderCardInfo = (header, dataLeft = [], dataRight = [], isFull = false) => {
    return (
      <Accordion header={header}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: isFull ? 12 : 6, lg: isFull ? 12 : 6 }}>
            {dataLeft?.map((item) => {
              let cls = item.hideLine ? 'styleLastRow' : 'styleRow';
              return (
                <Box
                  className={mdDown ? 'styleRow' : cls}
                  key={item.title}
                  data-testid={`info-${item.title}`}
                >
                  <RenderInfo
                    label={item.title}
                    value={item.value}
                    loading={isAnyLoading(statusDetail)}
                    sizeLabel={item.sizeLabel}
                    sizeValue={item.sizeValue}
                  />
                </Box>
              );
            })}
          </Grid>

          {dataRight?.length > 0 && (
            <Grid size={{ xs: 12, md: isFull ? 12 : 6, lg: isFull ? 12 : 6 }}>
              {dataRight?.map((item) => (
                <Box
                  className={item.hideLine ? 'styleLastRow' : 'styleRow'}
                  key={item.title}
                  data-testid={`info-${item.title}`}
                >
                  <RenderInfo
                    label={item.title}
                    value={item.value}
                    loading={isAnyLoading(statusDetail)}
                  />
                </Box>
              ))}
            </Grid>
          )}
        </Grid>
      </Accordion>
    );
  };

  const renderCardAdditionalInfo = (
    header,
    dataLeft = [],
    dataRight = [],
    dataAdditionalLeft = [],
    dataAdditionalRight = []
  ) => {
    return (
      <Accordion header={header}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 6, lg: 6 }}>
            {dataLeft?.map((item) => {
              let cls = item.hideLine ? 'styleLastRow' : 'styleRow';
              return (
                <Box className={mdDown ? 'styleRow' : cls} key={item.title}>
                  <RenderInfo
                    label={item.title}
                    value={item.value}
                    loading={isAnyLoading(statusDetail)}
                    sizeLabel={item.sizeLabel}
                    sizeValue={item.sizeValue}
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
                  sizeLabel={item.sizeLabel}
                  sizeValue={item.sizeValue}
                />
              </Box>
            ))}
          </Grid>
        </Grid>
        <Grid container spacing={3} mt="1rem">
          <Grid size={{ xs: 12, md: 6, lg: 6 }}>
            {dataAdditionalLeft?.map((item) => {
              let cls = item.hideLine ? 'styleLastRow' : 'styleRow';
              return (
                <Box className={mdDown ? 'styleRow' : cls} key={item.title}>
                  <RenderInfo
                    label={item.title}
                    value={item.value}
                    loading={isAnyLoading(statusDetail)}
                    sizeLabel={item.sizeLabel}
                    sizeValue={item.sizeValue}
                  />
                </Box>
              );
            })}
          </Grid>

          <Grid size={{ xs: 12, md: 6, lg: 6 }}>
            {dataAdditionalRight?.map((item) => (
              <Box className={item.hideLine ? 'styleLastRow' : 'styleRow'} key={item.title}>
                <RenderInfo
                  label={item.title}
                  value={item.value}
                  loading={isAnyLoading(statusDetail)}
                  sizeLabel={item.sizeLabel}
                  sizeValue={item.sizeValue}
                />
              </Box>
            ))}
          </Grid>
        </Grid>
      </Accordion>
    );
  };

  const renderPersonalInfo = () => {
    const { dataLeft, dataRight } = personalInfo(detail);
    return renderCardInfo(t('personalInfo'), dataLeft, dataRight);
  };

  const renderContactInfo = () => {
    const { dataLeft, dataRight } = contactInfo(detail);
    return renderCardInfo(t('contactInfo'), dataLeft, dataRight);
  };

  const renderResident = () => {
    const { dataLeft, dataRight } = resident(detail);
    return renderCardInfo(t('residentAdd'), dataLeft, dataRight);
  };

  const renderMailing = () => {
    const { dataLeft, dataRight } = mailing(detail);
    return renderCardInfo(t('mailingAdd'), dataLeft, dataRight);
  };

  const renderEmployment = () => {
    const { dataLeft, dataRight } = employement(detail);
    return renderCardInfo(t('employmentInfo'), dataLeft, dataRight);
  };

  const renderAdditional = () => {
    const {
      dataLeft,
      dataRight,
      dataAdditionalLeft = [],
      dataAdditionalRight = [],
    } = additionalInfo(detail);
    return renderCardAdditionalInfo(
      t('additionalInfo'),
      dataLeft,
      dataRight,
      dataAdditionalLeft,
      dataAdditionalRight
    );
  };

  const renderAmlEkyc = () => {
    const { dataLeft, dataRight } = amlEkycInfo(detail);
    return renderCardInfo(t('AmlEkycResult'), dataLeft, dataRight);
  };

  const rendeBankAcc = () => {
    return (
      <Accordion header={t('bankAccRedem')}>
        {bankAccount(detail, isAnyLoading(statusDetail))}
      </Accordion>
    );
  };

  const rendeReferee = () => {
    const { dataLeft } = refereeCode(detail);
    return renderCardInfo(t('refereeCode'), dataLeft, [], true);
  };

  const renderWorkflow = () => {
    const { dataLeft } = workFlowAction(detail);
    return (
      <Accordion header={t('workflowAct')}>
        {dataLeft?.map((item) => {
          let cls = item.hideLine ? 'styleLastRow' : 'styleRow';
          return (
            <Box className={mdDown ? 'styleRow' : cls} key={item.title}>
              <RenderInfo
                label={item.title}
                value={item.value}
                loading={isAnyLoading(statusDetail)}
                sizeLabel={item.sizeLabel}
                sizeValue={item.sizeValue}
              />
            </Box>
          );
        })}
      </Accordion>
    );
  };

  const renderUploadedDocs = () => {
    return (
      <Accordion header={t('uploadedSupportDoc')}>
        {uploadedDocument({
          doc: listDoc,
          downloadID: idFileDD,
          onLoad: isAnyLoading(statusListDoc),
          onDownload: isAnyLoading(statusDownload),
          downloadDoc: (row) => {
            void onDownloadDoc(row);
          },
        })}
      </Accordion>
    );
  };
  const getStatusLabel = (code) => {
    if (isAnyLoading(statusDetail, stCustomerSt)) return <Loader />;

    const label = lovCustomerSt?.find((item) => item.lovCode === code)?.lovName ?? '';
    return <span>{label || '- - -'}</span>;
  };

  const onDownloadDoc = async (item) => {
    setIdFileDD(item.id);
    const resp = await dispatch(
      downloadFile({ ecddId: detail?.ecddStatus?.id, docId: item.id })
    ).unwrap();
    dispatch(resetData('statusDownload'));
    download(resp, item.fileName);
  };

  return (
    <Stack spacing={2}>
      <CardContent sx={{ padding: '0rem 0.625rem' }}>
        <Grid
          container
          alignItems={'center'}
          spacing={1}
          sx={{ paddingLeft: '0.625rem', paddingRight: '0.625rem' }}
        >
          <Grid size={{ xs: 12, sm: 2, md: 2, lg: 2 }}>
            <Typography variant="subtitle1" fontWeight={600}>
              {t('submitDate')}
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6 }}>
            <Typography variant="subtitle1">
              {isAnyLoading(statusDetail) ? (
                <Skeleton height="35px" width="50%" variant="rounded" animation="wave" />
              ) : (
                c_date(detail.createdDate)
              )}
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 4, md: 4, lg: 4 }} textAlign={'right'}>
            <Button
              variant="outlined"
              sx={{
                minWidth: 120,
                cursor: 'default',
                fontWeight: 600,
                borderWidth: '2px',
              }}
            >
              {getStatusLabel(detail.sts)}
            </Button>
          </Grid>
        </Grid>
      </CardContent>

      <Box>
        {renderPersonalInfo()}
        {renderContactInfo()}
        {renderResident()}
        {renderMailing()}
        {renderEmployment()}
        {renderAmlEkyc()}
        {renderAdditional()}
        {rendeReferee()}
        {rendeBankAcc()}
        {renderUploadedDocs()}
        {renderWorkflow()}
      </Box>
    </Stack>
  );
}
export default DetailProfile;
