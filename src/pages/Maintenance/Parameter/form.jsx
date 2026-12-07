import { Card, Stack, Button, Divider, Typography, CardContent, CardActions } from '@mui/material';
import {
  resetData,
  getDetail,
  getParent,
  createData,
  updateData,
  getDetailParameter,
} from '@/slices/Maintenance/Parameter.slice';
import { useEffect, useState, useLayoutEffect } from 'react';
import { isAnyLoading, isEmptyObject } from '@/utils/function';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimateLoading } from '../TemplateNotif/component';
import { DataMenu } from '@/routes/url-path';
import Input from '@/components/Input/input';
import Toast from '@/components/CogoToast';
import isEqual from 'lodash/isEqual';
import FormRow from '@/components/FormRow';
import PropTypes from 'prop-types';
import PageLoader from '@/components/PageLoader';
import Validations from '@/utils/validations';
import SelectSearch from '@/components/Input/select-search';
import ContentLayout from '@/components/ContentLayout';
import InputAlphaNum from '@/components/Input/input-alphanum';

function CreateEdit(props) {
  const { ableToCreate, ableToUpdate } = props;

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id, parameter, moduleType } = useParams();
  const { t } = useTranslation();

  const { statusDetail, detailParam, statusDetailParam, statusSubmit, ddlParent, statusDdlParent } =
    useSelector((state) => state.parameter);

  const [error, setError] = useState({});
  const [oldForm, setOldForm] = useState({});
  const [form, setForm] = useState({
    code: '',
    name: '',
    parent: '',
    description: '',
  });
  const isEdit = moduleType === 'edit';
  const onLoadData =
    isAnyLoading(statusDetailParam) || isAnyLoading(statusDetail) || isAnyLoading(statusDdlParent);
  const isFormEqual = isEdit ? isEqual(oldForm, form) : false;

  const otherBreadCrumb = [
    <Typography variant="subtitle1" key="detail">
      {t(isEdit ? 'edit' : 'create')}
    </Typography>,
  ];

  useLayoutEffect(() => {
    dispatch(
      resetData([
        'detail',
        'ddlParent',
        'respSubmit',
        'detailParam',
        'statusDetail',
        'statusSubmit',
        'statusDdlParent',
        'statusDetailParam',
      ])
    );
  }, []);

  useEffect(() => {
    const exec = async () => {
      if (!parameter || (isEdit && !id)) {
        void navigate(DataMenu.MNU_MNT_PARAMETER.path);
        return;
      }

      const detailParam = await dispatch(getDetailParameter(parameter)).unwrap();
      if (detailParam?.id) {
        if (detailParam?.hasParent) {
          dispatch(getParent(parameter));
        }

        if (id && isEdit) {
          const detail = await dispatch(getDetail({ parameter, id })).unwrap();
          const temp = buildForm(detail, detailParam?.hasParent);
          setOldForm({ ...temp });
          setForm({ ...temp });
        } else {
          setForm(buildForm(null, detailParam?.hasParent));
        }
      }
    };

    void exec();
  }, [parameter, id]);

  const buildForm = (detail, hasParent) => ({
    code: detail?.code ?? '',
    name: detail?.name ?? '',
    description: detail?.description ?? '',
    ...(hasParent && {
      parent: detail?.parent?.id ?? '',
    }),
  });

  const validateForm = () => {
    const fields = ['code', 'name'];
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
    const nextForm = { ...form, [name]: value };
    setForm(nextForm);

    const newError = { ...error };
    const msgErr = Validations.RunValidate(name, nextForm, validateForm());
    newError[name] = msgErr[name] ?? '';
    setError(newError);
  };

  const onSubmit = async () => {
    const newErr = Validations.RunValidateAll(form, validateForm());
    setError(newErr);
    if (!isEmptyObject(newErr)) return;

    const dataToSend = {
      data: form,
      codeParam: detailParam?.code,
    };
    console.log('dataToSend', dataToSend);
    const action = isEdit ? updateData(dataToSend) : createData(dataToSend);
    await dispatch(action).unwrap();
    Toast.success(t('waitingApproval'));
    void navigate(DataMenu.MNU_MNT_PARAMETER.path);
  };

  return (
    <>
      <PageLoader open={isAnyLoading(statusSubmit)} loadingText={t('savingInProgress')} />
      <ContentLayout otherBreadCrumb={otherBreadCrumb}>
        <Card variant="outlined">
          <CardContent sx={{ padding: '1.5rem' }}>
            <Stack spacing={2}>
              <FormRow title={t('parameter') + '*'} alignItems="center">
                <Typography variant="subtitle1" fontWeight={600}>
                  {onLoadData ? <AnimateLoading /> : detailParam.name}
                </Typography>
              </FormRow>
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
              {detailParam?.hasParent && (
                <FormRow title={detailParam?.parent?.name} alignItems="center">
                  <SelectSearch
                    name="parent"
                    keyOption="id"
                    labelOption="name"
                    onChange={onChange}
                    options={ddlParent}
                    value={form.parent}
                    loading={isAnyLoading(statusDdlParent)}
                  />
                </FormRow>
              )}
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
                title={t('desc')}
                alignItems="center"
                inputSize={{ xs: 12, md: 10, lg: 6 }}
                showLine={false}
              >
                <Input
                  rows={5}
                  maxLength={255}
                  multiline={true}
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
                void navigate(DataMenu.MNU_MNT_PARAMETER.path);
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
CreateEdit.propTypes = {
  ableToCreate: PropTypes.bool,
  ableToUpdate: PropTypes.bool,
};
export default CreateEdit;
