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
import { StyledTableCell, StyledTableRow } from '@/components/Styled/table';
import { useTranslation } from 'react-i18next';
import Loader from '@/components/Loader';
import PropTypes from 'prop-types';

const TablePagination = (props) => {
  const {
    keyBody = '',
    dataRaw = [],
    loading = false,
    dataMaping = [],
    pagination = {},
    onClick = () => {},
    labelEmptyData = '',
    handlePage = () => {},
    disabledClick = false,
  } = props;
  const { t } = useTranslation();
  const showPage = !loading && pagination?.totalPages > 1;

  const renderBody = () => {
    if (loading || !dataRaw?.length) {
      return (
        <StyledTableRow key={'empty'}>
          <StyledTableCell colSpan={dataMaping?.length} align="center">
            {loading ? <Loader /> : labelEmptyData || t('empty')}
          </StyledTableCell>
        </StyledTableRow>
      );
    }

    return dataRaw?.map((row, idxRow) => (
      <StyledTableRow
        className={disabledClick ? '' : 'pointer'}
        key={row[keyBody] || idxRow}
        onClick={disabledClick ? () => {} : () => onClick(row, idxRow)}
      >
        {dataMaping?.map((body, index) => {
          let value = row?.[body.key];
          if (body?.child) {
            value = body.child(row, idxRow);
          }
          return (
            <StyledTableCell
              key={`body_${index}_${body.key}`}
              width={body?.width}
              align={body?.bAlign}
            >
              {value}
            </StyledTableCell>
          );
        })}
      </StyledTableRow>
    ));
  };

  return (
    <Box>
      <TableContainer component={Paper} variant="outlined" sx={{ overflowX: 'auto' }}>
        <Table sx={{ minWidth: '1000px' }}>
          <TableHead>
            <TableRow>
              {dataMaping?.map((head, index) => (
                <StyledTableCell
                  key={`head_${index}_${head.label}`}
                  width={head?.width}
                  align={head?.hAlign}
                >
                  {head.label}
                </StyledTableCell>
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

TablePagination.propTypes = {
  onClick: PropTypes.func,
  loading: PropTypes.bool,
  dataRaw: PropTypes.array,
  keyBody: PropTypes.string,
  handlePage: PropTypes.func,
  pagination: PropTypes.object,
  disabledClick: PropTypes.bool,
  labelEmptyData: PropTypes.string,
  dataMaping: PropTypes.array.isRequired,
};

export default TablePagination;
