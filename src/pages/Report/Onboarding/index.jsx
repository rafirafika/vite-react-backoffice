import { Card, Stack, Divider, Button, CardContent, CardActions, Typography } from '@mui/material';
import { useState, useLayoutEffect, useEffect } from 'react';
import { isAnyLoading, isEmptyObject } from '@/utils/function';
import { useSelector, useDispatch } from 'react-redux';
import { generate, resetData } from '@/slices/Report/Reports.slice';
import { getCustomerStatus } from '@/slices/Lov.slice';
import { useTranslation } from 'react-i18next';
import { DatePicker } from '@mui/x-date-pickers';
import moment from '@/utils/moment';
import Select from '@/components/Input/select';
import FormRow from '@/components/FormRow';
import PageLoader from '@/components/PageLoader';
import Validations from '@/utils/validations';
import ContentLayout from '@/components/ContentLayout';
import DynamicDatePicker from '@/components/DynamicDatePicker';

export const statusRegistration = [{ value: '26', label: 'Completed' }];

function Onboarding() {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { statusGenerate } = useSelector((state) => state.reports);
  const { stCustomerSt, lovCustomerSt } = useSelector((state) => state.lov);
  const [error, setError] = useState({});
  const [form, setForm] = useState({
    dateStart: null,
    dateEnd: null,
    status: 'All',
  });
  const [newDdlStatus, setNewDdlStatus] = useState([]);

  const otherBreadCrumb = [
    <Typography variant="subtitle1" key="generate">
      {t('generate')}
    </Typography>,
  ];

  useEffect(() => {
    let nextValue = [{ value: 'All', label: 'All' }];
    const reCreateList = lovCustomerSt
      ?.map((item) => ({
        value: item.lovCode,
        label: item.lovName,
      }))
      .sort((a, b) => a.label.localeCompare(b.label));
    nextValue = nextValue.concat(reCreateList);
    setNewDdlStatus(nextValue);
  }, [lovCustomerSt]);

  useLayoutEffect(() => {
    dispatch(getCustomerStatus());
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
      ...form,
      dateStart: moment(form.dateStart).format('YYYY-MM-DD'),
      dateEnd: moment(form.dateEnd).format('YYYY-MM-DD'),
    };
    const statusLabel = newDdlStatus?.find((item) => item.value === form.status)?.label ?? '';
    const fileName = `Report Customer Onboarding Period ${dataToSend.dateStart} - ${dataToSend.dateEnd} Status ${statusLabel}`;

    await dispatch(generate({ data: dataToSend, module: 'customer', fileName })).unwrap();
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
                <FormRow
                  showLine={false}
                  alignItems="center"
                  title={t('status')}
                  inputSize={{ xs: 12, md: 4, lg: 4 }}
                >
                  <Select
                    name="status"
                    value={form.status}
                    onChange={onChange}
                    options={newDdlStatus}
                    loading={isAnyLoading(stCustomerSt)}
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
export default Onboarding;
