import { Grid, Stack, Button, ButtonGroup, Typography } from '@mui/material';
import { getList, setFilter, resetData } from '@/slices/Security/RoleMng.slice';
import { useSelector, useDispatch } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { isAnyLoading } from '@/utils/function';
import { useLastPath } from '@/utils/context/last-path-context';
import { useEffect } from 'react';
import Input from '@/components/Input/input';
import PropTypes from 'prop-types';
import SearchIcon from '@mui/icons-material/Search';
import ContentLayout from '@/components/ContentLayout';
import EditSquareIcon from '@mui/icons-material/EditSquare';
import TablePagination from '@/components/TablePagination';

function RoleManagement(props) {
  const { ableToUpdate } = props;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const lastPath = useLastPath();
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { path } = props;
  const { list, statusList, filter } = useSelector((state) => state.roleMng);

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
            ...(ableToUpdate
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
RoleManagement.propTypes = {
  path: PropTypes.string,
  ableToUpdate: PropTypes.bool,
};
export default RoleManagement;
