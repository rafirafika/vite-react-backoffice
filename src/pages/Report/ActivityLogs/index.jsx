import { Grid, Stack, Button, Typography } from '@mui/material';
import { getList, resetData, setFilter } from '@/slices/Report/ActivityLogs.slice';
import { c_datetime, isAnyLoading } from '@/utils/function';
import { useSelector, useDispatch } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { getLovModActLog } from '@/slices/Lov.slice';
import { useTranslation } from 'react-i18next';
import { useLastPath } from '@/utils/context/last-path-context';
import { DatePicker } from '@mui/x-date-pickers';
import Input from '@/components/Input/input';
import moment from '@/utils/moment';
import PropTypes from 'prop-types';
import SearchIcon from '@mui/icons-material/Search';
import Validations from '@/utils/validations';
import SelectSearch from '@/components/Input/select-search';
import ContentLayout from '@/components/ContentLayout';
import TablePagination from '@/components/TablePagination';
import DynamicDatePicker from '@/components/DynamicDatePicker';

function ActivityLogs(props) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const lastPath = useLastPath();
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { path } = props;
  const { list, statusList, filter } = useSelector((state) => state.activityLogs);
  const { stModActLog, lovModActLog } = useSelector((state) => state.lov);
  const [error, setError] = useState({});

  const otherBreadCrumb = [
    <Typography variant="subtitle1" key="list">
      {t('list')}
    </Typography>,
  ];
  useEffect(() => {
    dispatch(getLovModActLog({ size: -1 }));
    if (lastPath?.includes(pathname)) {
      dispatch(getList(filter));
    } else {
      dispatch(resetData('filter'));
      dispatch(getList({ page: 1 }));
    }
  }, []);

  const validate = (data) => {
    return {
      dateStart: {
        validator: [
          Validations.Type.custom({
            error: (value) => {
              if (!value) return true;
              return moment(value).startOf('day').isSameOrBefore(moment().startOf('day'));
            },
            errorMessage: t('dateFromMustTodayEarly'),
          }),
          Validations.Type.custom({
            error: (value) => {
              if (!data.dateEnd || !value) return true;
              const dateEnd = moment(data.dateEnd).startOf('day');
              return moment(value).startOf('day').isSameOrBefore(dateEnd);
            },
            errorMessage: t('dateFromMustEarlyThanTo'),
          }),
        ],
      },
      dateEnd: {
        validator: [
          Validations.Type.custom({
            error: (value) => {
              if (!value) return true;
              return moment(value).startOf('day').isSameOrBefore(moment().startOf('day'));
            },
            errorMessage: t('dateToMustTodayEarly'),
          }),
          Validations.Type.custom({
            error: (value) => {
              if (!data.dateStart || !value) return true;
              const dateStart = moment(data.dateStart).startOf('day');
              return moment(value).startOf('day').isSameOrAfter(dateStart);
            },
            errorMessage: t('dateToMustLaterThanFrom'),
          }),
        ],
      },
    };
  };

  const onChange = (e) => {
    const { name, value } = e;
    const newFilter = { ...filter };
    if (name === 'dateStart') {
      if (value?.isValid()) {
        newFilter[name] = moment(value).startOf('day').toISOString();
      } else newFilter[name] = '';
    } else if (name === 'dateEnd') {
      if (value?.isValid()) {
        newFilter[name] = moment(value).endOf('day').toISOString();
      } else newFilter[name] = '';
    } else {
      newFilter[name] = value;
    }

    dispatch(setFilter({ ...newFilter }));
    setError(Validations.RunValidateAll(newFilter, validate(newFilter)));
  };

  const handlePage = (event, value) => {
    dispatch(setFilter({ ...filter, page: Number(value) }));
    dispatch(getList({ ...filter, page: Number(value) }));
  };

  const onSubmit = (e) => {
    e.preventDefault();
    const newErr = Validations.RunValidateAll(filter, validate(filter));
    setError(newErr);
    if (Object.keys(newErr).length > 0) return;
    dispatch(getList({ ...filter, page: 1 }));
    dispatch(setFilter({ ...filter, page: 1 }));
  };
  const renderFormSearch = () => {
    return (
      <form onSubmit={onSubmit}>
        <Grid container spacing={1} alignItems="start">
          <Grid size={{ xs: 12, md: 3, lg: 3 }}>
            <SelectSearch
              bgWhite={true}
              keyOption="code"
              name="module"
              onChange={onChange}
              labelOption="name"
              options={lovModActLog ?? []}
              placeholder={t('module')}
              value={filter.module}
              loading={isAnyLoading(stModActLog)}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 2, lg: 2 }}>
            <Input
              bgWhite={true}
              name="actionBy"
              onChange={onChange}
              placeholder={t('actionBy')}
              value={filter.actionBy}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 3, lg: 3 }}>
            <DynamicDatePicker
              name="dateStart"
              bgWhite={true}
              clearable={true}
              onChange={onChange}
              placeholder={t('dateFrom')}
              error={error.dateStart}
              PickerComponent={DatePicker}
              maxDate={filter.dateEnd ? moment(filter.dateEnd) : moment()}
              value={filter.dateStart ? moment(filter.dateStart) : null}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 3, lg: 3 }}>
            <DynamicDatePicker
              name="dateEnd"
              bgWhite={true}
              clearable={true}
              maxDate={moment()}
              onChange={onChange}
              placeholder={t('dateTo')}
              error={error.dateEnd}
              PickerComponent={DatePicker}
              minDate={filter.dateStart ? moment(filter.dateStart) : null}
              value={filter.dateEnd ? moment(filter.dateEnd) : null}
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
          onClick={(row) => navigate(`${path}/show/${row.id}`)}
          dataMaping={[
            {
              label: t('actionDate'),
              width: 180,
              key: 'createdDate',
              child: (row) => c_datetime(row.createdDate),
            },
            {
              label: t('actionBy'),
              width: 170,
              key: 'actionBy',
            },
            {
              label: t('module'),
              width: 230,
              key: 'module',
            },
            {
              label: t('action'),
              width: 150,
              key: 'action',
            },

            {
              label: t('refId'),
              key: 'referenceId',
              width: 200,
            },
          ]}
        />
      </Stack>
    </ContentLayout>
  );
}
ActivityLogs.propTypes = {
  path: PropTypes.string,
};
export default ActivityLogs;
