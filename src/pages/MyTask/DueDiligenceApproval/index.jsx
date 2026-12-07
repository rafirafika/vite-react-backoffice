import { Grid, Stack, Button, Typography } from '@mui/material';
import { getList, resetData, setFilter } from '@/slices/MyTask/DueDiligence.slice';
import { useSelector, useDispatch } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { c_datetime, isAnyLoading } from '@/utils/function';
import { useTranslation } from 'react-i18next';
import { useLastPath } from '@/utils/context/last-path-context';
import { DatePicker } from '@mui/x-date-pickers';
import { useEffect } from 'react';
import Input from '@/components/Input/input';
import moment from '@/utils/moment';
import PropTypes from 'prop-types';
import SearchIcon from '@mui/icons-material/Search';
import ContentLayout from '@/components/ContentLayout';
import TablePagination from '@/components/TablePagination';
import DynamicDatePicker from '@/components/DynamicDatePicker';

function DueDiligenceTrx(props) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const lastPath = useLastPath();
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { path } = props;
  const { list, statusList, filter } = useSelector((state) => state.dueDiligence);

  const otherBreadCrumb = [
    <Typography variant="subtitle1" key="list">
      {t('list')}
    </Typography>,
  ];

  useEffect(() => {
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
    if (name.includes('submitDate')) {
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
            <DynamicDatePicker
              bgWhite={true}
              clearable={true}
              name="submitDate"
              onChange={onChange}
              placeholder={t('submitDate')}
              PickerComponent={DatePicker}
              value={filter.submitDate ? moment(filter.submitDate) : null}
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

  return (
    <ContentLayout otherBreadCrumb={otherBreadCrumb}>
      <Stack spacing={2} marginBottom={'1rem'} marginTop={'1.5rem'}>
        {renderFormSearch()}
        <TablePagination
          keyBody="id"
          pagination={list}
          handlePage={handlePage}
          dataRaw={list?.data ?? []}
          loading={isAnyLoading(statusList)}
          onClick={(row) => navigate(`${path}/show/${row.masterId}`)}
          dataMaping={[
            {
              label: t('submitDate'),
              width: 170,
              key: 'ecddSubmitDate',
              child: (row) => c_datetime(row.ecddSubmitDate),
            },
            {
              label: t('identityNo'),
              width: 200,
              key: 'idNo',
            },
            {
              label: t('customerName'),
              width: 250,
              key: 'name',
            },
            {
              label: t('email'),
              width: 250,
              key: 'email',
            },
            {
              label: t('mobileNo'),
              width: 150,
              key: 'mobileNo',
            },
          ]}
        />
      </Stack>
    </ContentLayout>
  );
}
DueDiligenceTrx.propTypes = {
  path: PropTypes.string,
};
export default DueDiligenceTrx;
