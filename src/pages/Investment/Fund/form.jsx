import {
  Box,
  Grid,
  Card,
  Stack,
  Button,
  Divider,
  Tooltip,
  Typography,
  IconButton,
  ButtonGroup,
  CardContent,
  CardActions,
} from '@mui/material';
import { isEmpty, isUrlValid, isAnyLoading, isEmptyObject, isValidDomain } from '@/utils/function';
import { useEffect, useState, useLayoutEffect, useMemo } from 'react';
import { resetData, getDetail, createData, updateData } from '@/slices/Investment/Fund.slice';
import { getLovFundAsset, getLovFundType } from '@/slices/Lov.slice';
import { getDetail as getDdlRiskScore } from '@/slices/Maintenance/RiskScore.slice';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getWhiteDomain } from '@/slices/Maintenance/SysConfig.slice';
import { DatePicker } from '@mui/x-date-pickers';
import { DataMenu } from '@/routes/url-path';
import { nanoid } from 'nanoid';
import Input from '@/components/Input/input';
import Toast from '@/components/CogoToast';
import moment from '@/utils/moment';
import Switch from '@/components/Input/switch';
import Select from '@/components/Input/select';
import isEqual from 'lodash/isEqual';
import FormRow from '@/components/FormRow';
import PropTypes from 'prop-types';
import PageLoader from '@/components/PageLoader';
import Validations from '@/utils/validations';
import InputDecimal from '@/components/Input/input-decimal';
import SelectSearch from '@/components/Input/select-search';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import ContentLayout from '@/components/ContentLayout';
import InputAlphaNum from '@/components/Input/input-alphanum';
import InputAlphabet from '@/components/Input/input-alphabet';
import DynamicDatePicker from '@/components/DynamicDatePicker';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';

