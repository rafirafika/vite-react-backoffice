import {
  Box,
  Card,
  Stack,
  Button,
  Divider,
  Tooltip,
  IconButton,
  Typography,
  CardActions,
  CardContent,
  FormHelperText,
} from '@mui/material';
import {
  isUrlValid,
  isAnyLoading,
  isEmptyObject,
  isValidDomain,
  formatCampaignDate,
} from '@/utils/function';
import { getDetail, createData, updateData } from '@/slices/Marketing/Campaign.slice';
import { useCampaign, withCampaignProvider } from './ctx';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getWhiteDomain } from '@/slices/Maintenance/SysConfig.slice';
import { Puck, Render } from '@measured/puck';
import { DatePicker } from '@mui/x-date-pickers';
import { DataMenu } from '@/routes/url-path';
import { config } from '@/lib/puck.config';
import Input from '@/components/Input/input';
import Toast from '@/components/CogoToast';
import Select from '@/components/Input/select';
import moment from '@/utils/moment';
import isEqual from 'lodash/isEqual';
import FormRow from '@/components/FormRow';
import PropTypes from 'prop-types';
import PageLoader from '@/components/PageLoader';
import AlertTimer from '@/components/Alert';
import Validations from '@/utils/validations';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import InputAlphaNum from '@/components/Input/input-alphanum';
import ContentLayout from '@/components/ContentLayout';
import DynamicDatePicker from '@/components/DynamicDatePicker';

import '@measured/puck/puck.css';
import '@/assets/css/font-campaign.css';

function findInNode(node, type) {
  const found = findComponentByType(node, type);
  return found || null;
}

function findInArray(nodes, type) {
  for (const child of nodes) {
    const found = findInNode(child, type);
    if (found) {
      return found;
    }
  }

  return null;
}

function findInProps(props, type) {
  for (const value of Object.values(props)) {
    if (Array.isArray(value)) {
      const found = findInArray(value, type);
      if (found) {
        return found;
      }
      continue;
    }

    if (value && typeof value === 'object') {
      const found = findInNode(value, type);
      if (found) {
        return found;
      }
    }
  }

  return null;
}

function findComponentByType(node, type) {
  if (!node) return null;

  if (node.type === type) {
    return node;
  }

  if (node.props) {
    const found = findInProps(node.props, type);
    if (found) {
      return found;
    }
  }

  if (Array.isArray(node)) {
    return findInArray(node, type);
  }

  return null;
}

