import { Grid, Stack, Button, ButtonGroup, Typography } from '@mui/material';
import { getList, setFilter, resetData, deleteData } from '@/slices/Marketing/PageBackground.slice';
import { useSelector, useDispatch } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { isAnyLoading, c_dateStr } from '@/utils/function';
import { useTranslation } from 'react-i18next';
import { useLastPath } from '@/utils/context/last-path-context';
import { useEffect, useState } from 'react';
import { confirm } from '@/components/Confirmation';
import { DatePicker } from '@mui/x-date-pickers';
import Input from '@/components/Input/input';
import Toast from '@/components/CogoToast';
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

function PageBackground(props) {
  const { ableToCreate, ableToDelete, ableToUpdate } = props;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const lastPath = useLastPath();
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { path } = props;
  const { list, statusList, filter } = useSelector((state) => state.pageBackground);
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
      publishDateFrom: {
        validator: [
          Validations.Type.custom({
            error: (value) => {
              if (!data.publishDateTo || !value) return true;
              const publishDateTo = moment(data.publishDateTo).startOf('day');
              return moment(value).startOf('day').isSameOrBefore(publishDateTo);
            },
            errorMessage: t('dateFromMustEarlyThanTo'),
          }),
        ],
      },
      publishDateTo: {
        validator: [
          Validations.Type.custom({
            error: (value) => {
              if (!data.publishDateFrom || !value) return true;
              const publishDateFrom = moment(data.publishDateFrom).startOf('day');
              return moment(value).startOf('day').isSameOrAfter(publishDateFrom);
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
          <Grid size={{ xs: 12, md: 4, lg: 4 }}>
            <Input
              name="name"
              placeholder={t('name')}
              value={filter.name}
              onChange={onChange}
              bgWhite={true}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 3, lg: 3 }}>
            <DynamicDatePicker
              name="publishDateFrom"
              bgWhite={true}
              clearable={true}
              onChange={onChange}
              placeholder={t('dateFrom')}
              error={error.publishDateFrom}
              PickerComponent={DatePicker}
              maxDate={filter.publishDateTo ? moment(filter.publishDateTo) : null}
              value={filter.publishDateFrom ? moment(filter.publishDateFrom) : null}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 3, lg: 3 }}>
            <DynamicDatePicker
              name="publishDateTo"
              bgWhite={true}
              clearable={true}
              onChange={onChange}
              placeholder={t('dateTo')}
              error={error.publishDateTo}
              PickerComponent={DatePicker}
              minDate={filter.publishDateFrom ? moment(filter.publishDateFrom) : null}
              value={filter.publishDateTo ? moment(filter.publishDateTo) : null}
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
              width: 130,
              key: 'id',
            },
            {
              label: t('name'),
              width: 250,
              key: 'name',
            },
            {
              label: t('publishDateFrom'),
              key: 'publishDateFrom',
              hAlign: 'center',
              bAlign: 'center',
              width: 180,
              child: (row) => c_dateStr(row.publishDateFrom),
            },
            {
              label: t('publishDateTo'),
              key: 'publishDateTo',
              hAlign: 'center',
              bAlign: 'center',
              width: 180,
              child: (row) => c_dateStr(row.publishDateTo),
            },
            ...(ableToDelete || ableToUpdate
              ? [
                  {
                    label: t('action'),
                    key: 'action',
                    width: 150,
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
PageBackground.propTypes = {
  path: PropTypes.string,
  ableToCreate: PropTypes.bool,
  ableToDelete: PropTypes.bool,
  ableToUpdate: PropTypes.bool,
};
export default PageBackground;
