import { styled, tableCellClasses } from '@mui/material';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';

export const StyledTableCell = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor: theme.palette.primary.main,
    color: '#ffffff',
    fontSize: '1rem',
    padding: '0.75rem 1rem',
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: '1rem',
    padding: '0.625rem 1rem',
    wordBreak: 'break-word',
  },
}));

export const StyledTableCellSmall = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor: theme.palette.primary.main,
    color: '#ffffff',
    fontSize: '0.875rem',
    padding: '0.625rem',
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: '0.875rem',
    padding: '0.625rem',
    wordBreak: 'break-word',
  },
}));

export const StyledTableRow = styled(TableRow)(({ theme }) => ({
  '&:hover': {
    backgroundColor: '#f9f9f9',
  },
}));

export const TableCellV2 = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    padding: '0.5rem 0rem',
    fontWeight: 600,
    fontSize: '1rem',
  },
  [`&.${tableCellClasses.body}`]: {
    padding: '0.5rem 0rem',
    wordBreak: 'break-word',
    fontSize: '1rem',
  },
}));
export const TableRowV2 = styled(TableRow)(({ theme }) => ({
  '&:last-of-type > *': {
    borderBottom: 'none',
  },
}));
