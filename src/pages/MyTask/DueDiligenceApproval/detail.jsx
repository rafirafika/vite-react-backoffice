import {
  Box,
  Card,
  Grid,
  Stack,
  Button,
  Divider,
  useTheme,
  Typography,
  CardContent,
  CardActions,
  ButtonGroup,
  useMediaQuery,
} from '@mui/material';
import {
  isAnyError,
  c_datetime,
  formatBytes,
  extractFiles,
  isAnyLoading,
  isAnySuccess,
  convertMBToBytes,
} from '@/utils/function';
import {
  getDetail,
  resetData,
  getListDoc,
  deleteFile,
  uploadFile,
  updateTask,
  downloadFile,
} from '@/slices/MyTask/DueDiligence.slice';
import {
  mailing,
  resident,
  amlEkycInfo,
  contactInfo,
  refereeCode,
  employement,
  bankAccount,
  personalInfo,
  additionalInfo,
} from '@/pages/Customer/CustManagement/components/generate-data';
import { useEffect, useLayoutEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { DataMenu } from '@/routes/url-path';
import { confirm } from '@/components/Confirmation';
import Toast from '@/components/CogoToast';
import Input from '@/components/Input/input';
import download from 'downloadjs';
import PropTypes from 'prop-types';
import InputFile from '@/components/Input/input-file';
import Accordion from '@/components/Accordion';
import PageLoader from '@/components/PageLoader';
import RenderInfo from '@/components/RenderInfo';
import ContentLayout from '@/components/ContentLayout';
import TablePagination from '@/components/TablePagination';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import DownloadForOfflineIcon from '@mui/icons-material/DownloadForOffline';

function Detail(props) {
  const { ableToUpdate } = props;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const theme = useTheme();
  const { t } = useTranslation();
  const { id } = useParams();
  const {
    detail,
    listDoc,
    statusSubmit,
    statusDetail,
    statusUpdDoc,
    statusListDoc,
    statusDownload,
    statusDeleteDoc,
  } = useSelector((state) => state.dueDiligence);
  const [comment, setComment] = useState('');
  const [commentErr, setCommentErr] = useState('');
  const [uploadDocErr, setUploadDocErr] = useState('');
  const [uploadDoc, setUploadDoc] = useState({
    fileName: '',
    ext: '',
    file: null,
  });
  const [idFileDD, setIdFileDD] = useState(''); //id file download delete

  const mdDown = useMediaQuery(theme.breakpoints.down('md'));

  useLayoutEffect(() => {
    dispatch(resetData(['detail', 'listDoc', 'statusSubmit', 'statusDetail', 'statusListDoc']));
  }, []);

  useEffect(() => {
    const exec = async () => {
      const detail = await dispatch(getDetail(id)).unwrap();
      if (detail?.ecddStatus?.id) {
        dispatch(getListDoc(detail?.ecddStatus?.id));
      }
    };
    void exec();
  }, [id]);

  useEffect(() => {
    if (
      isAnyError(statusDownload, statusDeleteDoc) ||
      isAnySuccess(statusDownload, statusDeleteDoc)
    ) {
      setIdFileDD('');
    }
  }, [statusDownload, statusDeleteDoc]);

  const renderCardInfo = (
    header,
    dataLeft = [],
    dataRight = [],
    isTable = false,
    isFull = false
  ) => {
    return (
      <Accordion header={header}>
        {(() => {
          if (isTable) {
            return <>{dataLeft}</>;
          }

          return (
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: isFull ? 12 : 6, lg: isFull ? 12 : 6 }}>
                {dataLeft.map((item) => {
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

              {dataRight?.length > 0 && (
                <Grid size={{ xs: 12, md: isFull ? 12 : 6, lg: isFull ? 12 : 6 }}>
                  {dataRight.map((item) => (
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
              )}
            </Grid>
          );
        })()}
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
    const { dataLeft, dataRight, dataAdditionalLeft, dataAdditionalRight } = additionalInfo(detail);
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
    const content = bankAccount(detail, isAnyLoading(statusDetail));
    return renderCardInfo(t('bankAccRedem'), content, [], true, false);
  };

  const rendeReferee = () => {
    const { dataLeft } = refereeCode(detail);
    return renderCardInfo(t('refereeCode'), dataLeft, [], false, true);
  };

  const renderBtnDownloadDelete = (row) => {
    return (
      <ButtonGroup variant="text" size="small">
        <Button
          onClick={() => onDownloadDoc(row)}
          loading={idFileDD === row.id && isAnyLoading(statusDownload)}
        >
          <DownloadForOfflineIcon sx={{ fontSize: '1.25rem' }} />
        </Button>
        {ableToUpdate && (
          <Button
            onClick={() => onDeleteDoc(row.id)}
            loading={idFileDD === row.id && isAnyLoading(statusDeleteDoc)}
          >
            <DeleteSweepIcon sx={{ fontSize: '1.25rem' }} />
          </Button>
        )}
      </ButtonGroup>
    );
  };

  const onUploadDoc = async () => {
    await dispatch(uploadFile({ ecddId: detail?.ecddStatus?.id, file: uploadDoc.file })).unwrap();
    Toast.success(t('successUpload'));
    setUploadDoc({ fileName: '', ext: '', file: null });
    dispatch(resetData('statusUpdDoc'));
    dispatch(getListDoc(detail?.ecddStatus?.id));
  };

  const onDeleteDoc = (code) => {
    confirm({
      message: t('confirmDelete'),
      onConfirm: async () => {
        setIdFileDD(code);
        await dispatch(deleteFile({ ecddId: detail?.ecddStatus?.id, docId: code })).unwrap();
        Toast.success(t('successDelete'));
        dispatch(resetData('statusDeleteDoc'));
        dispatch(getListDoc(detail?.ecddStatus?.id));
      },
    }).catch(() => {});
  };

  const onDownloadDoc = async (item) => {
    setIdFileDD(item.id);
    const resp = await dispatch(
      downloadFile({ ecddId: detail?.ecddStatus?.id, docId: item.id })
    ).unwrap();
    dispatch(resetData('statusDownload'));
    download(resp, item.fileName);
  };

  const onActionTask = (act) => {
    const txt = act === 'approve' ? t('confirmApproveTask') : t('confirmRejectTask');
    confirm({
      message: txt,
      onConfirm: async () => {
        if (!comment) {
          setCommentErr(t('plsEnterComment'));
          return;
        }
        const dataToSend = {
          workflowActionComment: comment,
          status: act === 'approve' ? '2' : '3',
        };
        console.log(dataToSend);
        await dispatch(updateTask({ ecddId: detail?.ecddStatus?.id, data: dataToSend })).unwrap();
        Toast.success(t('successUpdate'));
        dispatch(resetData('statusSubmit'));
        void navigate(DataMenu.MNU_TASK_DUE_DILIGENCE.path);
      },
    }).catch(() => {});
  };

  const handleErrFile = (dataFile, extArray, maxSize) => {
    let newErr = [];
    if (!extArray.includes(dataFile.extension)) {
      newErr.push(`${t('permittedTypeFile')} ${extArray.join(', ')}`);
    }
    if (dataFile.size > maxSize) {
      newErr.push(`${t('maxSize')} ${formatBytes(maxSize)}`);
    }
    if (!dataFile.validName) {
      newErr.push(`${t('permittedFileName')} ${t('alphaNumeric').toLowerCase()}`);
    }
    return newErr;
  };

  const onChangeFile = (e, fileInfo) => {
    let maxFileNumber = 5;
    let maxFileInBytes = convertMBToBytes(maxFileNumber);
    const extensionArr = ['pdf'];

    const { id, files } = e;
    if (files) {
      const dataFile = extractFiles(files[0]);
      if (
        dataFile.validName &&
        dataFile.size <= maxFileInBytes &&
        extensionArr.includes(dataFile.extension)
      ) {
        setUploadDoc({
          fileName: dataFile.name,
          ext: dataFile.extension,
          file: fileInfo,
        });
        setUploadDocErr('');
      } else {
        const messageError = handleErrFile(dataFile, extensionArr, maxFileInBytes);
        setUploadDoc({
          fileName: '',
          ext: '',
          file: null,
        });
        setUploadDocErr(messageError.join(', '));
        document.getElementById(id).value = null;
      }
    }
  };

  const renderUplodedDocument = () => {
    const renderDataTable = () => {
      return (
        <Stack gap={'0.5rem'} mt={'0.5rem'}>
          {ableToUpdate && (
            <Box display={'flex'}>
              <InputFile
                base64={false}
                showBtnTxt={true}
                error={uploadDocErr}
                acceptTypeFile=".pdf"
                onChange={onChangeFile}
                id={'uploadSuppDocEDD'}
                name={'uploadSuppDocEDD'}
                filename={uploadDoc.fileName}
              />
              <Button
                sx={{ ml: '1rem' }}
                variant="contained"
                onClick={onUploadDoc}
                disabled={!uploadDoc.file}
                loading={isAnyLoading(statusUpdDoc)}
              >
                {t('upload')}
              </Button>
            </Box>
          )}
          <TablePagination
            keyBody="id"
            disabledClick={true}
            dataRaw={listDoc ?? []}
            loading={isAnyLoading(statusListDoc)}
            dataMaping={[
              {
                label: t('fileName'),
                width: 300,
                key: 'fileName',
              },
              {
                label: t('fileSize'),
                width: 300,
                key: 'fileSize',
                child: (row) => formatBytes(row.fileSize),
              },
              {
                label: t('uploadDate'),
                width: 200,
                hAlign: 'center',
                bAlign: 'center',
                key: 'uploadedAt',
                child: (row) => c_datetime(row.uploadedAt),
              },
              {
                label: t('action'),
                width: 200,
                hAlign: 'center',
                bAlign: 'center',
                key: 'action',
                child: (row) => renderBtnDownloadDelete(row),
              },
            ]}
          />
        </Stack>
      );
    };
    return renderCardInfo(t('uploadSupportDoc'), renderDataTable(), [], true);
  };

  const renderWorkflowAct = () => {
    return (
      <Accordion header={t('workflowAct')}>
        <Stack gap={'0.5rem'} mt={'0.5rem'}>
          <Typography variant="subtitle1">{t('commentIfAny')}</Typography>
          <Input
            rows={5}
            multiline
            name="comment"
            value={comment}
            error={commentErr}
            onChange={(e) => {
              setComment(e.value);
              setCommentErr('');
            }}
          />
        </Stack>
      </Accordion>
    );
  };

  return (
    <>
      <PageLoader open={isAnyLoading(statusSubmit)} loadingText={t('savingInProgress')} />
      <ContentLayout>
        <Card variant="outlined">
          <CardContent sx={{ padding: '1.5rem' }}>
            <Stack gap={2}>
              <Box textAlign={'right'}>
                <Button
                  variant="outlined"
                  sx={{ minWidth: 120, cursor: 'default', fontWeight: 600, borderWidth: '2px' }}
                >
                  {'pending'}
                </Button>
              </Box>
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
                {renderUplodedDocument()}
                {renderWorkflowAct()}
              </Box>
            </Stack>
          </CardContent>
          <Divider />
          <CardActions sx={{ justifyContent: 'end', padding: '1rem !important' }}>
            {ableToUpdate && (
              <>
                <Button
                  variant="contained"
                  disabled={isAnyLoading(statusDetail)}
                  onClick={() => onActionTask('approve')}
                >
                  {t('approve')}
                </Button>
                <Button
                  variant="contained"
                  color="error"
                  disabled={isAnyLoading(statusDetail)}
                  onClick={() => onActionTask('reject')}
                >
                  {t('reject')}
                </Button>
              </>
            )}
            <Button
              variant="contained"
              disabled={isAnyLoading(statusDetail)}
              onClick={() => {
                void navigate(DataMenu.MNU_TASK_DUE_DILIGENCE.path);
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
