import { c_date, c_datetime, formatBytes } from '@/utils/function';
import { Button, ButtonGroup, Stack } from '@mui/material';
import i18next from '@/locales';
import TablePagination from '@/components/TablePagination';
import DownloadForOfflineIcon from '@mui/icons-material/DownloadForOffline';

export const statusEkyc = [
  { value: '1', label: 'Pending ECDD' },
  { value: '2', label: 'Pass' },
  { value: '3', label: 'Not Pass' },
];

export const statusAml = [
  { value: '1', label: 'Low' },
  { value: '2', label: 'Medium' },
  { value: '3', label: 'High' },
];

export const personalInfo = (detail) => {
  const dataIdentity =
    detail?.identities?.find((x) => x.idTypeCd !== 'TAX' && x.idTypeCd !== 'OLDIC') ?? null;
  const dataOldIC = detail?.identities?.find((x) => x.idTypeCd === 'OLDIC') ?? null;

  const dataLeft = [
    {
      title: i18next.t('fullName'),
      value: detail?.fullName,
    },
    {
      title: i18next.t('identityNumber'),
      value: dataIdentity?.idNo,
    },
    {
      title: i18next.t('nationality'),
      value: detail?.nationalityDesc || detail?.nationality,
      hideLine: true,
    },
  ];
  const dataRight = [
    {
      title: i18next.t('dateOfBirth'),
      value: c_date(detail?.dob),
    },
    {
      title: i18next.t('oldICNumber'),
      value: dataOldIC?.idNo,
    },
  ];
  return { dataLeft, dataRight };
};

export const additionalInfo = (detail) => {
  const _121266 = { xs: 12, sm: 12, md: 6, lg: 6 };
  const _121255 = { xs: 12, sm: 12, md: 5, lg: 5 };
  const _121277 = { xs: 12, sm: 12, md: 7, lg: 7 };
  const dataLeft = [
    {
      title: i18next.t('gender'),
      value: detail?.genderDesc || detail?.gender,
      sizeLabel: _121266,
      sizeValue: _121266,
    },
    {
      title: i18next.t('religion'),
      value: detail?.religionDesc || detail?.religion,
      sizeLabel: _121266,
      sizeValue: _121266,
    },
    {
      title: i18next.t('noDependantIncludeMySelf'),
      value: detail?.noOfDepend,
      sizeLabel: _121266,
      sizeValue: _121266,
    },
  ];
  const dataRight = [
    {
      title: i18next.t('race'),
      value: detail?.raceDesc || detail?.race,
      sizeLabel: _121255,
      sizeValue: _121277,
    },
    {
      title: i18next.t('maritalStatus'),
      value: detail?.maritalStatusDesc || detail?.maritalStatusCd,
      sizeLabel: _121255,
      sizeValue: _121277,
    },
    {
      title: i18next.t('purposeInvestment'),
      value: detail?.investmentObjDesc || detail?.investmentObjCd,
      sizeLabel: _121255,
      sizeValue: _121277,
    },
  ];

  const dataTax = detail?.tax?.[0] ?? {};
  const dataAdditionalLeft = [
    {
      title: i18next.t('areMemberPEP'),
      value: detail?.pepFlag === true ? i18next.t('yes') : i18next.t('no'),
      sizeLabel: _121266,
      sizeValue: _121266,
    },
    {
      title: i18next.t('areUSCitizen'),
      value: detail?.tax?.length > 0 ? i18next.t('yes') : i18next.t('no'),
      sizeLabel: _121266,
      sizeValue: _121266,
    },
    {
      title: i18next.t('USTIN'),
      value: dataTax?.tax,
      sizeLabel: _121266,
      sizeValue: _121266,
    },
    {
      title: i18next.t('reasonTin'),
      value: dataTax?.reasonTinNotAvailable,
      sizeLabel: _121266,
      sizeValue: _121266,
      hideLine: true,
    },
  ];
  const dataAdditionalRight = [];
  return { dataLeft, dataRight, dataAdditionalLeft, dataAdditionalRight };
};

export const amlEkycInfo = (detail) => {
  const aml = detail?.amlHistory?.[0] ?? {};
  const ekyc = detail?.ecddStatus?.ecddSts ?? '';
  const amlSts = aml?.amlResult ?? '';
  const ekycLabel = statusEkyc.find((item) => item.value === ekyc)?.label || '';
  const amlLabel = statusAml.find((item) => item.value === amlSts)?.label || '';
  const dataLeft = [
    {
      title: i18next.t('amlRiskScore'),
      value: amlLabel,
      hideLine: true,
    },
  ];
  const dataRight = [
    {
      title: i18next.t('ekycResult'),
      value: ekycLabel,
      hideLine: true,
    },
  ];
  return { dataLeft, dataRight };
};

