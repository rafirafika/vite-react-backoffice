import { c_datetime, ucfirst, isAnyLoading } from '@/utils/function';
import { Chip, Stack } from '@mui/material';
import { AppBarLayout } from './component';
import i18next from '@/locales';
import ShowDetail from '@/components/ShowDetail';
import CancelIcon from '@mui/icons-material/Cancel';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

const renderParameter = (detail) => {
  const dataArray = detail?.parameter ? detail?.parameter?.split(',') : [];
  if (dataArray.length === 0) return '';
  return dataArray.map((item) => <div key={item}>{`$${item.trim()}`}</div>);
};
const renderType = (detail) => {
  const types = {
    email: false,
    sms: false,
    mobile: false,
  };

  for (const item of detail?.templates ?? []) {
    if (types.hasOwnProperty(item.type)) {
      types[item.type] = true;
    }
  }

  return (
    <Stack gap={1} flexDirection={'row'}>
      {Object.keys(types).map((item) => {
        let icon = <CancelIcon />;
        let color = 'error';
        if (types[item]) {
          icon = <CheckCircleIcon />;
          color = 'success';
        }
        return <Chip icon={icon} color={color} key={item} label={ucfirst(item)} />;
      })}
    </Stack>
  );
};

export const dataColumn = (detail) => {
  return [
    { label: i18next.t('code'), value: detail?.code },
    { label: i18next.t('name'), value: detail?.name },
    { label: i18next.t('desc'), value: detail?.description },
    { label: i18next.t('parameter'), value: renderParameter(detail) },
    {
      label: i18next.t('status'),
      value: (
        <Chip
          color={detail?.isActive ? 'success' : ''}
          label={detail?.isActive ? i18next.t('active') : i18next.t('inactive')}
          size="small"
        />
      ),
    },
    { label: i18next.t('typeNotif'), value: renderType(detail), showLine: false },
  ];
};
export const dataDateBy = (detail, showCreateInfo = true, showUpdateInfo = true) => {
  const mainData = [
    ...(showCreateInfo
      ? [
          { label: i18next.t('createdBy'), value: detail?.createdBy },
          {
            label: i18next.t('createdDate'),
            value: c_datetime(detail?.createdDate),
          },
        ]
      : []),
    ...(showUpdateInfo
      ? [
          { label: i18next.t('updatedBy'), value: detail?.updatedBy },
          {
            label: i18next.t('updatedDate'),
            value: c_datetime(detail?.lastUpdated),
            showLine: false,
          },
        ]
      : []),
  ];
  return mainData;
};

export const renderTypeEmail = (detail, statusDetail, isEdit) => {
  const objEng =
    detail?.templates?.find((item) => item.type === 'email' && item.lang === 'en') ?? {};
  const objMy =
    detail?.templates?.find((item) => item.type === 'email' && item.lang === 'my') ?? {};
  const isEmailExist = detail?.templates?.some((item) => item.type === 'email');
  const initData = [
    { label: i18next.t('subject'), value: objEng.subject },
    {
      label: i18next.t('text') + ' in English',
      value: (
        <div
          className="wrap-text drawHtmlFromString"
          style={{ maxWidth: 600 }}
          dangerouslySetInnerHTML={{ __html: objEng?.template || '-' }}
        />
      ),
    },
    {
      label: i18next.t('text') + ' in Malay',
      value: (
        <div
          className="wrap-text drawHtmlFromString"
          style={{ maxWidth: 600 }}
          dangerouslySetInnerHTML={{ __html: objMy?.template || '-' }}
        />
      ),
      showLine: false,
    },
  ];
  const labelSize = { xs: 12, sm: 3, md: isEdit ? 4 : 3, lg: isEdit ? 3 : 2 };
  const valueSize = { xs: 12, sm: 9, md: isEdit ? 8 : 9, lg: isEdit ? 9 : 10 };
  return (
    <AppBarLayout type={'email'} greyBar={!isEmailExist}>
      <ShowDetail
        data={initData}
        labelSize={labelSize}
        valueSize={valueSize}
        loading={isAnyLoading(statusDetail)}
      />
    </AppBarLayout>
  );
};

export const renderTypeOther = (detail, statusDetail, type, isEdit) => {
  let data = detail?.templates?.find((item) => item.type === type && item.lang === 'en') ?? null;
  if (!data) {
    data = { from: '', subject: '', template: '', type: type, disabled: true };
  }
  const labelSize = { xs: 12, sm: 3, md: isEdit ? 4 : 3, lg: isEdit ? 3 : 2 };
  const valueSize = { xs: 12, sm: 9, md: isEdit ? 8 : 9, lg: isEdit ? 9 : 10 };
  return (
    <AppBarLayout type={type} greyBar={data.disabled}>
      <ShowDetail
        labelSize={labelSize}
        valueSize={valueSize}
        data={[
          {
            label: i18next.t('text'),
            value: (
              <div
                className="wrap-text drawHtmlFromString"
                style={{ maxWidth: 600 }}
                dangerouslySetInnerHTML={{ __html: data.template || '-' }}
              />
            ),
            showLine: false,
          },
        ]}
        loading={isAnyLoading(statusDetail)}
      />
    </AppBarLayout>
  );
};
