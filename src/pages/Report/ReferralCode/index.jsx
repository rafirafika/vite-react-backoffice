import { Card, Stack, Divider, Button, CardContent, CardActions, Typography } from '@mui/material';
import { isAnyLoading, isEmptyObject, trim } from '@/utils/function';
import { useState, useLayoutEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { generate, resetData } from '@/slices/Report/Reports.slice';
import { useTranslation } from 'react-i18next';
import { DatePicker } from '@mui/x-date-pickers';
import moment from '@/utils/moment';
import FormRow from '@/components/FormRow';
import PageLoader from '@/components/PageLoader';
import InputPhone from '@/components/Input/input-phone';
import Validations from '@/utils/validations';
import ContentLayout from '@/components/ContentLayout';
import DynamicDatePicker from '@/components/DynamicDatePicker';

function ReferralCode() {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { statusGenerate } = useSelector((state) => state.reports);
  const [form, setForm] = useState({
    dateStart: null,
    dateEnd: null,
    identityNumber: '',
  });

  const [error, setError] = useState({});
  const isIDEmpty = trim(form.identityNumber) === '';

  const otherBreadCrumb = [
    <Typography variant="subtitle1" key="generate">
      {t('generate')}
    </Typography>,
  ];

  useLayoutEffect(() => {
    dispatch(resetData(['statusGenerate']));
  }, []);

  const validate = (data) => {
    const validateDate = {
      dateStart: {
        validator: [
          Validations.Type.required(),
          Validations.Type.custom({
            error: (value) => {
              return moment(value).startOf('day').isSameOrBefore(moment().startOf('day'));
            },
            errorMessage: t('dateFromMustTodayEarly'),
          }),
          Validations.Type.custom({
            error: (value) => {
              if (!data.dateEnd) return true;
              const dateEnd = moment(data.dateEnd).startOf('day');
              return moment(value).startOf('day').isSameOrBefore(dateEnd);
            },
            errorMessage: t('dateFromMustEarlyThanTo'),
          }),
        ],
      },
      dateEnd: {
        validator: [
          Validations.Type.required(),
          Validations.Type.custom({
            error: (value) => {
              return moment(value).startOf('day').isSameOrBefore(moment().startOf('day'));
            },
            errorMessage: t('dateToMustTodayEarly'),
          }),
          Validations.Type.custom({
            error: (value) => {
              if (!data.dateStart) return true;
              const dateStart = moment(data.dateStart).startOf('day');
              return moment(value).startOf('day').isSameOrAfter(dateStart);
            },
            errorMessage: t('dateToMustLaterThanFrom'),
          }),
        ],
      },
    };
    if (isIDEmpty || data?.dateStart || data?.dateEnd) {
      return validateDate;
    }
    return {};
  };

  const checkErrDate = (newValue) => {
    const validation = validate(newValue);

    return {
      ...Validations.RunValidate('dateStart', newValue, validation),
      ...Validations.RunValidate('dateEnd', newValue, validation),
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
    if (name.includes('date') || name === 'identityNumber') {
      const msgErr = checkErrDate(nextForm);
      newError.dateStart = msgErr.dateStart ?? '';
      newError.dateEnd = msgErr.dateEnd ?? '';
    } else {
      const msgErr = Validations.RunValidate(name, nextForm, validate(nextForm));
      newError[name] = msgErr[name] ?? '';
    }
    setError(newError);
  };

  const onGenerate = async (e) => {
    e.preventDefault();
    const newErr = Validations.RunValidateAll(form, validate(form));
    setError(newErr);
    if (!isEmptyObject(newErr)) return;

    const dataToSend = {
      ...form,
      dateStart: form.dateStart ? moment(form.dateStart).format('YYYY-MM-DD') : '',
      dateEnd: form.dateEnd ? moment(form.dateEnd).format('YYYY-MM-DD') : '',
    };
    let fileName = `Report Referral Code`;
    if (dataToSend.dateStart) {
      fileName += ` Period ${dataToSend.dateStart} - ${dataToSend.dateEnd}`;
    }
    if (form.identityNumber) {
      fileName += ` Identity Number ${trim(form.identityNumber)}`;
    }
    await dispatch(generate({ data: dataToSend, module: 'customer-referee', fileName })).unwrap();
  };

  return (
    <>
      <PageLoader open={isAnyLoading(statusGenerate)} loadingText={'generate in progress'} />
      <ContentLayout otherBreadCrumb={otherBreadCrumb}>
        <form onSubmit={onGenerate}>
          <Card variant="outlined">
            <CardContent sx={{ padding: '1.5rem' }}>
              <Stack spacing={2}>
                <FormRow
                  title={`${t('fromDate')} ${form.dateEnd || isIDEmpty ? '*' : ''} `}
                  alignItems="center"
                  inputSize={{ xs: 12, md: 4, lg: 4 }}
                >
                  <DynamicDatePicker
                    name="dateStart"
                    clearable={true}
                    onChange={onChange}
                    value={form.dateStart}
                    error={error.dateStart}
                    PickerComponent={DatePicker}
                    maxDate={form.dateEnd || moment()}
                  />
                </FormRow>
                <FormRow
                  alignItems="center"
                  title={`${t('toDate')} ${form.dateStart || isIDEmpty ? '*' : ''} `}
                  inputSize={{ xs: 12, md: 4, lg: 4 }}
                >
                  <DynamicDatePicker
                    name="dateEnd"
                    clearable={true}
                    maxDate={moment()}
                    onChange={onChange}
                    value={form.dateEnd}
                    error={error.dateEnd}
                    minDate={form.dateStart}
                    PickerComponent={DatePicker}
                  />
                </FormRow>
                <FormRow
                  showLine={false}
                  alignItems="center"
                  title={t('identityNumber')}
                  inputSize={{ xs: 12, md: 4, lg: 4 }}
                >
                  <InputPhone
                    onChange={onChange}
                    name="identityNumber"
                    value={form.identityNumber}
                    maxLength={16}
                  />
                </FormRow>
              </Stack>
            </CardContent>
            <Divider />
            <CardActions sx={{ justifyContent: 'end', padding: '1rem !important' }}>
              <Button variant="contained" type="submit">
                {`${t('generate')} EXCEL`}
              </Button>
            </CardActions>
          </Card>
        </form>
      </ContentLayout>
    </>
  );
}
export default ReferralCode;