function CreateEdit(props) {
  const { ableToCreate, ableToUpdate } = props;

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id, moduleType } = useParams();
  const { t } = useTranslation();
  const { statusDetail, statusSubmit } = useSelector((state) => state.campaign);
  const { whiteDomain, statusGetWhiteDomain } = useSelector((state) => state.sysConfig);
  const { form, setForm } = useCampaign();

  const [oldForm, setOldForm] = useState({});
  const [campaign, setCampaign] = useState({ root: {} });
  const [oldCampaign, setOldCampaign] = useState({ root: {} });
  const [error, setError] = useState({});
  const [errCampaign, setErrCampaign] = useState('');
  const [renderPuck, setRenderPuck] = useState(false);
  const [templateIsEmpty, setTemplateIsEmpty] = useState(false);
  const isFormEqual = isEqual(oldForm, form) && isEqual(oldCampaign, campaign);
  const isEdit = moduleType === 'edit';
  const onLoadData = isAnyLoading(statusDetail, statusGetWhiteDomain);

  useEffect(() => {
    dispatch(getWhiteDomain());
    if (moduleType === 'create') {
      setRenderPuck(true);
      return;
    }
    const exec = async () => {
      if (!id) {
        void navigate(DataMenu.MNU_MKT_CAMPAIGN.path);
        return;
      }
      if (id) {
        const detail = await dispatch(getDetail(id)).unwrap();

        if (detail.bannerContent) {
          setCampaign(JSON.parse(detail.bannerContent));
          setOldCampaign(JSON.parse(detail.bannerContent));
        }

        const detailForm = { ...form };
        detailForm.id = detail.id ?? '';
        detailForm.desc = detail.desc ?? '';
        detailForm.type = detail.type ?? '';
        detailForm.name = detail.name ?? '';
        detailForm.extUrl = detail.extUrl ?? '';
        detailForm.startDate = detail.startDate ? moment(detail.startDate) : null;
        detailForm.endDate = detail.endDate ? moment(detail.endDate) : null;
        detailForm.publishingDate = detail.publishingDate ?? null;
        setOldForm({ ...detailForm });
        setForm({ ...detailForm });
        setRenderPuck(true);
      }
    };

    void exec();
  }, [id, moduleType]);

  const validate = (data) => {
    return {
      id: {
        validator: [Validations.Type.required()],
      },
      name: {
        validator: [Validations.Type.required()],
      },
      desc: {
        validator: [Validations.Type.required()],
      },
      type: {
        validator: [Validations.Type.required()],
      },
      extUrl: {
        validator: [
          Validations.Type.custom({
            error: (value) => {
              if (!value) return true;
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
      startDate: {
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
              if (!data.endDate) return true;
              const dateTo = moment(data.endDate).startOf('day');
              return moment(value).startOf('day').isSameOrBefore(dateTo);
            },
            errorMessage: t('publishDateMustEarlyThanTo'),
          }),
        ],
      },
      endDate: {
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
              if (!data.startDate) return true;
              const dateFrom = moment(data.startDate).startOf('day');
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
      ...Validations.RunValidate('startDate', newValue, validation),
      ...Validations.RunValidate('endDate', newValue, validation),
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
      newError.startDate = msgErr.startDate ?? '';
      newError.endDate = msgErr.endDate ?? '';
    } else {
      const msgErr = Validations.RunValidate(name, nextForm, validate(nextForm));
      newError[name] = msgErr[name] ?? '';
    }
    setError(newError);

    if (name.includes('Date')) {
      setCampaign((prev) => {
        const next = structuredClone(prev);

        const timeline = findComponentByType(next?.content, 'Timeline');

        if (timeline) {
          timeline.props[name] = formatCampaignDate(value, form.dateFormat);
        }

        return next;
      });
    }
  };

  const onSubmit = async () => {
    const newErrForm = Validations.RunValidateAll(form, validate(form));
    const isEmptyCamp = isEmptyObject(campaign.root);
    setError(newErrForm);
    setErrCampaign(isEmptyCamp ? t('required') : '');
    if (!isEmptyObject(newErrForm) || isEmptyCamp) return;

    const dataToSend = {
      desc: form.desc,
      name: form.name,
      type: form.type,
      extUrl: form.extUrl,
      productCategoryCd: form.productCategoryCd,
      startDate: moment(form.startDate).format('YYYY-MM-DD'),
      endDate: moment(form.endDate).format('YYYY-MM-DD'),
      bannerContent: JSON.stringify(campaign),
      publishingDate: moment(form.startDate).startOf('day').toISOString(),
      isActive: true,
    };

    const action = isEdit
      ? updateData({ data: dataToSend, id: id })
      : createData({ data: { ...dataToSend, id: form.id } });
    await dispatch(action).unwrap();
    Toast.success(t('waitingApproval'));
    void navigate(DataMenu.MNU_MKT_CAMPAIGN.path);
  };

  const onUpdateTemplate = (edited) => {
    if (edited?.content?.length === 0) {
      return setTemplateIsEmpty(true);
    }

    const next = structuredClone(edited);
    const timeline = findComponentByType(next?.content, 'Timeline');

    if (timeline && !timeline.props['startDate'] && !timeline.props['endDate']) {
      timeline.props['startDate'] = formatCampaignDate(form.startDate, form.dateFormat);
      timeline.props['endDate'] = formatCampaignDate(form.endDate, form.dateFormat);
    }

    setCampaign(next);
    setErrCampaign('');
  };

  return (
    <>
      <PageLoader open={isAnyLoading(statusSubmit)} loadingText={t('savingInProgress')} />

      <ContentLayout>
        <Card variant="outlined">
          <>
            <CardContent sx={{ padding: '1.5rem' }}>
              <Stack spacing={2}>
                <FormRow title={t('code') + '*'} alignItems="center">
                  <InputAlphaNum
                    name="id"
                    maxLength={100}
                    value={form.id}
                    disabled={moduleType === 'edit'}
                    error={error.id}
                    onChange={onChange}
                    loading={onLoadData}
                  />
                </FormRow>
                <FormRow
                  title={t('name') + '*'}
                  alignItems="center"
                  inputSize={{ xs: 12, md: 10, lg: 6 }}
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
                  title={t('type') + '*'}
                  alignItems="center"
                  inputSize={{ xs: 12, md: 10, lg: 6 }}
                >
                  <Select
                    name="type"
                    bgWhite={true}
                    value={form.type}
                    error={error.type}
                    onChange={onChange}
                    disabled={moduleType === 'edit'}
                    options={[
                      { value: 'Mobile', label: 'Mobile' },
                      { value: 'Web', label: 'Web' },
                    ]}
                    loading={onLoadData}
                  />
                </FormRow>
                <FormRow
                  title={t('desc') + '*'}
                  alignItems="center"
                  inputSize={{ xs: 12, md: 10, lg: 6 }}
                >
                  <Input
                    name="desc"
                    maxLength={100}
                    value={form.desc}
                    error={error.desc}
                    onChange={onChange}
                    loading={onLoadData}
                  />
                </FormRow>
                <FormRow title={t('URL')} alignItems="center" inputSize={{ xs: 12, md: 10, lg: 6 }}>
                  <Stack direction={'row'} gap={1} alignItems="start">
                    <Input
                      name="extUrl"
                      error={error.extUrl}
                      value={form.extUrl}
                      onChange={onChange}
                      loading={onLoadData}
                    />
                    <Tooltip title={t('visitLink')} arrow>
                      <IconButton
                        color="primary"
                        disabled={!form.extUrl}
                        onClick={() => {
                          if (isValidURL(form.extUrl)) window.open(form.extUrl);
                        }}
                      >
                        <OpenInNewIcon />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </FormRow>
                <FormRow
                  title={t('publishDateFrom') + '*'}
                  alignItems="center"
                  inputSize={{ xs: 12, md: 5, lg: 4 }}
                >
                  <DynamicDatePicker
                    name="startDate"
                    minDate={moment()}
                    onChange={onChange}
                    loading={onLoadData}
                    value={form.startDate}
                    error={error.startDate}
                    PickerComponent={DatePicker}
                    maxDate={form.endDate || null}
                  />
                </FormRow>
                <FormRow
                  title={t('publishDateTo') + '*'}
                  alignItems="center"
                  inputSize={{ xs: 12, md: 5, lg: 4 }}
                >
                  <DynamicDatePicker
                    name="endDate"
                    onChange={onChange}
                    loading={onLoadData}
                    value={form.endDate}
                    error={error.endDate}
                    PickerComponent={DatePicker}
                    minDate={form.startDate || moment()}
                  />
                </FormRow>
                {!onLoadData && (
                  <FormRow
                    title={t('prevCampaign') + '*'}
                    alignItems="center"
                    inputSize={{ xs: 12, md: 4, lg: form?.type === 'Web' ? 10 : 3 }}
                  >
                    {(() => {
                      if (errCampaign) {
                        return (
                          <FormHelperText error={true} sx={{ ml: '3px', mr: '3px' }}>
                            {errCampaign}
                          </FormHelperText>
                        );
                      }
                      if (campaign?.content?.length > 0) {
                        return (
                          <a href={form.extUrl || ''} target="_blank">
                            <Render config={config} data={campaign} />
                          </a>
                        );
                      }
                      return <span>-</span>;
                    })()}
                  </FormRow>
                )}
                <Box sx={{ marginTop: '1.875rem !important' }}>
                  <Stack gap={2}>
                    <Typography variant="h6" fontWeight={500}>
                      Campaign Editor
                    </Typography>
                    <AlertTimer
                      open={templateIsEmpty}
                      onClose={() => {
                        setTemplateIsEmpty(false);
                      }}
                    >
                      <Typography variant="caption">Campaign UI is required</Typography>
                    </AlertTimer>
                    {renderPuck && (
                      <Puck
                        config={config}
                        data={campaign}
                        onPublish={onUpdateTemplate}
                        viewports={
                          form?.type === 'Web'
                            ? [
                                {
                                  width: 768,
                                  height: 'auto',
                                  icon: 'Monitor',
                                  label: 'Large',
                                },
                                {
                                  width: '100%',
                                  height: 'auto',

                                  icon: 'Tablet',
                                  label: 'Medium',
                                },
                              ]
                            : [
                                {
                                  width: 360,
                                  height: 'auto',
                                  icon: 'Smartphone',
                                  label: 'Small',
                                },
                              ]
                        }
                      />
                    )}
                  </Stack>
                </Box>
              </Stack>
            </CardContent>
            <Divider />
            <CardActions sx={{ justifyContent: 'end', padding: '1rem !important' }}>
              {(ableToUpdate || ableToCreate) && (
                <Button
                  variant="contained"
                  onClick={onSubmit}
                  loading={isAnyLoading(statusSubmit)}
                  disabled={onLoadData || isFormEqual}
                >
                  {t(moduleType === 'edit' ? 'update' : 'save')}
                </Button>
              )}
              <Button
                variant="contained"
                disabled={isAnyLoading(statusSubmit)}
                onClick={() => {
                  void navigate(DataMenu.MNU_MKT_CAMPAIGN.path);
                }}
              >
                {t('back')}
              </Button>
            </CardActions>
          </>
        </Card>
      </ContentLayout>
    </>
  );
}
CreateEdit.propTypes = {
  ableToCreate: PropTypes.bool,
  ableToUpdate: PropTypes.bool,
};
export default withCampaignProvider(CreateEdit);
