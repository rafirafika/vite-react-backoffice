import { Box, Grid, Stack, Button, Typography } from '@mui/material';
import { useSelector, useDispatch } from 'react-redux';
import { getDetail, updateData } from '@/slices/Maintenance/RiskScore.slice';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { isAnyLoading } from '@/utils/function';
import { DataMenu } from '@/routes/url-path';
import { nanoid } from 'nanoid';
import Alert from '@/components/Alert';
import Input from '@/components/Input/input';
import Toast from '@/components/CogoToast';
import isEqual from 'lodash/isEqual';
import PropTypes from 'prop-types';
import PageLoader from '@/components/PageLoader';
import InputNumber from '@/components/Input/input-number';
import Validations from '@/utils/validations';
import ContentLayout from '@/components/ContentLayout';
import TablePagination from '@/components/TablePagination';
import InputAlphaSpace from '@/components/Input/input-alphaSpace';

function CreateEdit(props) {
  const { ableToUpdate } = props;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { statusDetail, statusSubmit } = useSelector((state) => state.riskScore);
  const [form, setForm] = useState([]);
  const [oldForm, setOldForm] = useState([]);
  const [error, setError] = useState([]);
  const [showAlert, setShowAlert] = useState({
    show: false,
    message: [],
  });

  const isFormEqual = isEqual(oldForm, form);

  const resetForm = (data) => {
    const newForm = (data ?? []).map((item) => ({
      ...item,
      lowerBound: (item?.lowerBound ?? '').toString(),
      upperBound: (item?.upperBound ?? '').toString(),
      code: nanoid(6),
    }));
    setOldForm(structuredClone(newForm));
    setForm(structuredClone(newForm));
  };

  useEffect(() => {
    const exec = async () => {
      const detail = await dispatch(getDetail()).unwrap();
      resetForm(detail);
    };

    void exec();
  }, []);

  useEffect(() => {
    const newError = checkError(form);
    setError(newError);
  }, [form]);

  const validate = (data) => {
    return {
      lowerBound: {
        validator: [
          Validations.Type.required(),
          Validations.Type.custom({
            error: (value) => {
              const upper = Number(data.upperBound);
              return Number(value) < upper;
            },
            errorMessage: t('mustLessThanUpperB'),
          }),
        ],
      },
      upperBound: {
        validator: [
          Validations.Type.required(),
          Validations.Type.custom({
            error: (value) => {
              const lower = Number(data.lowerBound);
              return Number(value) > lower;
            },
            errorMessage: t('mustGreatThanLowerB'),
          }),
        ],
      },
      nameEn: {
        validator: [Validations.Type.required()],
      },
      descEn: {
        validator: [Validations.Type.required()],
      },
    };
  };

  const checkError = (data) => {
    let newError = [];
    for (const item of data) {
      const errRow = Validations.RunValidateAll(item, validate(item));
      newError.push(errRow);
    }
    return newError;
  };

  const checkOverlapScore = (form) => {
    const sorted = [...form].sort((a, b) => Number(a.lowerBound) - Number(b.lowerBound));
    let error = [];
    for (let i = 1; i < sorted.length; i++) {
      const prev = sorted[i - 1];
      const curr = sorted[i];

      if (Number(prev.upperBound) >= Number(curr.lowerBound)) {
        const errTemp = `Range overlap for ${prev.nameEn} [${prev.lowerBound}-${prev.upperBound}] and ${curr.nameEn} [${curr.lowerBound}-${curr.upperBound}]`;
        error.push(errTemp);
      }
    }
    return error;
  };
  const onSubmit = async () => {
    const newError = checkError(form);
    setError(newError);
    const hasError = newError.some((obj) => Object.keys(obj).length > 0);
    if (hasError) return;
    if (form.length <= 0) {
      Toast.error(t('plsAddScore'));
      return;
    }
    const errOverlap = checkOverlapScore(form);
    if (errOverlap.length > 0) {
      setShowAlert({ show: true, message: errOverlap });
      return;
    }
    const dataSend = form.map(({ code, ...other }) => ({
      ...other,
      lowerBound: Number(other.lowerBound),
      upperBound: Number(other.upperBound),
      nameId: other.nameEn,
      descId: other.descEn,
    }));

    await dispatch(updateData(dataSend)).unwrap();
    Toast.success(t('waitingApproval'));
    void navigate(DataMenu.MNU_MNT_RISK_SCORE.path);
  };

  const onChange = (e, index) => {
    const { name, value } = e;
    const newForm = [...form];
    newForm[index][name] = value;

    setForm(newForm);
  };

  const inputLowerBound = (row, index) => {
    return (
      <InputNumber
        maxLength={2}
        name="lowerBound"
        textAlign="center"
        value={row.lowerBound}
        error={error?.[index]?.lowerBound}
        onChange={(e) => onChange(e, index)}
      />
    );
  };
  const inputUpperBound = (row, index) => {
    return (
      <InputNumber
        maxLength={2}
        name="upperBound"
        textAlign="center"
        value={row.upperBound}
        error={error?.[index]?.upperBound}
        onChange={(e) => onChange(e, index)}
      />
    );
  };

  const inputNameEn = (row, index) => {
    return (
      <InputAlphaSpace
        rows={5}
        multiline
        name="nameEn"
        maxLength={100}
        value={row.nameEn}
        error={error?.[index]?.nameEn}
        onChange={(e) => onChange(e, index)}
      />
    );
  };
  const inputDescEn = (row, index) => {
    return (
      <Input
        rows={5}
        multiline
        name="descEn"
        maxLength={255}
        value={row.descEn}
        error={error?.[index]?.descEn}
        onChange={(e) => onChange(e, index)}
      />
    );
  };
  return (
    <>
      <PageLoader open={isAnyLoading(statusSubmit)} loadingText={t('savingInProgress')} />
      <ContentLayout>
        <Stack spacing={2} marginBottom={'1rem'} marginTop={'1.5rem'}>
          <Alert
            open={showAlert.show}
            onClose={(e) => {
              setShowAlert({ show: e, message: [] });
            }}
          >
            <Box>
              <Typography variant="subtitle1">{t('failedToSave')}</Typography>
              {showAlert?.message?.length > 0 && (
                <ul>
                  {showAlert?.message?.map((item, index) => (
                    <li key={`${item}-${index}`}>{item}</li>
                  ))}
                </ul>
              )}
            </Box>
          </Alert>

          <Grid container spacing={1} justifyContent={'right'} alignItems={'center'}>
            {ableToUpdate && (
              <Grid size={'auto'}>
                <Button
                  variant="contained"
                  sx={{ width: 120 }}
                  onClick={onSubmit}
                  loading={isAnyLoading(statusSubmit)}
                  disabled={isAnyLoading(statusDetail) || isFormEqual}
                >
                  {t('update')}
                </Button>
              </Grid>
            )}
            <Grid size={'auto'}>
              <Button
                variant="contained"
                sx={{ width: 120 }}
                onClick={() => navigate(DataMenu.MNU_MNT_RISK_SCORE.path)}
                disabled={isAnyLoading(statusSubmit)}
              >
                {t('back')}
              </Button>
            </Grid>
          </Grid>
          <TablePagination
            keyBody="code"
            dataRaw={form ?? []}
            loading={isAnyLoading(statusDetail)}
            disabledClick={true}
            dataMaping={[
              {
                label: t('lowerBound'),
                hAlign: 'center',
                bAlign: 'center',
                width: 150,
                key: 'lowerBound',
                child: (row, index) => inputLowerBound(row, index),
              },
              {
                label: t('upperBound'),
                hAlign: 'center',
                bAlign: 'center',
                width: 150,
                key: 'upperBound',
                child: (row, index) => inputUpperBound(row, index),
              },
              {
                label: t('name'),
                hAlign: 'center',
                width: 200,
                key: 'nameEn',
                child: (row, index) => inputNameEn(row, index),
              },
              {
                label: t('desc'),
                hAlign: 'center',
                width: 500,
                key: 'descEn',
                child: (row, index) => inputDescEn(row, index),
              },
            ]}
          />
        </Stack>
      </ContentLayout>
    </>
  );
}
CreateEdit.propTypes = {
  ableToUpdate: PropTypes.bool,
};
export default CreateEdit;
