import { Chip, Grid, Stack, Button, Typography, ButtonGroup } from '@mui/material';
import { getList, setFilter, resetData, deleteData } from '@/slices/Investment/Fund.slice';
import { useSelector, useDispatch } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { c_date, isAnyLoading } from '@/utils/function';
import { useTranslation } from 'react-i18next';
import { useLastPath } from '@/utils/context/last-path-context';
import { useEffect } from 'react';
import { confirm } from '@/components/Confirmation';
import Input from '@/components/Input/input';
import Toast from '@/components/CogoToast';
import AddIcon from '@mui/icons-material/Add';
import PropTypes from 'prop-types';
import SearchIcon from '@mui/icons-material/Search';
import TextCurrency from '@/components/TextCurrency/TextCurrency';
import ContentLayout from '@/components/ContentLayout';
import EditSquareIcon from '@mui/icons-material/EditSquare';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import TablePagination from '@/components/TablePagination';

function Fund(props) {
  const { ableToCreate, ableToDelete, ableToUpdate } = props;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const lastPath = useLastPath();
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { path } = props;
  const { list, statusList, filter } = useSelector((state) => state.fundMng);

  const otherBreadCrumb = [
    <Typography variant="subtitle1" key="list">
      {t('list')}
    </Typography>,
  ];

  useEffect(() => {
    dispatch(resetData('list'));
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
              name="code"
              value={filter.code}
              placeholder={t('code')}
              onChange={onChange}
              bgWhite={true}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4, lg: 4 }}>
            <Input
              name="name"
              value={filter.name}
              placeholder={t('name')}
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

  const renderAction = (row) => {
    return (
      <ButtonGroup variant="text" size="small">
        {ableToUpdate && (
          <Button
            onClick={(e) => {
              e.stopPropagation();
              void navigate(`${path}/edit/${row.code}`);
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

  const renderStatus = (row) => {
    return (
      <Chip
        color={row.isActive ? 'success' : ''}
        label={row.isActive ? t('active') : t('inactive')}
        size="small"
      />
    );
  };

  const renderNav = (row) => {
    return <TextCurrency value={row.nav?.nav} decimalScale={4} />;
  };

  return (
    <ContentLayout otherBreadCrumb={otherBreadCrumb}>
      <Stack spacing={2} marginBottom={'1rem'} marginTop={'1.5rem'}>
        {renderFormSearch()}
        <TablePagination
          keyBody="code"
          pagination={list}
          handlePage={handlePage}
          dataRaw={list?.data ?? []}
          loading={isAnyLoading(statusList)}
          onClick={(row) => navigate(`${path}/show/${row.code}`)}
          dataMaping={[
            {
              label: t('fundCode'),
              width: 150,
              key: 'code',
            },
            {
              label: t('fundName'),
              width: 200,
              key: 'name',
            },
            {
              label: t('nav') + ' (RM)',
              width: 150,
              hAlign: 'center',
              bAlign: 'center',
              key: 'nav',
              child: (row) => renderNav(row),
            },
            {
              label: t('navDate'),
              width: 150,
              hAlign: 'center',
              bAlign: 'center',
              key: 'date',
              child: (row) => c_date(row.nav?.date),
            },
            {
              label: t('status'),
              width: 100,
              hAlign: 'center',
              bAlign: 'center',
              key: 'isActive',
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
Fund.propTypes = {
  path: PropTypes.string,
  ableToCreate: PropTypes.bool,
  ableToDelete: PropTypes.bool,
  ableToUpdate: PropTypes.bool,
};
export default Fund;
