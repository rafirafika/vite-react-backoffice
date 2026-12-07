import { Box, Table, TableRow, TableHead, TableBody, TableContainer } from '@mui/material';
import { TableCellV2 } from '@/components/Styled/table';
import { CollapseRow } from './component';
import { c_datetime } from '@/utils/function';
import Loader from '@/components/Loader';
import i18next from '@/locales';
import AppBarLayout from '@/components/AppBarLayout';

export const dataColumn = (detail) => {
  return [
    { label: i18next.t('code'), value: detail.id },
    { label: i18next.t('name'), value: detail.name },
  ];
};

export const dataDateBy = (detail, showCreateInfo = true, showUpdateInfo = true) => {
  const mainData = [
    ...(showCreateInfo
      ? [
          { label: i18next.t('createdBy'), value: detail?.createdBy },
          {
            label: i18next.t('createdDate'),
            value: c_datetime(detail?.createdDate),
          },
        ]
      : []),
    ...(showUpdateInfo
      ? [
          { label: i18next.t('updatedBy'), value: detail?.updatedBy },
          {
            label: i18next.t('updatedDate'),
            value: c_datetime(detail?.lastUpdated),
            showLine: false,
          },
        ]
      : []),
  ];
  return mainData;
};

const renderBody = (userMenu, loadData) => {
  if (loadData || !userMenu?.length) {
    return [
      <TableRow key={'empty'}>
        <TableCellV2 colSpan="3" align="center">
          {loadData ? <Loader /> : i18next.t('empty')}
        </TableCellV2>
      </TableRow>,
    ];
  }

  return userMenu.map((row) => <CollapseRow key={row.id} row={row} isShow={true} />);
};

export const roleAccessMenu = (userMenu, loadData) => {
  return (
    <Box mt={'1.5rem'}>
      <AppBarLayout header={i18next.t('accessRightMenu')}>
        <TableContainer sx={{ overflowX: 'auto' }}>
          <Table
            sx={(theme) => ({
              minWidth: '500px',
              '& .MuiTableCell-head': {
                borderBottom: `2px dotted ${theme.palette.primary.main}`,
              },
            })}
          >
            <TableHead>
              <TableRow>
                <TableCellV2 width={50} />
                <TableCellV2>{i18next.t('listMenu')}</TableCellV2>
                <TableCellV2 width={300}>{i18next.t('access')}</TableCellV2>
              </TableRow>
            </TableHead>
            <TableBody>{renderBody(userMenu, loadData)}</TableBody>
          </Table>
        </TableContainer>
      </AppBarLayout>
    </Box>
  );
};
