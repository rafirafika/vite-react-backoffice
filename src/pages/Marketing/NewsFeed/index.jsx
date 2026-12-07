import { Grid, Chip, Stack, Button, ButtonGroup, Typography } from '@mui/material';
import { getList, setFilter, resetData, deleteData } from '@/slices/Marketing/NewFeed.slice';
import { useSelector, useDispatch } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { isAnyLoading, c_dateStr } from '@/utils/function';
import { useTranslation } from 'react-i18next';
import { useLastPath } from '@/utils/context/last-path-context';
import { useEffect } from 'react';
import { confirm } from '@/components/Confirmation';
import Input from '@/components/Input/input';
import Toast from '@/components/CogoToast';
import AddIcon from '@mui/icons-material/Add';
import PropTypes from 'prop-types';
import SearchIcon from '@mui/icons-material/Search';
import ContentLayout from '@/components/ContentLayout';
import EditSquareIcon from '@mui/icons-material/EditSquare';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import TablePagination from '@/components/TablePagination';

function NewsFeed(props) {
  const { ableToCreate, ableToDelete, ableToUpdate } = props;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const lastPath = useLastPath();
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { path } = props;
  const { list, statusList, filter } = useSelector((state) => state.newsFeed);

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

  const onChange = (e) => {
    const { name, value } = e;
    dispatch(setFilter({ ...filter, [name]: value }));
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
          <Grid size={{ xs: 12, md: 4, lg: 3 }}>
            <Input
              name="id"
              placeholder={t('code')}
              value={filter.id}
              onChange={onChange}
              bgWhite={true}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4, lg: 4 }}>
            <Input
              name="name"
              placeholder={t('name')}
              value={filter.name}
              onChange={onChange}
              bgWhite={true}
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

  const renderStatus = (row) => {
    return (
      <Chip
        color={row.isActive ? 'success' : ''}
        label={row.isActive ? t('active') : t('inactive')}
        size="small"
      />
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
            {
              label: t('status'),
              key: 'isActive',
              width: 100,
              hAlign: 'center',
              bAlign: 'center',
              child: (row) => renderStatus(row),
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
NewsFeed.propTypes = {
  path: PropTypes.string,
  ableToCreate: PropTypes.bool,
  ableToDelete: PropTypes.bool,
  ableToUpdate: PropTypes.bool,
};
export default NewsFeed;
