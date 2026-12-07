import { Grid, Stack, Button, ButtonGroup, Typography } from '@mui/material';
import { getList, resetData, setFilter } from '@/slices/Maintenance/TrxCutOffTime.slice';
import { useSelector, useDispatch } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { c_time12, isAnyLoading } from '@/utils/function';
import { useTranslation } from 'react-i18next';
import { useLastPath } from '@/utils/context/last-path-context';
import { useEffect } from 'react';
import Input from '@/components/Input/input';
import PropTypes from 'prop-types';
import SearchIcon from '@mui/icons-material/Search';
import ContentLayout from '@/components/ContentLayout';
import EditSquareIcon from '@mui/icons-material/EditSquare';
import TablePagination from '@/components/TablePagination';

function TrxCutOffTime(props) {
  const { ableToUpdate } = props;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const lastPath = useLastPath();
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { path } = props;
  const { list, statusList, filter } = useSelector((state) => state.trxCutOffTime);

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
          <Grid size={{ xs: 12, md: 4, lg: 4 }}>
            <Input
              name="transactionType"
              value={filter.transactionType}
              placeholder={t('trxName')}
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
              label: t('trxName'),
              width: 400,
              key: 'transactionType',
            },
            {
              label: t('startTime'),
              hAlign: 'center',
              bAlign: 'center',
              width: 200,
              key: 'startTime',
              child: (row) => c_time12(row.startTime),
            },
            {
              label: t('endTime'),
              hAlign: 'center',
              bAlign: 'center',
              key: 'endTime',
              width: 200,
              child: (row) => c_time12(row.endTime),
            },
            ...(ableToUpdate
              ? [
                  {
                    label: t('action'),
                    key: 'action',
                    width: 200,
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
TrxCutOffTime.propTypes = {
  path: PropTypes.string,
  ableToUpdate: PropTypes.bool,
};
export default TrxCutOffTime;
