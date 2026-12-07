import {
  Box,
  Card,
  Stack,
  Paper,
  Modal,
  Button,
  Divider,
  Tooltip,
  Typography,
  IconButton,
  CardContent,
  CardActions,
} from '@mui/material';
import {
  resetData,
  getDetail,
  updateData,
  getMaxData,
} from '@/slices/Marketing/PurchaseGuide.slice';
import { isAnyLoading, isUrlValid, isValidDomain } from '@/utils/function';
import { useEffect, useState, useLayoutEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getWhiteDomain } from '@/slices/Maintenance/SysConfig.slice';
import { VIDEOTYPE } from './detail';
import { DataMenu } from '@/routes/url-path';
import { confirm } from '@/components/Confirmation';
import { nanoid } from 'nanoid';
import { MOBILE } from './index';
import Input from '@/components/Input/input';
import Toast from '@/components/CogoToast';
import Select from '@/components/Input/select';
import isEqual from 'lodash/isEqual';
import FormRow from '@/components/FormRow';
import PropTypes from 'prop-types';
import ShowDetail from '@/components/ShowDetail';
import PageLoader from '@/components/PageLoader';
import ReactPlayer from 'react-player';
import PreviewIcon from '@mui/icons-material/Preview';
import InputNumber from '@/components/Input/input-number';
import Validations from '@/utils/validations';
import ContentLayout from '@/components/ContentLayout';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import ControlPointDuplicateIcon from '@mui/icons-material/ControlPointDuplicate';

const initForm = { index: '', itemUrl: '', itemType: '' };
const initErr = { index: '', itemUrl: '', itemType: '' };

