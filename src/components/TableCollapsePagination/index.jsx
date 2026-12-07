import {
  Box,
  Table,
  Paper,
  TableRow,
  TableBody,
  TableHead,
  Pagination,
  TableContainer,
} from '@mui/material';
import { StyledTableCellSmall, StyledTableRow } from '@/components/Styled/table';
import { useTranslation } from 'react-i18next';
import Loader from '@/components/Loader';
import PropTypes from 'prop-types';
import CollapseRow from './collapse-row';
const TableCollapsePagination = (props) => {
  const {
    keyBody = '',
    dataRaw = [],
    loading = false,
    dataMaping = [],
    pagination = {},
    childName = 'data',
    labelEmptyData = '',
    handlePage = () => {},
  } = props;
  const { t } = useTranslation();
  const showPage = !loading && pagination?.totalPages > 1;

  const renderBody = () => {
    if (loading || !dataRaw?.length) {
      return (
        <StyledTableRow key={'empty'}>
          <StyledTableCellSmall colSpan={dataMaping?.length} align="center">
            {loading ? <Loader /> : labelEmptyData || t('empty')}
          </StyledTableCellSmall>
        </StyledTableRow>
      );
    }

    return dataRaw?.map((row, indexRow) => (
      <CollapseRow
        row={row}
        keyBody={keyBody}
        indexRow={indexRow}
        childName={childName}
        dataMaping={dataMaping}
        key={row[keyBody] || indexRow}
      />
    ));
  };

  return (
    <Box>
      <TableContainer component={Paper} variant="outlined" sx={{ overflowX: 'auto' }}>
        <Table sx={{ minWidth: '1000px' }}>
          <TableHead>
            <TableRow>
              {dataMaping?.map((head, index) => (
                <StyledTableCellSmall
                  key={`head_${index}_${head.label}`}
                  width={head?.width}
                  align={head?.hAlign}
                >
                  {head.label}
                </StyledTableCellSmall>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>{renderBody()}</TableBody>
        </Table>
      </TableContainer>
      {showPage && (
        <Box pt={3}>
          <Pagination
            size="large"
            color="primary"
            showLastButton
            showFirstButton
            variant="outlined"
            onChange={handlePage}
            count={pagination?.totalPages}
            page={pagination?.numPages}
          />
        </Box>
      )}
    </Box>
  );
};

TableCollapsePagination.propTypes = {
  loading: PropTypes.bool,
  dataRaw: PropTypes.array,
  keyBody: PropTypes.string,
  handlePage: PropTypes.func,
  childName: PropTypes.string,
  pagination: PropTypes.object,
  labelEmptyData: PropTypes.string,
  dataMaping: PropTypes.array.isRequired,
};

export default TableCollapsePagination;
