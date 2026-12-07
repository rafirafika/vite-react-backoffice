import { Grid, Chip, Stack, Button, Typography, ButtonGroup } from '@mui/material';
import { getList, resetData, setFilter } from '@/slices/Maintenance/TemplateNotif.slice';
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

function TemplateNotification(props) {
  const { ableToUpdate } = props;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const lastPath = useLastPath();
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { path } = props;
  const { list, statusList, filter } = useSelector((state) => state.templateNotif);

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
            <Button variant="contained" type="submit" loading={isAnyLoading(statusList)}>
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
              void navigate(`${path}/edit/${row.code}`);
            }}
          >
            <EditSquareIcon sx={{ fontSize: '1.25rem' }} />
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
              label: t('code'),
              width: 200,
              key: 'code',
            },
            {
              label: t('name'),
              width: 400,
              key: 'name',
            },
            {
              label: t('typeNotif'),
              key: 'types',
              width: 200,
              child: (row) =>
                [...new Map(row?.types?.map((item) => [item, item])).values()].join(' | '),
            },
            {
              label: t('status'),
              hAlign: 'center',
              bAlign: 'center',
              key: 'isActive',
              width: 100,
              child: (row) => renderStatus(row),
            },
            ...(ableToUpdate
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
TemplateNotification.propTypes = {
  path: PropTypes.string,
  ableToUpdate: PropTypes.bool,
};
export default TemplateNotification;
