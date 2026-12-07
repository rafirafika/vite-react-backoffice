import {
  Card,
  Stack,
  Button,
  Divider,
  Tooltip,
  IconButton,
  CardContent,
  CardActions,
  Typography,
} from '@mui/material';
import {
  resetData,
  getDetail,
  createData,
  updateData,
} from '@/slices/Marketing/PageBackground.slice';
import { isAnyLoading, isUrlValid, isEmptyObject, isValidDomain } from '@/utils/function';
import { useEffect, useState, useLayoutEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getWhiteDomain } from '@/slices/Maintenance/SysConfig.slice';
import { DatePicker } from '@mui/x-date-pickers';
import { DataMenu } from '@/routes/url-path';
import Input from '@/components/Input/input';
import Toast from '@/components/CogoToast';
import isEqual from 'lodash/isEqual';
import moment from '@/utils/moment';
import FormRow from '@/components/FormRow';
import ViewImage from '@/components/ModalViewLogo';
import PropTypes from 'prop-types';
import PageLoader from '@/components/PageLoader';
import Validations from '@/utils/validations';
import PreviewIcon from '@mui/icons-material/Preview';
import ContentLayout from '@/components/ContentLayout';
import InputAlphaNum from '@/components/Input/input-alphanum';
import DynamicDatePicker from '@/components/DynamicDatePicker';

