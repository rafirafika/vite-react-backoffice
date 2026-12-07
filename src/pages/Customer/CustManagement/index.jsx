import { Grid, Stack, Button, Typography } from '@mui/material';
import { getList, resetData, setFilter } from '@/slices/Customer/CustManagement.slice';
import { useSelector, useDispatch } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { getCustomerStatus } from '@/slices/Lov.slice';
import { useTranslation } from 'react-i18next';
import { isAnyLoading } from '@/utils/function';
import { useLastPath } from '@/utils/context/last-path-context';
import { useEffect } from 'react';
import Input from '@/components/Input/input';
import PropTypes from 'prop-types';
import SearchIcon from '@mui/icons-material/Search';
import SelectSearch from '@/components/Input/select-search';
import ContentLayout from '@/components/ContentLayout';
import TablePagination from '@/components/TablePagination';

function CustomerManagement(props) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const lastPath = useLastPath();
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { path } = props;
  const { list, statusList, filter } = useSelector((state) => state.custManagement);
  const { stCustomerSt, lovCustomerSt } = useSelector((state) => state.lov);

  const otherBreadCrumb = [
    <Typography variant="subtitle1" key="list">
      {t('list')}
    </Typography>,
  ];

  useEffect(() => {
    dispatch(getCustomerStatus());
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
              placeholder={t('name')}
              onChange={onChange}
              bgWhite={true}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 3, lg: 3 }}>
            <Input
              name="email"
              value={filter.email}
              placeholder={t('email')}
              onChange={onChange}
              bgWhite={true}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 2, lg: 2 }}>
            <SelectSearch
              name="status"
              bgWhite={true}
              keyOption="lovCode"
              placeholder={t('status')}
              onChange={onChange}
              labelOption="lovName"
              options={lovCustomerSt}
              value={filter.status}
              loading={isAnyLoading(stCustomerSt)}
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

  const getStatusLabel = (code) => {
    if (!code) return '';
    return lovCustomerSt?.find((item) => item.lovCode === code)?.lovName ?? '';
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
              label: t('identityNo'),
              width: 200,
              key: 'idNo',
            },
            {
              label: t('customerName'),
              width: 300,
              key: 'name',
            },
            {
              label: t('email'),
              width: 250,
              key: 'email',
            },
            {
              label: t('mobile'),
              width: 150,
              key: 'mobileNo',
            },

            {
              label: t('custStatus'),
              hAlign: 'center',
              bAlign: 'center',
              key: 'sts',
              width: 150,
              child: (row) => getStatusLabel(row.sts),
            },
          ]}
        />
      </Stack>
    </ContentLayout>
  );
}
CustomerManagement.propTypes = {
  path: PropTypes.string,
};
export default CustomerManagement;