export const contactInfo = (detail) => {
  const dataContactHome = detail?.phoneContacts?.find((x) => x.phoneType === '01') ?? null;
  const dataContactOffice = detail?.phoneContacts?.find((x) => x.phoneType === '02') ?? null;
  const dataContactMobile = detail?.phoneContacts?.find((x) => x.phoneType === '03') ?? null;
  const areaCodeMobile = dataContactMobile?.areaCode?.replace('+', '') ?? '';
  const mobileNo = dataContactMobile?.phoneNumber ?? '';

  const areaCodeOffice = dataContactOffice?.areaCode?.replace('+', '') ?? '';
  const officeNo = dataContactOffice?.phoneNumber?.substring(areaCodeOffice?.length) ?? '';

  const areaCodeHome = dataContactHome?.areaCode?.replace('+', '') ?? '';
  const homeNo = dataContactHome?.phoneNumber?.substring(areaCodeOffice?.length) ?? '';

  const dataLeft = [
    {
      title: i18next.t('mobileNumber'),
      value: dataContactMobile ? `(${areaCodeMobile}) ${mobileNo}` : '-',
    },
    {
      title: i18next.t('officePhoneNo'),
      value: dataContactOffice ? `(${areaCodeOffice}) ${officeNo}` : '-',
      hideLine: true,
    },
  ];
  const dataRight = [
    {
      title: i18next.t('homePhoneNo'),
      value: dataContactHome ? `(${areaCodeHome}) ${homeNo}` : '-',
    },
    {
      title: i18next.t('emailAddress'),
      value: detail?.email,
      hideLine: true,
    },
  ];
  return { dataLeft, dataRight, areaCodeOffice, officeNo, areaCodeHome, homeNo };
};

export const taxInfo = (detail) => {
  const dataTax = detail?.identities?.find((x) => x.idTypeCd === 'TAX') ?? null;
  if (!dataTax) return { dataLeft: null, dataRight: null };

  const dataLeft = [
    {
      title: i18next.t('country'),
      value: dataTax?.citizenshipDesc || dataTax?.citizenship,
      hideLine: true,
    },
  ];
  const dataRight = [
    {
      title: 'TIN',
      value: dataTax?.idNo,
      hideLine: true,
    },
  ];
  return { dataLeft, dataRight };
};

export const resident = (detail) => {
  const dataResident = detail?.contacts?.find((x) => x.contactTypeCd === 'RESIDENTIAL') ?? null;
  const dataLeft = [
    {
      title: i18next.t('country'),
      value: dataResident?.countryDesc || dataResident?.country,
    },
    {
      title: i18next.t('state'),
      value: dataResident?.stateDesc || dataResident?.state,
    },
    {
      title: i18next.t('city'),
      value: dataResident?.city,
      hideLine: true,
    },
  ];

  const dataRight = [
    {
      title: i18next.t('address'),
      value: dataResident?.line1,
    },
    {
      title: i18next.t('postCode'),
      value: dataResident?.postCode,
    },
  ];
  return { dataLeft, dataRight };
};

export const mailing = (detail) => {
  const dataMailing = detail?.contacts?.find((x) => x.contactTypeCd === 'MAILING') ?? null;
  const dataLeft = [
    {
      title: i18next.t('country'),
      value: dataMailing?.countryDesc || dataMailing?.country,
    },
    {
      title: i18next.t('state'),
      value: dataMailing?.stateDesc || dataMailing?.state,
    },
    {
      title: i18next.t('city'),
      value: dataMailing?.city,
      hideLine: true,
    },
  ];

  const dataRight = [
    {
      title: i18next.t('address'),
      value: dataMailing?.line1,
    },
    {
      title: i18next.t('postCode'),
      value: dataMailing?.postCode,
    },
  ];
  return { dataLeft, dataRight };
};

