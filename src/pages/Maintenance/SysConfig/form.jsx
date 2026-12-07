import { Card, Stack, Button, Divider, CardContent, CardActions } from '@mui/material';
import { useEffect, useState, useLayoutEffect } from 'react';
import { DatePicker, DesktopDateTimePicker } from '@mui/x-date-pickers';
import { resetData, getDetail, updateData } from '@/slices/Maintenance/SysConfig.slice';
import { isEmptyObject, isAnyLoading } from '@/utils/function';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { DataMenu } from '@/routes/url-path';
import Input from '@/components/Input/input';
import Toast from '@/components/CogoToast';
import isEqual from 'lodash/isEqual';
import moment, { DEFAULT_TIMEZONE } from '@/utils/moment';
import Switch from '@/components/Input/switch';
import FormRow from '@/components/FormRow';
import PropTypes from 'prop-types';
import InputTime from '@/components/Input/input-time';
import PageLoader from '@/components/PageLoader';
import Validations from '@/utils/validations';
import InputNumber from '@/components/Input/input-number';
import InputDecimal from '@/components/Input/input-decimal';
import ContentLayout from '@/components/ContentLayout';
import DynamicDatePicker from '@/components/DynamicDatePicker';

function CreateEdit(props) {
  const { ableToUpdate } = props;

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();
  const { t } = useTranslation();
  const { detail, statusDetail, statusSubmit } = useSelector((state) => state.sysConfig);
  const [oldForm, setOldForm] = useState({});
  const [form, setForm] = useState({
    code: '',
    value: '',
    description: '',
  });
  const [error, setError] = useState({});
  const isFormEqual = isEqual(oldForm, form);

  useLayoutEffect(() => {
    dispatch(resetData(['statusDetail', 'detail', 'statusSubmit', 'respSubmit']));
  }, []);

  useEffect(() => {
    const exec = async () => {
      if (!id) return;
      if (id) {
        const detail = await dispatch(getDetail(id)).unwrap();
        let value = detail.value;
        if (['date', 'datetime'].includes(detail.typeFlag)) {
          value = moment(detail.value);
        } else if (detail.typeFlag === 'time') {
          //change year to current one, avoid issue gmt malay in 1970 different with now, from gmt+7:30 to gmt+8
          const utc = moment.utc(detail.value);
          const m = moment.utc({
            year: moment().year(),
            month: moment().month(),
            date: moment().date(),
            hour: utc.hour(),
            minute: utc.minute(),
            second: utc.second(),
          });
          value = m.tz(DEFAULT_TIMEZONE);
        } else if (detail.typeFlag === 'boolean') {
          value = detail.value === 'true';
        }

        const temp = {
          code: detail.code ?? '',
          value: value,
          description: detail.description ?? '',
        };
        setOldForm({ ...temp });
        setForm({ ...temp });
      }
    };

    void exec();
  }, [id]);

  const validateForm = () => {
    const fields = ['code'];
    if (detail?.typeFlag !== 'boolean') {
      fields.push('value');
    }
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
    const { name, value, checked } = e;
    let modVal = value;
    if (name === 'value' && detail?.typeFlag === 'boolean') {
      modVal = checked;
    }
    const nextForm = { ...form, [name]: modVal };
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

    let value = form.value;
    if (['time', 'date', 'datetime'].includes(detail.typeFlag)) {
      value = moment(form.value).toISOString();
    } else if (detail.typeFlag === 'boolean') {
      value = form.value ? 'true' : 'false';
    }
    const dataToSend = {
      ...form,
      value: value,
    };
    console.log('dataToSend', dataToSend);
    await dispatch(updateData({ data: dataToSend, id: detail.code })).unwrap();
    Toast.success(t('waitingApproval'));
    void navigate(DataMenu.MNU_MNT_SYS_CONFIG.path);
  };

  return (
    <>
      <PageLoader open={isAnyLoading(statusSubmit)} loadingText={t('savingInProgress')} />
      <ContentLayout>
        <Card variant="outlined">
          <CardContent sx={{ padding: '1.5rem' }}>
            <Stack spacing={2}>
              <FormRow title={t('code') + '*'} alignItems="center">
                <Input
                  name="code"
                  maxLength={40}
                  value={form.code}
                  disabled={true}
                  error={error.code}
                  onChange={onChange}
                  loading={isAnyLoading(statusDetail)}
                />
              </FormRow>
              <FormRow
                title={t('value') + '*'}
                alignItems="center"
                inputSize={{ xs: 12, md: 10, lg: 6 }}
              >
                {(() => {
                  if (detail?.typeFlag === 'time') {
                    return (
                      <InputTime
                        name="value"
                        onChange={onChange}
                        error={error.value}
                        loading={isAnyLoading(statusDetail)}
                        value={typeof form.value === 'string' ? null : form.value}
                      />
                    );
                  } else if (detail?.typeFlag === 'date') {
                    return (
                      <DynamicDatePicker
                        name="value"
                        error={error.value}
                        onChange={onChange}
                        PickerComponent={DatePicker}
                        loading={isAnyLoading(statusDetail)}
                        value={typeof form.value === 'string' ? null : form.value}
                      />
                    );
                  } else if (detail?.typeFlag === 'datetime') {
                    return (
                      <DynamicDatePicker
                        name="value"
                        error={error.value}
                        onChange={onChange}
                        PickerComponent={DesktopDateTimePicker}
                        loading={isAnyLoading(statusDetail)}
                        value={typeof form.value === 'string' ? null : form.value}
                        ampm={false}
                        format="DD/MM/YYYY HH:mm:ss"
                      />
                    );
                  } else if (detail?.typeFlag === 'boolean') {
                    return (
                      <Switch
                        name="value"
                        onChange={onChange}
                        checked={form.value}
                        loading={isAnyLoading(statusDetail)}
                        label={form.value ? t('yes') : t('no')}
                      />
                    );
                  } else if (detail?.typeFlag === 'decimal') {
                    return (
                      <InputDecimal
                        name="value"
                        maxLength={6}
                        value={form.value}
                        error={error.value}
                        onChange={onChange}
                        loading={isAnyLoading(statusDetail)}
                        numberFormatProps={{
                          decimalScale: 2,
                        }}
                      />
                    );
                  } else if (detail?.typeFlag === 'number') {
                    return (
                      <InputNumber
                        name="value"
                        maxLength={6}
                        value={form.value}
                        error={error.value}
                        onChange={onChange}
                        loading={isAnyLoading(statusDetail)}
                      />
                    );
                  } else {
                    return (
                      <Input
                        name="value"
                        rows={5}
                        maxLength={500}
                        multiline={true}
                        value={form.value}
                        error={error.value}
                        onChange={onChange}
                        loading={isAnyLoading(statusDetail)}
                      />
                    );
                  }
                })()}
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
                  loading={isAnyLoading(statusDetail)}
                />
              </FormRow>
            </Stack>
          </CardContent>
          <Divider />
          <CardActions sx={{ justifyContent: 'end', padding: '1rem !important' }}>
            {ableToUpdate && (
              <Button
                variant="contained"
                onClick={onSubmit}
                loading={isAnyLoading(statusSubmit)}
                disabled={isAnyLoading(statusDetail) || isFormEqual}
              >
                {t('update')}
              </Button>
            )}
            <Button
              variant="contained"
              disabled={isAnyLoading(statusSubmit)}
              onClick={() => {
                void navigate(DataMenu.MNU_MNT_SYS_CONFIG.path);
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
  ableToUpdate: PropTypes.bool,
};
export default CreateEdit;
