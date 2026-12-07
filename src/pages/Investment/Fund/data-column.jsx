import { Chip, Stack, Typography } from '@mui/material';
import { c_datetime, c_date } from '@/utils/function';
import i18next from '@/locales';
import TextCurrency from '@/components/TextCurrency/TextCurrency';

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

const renderDetails = (detail) => {
  if (!detail?.details?.length) return <span>-</span>;
  return (
    <Stack gap={1} data-testid="details-fund">
      {detail?.details.map((item, index) => (
        <Stack key={item.id} gap={1} direction={'row'}>
          <Typography variant="subtitle1">{index + 1}.</Typography>
          <Typography variant="subtitle1">{item.detail}</Typography>
        </Stack>
      ))}
    </Stack>
  );
};

export const dataGeneralInfo = (detail, showLineAtLast = false) => {
  return [
    {
      label: i18next.t('status'),
      value: (
        <Chip
          color={detail?.isActive ? 'success' : ''}
          label={detail?.isActive ? i18next.t('active') : i18next.t('inactive')}
        />
      ),
    },
    { label: i18next.t('fundCode'), value: detail?.code },
    { label: i18next.t('fundName'), value: detail?.name },
    { label: i18next.t('fundType'), value: detail?.fundType },
    { label: i18next.t('assetClass'), value: detail?.assetClass },
    { label: i18next.t('riskProfileCode'), value: detail?.riskProfileDesc },
    { label: i18next.t('launchDate'), value: c_date(detail?.effectiveDate) },
    { label: i18next.t('aum'), value: detail?.fundAum },
    {
      label: i18next.t('launchNAV'),
      value: (
        <TextCurrency
          decimalScale={4}
          value={detail?.effectiveNav}
          prefix={`${detail?.currency} `}
        />
      ),
    },
    {
      label: i18next.t('nav'),
      value: (
        <TextCurrency decimalScale={4} value={detail?.nav?.nav} prefix={`${detail?.currency} `} />
      ),
    },
    { label: i18next.t('fundCurrency'), value: detail?.currency },
    {
      label: i18next.t('threeAnnualReturn'),
      value: <TextCurrency decimalScale={2} value={detail?.threeAnnualReturn} suffix={'%'} />,
    },
    {
      label: i18next.t('annualReturn'),
      value: <TextCurrency decimalScale={2} value={detail?.annualReturn} suffix={'%'} />,
    },
    {
      label: i18next.t('newFund'),
      value: (
        <Chip
          color={detail?.newFundFlag ? 'success' : 'error'}
          label={detail?.newFundFlag ? i18next.t('yes') : i18next.t('no')}
        />
      ),
    },
    {
      label: i18next.t('syariahFund'),
      value: (
        <Chip
          color={detail?.isSyariahFund ? 'success' : 'error'}
          label={detail?.isSyariahFund ? i18next.t('yes') : i18next.t('no')}
        />
      ),
    },
    { label: i18next.t('details'), value: renderDetails(detail), showLine: showLineAtLast },
  ];
};

export const dataTrxCharge = (detail, showLineAtLast = false) => {
  let minSwitch = {
    label: i18next.t('minSwitchUnit'),
    value: <TextCurrency value={detail?.minSwitchUnit} />,
  };
  if (detail?.minSwitchType === 'amount') {
    minSwitch = {
      label: i18next.t('minSwitchAmount'),
      value: <TextCurrency prefix={`${detail?.currency} `} value={detail?.minSwitchAmt} />,
    };
  }
  return [
    { label: i18next.t('minSubAmount'), value: <TextCurrency value={detail?.minSubsAmt} /> },
    { ...minSwitch },
    { label: i18next.t('minRedemUnit'), value: <TextCurrency value={detail?.minRedmpUnit} /> },
    { label: i18next.t('holdingRedemUnit'), value: <TextCurrency value={detail?.minRemUnit} /> },
    {
      label: i18next.t('salesCharge'),
      value: <TextCurrency decimalScale={2} value={detail?.salesFeePerc} suffix={'%'} />,
    },
    {
      label: i18next.t('sst'),
      value: <TextCurrency decimalScale={2} value={detail?.serviceTaxPerc} suffix={'%'} />,
      showLine: showLineAtLast,
    },
  ];
};

export const dataLinkDoc = (detail, showLineAtLast = false) => {
  return [
    { label: i18next.t('fundFact'), value: detail?.factSheetUrlEn, isLink: false },
    { label: i18next.t('annualInterimFundReport'), value: detail?.reportUrl, isLink: false },
    { label: i18next.t('prospectus'), value: detail?.prospectusUrlEn, isLink: false },
    {
      label: i18next.t('prodHighlight'),
      value: detail?.highlightUrlEn,
      isLink: false,
      showLine: showLineAtLast,
    },
  ];
};
