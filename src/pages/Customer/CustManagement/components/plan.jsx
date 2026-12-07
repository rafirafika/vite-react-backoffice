import { useEffect, useState, useMemo } from 'react';
import { numericFormatter } from 'react-number-format';
import { useTranslation } from 'react-i18next';
import { safeFixed } from '@/utils/function';
import { Grid, Box } from '@mui/material';

import Input from '@/components/Input/input';
import PropTypes from 'prop-types';
import Accordion from '@/components/Accordion';
import ShowDetail from '@/components/ShowDetail';
import TextCurrency from '@/components/TextCurrency/TextCurrency';
import TablePagination from '@/components/TableCollapsePagination';

function Plan(props) {
  const { type, loading, data } = props;
  const { t } = useTranslation();
  const [filtered, setFiltered] = useState([]);
  const [pagination, setPagination] = useState({
    numPages: 1,
    totalPages: 0,
    first: 1,
    last: 0,
    size: 10,
  });
  const [findName, setFindName] = useState('');

  useEffect(() => {
    const { result, newPagin } = generateNewData(
      data?.portfolioDetails ?? [],
      findName,
      pagination
    );
    setPagination(newPagin);
    setFiltered(result);
  }, [data]);

  const summary = useMemo(() => {
    return data?.portfolioSummary ?? {};
  }, [data]);

  const renderGainLoss = () => {
    //convert to Number
    const amtNumber = Number(summary?.unrealizedPandLAmt ?? 0);
    const percNumber = Number((summary?.unrealizedPandLper ?? '0%').replace('%', ''));

    //avoid NaN
    const safeAmt = Number.isFinite(amtNumber) ? amtNumber : 0;
    const safePerc = Number.isFinite(percNumber) ? percNumber : 0;

    // Remove sign for display
    const displayAmt = Math.abs(safeAmt);
    const displayPerc = Math.abs(safePerc);

    //Check if displayed value is 0.00
    const isAmtZero = Math.round(displayAmt * 100) === 0;
    const isPercZero = Math.round(displayPerc * 100) === 0;

    // Default style
    let color = '#1C1C1C';
    let prefixAmt = '';
    if (!isAmtZero) {
      prefixAmt = safeAmt > 0 ? '+' : '-';
      color = safeAmt > 0 ? '#00A86B' : '#d32f2f';
    }
    let prefixPerc = '';
    if (!isPercZero) {
      prefixPerc = safePerc > 0 ? '+' : '-';
    }
    const renderAmt = numericFormatter(String(displayAmt), {
      decimalScale: 2,
      thousandSeparator: ',',
      displayType: 'text',
      allowNegative: false,
      fixedDecimalScale: true,
      prefix: `${prefixAmt}RM `,
    });

    const renderPerc = numericFormatter(String(displayPerc), {
      decimalScale: 2,
      thousandSeparator: ',',
      displayType: 'text',
      allowNegative: false,
      fixedDecimalScale: true,
      prefix: prefixPerc,
      suffix: '%',
    });

    return <div style={{ color: color }}>{`${renderAmt} (${renderPerc})`}</div>;
  };
  const generateData = () => {
    return [
      {
        label: t('totalMarketvalue'),
        value: <TextCurrency prefix={'RM '} decimalScale={2} value={summary.marketValue} />,
      },
      {
        label: t('totalInvestAmount'),
        value: <TextCurrency prefix={'RM '} decimalScale={2} value={summary.investedAmount} />,
      },
      {
        label: t('totalUnGainLoss'),
        value: renderGainLoss(),
        showLine: false,
      },
    ];
  };

  const generateNewData = (oriData, findTxt, pagin) => {
    //remove data if invesment amount and unit is less or same than 0
    const filtered = oriData.filter((item) => {
      const investAmt = Number(item?.currentValue ?? 0) || 0;
      const unit = Number(item?.unitHeld ?? 0) || 0;
      return investAmt > 0 || unit > 0;
    });
    //grouping base on fund
    let groupFund = Object.values(
      filtered?.reduce((newData, item) => {
        if (!newData[item.fundCd]) {
          newData[item.fundCd] = {
            groupCode: item.fundCd,
            data: [],
          };
        }
        newData[item.fundCd].data.push(item);
        return newData;
      }, {}) ?? {}
    );

    //define main data base on max investment amount
    for (const grup of groupFund) {
      if (!grup?.data?.length) continue;
      let selectedItem = {};
      if (grup?.data?.length === 1) {
        selectedItem = grup.data[0];
      } else {
        selectedItem = grup.data.reduce((max, item) => {
          return Number(item.currentValue ?? 0) > Number(max.currentValue ?? 0) ? item : max;
        });
      }

      //assign selected data to parent
      Object.assign(grup, selectedItem);

      //delete selected data and sorting base on desc investment amount
      grup.data = grup.data
        .filter((itm) => itm.idLocal !== selectedItem.idLocal)
        .sort((a, b) => Number(b.currentValue ?? 0) - Number(a.currentValue ?? 0));
    }

    const afterSort = groupFund
      ?.filter((item) => item?.fund?.name?.toLowerCase().includes(findTxt?.toLowerCase()))
      .sort((a, b) => a?.fund?.name?.localeCompare(b?.fund?.name, 'en', { numeric: true }));

    const newPagin = {
      ...pagin,
      totalPages: Math.ceil(afterSort.length / pagin.size),
      last: Math.ceil(afterSort.length / pagin.size),
    };
    const idxStart = (newPagin.numPages - 1) * newPagin.size;
    const idxEnd = idxStart + newPagin.size;
    const result = afterSort.slice(idxStart, idxEnd);
    return { result, newPagin };
  };

  const onChange = (e) => {
    const { value } = e;
    setFindName(value);
    const { result, newPagin } = generateNewData(data?.portfolioDetails ?? [], value, {
      ...pagination,
      numPages: 1,
    });
    setPagination(newPagin);
    setFiltered(result);
  };
  const handlePage = (event, value) => {
    const { result, newPagin } = generateNewData(data?.portfolioDetails ?? [], findName, {
      ...pagination,
      numPages: Number(value),
    });
    setPagination(newPagin);
    setFiltered(result);
  };

  const renderFormSearch = () => {
    return (
      <Grid container spacing={1} alignItems={'center'} justifyContent={'end'}>
        <Grid size={{ xs: 12, md: 4, lg: 4 }}>
          <Input
            name="findName"
            value={findName}
            placeholder={t('fundName')}
            onChange={onChange}
            disabled={loading}
          />
        </Grid>
      </Grid>
    );
  };

  const getGainLossCell = (unrealisedGain, unrealisedGainPercent) => {
    const parsedGain = Number.parseFloat(unrealisedGain);
    const gain = Number.isFinite(parsedGain) ? parsedGain : 0;
    const roundedGain = Number(gain.toFixed(2));
    const isGainZero = roundedGain === 0;

    let amountSign = '';
    if (!isGainZero) {
      amountSign = roundedGain > 0 ? '+' : '-';
    }

    let color = '#1C1C1C';
    if (!isGainZero) {
      color = roundedGain > 0 ? '#00A86B' : '#d32f2f';
    }

    const perc = Number.parseFloat(unrealisedGainPercent);
    const parsedPerc = Number.isFinite(perc) ? perc : 0;
    const roundedPerc = Number(parsedPerc.toFixed(2));

    let prefixPerc = '';
    if (roundedPerc !== 0) {
      prefixPerc = roundedPerc > 0 ? '+' : '-';
    }

    const formattedGain = numericFormatter(String(Math.abs(gain)), {
      decimalScale: 2,
      thousandSeparator: ',',
      displayType: 'text',
      allowNegative: false,
      fixedDecimalScale: true,
    });

    const formattedPercent = numericFormatter(String(Math.abs(roundedPerc)), {
      decimalScale: 2,
      thousandSeparator: ',',
      displayType: 'text',
      allowNegative: false,
      fixedDecimalScale: true,
    });

    return (
      <span style={{ color: color }}>
        <b>{`${amountSign}RM ${formattedGain} (${prefixPerc}${formattedPercent}%)`}</b>
      </span>
    );
  };

  const getMarketValue = (nav, unit) => {
    const result = safeFixed(Number(nav) * Number(unit));
    return <TextCurrency value={result} />;
  };

  const renderNumber = (value) => {
    return <TextCurrency value={value} />;
  };

  const renderAgent = (row) => {
    return [row?.agentCode, row?.agentName].filter(Boolean).join(' - ') || '--';
  };
  return (
    <Accordion header={`Plan : ${type}`}>
      <ShowDetail
        data={generateData()}
        loading={loading}
        labelSize={{ xs: 12, sm: 6, md: 4, lg: 3 }}
        valueSize={{ xs: 12, sm: 6, md: 8, lg: 9 }}
      />
      <Box mt={'1.5rem'} mb={'1rem'}>
        {renderFormSearch()}
      </Box>
      <TablePagination
        keyBody="idLocal"
        loading={loading}
        pagination={pagination}
        handlePage={handlePage}
        dataRaw={filtered ?? []}
        labelEmptyData={t('noPortfolio')}
        dataMaping={[
          {
            label: t('fundName'),
            key: 'fundName',
            width: 250,
            hideInChild: true,
            customValue: (row) => row?.fund?.name,
          },
          {
            label: t('agent'),
            key: 'agent',
            width: 200,
            hAlign: 'center',
            bAlign: 'center',
            customValue: (row) => renderAgent(row),
          },
          {
            label: t('lastNav'),
            key: 'nav',
            hAlign: 'center',
            bAlign: 'center',
            customValue: (row) => renderNumber(row.nav?.nav),
          },
          {
            label: t('investment') + ' (RM)',
            key: 'totalSubscription',
            hAlign: 'center',
            bAlign: 'center',
            customValue: (row) => renderNumber(row.currentValue),
          },

          {
            label: t('marketVal') + ' (RM)',
            key: 'marketValue',
            hAlign: 'center',
            bAlign: 'center',
            customValue: (row) => getMarketValue(row.nav?.nav, row.unitHeld),
          },
          {
            label: t('noUnits'),
            key: 'unitHeld',
            hAlign: 'center',
            bAlign: 'center',
            customValue: (row) => renderNumber(row.unitHeld),
          },
          {
            label: t('unrealised') + ' P&L',
            key: 'unrealisedGain',
            hAlign: 'center',
            bAlign: 'center',
            customValue: (row) => getGainLossCell(row.unrealisedGain, row.unrealizeGainPercent),
          },
        ]}
      />
    </Accordion>
  );
}

Plan.propTypes = {
  type: PropTypes.string,
  loading: PropTypes.bool,
  data: PropTypes.object,
};

export default Plan;
