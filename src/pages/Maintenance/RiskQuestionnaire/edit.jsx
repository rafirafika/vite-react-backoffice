import {
  Box,
  Card,
  Table,
  Stack,
  Button,
  Tooltip,
  Divider,
  TableRow,
  TableCell,
  TableBody,
  TableHead,
  IconButton,
  Typography,
  ButtonGroup,
  CardContent,
  CardActions,
  TableContainer,
} from '@mui/material';
import {
  resetData,
  getDetail,
  updateData,
  getDdlSection,
} from '@/slices/Maintenance/RiskQuestion.slice';
import { useEffect, useState, useLayoutEffect } from 'react';
import { isAnyLoading, isEmptyObject } from '@/utils/function';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { DatePicker } from '@mui/x-date-pickers';
import { DataMenu } from '@/routes/url-path';
import { confirm } from '@/components/Confirmation';
import { nanoid } from 'nanoid';
import Input from '@/components/Input/input';
import Toast from '@/components/CogoToast';
import isEqual from 'lodash/isEqual';
import moment from '@/utils/moment';
import FormRow from '@/components/FormRow';
import PropTypes from 'prop-types';
import PageLoader from '@/components/PageLoader';
import InputNumber from '@/components/Input/input-number';
import Validations from '@/utils/validations';
import AppBarLayout from '@/components/AppBarLayout';
import InputAlphaNum from '@/components/Input/input-alphanum';
import ContentLayout from '@/components/ContentLayout';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import DynamicDatePicker from '@/components/DynamicDatePicker';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import ControlPointDuplicateIcon from '@mui/icons-material/ControlPointDuplicate';
function Edit(props) {
  const { ableToUpdate } = props;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();

  const { t } = useTranslation();
  const { statusDetail, statusSubmit, statusDdlSection, detail } = useSelector(
    (state) => state.riskQuestion
  );
  const [oldForm, setOldForm] = useState({});
  const [form, setForm] = useState({
    code: '',
    name: '',
    startFrom: null,
    endDate: null,
  });
  const [error, setError] = useState({});
  const [section, setSection] = useState([]);
  const [oldSection, setOldSection] = useState({});
  const [errSection, setErrSection] = useState([]);
  const onLoadData = isAnyLoading(statusDetail, statusDdlSection);
  const isFormEqual = isEqual(oldForm, form) && isEqual(oldSection, section);
  const isExpired = detail.endDate ? moment(detail.endDate).isBefore(moment()) : false;

  useLayoutEffect(() => {
    dispatch(resetData(['statusDetail', 'detail', 'statusSubmit', 'respSubmit']));
  }, []);

  const changeScoreToString = (data) => {
    return (data ?? []).map((itm) => ({
      ...itm,
      score: (itm?.score ?? '').toString(),
    }));
  };

  useEffect(() => {
    const exec = async () => {
      if (!id) {
        void navigate(DataMenu.MNU_MNT_RISK_QUEST.path);
        return;
      }

      const ddl = await dispatch(getDdlSection()).unwrap();
      if (!ddl?.length) {
        Toast.error(t('sectionNotFound'));
        void navigate(DataMenu.MNU_MNT_RISK_QUEST.path);
        return;
      }
      const sectionsMap = ddl.map((item) => ({ ...item, questions: [] }));
      const detail = await dispatch(getDetail(id)).unwrap();
      if (!detail?.code) {
        void navigate(DataMenu.MNU_MNT_RISK_QUEST.path);
        return;
      }
      const expired = detail.endDate ? moment(detail.endDate).isBefore(moment()) : false;
      if (expired) {
        Toast.error(t('dataExpired'));
        void navigate(DataMenu.MNU_MNT_RISK_QUEST.path);
        return;
      }
      const newQuest = detail.questions.map((item) => {
        const newOpt = changeScoreToString(item.options);
        return {
          ...item,
          id: nanoid(5),
          options: newOpt,
        };
      });
      const questionBySection = {};
      for (const item of newQuest ?? []) {
        if (!questionBySection[item.section]) {
          questionBySection[item.section] = [];
        }
        questionBySection[item.section].push(item);
      }

      for (const item of sectionsMap) {
        item.questions = questionBySection[item.cd] ?? [];
      }

      const temp = {
        code: detail.code ?? '',
        name: detail.name ?? '',
        startFrom: detail?.startFrom ? moment(detail?.startFrom) : null,
        endDate: detail?.endDate ? moment(detail?.endDate) : null,
      };
      setSection(structuredClone(sectionsMap));
      setOldSection(structuredClone(sectionsMap));
      setOldForm({ ...temp });
      setForm({ ...temp });
    };

    void exec();
  }, [id]);

  const validateQs = () => {
    return {
      text: {
        validator: [Validations.Type.required()],
      },
    };
  };
  const validate = (data) => {
    return {
      code: {
        validator: [Validations.Type.required()],
      },
      name: {
        validator: [Validations.Type.required()],
      },
      startFrom: {
        validator: [
          Validations.Type.required(),
          Validations.Type.custom({
            error: (value) => {
              return moment(value).startOf('day').isSameOrAfter(moment().startOf('day'));
            },
            errorMessage: t('startMustTodayLater'),
          }),
          Validations.Type.custom({
            error: (value) => {
              if (!data.endDate) return true;
              const dateTo = moment(data.endDate).startOf('day');
              return moment(value).startOf('day').isSameOrBefore(dateTo);
            },
            errorMessage: t('startDateMustEarlyThanEnd'),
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
            errorMessage: t('endDateMustTodayLater'),
          }),
          Validations.Type.custom({
            error: (value) => {
              if (!data.startFrom) return true;
              const dateFrom = moment(data.startFrom).startOf('day');
              return moment(value).startOf('day').isSameOrAfter(dateFrom);
            },
            errorMessage: t('endDateMustLaterThanStart'),
          }),
        ],
      },
    };
  };

  const checkErrDate = (newValue) => {
    const validation = validate(newValue);

    return {
      ...Validations.RunValidate('startFrom', newValue, validation),
      ...Validations.RunValidate('endDate', newValue, validation),
    };
  };

  const onChange = (e) => {
    const { name, value } = e;
    let nextForm = { ...form };
    nextForm[name] = value;
    setForm(nextForm);
    const newError = { ...error };
    if (['startFrom', 'endDate'].includes(name)) {
      const msgErr = checkErrDate(nextForm);
      newError.startFrom = msgErr.startFrom ?? '';
      newError.endDate = msgErr.endDate ?? '';
    } else {
      const msgErr = Validations.RunValidate(name, nextForm, validate(nextForm));
      newError[name] = msgErr[name] ?? '';
    }
    setError(newError);
  };

  const checkErrorQuestion = (data) => {
    let sectionErr = [];
    for (const parent of data) {
      let questionErr = [];
      for (const item of parent.questions) {
        const errRow = Validations.RunValidateAll(item, validateQs());
        const errOpt = [];
        for (const ans of item.options) {
          const errRowAns = Validations.RunValidateAll(ans, validateQs());
          errOpt.push(errRowAns);
        }
        errRow.options = errOpt;
        questionErr.push(errRow);
      }
      sectionErr.push(questionErr);
    }
    return sectionErr;
  };
  const onChangeQuest = (e, index, indexChd, idxParent) => {
    const { name, value, id } = e;
    const nextSection = structuredClone(section);
    if (id === 'questions') {
      nextSection[idxParent].questions[index][name] = value;
    } else if (id === 'options') {
      nextSection[idxParent].questions[index][id][indexChd][name] = value;
    }

    setSection(nextSection);
    setErrSection(checkErrorQuestion(nextSection));
  };

  const onSubmit = async () => {
    const errForm = Validations.RunValidateAll(form, validate(form));
    const errQuestion = checkErrorQuestion(section);
    const hasError = errQuestion
      ?.flat()
      ?.some(
        (q) => Boolean(q?.text?.trim()) || q?.options?.some((opt) => Boolean(opt?.text?.trim()))
      );

    setError(errForm);
    setErrSection(errQuestion);

    if (!isEmptyObject(errForm) || hasError) return;

    const normalizeOptions = (options = []) =>
      options.map((item) => ({
        ...item,
        score: Number(item.score),
      }));

    let listQuestion = section.flatMap((parent) =>
      parent.questions.map(({ id, ...etc }) => ({
        ...etc,
        options: normalizeOptions(etc.options),
      }))
    );
    const dataSend = {
      ...form,
      startFrom: form?.startFrom ? moment(form?.startFrom).format('YYYY-MM-DD') : '',
      endDate: form?.endDate ? moment(form?.endDate).format('YYYY-MM-DD') : '',
      questions: listQuestion,
    };
    console.log('dataSend', dataSend);
    await dispatch(updateData(dataSend)).unwrap();
    Toast.success(t('waitingApproval'));
    void navigate(DataMenu.MNU_MNT_RISK_QUEST.path);
  };

  const onAddDeleteQuestion = (dataSection, index = -1) => {
    if (index === -1) {
      const newQuestion = {
        section: dataSection.cd,
        sectionLabel: dataSection.name,
        id: nanoid(5),
        text: '',
        hide: dataSection.cd === 'A',
        options: [{ text: '', score: 1 }],
      };
      const nextSection = structuredClone(section);
      for (const item of nextSection) {
        if (item.cd === dataSection.cd) {
          item.questions.push(newQuestion);
          break;
        }
      }
      setSection(nextSection);
      setErrSection(checkErrorQuestion(nextSection));
    } else {
      confirm({
        message: t('confirmDelete'),
        onConfirm: () => {
          const nextSection = structuredClone(section);
          for (const item of nextSection) {
            if (item.cd === dataSection.cd) {
              const newQuest = item.questions.filter((_, i) => i !== index);
              item.questions = newQuest;
              break;
            }
          }
          setSection(nextSection);
          setErrSection(checkErrorQuestion(nextSection));
        },
      }).catch(() => {});
    }
  };

  const onAddDeleteAnswer = (codeSection, idxQuest, idxAns = -1) => {
    const nextSection = structuredClone(section);
    for (const item of nextSection) {
      if (item.cd === codeSection) {
        const newQuestion = structuredClone(item.questions);
        if (idxAns === -1) {
          newQuestion[idxQuest].options.push({
            text: '',
            score: 1,
          });
        } else {
          newQuestion[idxQuest].options.splice(idxAns, 1);
        }
        item.questions = newQuestion;
        break;
      }
    }
    setSection(nextSection);
    setErrSection(checkErrorQuestion(nextSection));
  };
  const renderOption = (dataParent, idxParent, dataQuestion, idxQuestion) => {
    return dataQuestion?.options?.map((row, idx) => (
      <TableRow key={`S${dataParent.cd}-Q-${idxQuestion}-A-${idx}`} data-testid="row-options">
        <TableCell>
          <Input
            name="text"
            id="options"
            maxLength={100}
            value={row.text}
            error={errSection?.[idxParent]?.[idxQuestion]?.options?.[idx]?.text}
            onChange={(e) => onChangeQuest(e, idxQuestion, idx, idxParent)}
          />
        </TableCell>
        <TableCell align="center">
          <InputNumber
            name="score"
            id="options"
            maxLength={1}
            value={row.score}
            textAlign="center"
            onChange={(e) => onChangeQuest(e, idxQuestion, idx, idxParent)}
            onBlur={(e) => {
              if (Number(e.value) <= 0) {
                onChangeQuest({ id: e.id, name: e.name, value: '1' }, idxQuestion, idx, idxParent);
              }
            }}
          />
        </TableCell>
        <TableCell align="center">
          <IconButton
            color="error"
            disabled={dataQuestion?.options?.length <= 1}
            onClick={() => onAddDeleteAnswer(dataParent.cd, idxQuestion, idx)}
          >
            <RemoveCircleOutlineIcon />
          </IconButton>
        </TableCell>
      </TableRow>
    ));
  };
  const moveUpQuestion = (data, index) => {
    if (index <= 0) return;
    const nextSection = structuredClone(section);
    const newArrQuestion = nextSection.find((item) => item.cd === data.cd)?.questions ?? [];
    [newArrQuestion[index - 1], newArrQuestion[index]] = [
      newArrQuestion[index],
      newArrQuestion[index - 1],
    ];
    setSection(nextSection);
    setErrSection(checkErrorQuestion(nextSection));
  };

  const moveDownQuestion = (data, index) => {
    if (index >= data?.questions?.length - 1) return;
    const nextSection = structuredClone(section);
    const newArrQuestion = nextSection.find((item) => item.cd === data.cd)?.questions ?? [];
    [newArrQuestion[index + 1], newArrQuestion[index]] = [
      newArrQuestion[index],
      newArrQuestion[index + 1],
    ];
    setSection(nextSection);
    setErrSection(checkErrorQuestion(nextSection));
  };
  const renderQuestion = (data, idxParent) => {
    if (!data.questions?.length) {
      return (
        <Typography variant="overline">
          <b>{t('empty')}</b>
        </Typography>
      );
    }

    return data.questions?.map((item, index) => (
      <Card
        variant="outlined"
        data-testid="card-questions"
        sx={{ position: 'relative' }}
        key={`S${data.cd}-Q-${item.id}-${index}`}
      >
        <CardContent>
          <ButtonGroup
            orientation="vertical"
            variant="text"
            sx={{ position: 'absolute', right: '20px', top: '5px' }}
          >
            <Tooltip arrow title={t('remove')} placement="left">
              <Button
                disabled={data.questions.length < 2}
                onClick={() => onAddDeleteQuestion(data, index)}
              >
                <DeleteSweepIcon color={data.questions.length < 2 ? 'disabled' : 'error'} />
              </Button>
            </Tooltip>
            <Tooltip arrow title={t('moveUp')} placement="left">
              <Button onClick={() => moveUpQuestion(data, index)}>
                <KeyboardArrowUpIcon color="primary" />
              </Button>
            </Tooltip>
            <Tooltip arrow title={t('moveDown')} placement="left">
              <Button onClick={() => moveDownQuestion(data, index)}>
                <KeyboardArrowDownIcon color="primary" />
              </Button>
            </Tooltip>
          </ButtonGroup>
          <FormRow title={`${t('question')} ${index + 1}`} inputSize={{ xs: 12, md: 10, lg: 9 }}>
            <Input
              rows={3}
              name="text"
              id="questions"
              maxLength={255}
              multiline={true}
              value={item.text}
              error={errSection?.[idxParent]?.[index]?.text}
              onChange={(e) => onChangeQuest(e, index, -1, idxParent)}
            />
          </FormRow>
          <TableContainer>
            <Table
              data-testid="table-options"
              sx={(theme) => ({
                '& .MuiTableCell-root': {
                  padding: '0.75rem',
                },
                '& .MuiTableCell-head': {
                  fontSize: '1rem',
                  fontWeight: 600,
                  borderBottom: `2px dotted ${theme.palette.primary.main}`,
                },
              })}
            >
              <TableHead>
                <TableRow>
                  <TableCell>{t('answer')}</TableCell>
                  <TableCell width={100} align="center">
                    {t('score')}
                  </TableCell>
                  <TableCell width={80} align="center">
                    <IconButton color="success" onClick={() => onAddDeleteAnswer(data.cd, index)}>
                      <AddCircleOutlineIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>{renderOption(data, idxParent, item, index)}</TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    ));
  };
  return (
    <>
      <PageLoader open={isAnyLoading(statusSubmit)} loadingText={t('savingInProgress')} />
      <ContentLayout>
        <Card variant="outlined">
          <CardContent sx={{ padding: '1.5rem' }}>
            <Stack spacing={2}>
              <FormRow
                title={t('code') + '*'}
                alignItems="center"
                inputSize={{ xs: 12, md: 4, lg: 3 }}
              >
                <InputAlphaNum
                  name="code"
                  maxLength={40}
                  value={form.code}
                  disabled={true}
                  error={error.code}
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
                title={t('startFrom') + '*'}
                alignItems="center"
                inputSize={{ xs: 12, md: 4, lg: 3 }}
              >
                <DynamicDatePicker
                  name="startFrom"
                  minDate={moment()}
                  onChange={onChange}
                  loading={onLoadData}
                  maxDate={form.endDate}
                  value={form.startFrom}
                  error={error.startFrom}
                  PickerComponent={DatePicker}
                />
              </FormRow>
              <FormRow
                alignItems="center"
                title={t('endDate') + '*'}
                inputSize={{ xs: 12, md: 4, lg: 3 }}
              >
                <DynamicDatePicker
                  name="endDate"
                  minDate={form.startFrom || moment()}
                  onChange={onChange}
                  loading={onLoadData}
                  value={form.endDate}
                  error={error.endDate}
                  PickerComponent={DatePicker}
                />
              </FormRow>
            </Stack>
            <Box mt={'2.5rem'}>
              <Stack spacing={2}>
                <Typography variant="h6" fontWeight={600}>
                  {t('configQuestion')}
                </Typography>
                {section?.map((parent, idxParent) => (
                  <AppBarLayout
                    header={`SECTION ${parent.cd} - ${parent.name?.toUpperCase()}`}
                    key={parent.cd}
                  >
                    <Stack gap={1}>
                      {renderQuestion(parent, idxParent)}
                      <Button
                        fullWidth
                        id="addMoreQuest"
                        variant="outlined"
                        size="large"
                        onClick={() => onAddDeleteQuestion(parent)}
                      >
                        <ControlPointDuplicateIcon />
                        &nbsp; {`${t('addMoreQuest')} for section ${parent.cd}`}
                      </Button>
                    </Stack>
                  </AppBarLayout>
                ))}
              </Stack>
            </Box>
          </CardContent>
          <Divider />
          <CardActions sx={{ justifyContent: 'end', padding: '1rem !important' }}>
            {ableToUpdate && !isExpired && (
              <Button
                variant="contained"
                onClick={onSubmit}
                loading={isAnyLoading(statusSubmit)}
                disabled={onLoadData || isFormEqual}
              >
                {t('update')}
              </Button>
            )}
            <Button
              variant="contained"
              disabled={isAnyLoading(statusSubmit)}
              onClick={() => {
                void navigate(DataMenu.MNU_MNT_RISK_QUEST.path);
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
Edit.propTypes = {
  ableToUpdate: PropTypes.bool,
};
export default Edit;