export const employement = (detail) => {
  const dataEmployer = detail?.contacts?.find((x) => x.contactTypeCd === 'EMPLOYER') ?? null;
  const addressParts = [
    dataEmployer?.line1,
    dataEmployer?.city,
    dataEmployer?.stateDesc || dataEmployer?.state,
    dataEmployer?.countryDesc || dataEmployer?.country,
    dataEmployer?.postCode,
  ];

  const address = addressParts.filter(Boolean).join(', ');

  const dataLeft = [
    {
      title: i18next.t('occupation'),
      value: detail?.occupationTypeDesc || detail?.occupationTypeCd,
    },
    {
      title: i18next.t('natureBusiness'),
      value: detail?.natureOfBusinessDesc || detail?.natureOfBusinessCd,
    },
    {
      title: i18next.t('employerName'),
      value: detail?.employerName,
    },
    {
      title: i18next.t('employerAddress'),
      value: address,
      hideLine: true,
    },
  ];
  const dataRight = [
    {
      title: i18next.t('sourceFund'),
      value: detail?.sourceOfFundDesc || detail?.sourceOfFundCd,
    },
    {
      title: i18next.t('annualIncome'),
      value: detail?.yearlyIncomeLevelDesc || detail?.yearlyIncomeLevelCd,
    },
  ];
  return { dataLeft, dataRight };
};

const renderBankLogo = (item) => {
  const defaultImg =
    'data:image/jpeg;base64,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';

  return (
    <Stack direction={'row'} gap={'0.625rem'} alignItems={'center'}>
      <img
        width="25"
        src={item?.logo || defaultImg}
        alt="T_T"
        style={{ borderRadius: '5px' }}
        onError={(e) => {
          e.currentTarget.onerror = null;
          e.currentTarget.src = defaultImg;
        }}
      />
      {item?.bankName || '-'}
    </Stack>
  );
};
export const bankAccount = (detail, onLoad) => {
  const data = detail?.bankInfo ?? [];
  return (
    <TablePagination
      keyBody="bankAccountNo"
      disabledClick={true}
      dataRaw={data}
      loading={onLoad}
      dataMaping={[
        {
          label: i18next.t('bankName'),
          key: 'bankName',
          child: (row) => renderBankLogo(row),
          width: '50%',
        },
        {
          label: i18next.t('accNumber'),
          key: 'bankAccountNo',
          child: (row) => row?.bankAccountNo || '-',
          width: '50%',
        },
      ]}
    />
  );
};

export const refereeCode = (detail) => {
  const dataLeft = [
    {
      title: i18next.t('refereeCode'),
      value: detail?.refereeCode,
      sizeLabel: { xs: 12, sm: 12, md: 3, lg: 3 },
      sizeValue: { xs: 12, sm: 12, md: 9, lg: 9 },
      hideLine: true,
    },
  ];
  return { dataLeft };
};

export const workFlowAction = (detail) => {
  const dataLeft = [
    {
      title: i18next.t('comment'),
      value: detail?.ecddStatus?.workflowActionComment,
      sizeLabel: { xs: 12, sm: 12, md: 3, lg: 3 },
      sizeValue: { xs: 12, sm: 12, md: 9, lg: 9 },
      hideLine: true,
    },
  ];
  return { dataLeft };
};

export const uploadedDocument = ({
  doc,
  downloadID,
  onLoad = false,
  onDownload = false,
  downloadDoc = () => {},
}) => {
  const renderBtnDownload = (row) => {
    return (
      <ButtonGroup variant="text" size="small">
        <Button
          onClick={() => downloadDoc(row)}
          loading={downloadID === row.id && onDownload}
          disabled={downloadID !== row.id && onDownload}
        >
          <DownloadForOfflineIcon sx={{ fontSize: '1.25rem' }} />
        </Button>
      </ButtonGroup>
    );
  };

  return (
    <TablePagination
      keyBody="id"
      disabledClick={true}
      dataRaw={doc ?? []}
      loading={onLoad}
      dataMaping={[
        {
          label: i18next.t('fileName'),
          width: 400,
          key: 'fileName',
        },
        {
          label: i18next.t('fileSize'),
          width: 200,
          key: 'fileSize',
          child: (row) => formatBytes(row.fileSize),
        },
        {
          label: i18next.t('uploadDate'),
          width: 300,
          hAlign: 'center',
          bAlign: 'center',
          key: 'uploadedAt',
          child: (row) => c_datetime(row.uploadedAt),
        },
        {
          label: i18next.t('action'),
          width: 100,
          hAlign: 'center',
          bAlign: 'center',
          key: 'action',
          child: (row) => renderBtnDownload(row),
        },
      ]}
    />
  );
};
