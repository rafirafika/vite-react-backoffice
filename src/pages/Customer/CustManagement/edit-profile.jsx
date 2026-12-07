import {
  Box,
  Card,
  Grid,
  Stack,
  Button,
  Divider,
  Skeleton,
  useTheme,
  Typography,
  CardActions,
  CardContent,
  useMediaQuery,
  CircularProgress,
} from '@mui/material';
import {
  getLovCity,
  getLovState,
  getAreaCode,
  getLovCountry,
  getCustomerStatus,
  getLovHostCtryPhoneArea,
  resetData as resetDataLov,
} from '@/slices/Lov.slice';
import {
  resident,
  amlEkycInfo,
  employement,
  refereeCode,
  bankAccount,
  contactInfo,
  personalInfo,
  additionalInfo,
  workFlowAction,
  uploadedDocument,
} from './components/generate-data';
import {
  getListDoc,
  downloadFile,
  resetData as resetDataEcdd,
} from '@/slices/MyTask/DueDiligence.slice';
import {
  getDetail,
  resetData,
  editCustomer,
  checkPostalCode,
} from '@/slices/Customer/CustManagement.slice';
import { c_date, isAnyLoading, autoScrollTo, isAnySuccess, isAnyError } from '@/utils/function';
import { useEffect, useState, useLayoutEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { DataMenu } from '@/routes/url-path';
import Toast from '@/components/CogoToast';
import Input from '@/components/Input/input';
import Loader from '@/components/Loader';
import download from 'downloadjs';
import RenderInfo from '@/components/RenderInfo';
import SelectFlag from '@/components/SelectFlag';
import PageLoader from '@/components/PageLoader';
import Validations from '@/utils/validations';
import InputNumber from '@/components/Input/input-number';
import SelectSearch from '@/components/Input/select-search';
import ContentLayout from '@/components/ContentLayout';

function DetailProfile() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const theme = useTheme();
  const { t } = useTranslation();
  const { id } = useParams();

  const { detail, statusDetail, statusSubmit, statusPostalCode, respPostalCode } = useSelector(
    (state) => state.custManagement
  );
  const { listDoc, statusListDoc, statusDownload } = useSelector((state) => state.dueDiligence);
  const {
    stCity,
    lovCity,
    stState,
    lovState,
    stCountry,
    lovCountry,
    stAreaCode,
    lovAreaCode,
    stCustomerSt,
    lovCustomerSt,
    stHostCtryPhoneArea,
    lovHostCtryPhoneArea,
  } = useSelector((state) => state.lov);

  const [form, setForm] = useState({
    city: '',
    email: '',
    state: '',
    country: '',
    line1: '',
    areaCode: '',
    mobileNo: '',
    postCode: '',
  });
  const [error, setError] = useState({});

  const mdDown = useMediaQuery(theme.breakpoints.down('md'));
  const [dataAreaCode, setDataAreaCode] = useState([]);
  const [idFileDD, setIdFileDD] = useState(''); //id file download

  useLayoutEffect(() => {
    dispatch(getCustomerStatus());
    dispatch(resetData(['detail', 'statusDetail']));
    dispatch(resetDataEcdd('listDoc'));
    dispatch(resetDataLov(['lovState', 'lovCountry', 'lovAreaCode']));
  }, []);

  useEffect(() => {
    const exec = async () => {
      if (!id) return;

      dispatch(getAreaCode());
      dispatch(getLovHostCtryPhoneArea());

      const countryList = await dispatch(getLovCountry()).unwrap();
      const detail = await dispatch(getDetail(id)).unwrap();
      if (detail?.ecddStatus?.id) {
        dispatch(getListDoc(detail?.ecddStatus?.id));
      }
      const contact = detail?.contacts?.find((x) => x.contactTypeCd === 'MAILING') ?? null;

      let isCountryExist = false;
      if (contact?.country) {
        isCountryExist = countryList?.some((item) => item.lovCode === contact?.country);
      }

      if (isCountryExist) {
        dispatch(getLovState({ parentCd: contact.country }));
        if (contact.state) dispatch(getLovCity({ parentCd: contact.state }));
      }

      const dataContactMobile = detail?.phoneContacts?.find((x) => x.phoneType === '03') ?? null;
      const areaCodeMobile = dataContactMobile?.areaCode?.replace('+', '') ?? '';
      const mobileNo = dataContactMobile?.phoneNumber ?? '';

      setForm({
        email: detail?.email ?? '',
        areaCode: areaCodeMobile,
        mobileNo: mobileNo,
        city: isCountryExist ? contact?.city : '',
        state: isCountryExist ? contact?.state : '',
        country: isCountryExist ? contact?.country : '',
        line1: contact?.line1 ?? '',
        postCode: contact?.postCode ?? '',
      });
    };
    autoScrollTo(t('contactInfo'));
    void exec();
  }, [id]);

  useEffect(() => {
    const lovArea = lovAreaCode?.map((item) => ({
      ...item,
      lovLabel: `+${item.lovCode}  ${item.lovName}`,
    }));
    setDataAreaCode(lovArea);
  }, [lovAreaCode]);

  useEffect(() => {
    if (isAnySuccess(statusPostalCode) || isAnyError(statusPostalCode)) {
      if (isAnyError(statusPostalCode)) {
        setError((prev) => ({
          ...prev,
          postCode: t('invalidPostCode'),
        }));
      } else {
        setError((prev) => ({
          ...prev,
          postCode: respPostalCode?.status ? '' : t('invalidPostCode'),
        }));
      }
      dispatch(resetData('statusPostalCode'));
    }
  }, [statusPostalCode]);

  useEffect(() => {
    onCheckPostCode();
  }, [form.country, form.state, form.city]);

  const validateForm = (isPostCodeValid) => {
    const validatorMailing = {
      city: {
        validator: [Validations.Type.required()],
      },
      state: {
        validator: [Validations.Type.required()],
      },
      line1: {
        validator: [Validations.Type.required()],
      },
      postCode: {
        validator: [
          Validations.Type.required(),
          Validations.Type.custom({
            error: () => {
              return isPostCodeValid === null || isPostCodeValid === true;
            },
            errorMessage: t('invalidPostCode'),
          }),
        ],
      },
      country: {
        validator: [Validations.Type.required()],
      },
    };
    return {
      email: {
        validator: [Validations.Type.required(), Validations.Type.email()],
      },
      areaCode: {
        validator: [Validations.Type.required()],
      },
      mobileNo: {
        validator: [
          Validations.Type.required(),
          Validations.Type.custom({
            error: (value) => {
              return isValidMobileNumber(value);
            },
            errorMessage: t('enterXxDigitNumber'),
          }),
        ],
      },
      ...validatorMailing,
    };
  };

  const isValidMobileNumber = (value) => {
    if (!value) return false;
    const onlyNumber = value.replaceAll('-', '');
    return [9, 10, 11].includes(onlyNumber.length);
  };
  const onChangeForm = (e) => {
    const { name, value } = e;
    const nextForm = { ...form };
    nextForm[name] = value;
    if (name === 'country') {
      dispatch(resetDataLov('lovState'));
      dispatch(resetDataLov('lovCity'));
      dispatch(resetData('respPostalCode'));
      nextForm.state = '';
      nextForm.city = '';
      nextForm.postCode = '';
      if (value) {
        dispatch(getLovState({ parentCd: value }));
      }
    } else if (name === 'state') {
      dispatch(resetDataLov('lovCity'));
      dispatch(resetData('respPostalCode'));
      nextForm.city = '';
      nextForm.postCode = '';
      if (value) {
        dispatch(getLovCity({ parentCd: value }));
      }
    } else if (name === 'city') {
      dispatch(resetData('respPostalCode'));
      nextForm.postCode = '';
    } else if (name === 'postCode') {
      dispatch(resetData('respPostalCode'));
    }
    setForm(nextForm);
    setError(Validations.RunValidateAll(nextForm, validateForm(null)));
  };

  const onCheckPostCode = () => {
    if (!form?.postCode || !form?.city || !form?.state || !form?.country) return;
    dispatch(
      checkPostalCode({
        postalCode: form?.postCode,
        city: form?.city,
        state: form?.state,
        country: form?.country,
      })
    );
  };
  const onSubmitEdit = async () => {
    const newErr = Validations.RunValidateAll(form, validateForm(respPostalCode?.status));
    setError(newErr);
    if (Object.keys(newErr).length > 0) {
      autoScrollTo(t('contactInfo'));
      return;
    }

    const countryAreaCode =
      lovHostCtryPhoneArea?.find((item) => item.code === form.areaCode)?.hostCode ?? '';

    const dataToSend = {
      id: detail?.masterId,
      data: {
        mobileNo: {
          countryCode: countryAreaCode,
          areaCode: form.areaCode,
          phoneNumber: form.mobileNo,
        },
        email: form.email,
        contacts: [
          {
            type: 'MAILING',
            line1: form.line1,
            line2: '',
            line3: '',
            postCode: form.postCode,
            city: form.city,
            state: form.state,
            country: form.country,
          },
        ],
      },
    };

    console.log('datasend', dataToSend);
    await dispatch(editCustomer(dataToSend)).unwrap();
    Toast.success(t('waitingApproval'));
    dispatch(resetData('statusSubmit'));
    void navigate(DataMenu.MNU_CUST_MANAGEMENT.path);
  };

  const renderCardInfo = (header, dataLeft = [], dataRight = [], isFull = false) => {
    return (
      <Card variant="outlined" sx={{ borderRadius: '4px' }} id={header}>
        <CardContent sx={{ padding: '0.75rem 1rem' }}>
          <Typography color="primary" variant="subtitle1" sx={{ fontWeight: 600 }}>
            {header}
          </Typography>
        </CardContent>
        <Divider />
        <CardContent sx={{ paddingBottom: '1rem !important' }}>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: isFull ? 12 : 6, lg: isFull ? 12 : 6 }}>
              {dataLeft?.map((item) => {
                let cls = item.hideLine ? 'styleLastRow' : 'styleRow';
                return (
                  <Box className={mdDown ? 'styleRow' : cls} key={item.title}>
                    <RenderInfo
                      label={item.title}
                      value={item.value}
                      sizeLabel={item.sizeLabel}
                      sizeValue={item.sizeValue}
                      alignItems={item.alignItems}
                      loading={isAnyLoading(statusDetail)}
                    />
                  </Box>
                );
              })}
            </Grid>

            {dataRight?.length > 0 && (
              <Grid size={{ xs: 12, md: isFull ? 12 : 6, lg: isFull ? 12 : 6 }}>
                {dataRight?.map((item) => (
                  <Box className={item.hideLine ? 'styleLastRow' : 'styleRow'} key={item.title}>
                    <RenderInfo
                      label={item.title}
                      value={item.value}
                      sizeLabel={item.sizeLabel}
                      sizeValue={item.sizeValue}
                      alignItems={item.alignItems}
                      loading={isAnyLoading(statusDetail)}
                    />
                  </Box>
                ))}
              </Grid>
            )}
          </Grid>
        </CardContent>
      </Card>
    );
  };
  const renderInfoTable = (header, children) => {
    return (
      <Card variant="outlined" sx={{ borderRadius: '4px' }} id={'uploadedSupportDoc'}>
        <CardContent sx={{ padding: '0.75rem 1rem' }}>
          <Typography color="primary" variant="subtitle1" sx={{ fontWeight: 600 }}>
            {header}
          </Typography>
        </CardContent>
        <Divider />
        <CardContent sx={{ paddingBottom: '1rem !important' }}>{children}</CardContent>
      </Card>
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
      <Card variant="outlined" sx={{ borderRadius: '4px' }} id={header}>
        <CardContent sx={{ padding: '0.75rem 1rem' }}>
          <Typography color="primary" variant="subtitle1" sx={{ fontWeight: 600 }}>
            {header}
          </Typography>
        </CardContent>
        <Divider />
        <CardContent sx={{ paddingBottom: '1rem !important' }}>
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
        </CardContent>
      </Card>
    );
  };

  const renderPersonalInfo = () => {
    const { dataLeft, dataRight } = personalInfo(detail);
    return renderCardInfo(t('personalInfo'), dataLeft, dataRight);
  };

  const renderContactInfo = () => {
    const { areaCodeOffice, officeNo, areaCodeHome, homeNo } = contactInfo(detail);
    const dataLeft = [
      {
        title: t('mobileNumber'),
        value: (
          <Stack gap={1} direction={{ xs: 'column', sm: 'row' }}>
            <Box>
              <SelectFlag
                name="areaCode"
                keyOption="lovCode"
                labelOption="lovLabel"
                options={dataAreaCode}
                value={form.areaCode}
                error={error.areaCode}
                onChange={onChangeForm}
                disableClearable={true}
                loading={isAnyLoading(stAreaCode || stHostCtryPhoneArea)}
                loadText={isAnyLoading(statusDetail)}
              />
            </Box>
            <Box flex={1}>
              <InputNumber
                name="mobileNo"
                maxLength={11}
                value={form?.mobileNo}
                error={error?.mobileNo}
                onChange={onChangeForm}
                onBlur={onChangeForm}
                loading={isAnyLoading(statusDetail)}
              />
            </Box>
          </Stack>
        ),
      },
      {
        title: t('officePhoneNo'),
        value: officeNo ? `(${areaCodeOffice}) ${officeNo}` : '-',
        hideLine: true,
      },
    ];
    const dataRight = [
      {
        title: t('emailAddress'),
        value: (
          <Input
            name="email"
            maxLength={100}
            error={error.email}
            value={form?.email}
            onChange={onChangeForm}
            loading={isAnyLoading(statusDetail)}
          />
        ),
      },
      {
        title: t('homePhoneNo'),
        value: homeNo ? `(${areaCodeHome}) ${homeNo}` : '-',
        hideLine: true,
      },
    ];
    return renderCardInfo(t('contactInfo'), dataLeft, dataRight);
  };

  const renderResident = () => {
    const { dataLeft, dataRight } = resident(detail);
    return renderCardInfo(t('residentAdd'), dataLeft, dataRight);
  };

  const renderMailing = () => {
    const dataLeft = [
      {
        title: t('country'),
        value: (
          <SelectSearch
            name="country"
            keyOption="lovCode"
            labelOption="lovName"
            options={lovCountry}
            value={form.country}
            error={error.country}
            onChange={onChangeForm}
            loading={isAnyLoading(stCountry)}
            loadText={isAnyLoading(statusDetail)}
          />
        ),
      },
      {
        title: t('state'),
        value: (
          <SelectSearch
            name="state"
            keyOption="lovCode"
            options={lovState}
            value={form.state}
            error={error.state}
            labelOption="lovName"
            onChange={onChangeForm}
            loading={isAnyLoading(stState)}
            loadText={isAnyLoading(statusDetail)}
          />
        ),
      },
      {
        title: t('city'),
        value: (
          <SelectSearch
            name="city"
            keyOption="lovCode"
            options={lovCity}
            value={form.city}
            error={error.city}
            labelOption="lovName"
            onChange={onChangeForm}
            loading={isAnyLoading(stCity)}
            loadText={isAnyLoading(statusDetail)}
          />
        ),
      },
      {
        title: t('postCode'),
        value: (
          <InputNumber
            name="postCode"
            maxLength={6}
            error={error.postCode}
            value={form?.postCode}
            onChange={onChangeForm}
            onBlur={onCheckPostCode}
            loading={isAnyLoading(statusDetail)}
            disabled={isAnyLoading(statusPostalCode)}
            endAdornment={
              isAnyLoading(statusPostalCode) ? <CircularProgress size={'1rem'} /> : null
            }
          />
        ),
        hideLine: true,
      },
    ];

    const dataRight = [
      {
        title: t('address'),
        alignItems: 'start',
        hideLine: true,
        value: (
          <Input
            rows={4}
            multiline
            name="line1"
            maxLength={200}
            error={error.line1}
            value={form?.line1}
            onChange={onChangeForm}
            loading={isAnyLoading(statusDetail)}
          />
        ),
      },
    ];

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

  const renderBankAcc = () => {
    const content = bankAccount(detail, isAnyLoading(statusDetail));
    return renderInfoTable(t('bankAccRedem'), content);
  };

  const rendeReferee = () => {
    const { dataLeft } = refereeCode(detail);
    return renderCardInfo(t('refereeCode'), dataLeft, [], true);
  };

  const renderUploadedDocs = () => {
    const content = (
      <>
        {uploadedDocument({
          doc: listDoc,
          downloadID: idFileDD,
          onLoad: isAnyLoading(statusListDoc),
          onDownload: isAnyLoading(statusDownload),
          downloadDoc: (row) => {
            void onDownloadDoc(row);
          },
        })}
      </>
    );
    return renderInfoTable(t('uploadedSupportDoc'), content);
  };

  const renderWorkflow = () => {
    const { dataLeft } = workFlowAction(detail);
    return (
      <Card variant="outlined" sx={{ borderRadius: '4px' }} id={'workflowAct'}>
        <CardContent sx={{ padding: '0.75rem 1rem' }}>
          <Typography color="primary" variant="subtitle1" sx={{ fontWeight: 600 }}>
            {t('workflowAct')}
          </Typography>
        </CardContent>
        <Divider />
        <CardContent sx={{ paddingBottom: '1rem !important' }}>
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
        </CardContent>
      </Card>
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
    dispatch(resetDataEcdd('statusDownload'));
    download(resp, item.fileName);
  };

  return (
    <>
      <PageLoader open={isAnyLoading(statusSubmit)} loadingText={t('savingInProgress')} />
      <ContentLayout>
        <Card>
          <CardContent>
            <Stack spacing={2}>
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
                    sx={{ minWidth: 120, cursor: 'default', fontWeight: 600, borderWidth: '2px' }}
                  >
                    {getStatusLabel(detail.sts)}
                  </Button>
                </Grid>
              </Grid>
              {renderPersonalInfo()}
              {renderContactInfo()}
              {renderResident()}
              {renderMailing()}
              {renderEmployment()}
              {renderAmlEkyc()}
              {renderAdditional()}
              {rendeReferee()}
              {renderBankAcc()}
              {renderUploadedDocs()}

              {renderWorkflow()}
            </Stack>
          </CardContent>
          <Divider />
          <CardActions sx={{ justifyContent: 'end', padding: '1rem !important' }}>
            <Button
              variant="contained"
              disabled={isAnyLoading(statusDetail) || isAnyLoading(statusPostalCode)}
              loading={isAnyLoading(statusSubmit)}
              onClick={onSubmitEdit}
            >
              {t('update')}
            </Button>
            <Button
              variant="contained"
              disabled={isAnyLoading(statusDetail) || isAnyLoading(statusPostalCode)}
              onClick={() => {
                void navigate(`${DataMenu.MNU_CUST_MANAGEMENT.path}/show/${detail?.masterId}`);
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
export default DetailProfile;
