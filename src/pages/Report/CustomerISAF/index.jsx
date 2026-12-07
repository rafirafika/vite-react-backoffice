import { Card, Stack, Divider, Button, CardContent, CardActions, Typography } from '@mui/material';
import { isAnyLoading, isEmptyObject } from '@/utils/function';
import { useState, useLayoutEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { generate, resetData } from '@/slices/Report/Reports.slice';
import { useTranslation } from 'react-i18next';
import { DatePicker } from '@mui/x-date-pickers';
import moment from '@/utils/moment';
import FormRow from '@/components/FormRow';
import PageLoader from '@/components/PageLoader';
import Validations from '@/utils/validations';
import ContentLayout from '@/components/ContentLayout';
import DynamicDatePicker from '@/components/DynamicDatePicker';

function CustomerISAF() {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { statusGenerate } = useSelector((state) => state.reports);

  const [error, setError] = useState({});
  const [form, setForm] = useState({
    dateStart: null,
    dateEnd: null,
  });

  const otherBreadCrumb = [
    <Typography variant="subtitle1" key="generate">
      {t('generate')}
    </Typography>,
  ];

  useLayoutEffect(() => {
    dispatch(resetData(['statusGenerate']));
  }, []);

  const validate = (data) => {
    return {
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
    if (name.includes('date')) {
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
      dateStart: moment(form.dateStart).format('YYYY-MM-DD'),
      dateEnd: moment(form.dateEnd).format('YYYY-MM-DD'),
    };
    const fileName = `Report Customer ISAF Period ${dataToSend.dateStart} - ${dataToSend.dateEnd}`;
    await dispatch(
      generate({ data: dataToSend, module: 'customer-risk-profile', fileName })
    ).unwrap();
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
                  title={t('fromDate') + '*'}
                  alignItems="center"
                  inputSize={{ xs: 12, md: 4, lg: 4 }}
                >
                  <DynamicDatePicker
                    name="dateStart"
                    onChange={onChange}
                    value={form.dateStart}
                    error={error.dateStart}
                    PickerComponent={DatePicker}
                    maxDate={form.dateEnd || moment()}
                  />
                </FormRow>
                <FormRow
                  showLine={false}
                  alignItems="center"
                  title={t('toDate') + '*'}
                  inputSize={{ xs: 12, md: 4, lg: 4 }}
                >
                  <DynamicDatePicker
                    name="dateEnd"
                    maxDate={moment()}
                    onChange={onChange}
                    value={form.dateEnd}
                    error={error.dateEnd}
                    minDate={form.dateStart}
                    PickerComponent={DatePicker}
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
export default CustomerISAF;
