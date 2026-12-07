import { getStatusTrx, statusTrx, typeTrx } from './constant';
import { Grid, Stack, Button, Typography } from '@mui/material';
import { getList, resetData, setFilter } from '@/slices/Transaction/TrxInquiry.slice';
import { useSelector, useDispatch } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { c_datetime, isAnyLoading } from '@/utils/function';
import { useTranslation } from 'react-i18next';
import { useLastPath } from '@/utils/context/last-path-context';
import { getDdlFund } from '@/slices/Investment/Fund.slice';
import { DatePicker } from '@mui/x-date-pickers';
import { useEffect } from 'react';
import Input from '@/components/Input/input';
import moment from '@/utils/moment';
import PropTypes from 'prop-types';
import SearchIcon from '@mui/icons-material/Search';
import TextCurrency from '@/components/TextCurrency/TextCurrency';
import ContentLayout from '@/components/ContentLayout';
import TablePagination from '@/components/TablePagination';
import DynamicDatePicker from '@/components/DynamicDatePicker';
import SelectSearch from '@/components/Input/select-search';

function TransactionInquiry(props) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const lastPath = useLastPath();
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { path } = props;
  const { list, statusList, filter } = useSelector((state) => state.trxInquiry);
  const { ddlFund, statusDdlFund } = useSelector((state) => state.fundMng);

  const otherBreadCrumb = [
    <Typography variant="subtitle1" key="list">
      {t('list')}
    </Typography>,
  ];

  useEffect(() => {
    dispatch(getDdlFund({ showAll: true }));
    if (lastPath?.includes(pathname)) {
      dispatch(getList(filter));
    } else {
      dispatch(resetData('filter'));
      dispatch(getList({ page: 1 }));
    }
  }, []);

  const onChange = (e) => {
    const { name, value } = e;
    const newFilter = { ...filter };
    if (name.includes('createdDate')) {
      if (value?.isValid()) {
        newFilter[name] = moment(value).startOf('day').toISOString();
      } else newFilter[name] = '';
    } else {
      newFilter[name] = value;
    }

    dispatch(setFilter({ ...newFilter }));
  };
  const handlePage = (event, value) => {
    dispatch(setFilter({ ...filter, page: Number(value) }));
    dispatch(getList({ ...filter, page: Number(value) }));
  };

  const onSubmit = (e) => {
    e.preventDefault();
    dispatch(getList({ ...filter, page: 1 }));
    dispatch(setFilter({ ...filter, page: 1 }));
  };
  const renderFormSearch = () => {
    return (
      <form onSubmit={onSubmit}>
        <Grid container spacing={1} alignItems={'center'}>
          <Grid size={{ xs: 12, md: 3, lg: 3 }}>
            <SelectSearch
              name="type"
              bgWhite={true}
              keyOption="value"
              labelOption="label"
              placeholder={t('trxType')}
              value={filter.type}
              onChange={onChange}
              options={typeTrx}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 3, lg: 3 }}>
            <SelectSearch
              name="status"
              bgWhite={true}
              keyOption="value"
              labelOption="label"
              placeholder={t('status')}
              value={filter.status}
              onChange={onChange}
              options={statusTrx}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 3, lg: 3 }}>
            <SelectSearch
              name="fund"
              bgWhite={true}
              keyOption="code"
              labelOption="name"
              options={ddlFund}
              onChange={onChange}
              value={filter.fund}
              placeholder={t('productName')}
              loading={isAnyLoading(statusDdlFund)}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 3, lg: 3 }}>
            <Input
              name="idNo"
              value={filter.idNo}
              placeholder={t('identityNo')}
              onChange={onChange}
              bgWhite={true}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 3, lg: 3 }}>
            <Input
              name="fullName"
              value={filter.fullName}
              placeholder={t('customerName')}
              onChange={onChange}
              bgWhite={true}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 3, lg: 3 }}>
            <Input
              name="trxRefNo"
              value={filter.trxRefNo}
              placeholder={t('reffNo')}
              onChange={onChange}
              bgWhite={true}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 3, lg: 3 }}>
            <DynamicDatePicker
              bgWhite={true}
              clearable={true}
              name="createdDate"
              onChange={onChange}
              placeholder={t('submitDate')}
              PickerComponent={DatePicker}
              value={filter.createdDate ? moment(filter.createdDate) : null}
            />
          </Grid>
          <Grid>
            <Button variant="contained" type="submit" loading={isAnyLoading(statusList)}>
              <SearchIcon />
            </Button>
          </Grid>
        </Grid>
      </form>
    );
  };

  const renderAmount = (row) => {
    const amount = Number(row?.compAmount ?? row?.actualAmt ?? row?.amount) || 0;
    return <TextCurrency value={amount} decimalScale={2} fixedDecimalScale={true} />;
  };
  const renderUnit = (row) => {
    const unit = Number(row?.compUnit ?? row?.actualUnit ?? row?.unit) || 0;
    return <TextCurrency value={unit} decimalScale={4} fixedDecimalScale={true} />;
  };

  const renderTrxType = (row) => {
    return (
      typeTrx.find((item) => row?.type?.toLowerCase().includes(item?.value?.toLowerCase()))
        ?.label || row?.type
    );
  };
  return (
    <ContentLayout otherBreadCrumb={otherBreadCrumb}>
      <Stack spacing={2} marginBottom={'1rem'} marginTop={'1.5rem'}>
        {renderFormSearch()}
        <TablePagination
          keyBody="transactionHostRefNo"
          pagination={list}
          handlePage={handlePage}
          dataRaw={list?.data ?? []}
          loading={isAnyLoading(statusList)}
          onClick={(row) => navigate(`${path}/show/${row.trxRefNo}`)}
          dataMaping={[
            {
              label: t('submitDate'),
              width: 200,
              key: 'createdDate',
              child: (row) => c_datetime(row.createdDate),
            },
            {
              label: t('identityNo'),
              width: 150,
              key: 'idNo',
              child: (row) => row.customer?.idNo,
            },
            {
              label: t('customer'),
              width: 150,
              key: 'name',
              child: (row) => row.customer?.name,
            },
            {
              label: t('reffNo'),
              width: 150,
              key: 'trxRefNo',
            },
            {
              label: t('product'),
              width: 150,
              key: 'fundName',
              child: (row) => row?.fund?.name,
            },
            {
              label: t('transaction'),
              width: 150,
              key: 'type',
              child: (row) => renderTrxType(row),
            },

            {
              label: t('amount') + '(RM)',
              width: 130,
              key: 'amount',
              child: (row) => renderAmount(row),
            },
            {
              label: t('unit'),
              width: 130,
              key: 'unit',
              child: (row) => renderUnit(row),
            },
            {
              label: t('status'),
              hAlign: 'center',
              bAlign: 'center',
              key: 'status',
              width: 150,
              child: (row) => getStatusTrx(row.status, row.trxType),
            },
          ]}
        />
      </Stack>
    </ContentLayout>
  );
}
TransactionInquiry.propTypes = {
  path: PropTypes.string,
};
export default TransactionInquiry;
