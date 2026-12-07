import { Card, Stack, Button, Divider, CardContent, CardActions } from '@mui/material';
import { checkEmpty, messagesCheckEmpty, isAnyLoading } from '@/utils/function';
import { useEffect, useState, useLayoutEffect } from 'react';
import { resetData, getDetail, updateData } from '@/slices/Maintenance/TrxCutOffTime.slice';
import { useNavigate, useParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { DataMenu } from '@/routes/url-path';
import Input from '@/components/Input/input';
import Toast from '@/components/CogoToast';
import isEqual from 'lodash/isEqual';
import FormRow from '@/components/FormRow';
import PropTypes from 'prop-types';
import PageLoader from '@/components/PageLoader';
import ContentLayout from '@/components/ContentLayout';
import moment from '@/utils/moment';

function CreateEdit(props) {
  const { ableToUpdate } = props;

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();
  const { t } = useTranslation();
  const { statusDetail, statusSubmit } = useSelector((state) => state.trxCutOffTime);
  const [oldForm, setOldForm] = useState({});
  const [form, setForm] = useState({
    transactionType: '',
    startTime: null,
    endTime: null,
  });
  const [error, setError] = useState({
    transactionType: '',
    startTime: '',
    endTime: '',
  });
  const isFormEqual = isEqual(oldForm, form);

  useLayoutEffect(() => {
    dispatch(resetData(['statusDetail', 'detail', 'statusSubmit', 'respSubmit']));
  }, []);

  useEffect(() => {
    const exec = async () => {
      if (!id) return;
      if (id) {
        const detail = await dispatch(getDetail(id)).unwrap();
        const temp = {
          id: detail.id ?? '',
          transactionType: detail.transactionType ?? '',
          startTime: moment(detail.startTime, 'HH:mm:ss'),
          endTime: moment(detail.endTime, 'HH:mm:ss'),
        };
        setOldForm({ ...temp });
        setForm({ ...temp });
      }
    };

    void exec();
  }, [id]);

  const onChange = (e) => {
    const { name, value } = e;
    const newForm = { ...form, [name]: value };

    let newError = { ...error };
    if (name in newError) newError[name] = '';

    if (['endTime', 'startTime'].includes(name)) {
      newError.startTime = '';
      newError.endTime = '';
      const start = moment(newForm.startTime);
      const end = moment(newForm.endTime);
      if (start.isValid() && end.isValid()) {
        if (start.isSameOrAfter(end)) {
          newError.startTime = 'must less than end time';
        }
        if (end.isSameOrBefore(start)) {
          newError.endTime = 'must greater than start time';
        }
      }
    }
    setForm(newForm);
    setError(newError);
  };

  const onSubmit = async () => {
    const isValid = checkEmpty(error, form);
    if (!isValid) {
      setError({ ...messagesCheckEmpty(error, form) });
      return;
    }
    const dataToSend = {
      transactionType: form.transactionType,
      startTime: moment(form.startTime).format('HH:mm:ss'),
      endTime: moment(form.endTime).format('HH:mm:ss'),
    };
    const resp = await dispatch(updateData({ data: dataToSend, id: form.id })).unwrap();
    Toast.success(t('successUpdate'));
    void navigate(`${DataMenu.MNU_MNT_CUT_OFF_TIME.path}/show/${resp.id}`);
  };

  return (
    <>
      <PageLoader open={isAnyLoading(statusSubmit)} loadingText={t('savingInProgress')} />
      <ContentLayout>
        <Card variant="outlined">
          <CardContent sx={{ padding: '1.5rem' }}>
            <Stack spacing={2}>
              <FormRow
                title={t('trxName') + '*'}
                alignItems="center"
                inputSize={{ xs: 12, md: 10, lg: 6 }}
              >
                <Input
                  name="transactionType"
                  maxLength={100}
                  value={form.transactionType}
                  error={error.transactionType}
                  onChange={onChange}
                  loading={isAnyLoading(statusDetail)}
                />
              </FormRow>
              <FormRow
                title={t('startTime') + '*'}
                alignItems="center"
                inputSize={{ xs: 12, sm: 4, md: 3, lg: 2 }}
              >
                <InputTime
                  name="startTime"
                  onChange={onChange}
                  value={form.startTime}
                  error={error.startTime}
                  loading={isAnyLoading(statusDetail)}
                />
              </FormRow>
              <FormRow
                title={t('endTime') + '*'}
                alignItems="center"
                inputSize={{ xs: 12, sm: 4, md: 3, lg: 2 }}
              >
                <InputTime
                  name="endTime"
                  onChange={onChange}
                  value={form.endTime}
                  error={error.endTime}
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
                void navigate(DataMenu.MNU_MNT_CUT_OFF_TIME.path);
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
