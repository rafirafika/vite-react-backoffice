import {
  Card,
  Stack,
  Button,
  Divider,
  Checkbox,
  FormGroup,
  CardActions,
  CardContent,
  FormHelperText,
  FormControlLabel,
} from '@mui/material';
import { stripHtml, stripHtmlAddSpace, isAnyLoading, ucfirst } from '@/utils/function';
import { AnimateLoading, AppBarLayout, labelLang } from './component';
import { useEffect, useState, useLayoutEffect } from 'react';
import { resetData, getDetail, updateData } from '@/slices/Maintenance/TemplateNotif.slice';
import { useNavigate, useParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { DataMenu } from '@/routes/url-path';
import Input from '@/components/Input/input';
import Toast from '@/components/CogoToast';
import isEqual from 'lodash/isEqual';
import Editor from '@/components/RichTextEditor/editor';
import FormRow from '@/components/FormRow';
import PropTypes from 'prop-types';
import PageLoader from '@/components/PageLoader';
import Validations from '@/utils/validations';
import ContentLayout from '@/components/ContentLayout';
import InputAlphaSpace from '@/components/Input/input-alphaSpace';

const initBasicTemplate = {
  from: '',
  subject: '',
  template: '',
  disabled: true,
  lang: 'en',
};
function CreateEdit(props) {
  const { ableToUpdate } = props;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();
  const { t } = useTranslation();
  const { detail, statusDetail, statusSubmit } = useSelector((state) => state.templateNotif);
  const [oldForm, setOldForm] = useState({});
  const [form, setForm] = useState({
    code: '',
    name: '',
    description: '',
    parameter: [],
    templatesType: [],
  });
  const [email, setEmail] = useState([]);
  const [oldEmail, setOldEmail] = useState([]);
  const [errEmail, setErrEmail] = useState([]);
  const [sms, setSms] = useState([]);
  const [oldSms, setOldSms] = useState([]);
  const [errSms, setErrSms] = useState([]);
  const [mobile, setMobile] = useState([]);
  const [oldMobile, setOldMobile] = useState([]);
  const [errMobile, setErrMobile] = useState([]);

  const isFormEqual =
    isEqual(oldForm, form) &&
    isEqual(oldEmail, email) &&
    isEqual(oldSms, sms) &&
    isEqual(oldMobile, mobile);

  const getForbidParam = (strContent) => {
    const arrParam = form.parameter ?? [];
    const foundWord = strContent?.match(/\$[a-zA-Z]+(?=[^a-zA-Z]|$)/g) || [];
    const notExist = foundWord.filter((item) => !arrParam.includes(item));
    return notExist;
  };
  const validate = (type, data) => {
    return {
      template: {
        validator: [
          Validations.Type.custom({
            error: (value) => {
              if (data.disabled) return true;
              const text = stripHtml(value);
              return text !== '';
            },
            errorMessage: t('required'),
          }),
          Validations.Type.custom({
            error: (value) => {
              const text = stripHtmlAddSpace(value);
              const forbidParam = getForbidParam(text);
              return { isValid: forbidParam?.length === 0, data: forbidParam };
            },

            errorMessage: (forbidParam) => {
              const endMsg = forbidParam.length === 1 ? 'not allowed' : 'are not allowed';
              return 'Parameter ' + forbidParam.join(', ') + ' ' + endMsg;
            },
          }),
        ],
      },
      ...(type === 'email' &&
        !data.disabled && {
          subject: {
            validator: [Validations.Type.required()],
          },
        }),
    };
  };

  useLayoutEffect(() => {
    dispatch(resetData(['statusDetail', 'detail', 'statusSubmit', 'respSubmit']));
  }, []);

  useEffect(() => {
    const exec = async () => {
      if (!id) return;
      if (id) {
        const detail = await dispatch(getDetail(id)).unwrap();
        const arryParam = detail.parameter ? detail.parameter?.split(',') : [];
        const temp = {
          code: detail.code ?? '',
          name: detail.name ?? '',
          description: detail.description ?? '',
          parameter: arryParam?.map((item) => `$${item?.trim()}`),
          templatesType: [...new Set(detail.templates.map((item) => item.type))],
        };

        const typeContent = { email, sms: [], mobile: [] };
        for (const item of Object.keys(typeContent)) {
          typeContent[item] = getContent(detail?.templates, item);
        }

        setEmail([...typeContent.email]);
        setOldEmail([...typeContent.email]);
        setSms([...typeContent.sms]);
        setOldSms([...typeContent.sms]);
        setMobile([...typeContent.mobile]);
        setOldMobile([...typeContent.mobile]);
        setForm({ ...temp });
        setOldForm({ ...temp });
      }
    };

    void exec();
  }, [id]);

  const getContentEmail = (data) => {
    const isEmailExist = data?.some((item) => item.type === 'email');
    let findEn = data?.find((x) => x.type === 'email' && x.lang === 'en') ?? {};
    let findMy = data?.find((x) => x.type === 'email' && x.lang === 'my') ?? {};
    const from = findEn?.from || findMy?.from || '';
    const subject = findEn?.subject || findMy?.subject || '';
    const dataDefault = [
      {
        lang: 'en',
        from: from,
        type: 'email',
        subject: subject,
        disabled: !isEmailExist,
        template: findEn?.template ?? '',
      },
      {
        lang: 'my',
        from: from,
        type: 'email',
        subject: subject,
        disabled: !isEmailExist,
        template: findMy?.template ?? '',
      },
    ];

    return dataDefault;
  };
  const getContent = (data, type) => {
    if (type === 'email') {
      return getContentEmail(data);
    } else {
      let newData = [{ ...structuredClone(initBasicTemplate), type: type }];
      let findData = data?.find((x) => x.type === type && x.lang === 'en') ?? {};
      if (Object.keys(findData).length > 0) {
        newData = [
          {
            lang: 'en',
            from: findData?.from ?? '',
            type: type,
            subject: findData?.subject ?? '',
            disabled: false,
            template: findData?.template ?? '',
          },
        ];
      }

      return newData;
    }
  };

  const renderType = () => {
    if (isAnyLoading(statusDetail)) return AnimateLoading();

    const types = {
      email: false,
      sms: false,
      mobile: false,
    };

    for (const item of form?.templatesType ?? []) {
      if (types.hasOwnProperty(item)) {
        types[item] = true;
      }
    }

    return (
      <FormGroup>
        {Object.keys(types).map((item) => (
          <FormControlLabel
            disabled
            key={item}
            label={ucfirst(item)}
            control={<Checkbox checked={types[item]} sx={{ padding: '0.125rem 0.563rem' }} />}
          />
        ))}
      </FormGroup>
    );
  };

  const getError = (type, data) => {
    const newErr = [];
    for (const item of data) {
      const temp = Validations.RunValidateAll(item, validate(type, item));
      newErr.push(temp);
    }
    return newErr;
  };

  const getSourceVariable = (type) => {
    let source = { target: null, setterData: null, setterErr: null };
    if (type === 'email') {
      source = {
        target: email,
        setterData: setEmail,
        setterErr: setErrEmail,
      };
    } else if (type === 'sms') {
      source = {
        target: sms,
        setterData: setSms,
        setterErr: setErrSms,
      };
    } else if (type === 'mobile') {
      source = {
        target: mobile,
        setterData: setMobile,
        setterErr: setErrMobile,
      };
    }
    return source;
  };

  const onChange = (e, index) => {
    const { name, value, id } = e;
    if (['template', 'subject'].includes(name)) {
      const { target, setterData, setterErr } = getSourceVariable(id);
      const copyData = structuredClone(target);
      copyData[index][name] = value;
      if (name === 'subject') {
        for (const item of copyData) {
          item[name] = value;
        }
      }
      setterData(copyData);
      setterErr(getError(id, copyData));
    } else {
      const copyForm = { ...form };
      copyForm[name] = value;
      setForm(copyForm);
    }
  };
  const onSubmit = async () => {
    const errors = {
      email: getError('email', email),
      sms: getError('sms', sms),
      mobile: getError('mobile', mobile),
    };

    setErrEmail(errors.email);
    setErrSms(errors.sms);
    setErrMobile(errors.mobile);

    const hasError = Object.values(errors).some((arr) =>
      arr.some((obj) => Object.keys(obj).length > 0)
    );

    if (hasError) return;

    const { templatesType, ...etcForm } = form;
    const dataEmail = email.filter((item) => !item.disabled).map(({ disabled, ...etc }) => etc);
    const dataSms = sms.filter((item) => !item.disabled).map(({ disabled, ...etc }) => etc);
    const dataMobile = mobile.filter((item) => !item.disabled).map(({ disabled, ...etc }) => etc);
    const dataToSend = {
      ...etcForm,
      parameter: detail?.parameter,
      templates: [...dataEmail, ...dataSms, ...dataMobile],
    };
    console.log('dataToSend', dataToSend);
    await dispatch(updateData(dataToSend)).unwrap();
    Toast.success(t('waitingApproval'));
    void navigate(DataMenu.MNU_MNT_TEMP_NOTIF.path);
  };

  const renderContentEmail = () => {
    return (
      <AppBarLayout type="email" greyBar={email?.[0]?.disabled}>
        {email?.map((item, index) => {
          const lastData = index === email.length - 1;
          let lblText = t('text');
          if (item.lang) {
            lblText += ` in ${labelLang[item.lang] || item.lang}`;
          }
          return (
            <Stack
              spacing={2}
              mt={index > 0 ? '2rem' : null}
              key={`${item.type}-${item.lang ?? 'EN'}-${index}`}
            >
              {item.lang === 'en' && (
                <FormRow title={t('subject')} inputSize={{ xs: 12, md: 10, lg: 10 }}>
                  <Input
                    id={'email'}
                    name="subject"
                    maxLength={100}
                    value={item?.subject}
                    disabled={item?.disabled}
                    error={errEmail?.[index]?.subject}
                    loading={isAnyLoading(statusDetail)}
                    onChange={(e) => onChange(e, index)}
                  />
                </FormRow>
              )}
              {
                <FormRow
                  title={lblText}
                  inputSize={{ xs: 12, md: 10, lg: 10 }}
                  showLine={!lastData}
                >
                  <Editor
                    id={'email'}
                    name={'template'}
                    value={item?.template}
                    disabled={item?.disabled}
                    onChange={(e) => onChange(e, index)}
                  />
                  <FormHelperText error={!!errEmail?.[index]?.template}>
                    {errEmail?.[index]?.template}
                  </FormHelperText>
                </FormRow>
              }
            </Stack>
          );
        })}
      </AppBarLayout>
    );
  };

  const renderContentSms = () => {
    return (
      <AppBarLayout type="sms" greyBar={sms?.[0]?.disabled}>
        {sms?.map((item, index) => {
          const lastData = index === sms.length - 1;
          return (
            <Stack
              spacing={2}
              mt={index > 0 ? '2rem' : null}
              key={`${item.type}-${item.lang ?? 'EN'}-${index}`}
            >
              <FormRow
                title={t('text')}
                inputSize={{ xs: 12, md: 10, lg: 10 }}
                showLine={!lastData}
              >
                <Input
                  multiline
                  id={'sms'}
                  name="template"
                  maxLength={140}
                  value={item?.template}
                  disabled={item?.disabled}
                  rows={item?.disabled ? 5 : 10}
                  error={errSms?.[index]?.template}
                  onChange={(e) => onChange(e, index)}
                  loading={isAnyLoading(statusDetail)}
                />
              </FormRow>
            </Stack>
          );
        })}
      </AppBarLayout>
    );
  };

  const renderContentMobile = () => {
    return (
      <AppBarLayout type="mobile" greyBar={mobile?.[0]?.disabled}>
        {mobile?.map((item, index) => {
          const lastData = index === mobile.length - 1;
          return (
            <Stack
              spacing={2}
              mt={index > 0 ? '2rem' : null}
              key={`${item.type}-${item.lang ?? 'EN'}-${index}`}
            >
              <FormRow
                title={t('text')}
                inputSize={{ xs: 12, md: 10, lg: 10 }}
                showLine={!lastData}
              >
                <Input
                  multiline
                  id={'mobile'}
                  name="template"
                  maxLength={1000}
                  value={item?.template}
                  disabled={item?.disabled}
                  rows={item?.disabled ? 5 : 10}
                  error={errMobile?.[index]?.template}
                  onChange={(e) => onChange(e, index)}
                  loading={isAnyLoading(statusDetail)}
                />
              </FormRow>
            </Stack>
          );
        })}
      </AppBarLayout>
    );
  };

  return (
    <>
      <PageLoader open={isAnyLoading(statusSubmit)} loadingText={t('savingInProgress')} />
      <ContentLayout>
        <Card variant="outlined">
          <CardContent sx={{ padding: '1.5rem' }}>
            <Stack spacing={2}>
              <FormRow title={t('code') + '*'}>
                <Input
                  name="code"
                  disabled={true}
                  maxLength={12}
                  value={form.code}
                  onChange={onChange}
                  loading={isAnyLoading(statusDetail)}
                />
              </FormRow>
              <FormRow title={t('name') + '*'} inputSize={{ xs: 12, md: 10, lg: 6 }}>
                <Input
                  name="name"
                  disabled={true}
                  maxLength={100}
                  value={form.name}
                  onChange={onChange}
                  loading={isAnyLoading(statusDetail)}
                />
              </FormRow>
              <FormRow title={t('desc')} inputSize={{ xs: 12, md: 10, lg: 6 }}>
                <InputAlphaSpace
                  rows={5}
                  maxLength={255}
                  multiline={true}
                  name="description"
                  onChange={onChange}
                  value={form.description}
                  loading={isAnyLoading(statusDetail)}
                />
              </FormRow>
              <FormRow title={t('parameter')} inputSize={{ sm: 12, md: 6, lg: 6 }}>
                {(() => {
                  if (isAnyLoading(statusDetail)) return [AnimateLoading()];
                  return (form?.parameter ?? []).map((item) => <div key={item}>{item}</div>);
                })()}
              </FormRow>
              <FormRow title={t('typeNotif')} inputSize={{ sm: 12, md: 6, lg: 6 }} showLine={false}>
                {renderType()}
              </FormRow>
            </Stack>
          </CardContent>
          <Divider />
          <CardContent sx={{ padding: '1.5rem' }}>
            <Stack spacing={2}>
              {renderContentEmail()}
              {renderContentSms()}
              {renderContentMobile()}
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
                void navigate(DataMenu.MNU_MNT_TEMP_NOTIF.path);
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
