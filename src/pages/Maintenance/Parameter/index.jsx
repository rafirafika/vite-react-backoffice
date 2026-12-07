import {
  getList,
  setFilter,
  resetData,
  deleteData,
  getParameter,
} from '@/slices/Maintenance/Parameter.slice';
import { Grid, Stack, Button, ButtonGroup, Typography } from '@mui/material';
import { isAnyLoading, isAnySuccess } from '@/utils/function';
import { useSelector, useDispatch } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLastPath } from '@/utils/context/last-path-context';
import { useEffect } from 'react';
import { confirm } from '@/components/Confirmation';
import Input from '@/components/Input/input';
import Toast from '@/components/CogoToast';
import AddIcon from '@mui/icons-material/Add';
import PropTypes from 'prop-types';
import SearchIcon from '@mui/icons-material/Search';
import SelectSearch from '@/components/Input/select-search';
import ContentLayout from '@/components/ContentLayout';
import EditSquareIcon from '@mui/icons-material/EditSquare';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import TablePagination from '@/components/TablePagination';

function Parameter(props) {
  const { ableToCreate, ableToDelete, ableToUpdate } = props;

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const lastPath = useLastPath();
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { path } = props;
  const { list, statusList, filter, ddlParameter, statusDdlParam } = useSelector(
    (state) => state.parameter
  );

  const otherBreadCrumb = [
    <Typography variant="subtitle1" key="list">
      {t('list')}
    </Typography>,
  ];

  useEffect(() => {
    dispatch(getParameter());
    dispatch(resetData('list'));
    if (lastPath?.includes(pathname) && filter.parameter) {
      dispatch(getList(filter));
    } else {
      dispatch(resetData('filter'));
    }
  }, []);

  useEffect(() => {
    if (isAnySuccess(statusDdlParam)) {
      dispatch(resetData('statusDdlParam'));
      if (ddlParameter.length > 0 && !filter.parameter) {
        const newFilter = { ...filter };
        newFilter.parameter = ddlParameter[0].code ?? '';
        dispatch(setFilter(newFilter));
        dispatch(getList(newFilter));
      }
    }
  }, [statusDdlParam]);

  const onDelete = (code) => {
    confirm({
      message: t('confirmDelete'),
      onConfirm: async () => {
        await dispatch(deleteData({ parameter: filter.parameter, code })).unwrap();
        Toast.success(t('waitingApproval'));
        dispatch(getList(filter));
        dispatch(resetData('statusDelete'));
      },
    }).catch(() => {});
  };

  const onChange = (e) => {
    const { name, value } = e;
    const newFilter = { ...filter };
    if (name === 'parameter') {
      if (value) {
        dispatch(getList({ ...filter, parameter: value, page: 1 }));
        newFilter.page = 1;
      } else {
        newFilter.page = 1;
        newFilter.code = '';
        newFilter.name = '';
        dispatch(resetData('list'));
      }
    }
    newFilter[name] = value;
    dispatch(setFilter(newFilter));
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
          <Grid size={{ xs: 12, md: 4, lg: 4 }}>
            <SelectSearch
              bgWhite={true}
              keyOption="code"
              name="parameter"
              onChange={onChange}
              labelOption="name"
              options={ddlParameter}
              placeholder={t('parameter')}
              value={filter.parameter}
              loading={isAnyLoading(statusDdlParam)}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 3, lg: 3 }}>
            <Input
              name="code"
              placeholder={t('code')}
              value={filter.code}
              onChange={onChange}
              bgWhite={true}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4, lg: 3 }}>
            <Input
              name="name"
              placeholder={t('name')}
              value={filter.name}
              onChange={onChange}
              bgWhite={true}
            />
          </Grid>
          <Grid>
            <Button
              type="submit"
              variant="contained"
              disabled={!filter.parameter}
              loading={isAnyLoading(statusList)}
            >
              <SearchIcon />
            </Button>
            &nbsp;
            {ableToCreate && (
              <Button
                variant="contained"
                disabled={!filter.parameter}
                onClick={() => navigate(`${path}/${filter.parameter}/create`)}
              >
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
              void navigate(`${path}/${filter.parameter}/edit/${row.code}`);
            }}
          >
            <EditSquareIcon sx={{ fontSize: '1.25rem' }} />
          </Button>
        )}
        {ableToDelete && (
          <Button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(row.code);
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
          onClick={(row) => navigate(`${path}/${filter.parameter}/show/${row.code}`)}
          dataMaping={[
            {
              label: t('code'),
              width: 250,
              key: 'code',
            },
            {
              label: t('name'),
              key: 'name',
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
Parameter.propTypes = {
  path: PropTypes.string,
  ableToCreate: PropTypes.bool,
  ableToDelete: PropTypes.bool,
  ableToUpdate: PropTypes.bool,
};
export default Parameter;