function CreateEdit(props) {
  const { ableToUpdate } = props;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();

  const { t } = useTranslation();
  const { statusDetail, statusSubmit, statusMaxData, maxData } = useSelector(
    (state) => state.purchaseGuide
  );
  const { whiteDomain, statusGetWhiteDomain } = useSelector((state) => state.sysConfig);
  const [oldForm, setOldForm] = useState({});
  const [form, setForm] = useState([]);
  const [error, setError] = useState([]);
  const [openData, setOpenData] = useState({ type: '', data: null });
  const isFormEqual = isEqual(oldForm, form);
  const maxImg = id === MOBILE ? maxData?.mobileMaxItem : maxData?.webMaxItem;
  const onLoadData = isAnyLoading(statusDetail, statusMaxData, statusGetWhiteDomain);

  useLayoutEffect(() => {
    dispatch(resetData(['statusDetail', 'detail', 'statusSubmit', 'respSubmit']));
  }, []);

  useEffect(() => {
    const exec = async () => {
      if (!id) return;
      if (id) {
        dispatch(getWhiteDomain());
        dispatch(getMaxData());
        const detail = await dispatch(getDetail(id)).unwrap();
        const copyData = detail?.map((item) => ({
          id: item.id ?? nanoid(6),
          itemUrl: item.itemUrl ?? '',
          itemType: item.itemType ?? '',
          index: (item.index ?? '1').toString(),
        }));

        setOldForm(structuredClone(copyData));
        setForm(structuredClone(copyData));
        setError(copyData.map(() => ({ ...initErr })));
      }
    };

    void exec();
  }, [id]);

  const validate = () => {
    return {
      index: {
        validator: [Validations.Type.required()],
      },
      itemType: {
        validator: [Validations.Type.required()],
      },
      itemUrl: {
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
  };

  const checkError = (data) => {
    let newError = [];
    for (const item of data) {
      const errRow = Validations.RunValidateAll(item, validate());
      newError.push(errRow);
    }
    return newError;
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

  const onChange = (e, index) => {
    const { name, value } = e;
    const newForm = [...form];
    newForm[index][name] = value;
    setForm(newForm);

    const newError = [...error];
    const msgErr = Validations.RunValidate(name, newForm[index], validate());
    newError[index][name] = msgErr[name] ?? '';
    setError(newError);
  };

  const onSubmit = async () => {
    const newError = checkError(form);
    setError(newError);
    const hasError = newError.some((obj) => Object.keys(obj).length > 0);
    if (hasError) return;
    if (form.length <= 0) {
      Toast.error(t('plsAddData'));
      return;
    }

    const dataToSend = {
      channel: id,
      data: form.map(({ id, ...etc }) => ({ ...etc, index: Number(etc.index) })),
    };
    await dispatch(updateData(dataToSend)).unwrap();
    Toast.success(t('waitingApproval'));
    void navigate(DataMenu.MNU_MKT_PURCHASE_GUIDE.path);
  };

  const onAddDelete = (index = -1) => {
    if (index === -1) {
      const newData = {
        ...initForm,
        id: nanoid(6),
      };
      setForm((prev) => [...prev, newData]);
      setError((prev) => [...prev, { ...initErr }]);
    } else {
      confirm({
        message: t('confirmDelete'),
        onConfirm: () => {
          const newQuest = form.filter((_, i) => i !== index);
          const newError = error.filter((_, i) => i !== index);
          setForm(newQuest);
          setError(newError);
        },
      }).catch(() => {});
    }
  };

  const renderImageList = () => {
    return form.map((item, index) => {
      let labelUrl = 'URL';
      if (item.itemType) {
        labelUrl = item.itemType === VIDEOTYPE ? t('videoUrl') : t('imgUrl');
      }
      return (
        <Paper
          key={item.id}
          elevation={0}
          square={false}
          variant="outlined"
          data-testid="form-input"
          sx={{ padding: '1.5rem', background: '#f8fafc', height: '100%', position: 'relative' }}
        >
          <IconButton
            color="error"
            onClick={() => onAddDelete(index)}
            disabled={form?.length <= 1}
            sx={{ position: 'absolute', right: '5px', top: '5px' }}
          >
            <DeleteSweepIcon />
          </IconButton>
          <Stack spacing={2} sx={{ height: '100%' }}>
            <FormRow
              title={t('indexNo') + '*'}
              alignItems="center"
              inputSize={{ xs: 12, md: 2, lg: 2 }}
            >
              <InputNumber
                name="index"
                maxLength={3}
                bgWhite={true}
                value={item.index}
                error={error?.[index]?.index}
                onChange={(e) => onChange(e, index)}
                loading={isAnyLoading(statusDetail)}
              />
            </FormRow>
            <FormRow
              title={t('type') + '*'}
              showLine={false}
              alignItems="center"
              inputSize={{ xs: 12, md: 2, lg: 2 }}
            >
              <Select
                name="itemType"
                bgWhite={true}
                value={item.itemType}
                error={error?.[index]?.itemType}
                onChange={(e) => onChange(e, index)}
                loading={isAnyLoading(statusDetail)}
                options={[
                  { value: 'image', label: 'Image' },
                  { value: 'video', label: 'Video' },
                ]}
              />
            </FormRow>
            <FormRow
              title={labelUrl + '*'}
              alignItems="center"
              inputSize={{ xs: 10, md: 9, lg: 9 }}
            >
              {(() => {
                if (item.itemType !== VIDEOTYPE) {
                  const txt =
                    id === MOBILE
                      ? 'Recommended Size: 1280 × 720 px'
                      : 'Recommended Size: 1920 × 960 px';

                  return (
                    <Typography variant="caption" color="warning" fontStyle={'italic'}>
                      {txt}
                    </Typography>
                  );
                }
              })()}
              <Stack direction={'row'} gap={1} alignItems="start">
                <Input
                  bgWhite={true}
                  name="itemUrl"
                  value={item.itemUrl}
                  error={error?.[index]?.itemUrl}
                  onChange={(e) => onChange(e, index)}
                  loading={isAnyLoading(statusDetail)}
                />

                <Tooltip title={item.itemType === VIDEOTYPE ? t('showVid') : t('showImg')} arrow>
                  <IconButton
                    color="primary"
                    disabled={!item.itemUrl || !item.itemType}
                    onClick={() => {
                      if (isValidURL(item.itemUrl))
                        setOpenData({ type: item.itemType, data: item.itemUrl });
                    }}
                  >
                    <PreviewIcon />
                  </IconButton>
                </Tooltip>
              </Stack>
            </FormRow>
          </Stack>
        </Paper>
      );
    });
  };

  const generateData = () => {
    return [
      { label: t('channel'), value: id?.toUpperCase() },
      { label: t('maxData'), value: maxImg },
    ];
  };

  return (
    <>
      <PageLoader open={isAnyLoading(statusSubmit)} loadingText={t('savingInProgress')} />
      <ContentLayout>
        <Card variant="outlined">
          <CardContent sx={{ padding: '1.5rem' }}>
            <ShowDetail data={generateData()} loading={onLoadData} />
            <br />
            <Stack spacing={2}>
              {renderImageList()}
              {ableToUpdate && (
                <Button
                  id="addMoreImage"
                  variant="contained"
                  size="large"
                  disabled={isAnyLoading(statusDetail) || form?.length >= maxImg}
                  onClick={() => onAddDelete()}
                  style={{ width: 'fit-content' }}
                >
                  <ControlPointDuplicateIcon />
                  &nbsp; {t('addMoreItm')}
                </Button>
              )}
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
                void navigate(DataMenu.MNU_MKT_PURCHASE_GUIDE.path);
              }}
            >
              {t('back')}
            </Button>
          </CardActions>
        </Card>

        <Modal
          open={Boolean(openData.type)}
          data-testid="modal-view-logo"
          onClose={() => setOpenData({ type: '', data: null })}
        >
          <Box className="modalWrapper">
            {openData.type === 'image' && (
              <img
                src={openData.data}
                alt="(｡•́︿•̀｡)"
                className="imgFullFit"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  Toast.error(t('unableLoadImg'));
                  setOpenData({ type: '', data: null });
                }}
              />
            )}
            {openData.type === 'video' && (
              <Box className="videoWrapper">
                <ReactPlayer
                  src={openData.data}
                  controls
                  width="100%"
                  height="100%"
                  autoPlay
                  config={{
                    youtube: {
                      referrerpolicy: 'strict-origin-when-cross-origin',
                    },
                  }}
                />
              </Box>
            )}
          </Box>
        </Modal>
      </ContentLayout>
    </>
  );
}
CreateEdit.propTypes = {
  ableToUpdate: PropTypes.bool,
};
export default CreateEdit;
