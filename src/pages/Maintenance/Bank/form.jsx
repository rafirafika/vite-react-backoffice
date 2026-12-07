import {
  Card,
  Stack,
  Button,
  Divider,
  Tooltip,
  IconButton,
  CardContent,
  CardActions,
} from '@mui/material';
import { isAnyLoading, isUrlValid, isValidDomain, isEmptyObject } from '@/utils/function';
import { resetData, getDetail, createData, updateData } from '@/slices/Maintenance/Bank.slice';
import { useEffect, useState, useLayoutEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getWhiteDomain } from '@/slices/Maintenance/SysConfig.slice';
import { DataMenu } from '@/routes/url-path';
import Input from '@/components/Input/input';
import Toast from '@/components/CogoToast';
import Switch from '@/components/Input/switch';
import isEqual from 'lodash/isEqual';
import FormRow from '@/components/FormRow';
import ViewImage from '@/components/ModalViewLogo';
import PropTypes from 'prop-types';
import PageLoader from '@/components/PageLoader';
import Validations from '@/utils/validations';
import PreviewIcon from '@mui/icons-material/Preview';
import ContentLayout from '@/components/ContentLayout';
import InputAlphaNum from '@/components/Input/input-alphanum';

function CreateEdit(props) {
  const { ableToCreate, ableToUpdate } = props;

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id, moduleType } = useParams();

  const { t } = useTranslation();
  const { statusDetail, statusSubmit } = useSelector((state) => state.bank);
  const { whiteDomain, statusGetWhiteDomain } = useSelector((state) => state.sysConfig);
  const [oldForm, setOldForm] = useState({});
  const [form, setForm] = useState({
    code: '',
    name: '',
    logo: '',
    swiftCode: '',
    description: '',
    fpxBankCode: '',
    isBuyable: false,
    isRedeemable: false,
  });
  const [error, setError] = useState({
    code: '',
    name: '',
    logo: '',
    swiftCode: '',
  });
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
          void navigate(DataMenu.MNU_MNT_BANK.path);
          return;
        }

        const detail = await dispatch(getDetail(id)).unwrap();
        const temp = {
          code: detail.code ?? '',
          name: detail.name ?? '',
          logo: detail.logo ?? '',
          swiftCode: detail.swiftCode ?? '',
          description: detail.description ?? '',
          fpxBankCode: detail.fpxBankCode ?? '',
          isBuyable: detail.isBuyable ?? false,
          isRedeemable: detail.isRedeemable ?? false,
        };
        setOldForm({ ...temp });
        setForm({ ...temp });
      }
    };
    dispatch(getWhiteDomain());
    void exec();
  }, [id]);

  const validate = (data) => {
    let defaultErr = {
      code: {
        validator: [Validations.Type.required()],
      },
      name: {
        validator: [Validations.Type.required()],
      },
      swiftCode: {
        validator: [Validations.Type.required()],
      },
      logo: {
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
    };
    if (data.isBuyable) {
      defaultErr.fpxBankCode = {
        validator: [Validations.Type.required()],
      };
    }
    return defaultErr;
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

  const onChange = (e) => {
    const { name, value, checked } = e;
    const boolName = ['isRedeemable', 'isBuyable'];
    const nextForm = {
      ...form,
      [name]: boolName.includes(name) ? checked : value,
    };
    setForm(nextForm);

    const newError = { ...error };
    if (name === 'isBuyable') {
      const msgErr = Validations.RunValidate('fpxBankCode', nextForm, validate(nextForm));
      newError.fpxBankCode = msgErr.fpxBankCode ?? '';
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

    console.log('dataSend', form);
    const action = isEdit ? updateData(form) : createData(form);
    await dispatch(action).unwrap();
    Toast.success(t('waitingApproval'));
    void navigate(DataMenu.MNU_MNT_BANK.path);
  };

  return (
    <>
      <PageLoader open={isAnyLoading(statusSubmit)} loadingText={t('savingInProgress')} />
      <ContentLayout>
        <Card variant="outlined">
          <CardContent sx={{ padding: '1.5rem' }}>
            <Stack spacing={2}>
              <FormRow title={t('code') + '*'} alignItems="center">
                <InputAlphaNum
                  name="code"
                  maxLength={40}
                  value={form.code}
                  disabled={isEdit}
                  error={error.code}
                  onChange={onChange}
                  loading={onLoadData}
                />
              </FormRow>
              <FormRow
                title={t('name') + '*'}
                alignItems="center"
                inputSize={{ xs: 12, md: 10, lg: 8 }}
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
              <FormRow title={t('swiftCode') + '*'} alignItems="center">
                <InputAlphaNum
                  name="swiftCode"
                  maxLength={40}
                  value={form.swiftCode}
                  error={error.swiftCode}
                  onChange={onChange}
                  loading={onLoadData}
                />
              </FormRow>

              <FormRow title={t('redeemable')} alignItems="center">
                <Switch
                  name="isRedeemable"
                  onChange={onChange}
                  checked={form?.isRedeemable}
                  loading={onLoadData}
                  label={form?.isRedeemable ? t('yes') : t('no')}
                />
              </FormRow>
              <FormRow title={t('buyable')} alignItems="center">
                <Switch
                  name="isBuyable"
                  onChange={onChange}
                  checked={form?.isBuyable}
                  loading={onLoadData}
                  label={form?.isBuyable ? t('yes') : t('no')}
                />
              </FormRow>
              <FormRow
                title={`${t('fpxBankCode')} ${form.isBuyable ? '*' : ''}`}
                alignItems="center"
              >
                <Input
                  name="fpxBankCode"
                  maxLength={40}
                  value={form.fpxBankCode}
                  error={error.fpxBankCode}
                  onChange={onChange}
                  loading={onLoadData}
                />
              </FormRow>
              <FormRow
                title={t('logo') + '*'}
                alignItems="center"
                inputSize={{ xs: 12, md: 10, lg: 9 }}
              >
                <Stack direction={'row'} gap={1} alignItems="start">
                  <Input
                    name="logo"
                    value={form.logo}
                    error={error.logo}
                    onChange={onChange}
                    loading={onLoadData}
                  />
                  <Tooltip title={t('showImg')} arrow>
                    <IconButton
                      color="primary"
                      disabled={!form.logo}
                      onClick={() => {
                        if (isValidURL(form.logo)) setOpenImg(form.logo);
                      }}
                    >
                      <PreviewIcon />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </FormRow>
              <FormRow
                showLine={false}
                alignItems="center"
                title={t('desc')}
                inputSize={{ xs: 12, md: 10, lg: 9 }}
              >
                <Input
                  rows={5}
                  multiline
                  maxLength={255}
                  name="description"
                  onChange={onChange}
                  value={form.description}
                  loading={onLoadData}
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
                void navigate(DataMenu.MNU_MNT_BANK.path);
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
