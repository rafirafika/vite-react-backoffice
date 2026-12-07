import { Grid, Stack, Button, ButtonGroup, Typography } from '@mui/material';
import { getList, setFilter, deleteData, resetData } from '@/slices/Marketing/Campaign.slice';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { c_date, isAnyLoading } from '@/utils/function';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLastPath } from '@/utils/context/last-path-context';
import { DatePicker } from '@mui/x-date-pickers';
import { confirm } from '@/components/Confirmation';

import Toast from '@/components/CogoToast';
import Input from '@/components/Input/input';
import moment from '@/utils/moment';
import AddIcon from '@mui/icons-material/Add';
import PropTypes from 'prop-types';
import SearchIcon from '@mui/icons-material/Search';
import Validations from '@/utils/validations';
import ContentLayout from '@/components/ContentLayout';
import EditSquareIcon from '@mui/icons-material/EditSquare';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import TablePagination from '@/components/TablePagination';
import DynamicDatePicker from '@/components/DynamicDatePicker';

function Campaign(props) {
  const { ableToCreate, ableToDelete, ableToUpdate } = props;

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const lastPath = useLastPath();
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { path } = props;
  const { list, statusList, filter } = useSelector((state) => state.campaign);
  const [error, setError] = useState({});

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

  const onDelete = (code) => {
    confirm({
      message: t('confirmDelete'),
      onConfirm: async () => {
        await dispatch(deleteData(code)).unwrap();
        Toast.success(t('waitingApproval'));
        dispatch(getList(filter));
        dispatch(resetData('statusDelete'));
      },
    }).catch(() => {});
  };

  const validate = (data) => {
    return {
      startDate: {
        validator: [
          Validations.Type.custom({
            error: (value) => {
              if (!data.endDate || !value) return true;
              const endDate = moment(data.endDate).startOf('day');
              return moment(value).startOf('day').isSameOrBefore(endDate);
            },
            errorMessage: t('dateFromMustEarlyThanTo'),
          }),
        ],
      },
      endDate: {
        validator: [
          Validations.Type.custom({
            error: (value) => {
              if (!data.startDate || !value) return true;
              const startDate = moment(data.startDate).startOf('day');
              return moment(value).startOf('day').isSameOrAfter(startDate);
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
    if (name.toLowerCase().includes('date')) {
      if (value?.isValid()) {
        newFilter[name] = moment(value).format('YYYY-MM-DD');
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
    dispatch(getList({ ...filter, page: 1 }));
    dispatch(setFilter({ ...filter, page: 1 }));
  };
  const renderFormSearch = () => {
    return (
      <form onSubmit={onSubmit}>
        <Grid container spacing={1} alignItems={'start'}>
          <Grid size={{ xs: 12, md: 4, lg: 2 }}>
            <Input
              name="id"
              value={filter.id}
              placeholder={t('code')}
              onChange={onChange}
              bgWhite={true}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4, lg: 2 }}>
            <Input
              name="search"
              placeholder={t('name')}
              value={filter.search}
              onChange={onChange}
              bgWhite={true}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4, lg: 3 }}>
            <DynamicDatePicker
              name="startDate"
              bgWhite={true}
              clearable={true}
              onChange={onChange}
              error={error.startDate}
              PickerComponent={DatePicker}
              placeholder={t('publishDateFrom')}
              value={filter.startDate ? moment(filter.startDate) : null}
              maxDate={filter.endDate ? moment(filter.endDate) : null}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4, lg: 3 }}>
            <DynamicDatePicker
              name="endDate"
              bgWhite={true}
              clearable={true}
              onChange={onChange}
              error={error.endDate}
              PickerComponent={DatePicker}
              placeholder={t('publishDateTo')}
              value={filter.endDate ? moment(filter.endDate) : null}
              minDate={filter.startDate ? moment(filter.startDate) : null}
            />
          </Grid>
          <Grid>
            <Button type="submit" variant="contained" loading={isAnyLoading(statusList)}>
              <SearchIcon />
            </Button>
            &nbsp;
            {ableToCreate && (
              <Button variant="contained" onClick={() => navigate(`${path}/create`)}>
                <AddIcon />
              </Button>
            )}
          </Grid>
        </Grid>
      </form>
    );
  };

  const renderAction = (row) => {
    return (
      <ButtonGroup variant="text" size="small">
        {ableToUpdate && (
          <Button
            onClick={(e) => {
              e.stopPropagation();
              void navigate(`${path}/edit/${row.id}`);
            }}
          >
            <EditSquareIcon sx={{ fontSize: '1.25rem' }} />
          </Button>
        )}
        {ableToDelete && (
          <Button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(row.id);
            }}
          >
            <DeleteSweepIcon sx={{ fontSize: '1.25rem' }} />
          </Button>
        )}
      </ButtonGroup>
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
              label: t('code'),
              key: 'id',
            },
            {
              label: t('name'),
              key: 'name',
            },
            {
              label: t('type'),
              key: 'type',
            },
            {
              label: t('publishDateFrom'),
              key: 'startDate',
              child: (row) => c_date(row.startDate),
            },
            {
              label: t('publishDateTo'),
              key: 'endDate',
              child: (row) => c_date(row.endDate),
            },
            ...(ableToDelete || ableToUpdate
              ? [
                  {
                    label: t('action'),
                    key: 'action',
                    width: 100,
                    hAlign: 'center',
                    bAlign: 'center',
                    child: (row) => renderAction(row),
                  },
                ]
              : []),
          ]}
        />
      </Stack>
    </ContentLayout>
  );
}
Campaign.propTypes = {
  path: PropTypes.string,
  ableToCreate: PropTypes.bool,
  ableToDelete: PropTypes.bool,
  ableToUpdate: PropTypes.bool,
};
export default Campaign;