const initFormDetail = {
  detail: '',
};
function CreateEdit(props) {
  const { ableToCreate, ableToUpdate } = props;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id, moduleType } = useParams();
  const { t } = useTranslation();

  const { statusDetail, statusSubmit } = useSelector((state) => state.fundMng);
  const { stFundType, lovFundType, stFundAsset, lovFundAsset } = useSelector((state) => state.lov);
  const { whiteDomain, statusGetWhiteDomain } = useSelector((state) => state.sysConfig);
  const { statusDetail: stDdlRiskScore } = useSelector((state) => state.riskScore);
  const [ddlRiskScore, setDdlRiskScore] = useState([]);

  const [formOldSwitch, setFormOldSwitch] = useState({});
  const [formSwitch, setFormSwitch] = useState({
    isActive: false,
    isSyariahFund: false,
    newFundFlag: false,
  });
  const [errDecimal, setErrDecimal] = useState({});
  const [formOldDecimal, setFormOldDecimal] = useState({});
  const [formDecimal, setFormDecimal] = useState({
    minRemUnit: '',
    currentNav: '',
    minSubsAmt: '',
    annualReturn: '',
    effectiveNav: '',
    minRedmpUnit: '',
    salesFeePerc: '',
    minSwitchAmt: '',
    minSwitchUnit: '',
    serviceTaxPerc: '',
    threeAnnualReturn: '',
  });

  const [formOldDate, setFormOldDate] = useState({});
  const [errDate, setErrDate] = useState({});
  const [formDate, setFormDate] = useState({
    effectiveDate: null,
  });
  const [formOldUrl, setFormOldUrl] = useState({});
  const [errUrl, setErrUrl] = useState({});
  const [formUrl, setFormUrl] = useState({
    reportUrl: '',
    prospectusUrlEn: '',
    factSheetUrlEn: '',
    highlightUrlEn: '',
  });

  const [formOld, setFormOld] = useState({});
  const [error, setError] = useState({});
  const [form, setForm] = useState({
    fundAum: '',
    code: '',
    name: '',
    currency: 'MYR',
    fundType: '',
    assetClass: '',
    minSwitchType: 'unit',
    riskProfileCode: '',
  });

  const [formDetail, setFormDetail] = useState([]);
  const [formOldDetail, setFormOldDetail] = useState([]);
  const [errFormDetail, setErrFormDetail] = useState([]);

  const isEdit = moduleType === 'edit';
  const onLoadData = isAnyLoading(statusDetail, statusGetWhiteDomain);
  const isFormEqual = useMemo(
    () =>
      isEqual(formOldSwitch, formSwitch) &&
      isEqual(formOldDecimal, formDecimal) &&
      isEqual(formOldDate, formDate) &&
      isEqual(formOldUrl, formUrl) &&
      isEqual(formOld, form) &&
      isEqual(formOldDetail, formDetail),
    [
      formOldSwitch,
      formSwitch,
      formOldDecimal,
      formDecimal,
      formOldDate,
      formDate,
      formOldUrl,
      formUrl,
      formOld,
      form,
      formOldDetail,
      formDetail,
    ]
  );

  useLayoutEffect(() => {
    dispatch(getLovFundAsset({ size: -1 }));
    dispatch(getLovFundType({ size: -1 }));
    dispatch(resetData(['statusDetail', 'detail', 'statusSubmit', 'respSubmit']));
  }, []);

  useEffect(() => {
    const exec = async () => {
      const riskRaw = await dispatch(getDdlRiskScore()).unwrap();
      if (riskRaw?.length > 0) {
        setDdlRiskScore(
          riskRaw?.map((item) => ({
            ...item,
            label: `${item.nameEn} (${item.lowerBound} - ${item.upperBound})`,
          }))
        );
      }
    };
    dispatch(getWhiteDomain());
    void exec();
  }, []);

  useEffect(() => {
    const exec = async () => {
      if (!isEdit) {
        setFormDetail([{ ...initFormDetail, id: nanoid(5) }]);
        return;
      }
      if (!id) {
        void navigate(DataMenu.MNU_INV_FUND.path);
        return;
      }
      const detail = await dispatch(getDetail(id)).unwrap();
      if (!detail?.id) {
        void navigate(DataMenu.MNU_INV_FUND.path);
        return;
      }
      const newSwitch = mappingDataDetail(detail, formSwitch);
      setFormSwitch(newSwitch);
      setFormOldSwitch(structuredClone(newSwitch));

      const newDecimal = mappingDataDetail(detail, formDecimal);
      setFormDecimal(newDecimal);
      setFormOldDecimal(structuredClone(newDecimal));

      setFormDate(mappingDataDetail(detail, formDate));
      setFormOldDate(mappingDataDetail(detail, formDate));

      const newUrl = mappingDataDetail(detail, formUrl);
      setFormUrl(newUrl);
      setFormOldUrl(structuredClone(newUrl));

      const newDetail = (detail?.details ?? []).map((item) => ({
        id: item.id,
        detail: item.detail,
      }));
      setFormDetail(newDetail);
      setFormOldDetail(structuredClone(newDetail));

      let mapForm = mappingDataDetail(detail, form);
      mapForm.riskProfileCode = Number(mapForm.riskProfileCode);
      setForm(mapForm);
      setFormOld(structuredClone(mapForm));
    };
    void exec();
  }, [id]);

  const mappingDataDetail = (src, dst) => {
    return Object.fromEntries(
      Object.keys(dst).map((key) => {
        let value = src[key] ?? '';
        if (key?.toLowerCase().includes('date')) {
          value = moment(value);
        } else if (key === 'currentNav') {
          value = src?.nav?.nav ?? '';
        }
        return [key, value];
      })
    );
  };

  const onChangeSwitch = (e) => {
    const { name, checked } = e;
    setFormSwitch((prev) => ({
      ...prev,
      [name]: checked,
    }));
  };

  const validateDate = () => {
    return {
      effectiveDate: {
        validator: [Validations.Type.required()],
      },
    };
  };
  const onChangeDate = (e) => {
    const { name, value } = e;
    const nextForm = {
      ...form,
      [name]: value,
    };
    setFormDate(nextForm);

    const newError = { ...errDate };
    const msgErr = Validations.RunValidate(name, nextForm, validateDate());
    newError[name] = msgErr[name] ?? '';
    setErrDate(newError);
  };

  const validateDecimal = (switchType) => {
    const fields = [
      'minRemUnit',
      'currentNav',
      'minSubsAmt',
      'annualReturn',
      'effectiveNav',
      'minRedmpUnit',
      'salesFeePerc',
      'serviceTaxPerc',
      'threeAnnualReturn',
    ];
    fields.push(switchType === 'unit' ? 'minSwitchUnit' : 'minSwitchAmt');
    return Object.fromEntries(
      fields.map((key) => [
        key,
        {
          validator: [Validations.Type.required()],
        },
      ])
    );
  };

  const onChangeDecimal = (e) => {
    const { name, value } = e;
    const nextForm = { ...formDecimal, [name]: value };
    setFormDecimal(nextForm);

    const newError = { ...errDecimal };
    if (name === 'minSwitchAmt' || name === 'minSwitchUnit') {
      const msgErr = Validations.RunValidateAll(nextForm, validateDecimal(form.minSwitchType));
      newError.minSwitchAmt = msgErr.minSwitchAmt ?? '';
      newError.minSwitchUnit = msgErr.minSwitchUnit ?? '';
    } else {
      const msgErr = Validations.RunValidate(name, nextForm, validateDecimal(form.minSwitchType));
      newError[name] = msgErr[name] ?? '';
    }

    setErrDecimal(newError);
  };

  const validateUrl = () => {
    const fields = ['reportUrl', 'prospectusUrlEn', 'factSheetUrlEn', 'highlightUrlEn'];
    return Object.fromEntries(
      fields.map((key) => [
        key,
        {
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
      ])
    );
  };

  const onChangeUrl = (e) => {
    const { name, value } = e;
    const nextForm = {
      ...formUrl,
      [name]: value,
    };
    setFormUrl(nextForm);

    const newError = { ...errUrl };
    const msgErr = Validations.RunValidate(name, nextForm, validateUrl());
    newError[name] = msgErr[name] ?? '';
    setErrUrl(newError);
  };
  const checkIsValidURL = (value) => {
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

  const validateForm = () => {
    const fields = [
      'code',
      'name',
      'fundAum',
      'currency',
      'fundType',
      'assetClass',
      'riskProfileCode',
    ];
    return Object.fromEntries(
      fields.map((key) => [
        key,
        {
          validator: [Validations.Type.required()],
        },
      ])
    );
  };

  const onChange = (e) => {
    const { name, value } = e;
    const nextForm = {
      ...form,
      [name]: value,
    };
    setForm(nextForm);

    const newError = { ...error };
    const msgErr = Validations.RunValidate(name, nextForm, validateForm());
    newError[name] = msgErr[name] ?? '';
    setError(newError);

    //handle form & error decimal
    if (name === 'minSwitchType') {
      setFormDecimal((prev) => ({
        ...prev,
        minSwitchAmt: '',
        minSwitchUnit: '',
      }));
      const newError = { ...errDecimal };
      const msgErr = Validations.RunValidateAll(nextForm, validateDecimal(value));
      newError.minSwitchAmt = msgErr.minSwitchAmt ?? '';
      newError.minSwitchUnit = msgErr.minSwitchUnit ?? '';
      setErrDecimal(newError);
    }
  };

  const validateDetail = () => {
    return {
      detail: {
        validator: [Validations.Type.required()],
      },
    };
  };

  const checkErrDetails = (data) => {
    const tempErr = [];
    for (const item of data) {
      const errObj = Validations.RunValidateAll(item, validateDetail());
      tempErr.push(errObj);
    }
    return tempErr;
  };

  const onChangeDetails = (e, index) => {
    const { name, value } = e;
    const nextDetail = [...formDetail];
    nextDetail[index][name] = value;

    setFormDetail(nextDetail);
    setErrFormDetail(checkErrDetails(nextDetail));
  };

  const onSubmit = async () => {
    const errDetail = checkErrDetails(formDetail);
    setErrFormDetail(errDetail);
    const isAnyErrorDetail = errDetail.some((obj) => Object.keys(obj).length > 0);

    const newErrForm = Validations.RunValidateAll(form, validateForm());
    setError(newErrForm);

    const newErrDecimal = Validations.RunValidateAll(
      formDecimal,
      validateDecimal(form.minSwitchType)
    );
    setErrDecimal(newErrDecimal);

    const newErrDate = Validations.RunValidateAll(formDate, validateDate());
    setErrDate(newErrDate);

    const newErrUrl = Validations.RunValidateAll(formUrl, validateUrl());
    setErrUrl(newErrUrl);

    if (
      !isEmptyObject(newErrForm) ||
      !isEmptyObject(newErrDate) ||
      !isEmptyObject(newErrDecimal) ||
      !isEmptyObject(newErrUrl) ||
      isAnyErrorDetail
    ) {
      return;
    }
    const decimal = Object.fromEntries(
      Object.entries(formDecimal).map(([key, value]) => {
        let newValue = isEmpty(value) ? '0' : String(value);
        if (key === 'currentNav' || key === 'effectiveNav') {
          newValue = isEmpty(value) ? 0 : Number(value);
        }
        return [key, newValue];
      })
    );
    const dataToAdd = {
      ...form,
      ...formUrl,
      ...decimal,
      ...formSwitch,
      effectiveDate: moment(formDate.effectiveDate).format('YYYY-MM-DD'),
      details: formDetail.map(({ id, ...other }) => ({ ...other })),
      riskProfileCode: form.riskProfileCode.toString(),
      riskProfileDesc: ddlRiskScore.find((item) => item.lowerBound === Number(form.riskProfileCode))
        ?.nameEn,
    };

    const { currentNav, ...dataToUpdate } = dataToAdd;
    const action = isEdit ? updateData(dataToUpdate) : createData(dataToAdd);
    await dispatch(action).unwrap();
    Toast.success(t('waitingApproval'));
    void navigate(DataMenu.MNU_INV_FUND.path);
  };

  const onAddRemoveDetails = (id = null) => {
    let nextDetail = [];
    if (id) {
      nextDetail = formDetail.filter((item) => item.id !== id);
    } else {
      const newData = { ...initFormDetail, id: nanoid(5) };
      nextDetail = [...formDetail, newData];
    }
    setFormDetail(nextDetail);
    setErrFormDetail(checkErrDetails(nextDetail));
  };

  const renderGeneralInfo = () => {
    return (
      <Card variant="outlined">
        <CardContent sx={{ padding: '0.75rem 1rem' }}>
          <Typography color="primary" variant="subtitle1" sx={{ fontWeight: 600 }}>
            {'General Information'}
          </Typography>
        </CardContent>
        <Divider />
        <CardContent sx={{ padding: '1.5rem' }}>
          <Stack spacing={2}>
            <FormRow title={t('status')} labelSize={{ xs: 12, md: 3, lg: 3 }}>
              <Switch
                name="isActive"
                onChange={onChangeSwitch}
                checked={formSwitch?.isActive}
                loading={onLoadData}
                label={formSwitch?.isActive ? t('active') : t('inactive')}
              />
            </FormRow>

            <FormRow title={t('fundCode') + '*'} labelSize={{ xs: 12, md: 3, lg: 3 }}>
              <InputAlphaNum
                name="code"
                maxLength={50}
                value={form.code}
                disabled={isEdit}
                error={error.code}
                onChange={onChange}
                loading={onLoadData}
              />
            </FormRow>

            <FormRow
              title={t('fundName') + '*'}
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
              title={t('fundType') + '*'}
              labelSize={{ xs: 12, md: 3, lg: 3 }}
              inputSize={{ xs: 12, md: 9, lg: 6 }}
            >
              <SelectSearch
                name="fundType"
                keyOption="code"
                labelOption="name"
                onChange={onChange}
                value={form.fundType}
                error={error.fundType}
                loading={isAnyLoading(stFundType)}
                loadText={onLoadData}
                options={lovFundType}
              />
            </FormRow>
            <FormRow
              title={t('assetClass') + '*'}
              labelSize={{ xs: 12, md: 3, lg: 3 }}
              inputSize={{ xs: 12, md: 9, lg: 6 }}
            >
              <SelectSearch
                name="assetClass"
                keyOption="code"
                labelOption="name"
                onChange={onChange}
                value={form.assetClass}
                error={error.assetClass}
                loading={isAnyLoading(stFundAsset)}
                loadText={onLoadData}
                options={lovFundAsset}
              />
            </FormRow>

            <FormRow
              title={t('riskProfile') + '*'}
              labelSize={{ xs: 12, md: 3, lg: 3 }}
              inputSize={{ xs: 12, md: 9, lg: 6 }}
            >
              <SelectSearch
                onChange={onChange}
                labelOption="label"
                name="riskProfileCode"
                keyOption="lowerBound"
                options={ddlRiskScore}
                value={form.riskProfileCode}
                error={error.riskProfileCode}
                loadText={onLoadData}
                loading={isAnyLoading(stDdlRiskScore)}
              />
            </FormRow>
            <FormRow
              title={t('launchDate') + '*'}
              labelSize={{ xs: 12, md: 3, lg: 3 }}
              inputSize={{ xs: 12, md: 4, lg: 3 }}
            >
              <DynamicDatePicker
                name="effectiveDate"
                onChange={onChangeDate}
                PickerComponent={DatePicker}
                error={errDate.effectiveDate}
                value={formDate.effectiveDate}
                loading={onLoadData}
              />
            </FormRow>
            <FormRow
              title={t('aum') + '*'}
              labelSize={{ xs: 12, md: 3, lg: 3 }}
              inputSize={{ xs: 12, md: 3, lg: 3 }}
            >
              <Input
                name="fundAum"
                maxLength={255}
                value={form.fundAum}
                error={error.fundAum}
                onChange={onChange}
                loading={onLoadData}
              />
            </FormRow>
            <FormRow
              title={t('launchNAV') + '*'}
              labelSize={{ xs: 12, md: 3, lg: 3 }}
              inputSize={{ xs: 12, md: 4, lg: 3 }}
            >
              <InputDecimal
                maxLength={15}
                name="effectiveNav"
                onChange={onChangeDecimal}
                error={errDecimal.effectiveNav}
                value={formDecimal.effectiveNav}
                loading={onLoadData}
                numberFormatProps={{
                  decimalScale: 4,
                }}
              />
            </FormRow>
            <FormRow
              title={t('nav') + '*'}
              labelSize={{ xs: 12, md: 3, lg: 3 }}
              inputSize={{ xs: 12, md: 4, lg: 3 }}
            >
              <InputDecimal
                name="currentNav"
                maxLength={15}
                disabled={isEdit}
                error={errDecimal.currentNav}
                value={formDecimal.currentNav}
                onChange={onChangeDecimal}
                loading={onLoadData}
                numberFormatProps={{
                  decimalScale: 4,
                }}
              />
            </FormRow>
            <FormRow
              title={t('fundCurrency') + '*'}
              labelSize={{ xs: 12, md: 3, lg: 3 }}
              inputSize={{ xs: 12, md: 3, lg: 3 }}
            >
              <InputAlphabet
                maxLength={5}
                name="currency"
                onChange={onChange}
                value={form.currency}
                error={error.currency}
                loading={onLoadData}
              />
            </FormRow>
            <FormRow title={t('newFund')} labelSize={{ xs: 12, md: 3, lg: 3 }}>
              <Switch
                name="newFundFlag"
                onChange={onChangeSwitch}
                checked={formSwitch?.newFundFlag}
                loading={onLoadData}
                label={formSwitch?.newFundFlag ? t('yes') : t('no')}
              />
            </FormRow>
            <FormRow title={t('syariahFund')} labelSize={{ xs: 12, md: 3, lg: 3 }}>
              <Switch
                name="isSyariahFund"
                onChange={onChangeSwitch}
                checked={formSwitch?.isSyariahFund}
                loading={onLoadData}
                label={formSwitch?.isSyariahFund ? t('yes') : t('no')}
              />
            </FormRow>

            <FormRow
              title={t('threeAnnualReturn') + '*'}
              labelSize={{ xs: 12, md: 3, lg: 3 }}
              inputSize={{ xs: 12, md: 3, lg: 2 }}
            >
              <InputDecimal
                maxLength={4}
                endAdornment="%"
                name="threeAnnualReturn"
                onChange={onChangeDecimal}
                value={formDecimal.threeAnnualReturn}
                error={errDecimal.threeAnnualReturn}
                loading={onLoadData}
                numberFormatProps={{
                  allowNegative: true,
                }}
              />
            </FormRow>
            <FormRow
              title={t('annualReturn') + '*'}
              labelSize={{ xs: 12, md: 3, lg: 3 }}
              inputSize={{ xs: 12, md: 3, lg: 2 }}
            >
              <InputDecimal
                maxLength={4}
                endAdornment="%"
                name="annualReturn"
                onChange={onChangeDecimal}
                value={formDecimal.annualReturn}
                error={errDecimal.annualReturn}
                loading={onLoadData}
                numberFormatProps={{
                  allowNegative: true,
                }}
              />
            </FormRow>
            <FormRow
              title={t('details') + '*'}
              labelSize={{ xs: 12, md: 3, lg: 3 }}
              inputSize={{ xs: 12, md: 9, lg: 9 }}
              showLine={false}
            >
              {formDetail?.map((item, index) => (
                <Grid container spacing={1} key={item.id} mb={'0.5rem'} data-testid="row-detail">
                  <Grid size={{ sx: 12, md: 8, lg: 8 }}>
                    <Input
                      name="detail"
                      maxLength={100}
                      value={item.detail}
                      loading={onLoadData}
                      error={errFormDetail?.[index]?.detail}
                      onChange={(e) => onChangeDetails(e, index)}
                    />
                  </Grid>
                  <Grid size={{ sx: 12, md: 2, lg: 2 }}>
                    <ButtonGroup variant="text" size="small">
                      <Button
                        disabled={formDetail.length === 1}
                        onClick={() => onAddRemoveDetails(item.id)}
                      >
                        <RemoveCircleOutlineIcon
                          color={formDetail.length === 1 ? 'disabled' : 'error'}
                        />
                      </Button>
                      {index === formDetail.length - 1 && (
                        <Button onClick={() => onAddRemoveDetails()}>
                          <AddCircleOutlineIcon color="success" />
                        </Button>
                      )}
                    </ButtonGroup>
                  </Grid>
                </Grid>
              ))}
            </FormRow>
          </Stack>
        </CardContent>
      </Card>
    );
  };

  const renderTrxThresholds = () => {
    return (
      <Card variant="outlined">
        <CardContent sx={{ padding: '0.75rem 1rem' }}>
          <Typography color="primary" variant="subtitle1" sx={{ fontWeight: 600 }}>
            {'Transaction & Charge Information'}
          </Typography>
        </CardContent>
        <Divider />
        <CardContent sx={{ padding: '1.5rem' }}>
          <Stack spacing={2}>
            <FormRow
              title={t('minSubAmount') + '*'}
              labelSize={{ xs: 12, md: 3, lg: 3 }}
              inputSize={{ xs: 12, md: 4, lg: 2 }}
            >
              <InputDecimal
                maxLength={6}
                name="minSubsAmt"
                onChange={onChangeDecimal}
                error={errDecimal.minSubsAmt}
                value={formDecimal.minSubsAmt}
                loading={onLoadData}
                numberFormatProps={{
                  decimalScale: 0,
                }}
              />
            </FormRow>
            <FormRow
              title={t(form.minSwitchType === 'unit' ? 'minSwitchUnit' : 'minSwitchAmount') + '*'}
              labelSize={{ xs: 12, md: 3, lg: 3 }}
              inputSize={{ xs: 12, md: 4, lg: form.minSwitchType === 'unit' ? 3 : 4 }}
            >
              <Stack direction={'row'} gap={1}>
                <Box>
                  <Select
                    name="minSwitchType"
                    value={form.minSwitchType}
                    onChange={onChange}
                    options={[
                      { value: 'unit', label: 'Unit' },
                      { value: 'amount', label: 'Amount' },
                    ]}
                    loading={onLoadData}
                  />
                </Box>
                <Box flex={2}>
                  {form.minSwitchType === 'unit' && (
                    <InputDecimal
                      maxLength={6}
                      name="minSwitchUnit"
                      onChange={onChangeDecimal}
                      error={errDecimal.minSwitchUnit}
                      value={formDecimal.minSwitchUnit}
                      loading={onLoadData}
                      numberFormatProps={{
                        decimalScale: 0,
                      }}
                    />
                  )}
                  {form.minSwitchType === 'amount' && (
                    <InputDecimal
                      maxLength={15}
                      name="minSwitchAmt"
                      onChange={onChangeDecimal}
                      error={errDecimal.minSwitchAmt}
                      value={formDecimal.minSwitchAmt}
                      loading={onLoadData}
                      numberFormatProps={{
                        decimalScale: 0,
                        prefix: `${form.currency || 'RM'} `,
                      }}
                    />
                  )}
                </Box>
              </Stack>
            </FormRow>
            <FormRow
              title={t('minRedemUnit') + '*'}
              labelSize={{ xs: 12, md: 3, lg: 3 }}
              inputSize={{ xs: 12, md: 4, lg: 2 }}
            >
              <InputDecimal
                maxLength={6}
                name="minRedmpUnit"
                onChange={onChangeDecimal}
                error={errDecimal.minRedmpUnit}
                value={formDecimal.minRedmpUnit}
                loading={onLoadData}
                numberFormatProps={{
                  decimalScale: 0,
                }}
              />
            </FormRow>
            <FormRow
              title={t('holdingRedemUnit') + '*'}
              labelSize={{ xs: 12, md: 3, lg: 3 }}
              inputSize={{ xs: 12, md: 4, lg: 2 }}
            >
              <InputDecimal
                maxLength={6}
                name="minRemUnit"
                onChange={onChangeDecimal}
                error={errDecimal.minRemUnit}
                value={formDecimal.minRemUnit}
                loading={onLoadData}
                numberFormatProps={{
                  decimalScale: 0,
                }}
              />
            </FormRow>
            <FormRow
              title={t('salesFees') + '*'}
              labelSize={{ xs: 12, md: 3, lg: 3 }}
              inputSize={{ xs: 12, md: 3, lg: 2 }}
            >
              <InputDecimal
                maxLength={4}
                endAdornment="%"
                name="salesFeePerc"
                onChange={onChangeDecimal}
                error={errDecimal.salesFeePerc}
                value={formDecimal.salesFeePerc}
                loading={onLoadData}
              />
            </FormRow>
            <FormRow
              title={t('sst') + '*'}
              labelSize={{ xs: 12, md: 3, lg: 3 }}
              inputSize={{ xs: 12, md: 3, lg: 2 }}
              showLine={false}
            >
              <InputDecimal
                maxLength={4}
                endAdornment="%"
                name="serviceTaxPerc"
                onChange={onChangeDecimal}
                error={errDecimal.serviceTaxPerc}
                value={formDecimal.serviceTaxPerc}
                loading={onLoadData}
              />
            </FormRow>
          </Stack>
        </CardContent>
      </Card>
    );
  };

  const renderInfoLink = () => {
    return (
      <Card variant="outlined">
        <CardContent sx={{ padding: '0.75rem 1rem' }}>
          <Typography color="primary" variant="subtitle1" sx={{ fontWeight: 600 }}>
            {'Link Documents'}
          </Typography>
        </CardContent>
        <Divider />
        <CardContent sx={{ padding: '1.5rem' }}>
          <Stack spacing={2}>
            <FormRow
              title={t('fundFact') + '*'}
              labelSize={{ xs: 12, md: 3, lg: 3 }}
              inputSize={{ xs: 10, md: 9, lg: 9 }}
            >
              <Stack direction={'row'} gap={1} alignItems="start">
                <Input
                  maxLength={255}
                  name="factSheetUrlEn"
                  onChange={onChangeUrl}
                  error={errUrl.factSheetUrlEn}
                  value={formUrl.factSheetUrlEn}
                  loading={onLoadData}
                />
                <Tooltip title={t('visitLink')} arrow>
                  <IconButton
                    color="primary"
                    disabled={!formUrl.factSheetUrlEn}
                    onClick={() => {
                      if (checkIsValidURL(formUrl.factSheetUrlEn))
                        window.open(formUrl.factSheetUrlEn);
                    }}
                  >
                    <OpenInNewIcon />
                  </IconButton>
                </Tooltip>
              </Stack>
            </FormRow>
            <FormRow
              title={t('annualInterimFundReport') + '*'}
              labelSize={{ xs: 12, md: 3, lg: 3 }}
              inputSize={{ xs: 10, md: 9, lg: 9 }}
            >
              <Stack direction={'row'} gap={1} alignItems="start">
                <Input
                  maxLength={255}
                  name="reportUrl"
                  onChange={onChangeUrl}
                  error={errUrl.reportUrl}
                  value={formUrl.reportUrl}
                  loading={onLoadData}
                />
                <Tooltip title={t('visitLink')} arrow>
                  <IconButton
                    color="primary"
                    disabled={!formUrl.reportUrl}
                    onClick={() => {
                      if (checkIsValidURL(formUrl.reportUrl)) window.open(formUrl.reportUrl);
                    }}
                  >
                    <OpenInNewIcon />
                  </IconButton>
                </Tooltip>
              </Stack>
            </FormRow>
            <FormRow
              title={t('prospectus') + '*'}
              labelSize={{ xs: 12, md: 3, lg: 3 }}
              inputSize={{ xs: 10, md: 9, lg: 9 }}
            >
              <Stack direction={'row'} gap={1} alignItems="start">
                <Input
                  maxLength={255}
                  name="prospectusUrlEn"
                  onChange={onChangeUrl}
                  value={formUrl.prospectusUrlEn}
                  error={errUrl.prospectusUrlEn}
                  loading={onLoadData}
                />
                <Tooltip title={t('visitLink')} arrow>
                  <IconButton
                    color="primary"
                    disabled={!formUrl.prospectusUrlEn}
                    onClick={() => {
                      if (checkIsValidURL(formUrl.prospectusUrlEn))
                        window.open(formUrl.prospectusUrlEn);
                    }}
                  >
                    <OpenInNewIcon />
                  </IconButton>
                </Tooltip>
              </Stack>
            </FormRow>
            <FormRow
              title={t('prodHighlight') + '*'}
              labelSize={{ xs: 12, md: 3, lg: 3 }}
              inputSize={{ xs: 10, md: 9, lg: 9 }}
              showLine={false}
            >
              <Stack direction={'row'} gap={1} alignItems="start">
                <Input
                  maxLength={255}
                  name="highlightUrlEn"
                  onChange={onChangeUrl}
                  value={formUrl.highlightUrlEn}
                  error={errUrl.highlightUrlEn}
                  loading={onLoadData}
                />
                <Tooltip title={t('visitLink')} arrow>
                  <IconButton
                    color="primary"
                    disabled={!formUrl.highlightUrlEn}
                    onClick={() => {
                      if (checkIsValidURL(formUrl.highlightUrlEn))
                        window.open(formUrl.highlightUrlEn);
                    }}
                  >
                    <OpenInNewIcon />
                  </IconButton>
                </Tooltip>
              </Stack>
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
              void navigate(DataMenu.MNU_INV_FUND.path);
            }}
          >
            {t('back')}
          </Button>
        </CardActions>
      </Card>
    );
  };
  return (
    <>
      <PageLoader open={isAnyLoading(statusSubmit)} loadingText={t('savingInProgress')} />
      <ContentLayout>
        <Stack gap={2}>
          {renderGeneralInfo()}
          {renderTrxThresholds()}
          {renderInfoLink()}
        </Stack>
      </ContentLayout>
    </>
  );
}
CreateEdit.propTypes = {
  ableToCreate: PropTypes.bool,
  ableToUpdate: PropTypes.bool,
};
export default CreateEdit;