function CreateEdit(props) {
  const { ableToCreate, ableToUpdate } = props;

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id, moduleType } = useParams();

  const { t } = useTranslation();
  const { statusDetail, statusSubmit } = useSelector((state) => state.pageBackground);
  const { whiteDomain, statusGetWhiteDomain } = useSelector((state) => state.sysConfig);
  const [oldForm, setOldForm] = useState({});
  const [form, setForm] = useState({
    id: '',
    name: '',
    imageUrlWeb: '',
    imageUrlMobile: '',
    publishDateTo: null,
    publishDateFrom: null,
  });
  const [error, setError] = useState({});
  const [openImg, setOpenImg] = useState(null);
  const isEdit = moduleType === 'edit';
  const isFormEqual = isEdit ? isEqual(oldForm, form) : false;
  const onLoadData = isAnyLoading(statusDetail, statusGetWhiteDomain);

  useLayoutEffect(() => {
    dispatch(resetData(['statusDetail', 'detail', 'statusSubmit', 'respSubmit']));
  }, []);

  useEffect(() => {
    const exec = async () => {
      if (isEdit) {
        if (!id) {
          void navigate(DataMenu.MNU_MKT_PG_BACKGROUND.path);
          return;
        }

        const detail = await dispatch(getDetail(id)).unwrap();
        const temp = {
          id: detail.id ?? '',
          name: detail.name ?? '',
          imageUrlWeb: detail.imageUrlWeb ?? '',
          imageUrlMobile: detail.imageUrlMobile ?? true,
          publishDateFrom: detail.publishDateFrom ? moment(detail.publishDateFrom) : null,
          publishDateTo: detail.publishDateTo ? moment(detail.publishDateTo) : null,
        };
        setOldForm({ ...temp });
        setForm({ ...temp });
      }
    };

    dispatch(getWhiteDomain());
    void exec();
  }, [id]);

  const validate = (data) => {
    return {
      id: {
        validator: [Validations.Type.required()],
      },
      name: {
        validator: [Validations.Type.required()],
      },
      imageUrlWeb: {
        validator: [
          Validations.Type.required(),
          Validations.Type.custom({
            error: (value) => {
              return isUrlValid(value);
            },
            errorMessage: t('invalidUrl'),
          }),
          Validations.Type.custom({
            error: (value) => {
              if (!value) return true;
              return isValidDomain(value, whiteDomain);
            },
            errorMessage: t('domainNotAllowed'),
          }),
        ],
      },
      imageUrlMobile: {
        validator: [
          Validations.Type.required(),
          Validations.Type.custom({
            error: (value) => {
              return isUrlValid(value);
            },
            errorMessage: t('invalidUrl'),
          }),
          Validations.Type.custom({
            error: (value) => {
              if (!value) return true;
              return isValidDomain(value, whiteDomain);
            },
            errorMessage: t('domainNotAllowed'),
          }),
        ],
      },
      publishDateFrom: {
        validator: [
          Validations.Type.required(),
          Validations.Type.custom({
            error: (value) => {
              return moment(value).startOf('day').isSameOrAfter(moment().startOf('day'));
            },
            errorMessage: t('minPublishDateFrom'),
          }),
          Validations.Type.custom({
            error: (value) => {
              if (!data.publishDateTo) return true;
              const dateTo = moment(data.publishDateTo).startOf('day');
              return moment(value).startOf('day').isSameOrBefore(dateTo);
            },
            errorMessage: t('publishDateMustEarlyThanTo'),
          }),
        ],
      },
      publishDateTo: {
        validator: [
          Validations.Type.required(),
          Validations.Type.custom({
            error: (value) => {
              return moment(value).startOf('day').isSameOrAfter(moment().startOf('day'));
            },
            errorMessage: t('minPublishDateTo'),
          }),
          Validations.Type.custom({
            error: (value) => {
              if (!data.publishDateFrom) return true;
              const dateFrom = moment(data.publishDateFrom).startOf('day');
              return moment(value).startOf('day').isSameOrAfter(dateFrom);
            },
            errorMessage: t('publishToMustLaterThanFrom'),
          }),
        ],
      },
    };
  };
  const isValidURL = (value) => {
    if (!value || !isUrlValid(value)) {
      Toast.error(t('urlInvalid'));
      return false;
    }
    if (!isValidDomain(value, whiteDomain)) {
      Toast.error(t('accessDomainNotAllowed'));
      return false;
    }
    return true;
  };

  const checkErrDate = (newValue) => {
    const validation = validate(newValue);

    return {
      ...Validations.RunValidate('publishDateFrom', newValue, validation),
      ...Validations.RunValidate('publishDateTo', newValue, validation),
    };
  };

  const onChange = (e) => {
    const { name, value } = e;
    const nextForm = {
      ...form,
      [name]: value,
    };
    setForm(nextForm);

    const newError = { ...error };
    if (name.includes('Date')) {
      const msgErr = checkErrDate(nextForm);
      newError.publishDateFrom = msgErr.publishDateFrom ?? '';
      newError.publishDateTo = msgErr.publishDateTo ?? '';
    } else {
      const msgErr = Validations.RunValidate(name, nextForm, validate(nextForm));
      newError[name] = msgErr[name] ?? '';
    }
    setError(newError);
  };

  const onSubmit = async () => {
    const newErr = Validations.RunValidateAll(form, validate(form));
    setError(newErr);
    if (!isEmptyObject(newErr)) return;

    const dataToSend = {
      ...form,
      publishDateFrom: moment(form.publishDateFrom).format('YYYY-MM-DD'),
      publishDateTo: moment(form.publishDateTo).format('YYYY-MM-DD'),
    };
    const action = isEdit ? updateData(dataToSend) : createData(dataToSend);
    await dispatch(action).unwrap();
    Toast.success(t('waitingApproval'));
    void navigate(DataMenu.MNU_MKT_PG_BACKGROUND.path);
  };

  return (
    <>
      <PageLoader open={isAnyLoading(statusSubmit)} loadingText={t('savingInProgress')} />
      <ContentLayout>
        <Card variant="outlined">
          <CardContent sx={{ padding: '1.5rem' }}>
            <Stack spacing={2}>
              <FormRow
                title={t('code') + '*'}
                alignItems="center"
                labelSize={{ xs: 12, md: 3, lg: 3 }}
              >
                <InputAlphaNum
                  name="id"
                  maxLength={40}
                  value={form.id}
                  disabled={isEdit}
                  error={error.id}
                  onChange={onChange}
                  loading={onLoadData}
                />
              </FormRow>
              <FormRow
                title={t('name') + '*'}
                alignItems="center"
                labelSize={{ xs: 12, md: 3, lg: 3 }}
                inputSize={{ xs: 12, md: 9, lg: 6 }}
              >
                <Input
                  name="name"
                  maxLength={100}
                  value={form.name}
                  error={error.name}
                  onChange={onChange}
                  loading={onLoadData}
                />
              </FormRow>
              <FormRow
                title={t('webBgImg') + '*'}
                alignItems="center"
                labelSize={{ xs: 12, md: 3, lg: 3 }}
                inputSize={{ xs: 12, md: 9, lg: 9 }}
              >
                <Typography variant="caption" color="warning" fontStyle={'italic'}>
                  Recommended Size: 939 × 1024 px
                </Typography>
                <Stack direction={'row'} gap={1} alignItems="start">
                  <Input
                    name="imageUrlWeb"
                    value={form.imageUrlWeb}
                    error={error.imageUrlWeb}
                    onChange={onChange}
                    loading={onLoadData}
                  />

                  <Tooltip title={t('showImg')} arrow>
                    <IconButton
                      color="primary"
                      disabled={!form.imageUrlWeb}
                      onClick={() => {
                        if (isValidURL(form.imageUrlWeb)) setOpenImg(form.imageUrlWeb);
                      }}
                    >
                      <PreviewIcon />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </FormRow>
              <FormRow
                title={t('mblBgImg') + '*'}
                alignItems="center"
                labelSize={{ xs: 12, md: 3, lg: 3 }}
                inputSize={{ xs: 12, md: 9, lg: 9 }}
              >
                <Typography variant="caption" color="warning" fontStyle={'italic'}>
                  Recommended Size: 393 × 200 px
                </Typography>
                <Stack direction={'row'} gap={1} alignItems="start">
                  <Input
                    name="imageUrlMobile"
                    value={form.imageUrlMobile}
                    error={error.imageUrlMobile}
                    onChange={onChange}
                    loading={onLoadData}
                  />

                  <Tooltip title={t('showImg')} arrow>
                    <IconButton
                      color="primary"
                      disabled={!form.imageUrlMobile}
                      onClick={() => {
                        if (isValidURL(form.imageUrlMobile)) setOpenImg(form.imageUrlMobile);
                      }}
                    >
                      <PreviewIcon />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </FormRow>
              <FormRow
                title={t('publishDateFrom') + '*'}
                alignItems="center"
                labelSize={{ xs: 12, md: 3, lg: 3 }}
                inputSize={{ xs: 12, md: 4, lg: 3 }}
              >
                <DynamicDatePicker
                  minDate={moment()}
                  onChange={onChange}
                  name="publishDateFrom"
                  PickerComponent={DatePicker}
                  value={form.publishDateFrom}
                  error={error.publishDateFrom}
                  maxDate={form.publishDateTo || null}
                  loading={onLoadData}
                />
              </FormRow>
              <FormRow
                showLine={false}
                alignItems="center"
                title={t('publishDateTo') + '*'}
                labelSize={{ xs: 12, md: 3, lg: 3 }}
                inputSize={{ xs: 12, md: 4, lg: 3 }}
              >
                <DynamicDatePicker
                  onChange={onChange}
                  name="publishDateTo"
                  value={form.publishDateTo}
                  error={error.publishDateTo}
                  PickerComponent={DatePicker}
                  loading={onLoadData}
                  minDate={form.publishDateFrom || moment()}
                />
              </FormRow>
            </Stack>
          </CardContent>
          <Divider />
          <CardActions sx={{ justifyContent: 'end', padding: '1rem !important' }}>
            {(ableToCreate || ableToUpdate) && (
              <Button
                variant="contained"
                onClick={onSubmit}
                loading={isAnyLoading(statusSubmit)}
                disabled={onLoadData || isFormEqual}
              >
                {t(isEdit ? 'update' : 'save')}
              </Button>
            )}
            <Button
              variant="contained"
              disabled={isAnyLoading(statusSubmit)}
              onClick={() => {
                void navigate(DataMenu.MNU_MKT_PG_BACKGROUND.path);
              }}
            >
              {t('back')}
            </Button>
          </CardActions>
        </Card>
        <ViewImage openImg={openImg} onClose={() => setOpenImg(null)} />
      </ContentLayout>
    </>
  );
}
CreateEdit.propTypes = {
  ableToCreate: PropTypes.bool,
  ableToUpdate: PropTypes.bool,
};
export default CreateEdit;
