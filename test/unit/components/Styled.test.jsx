import { render, screen } from '@testing-library/react';
import {
  TableRowV2,
  TableCellV2,
  StyledTableRow,
  StyledTableCell,
} from '@/components/Styled/table';

describe('Table', () => {
  it('render StyledTableCell', () => {
    render(
      <table>
        <tbody>
          <tr>
            <StyledTableCell>Cell Content</StyledTableCell>
          </tr>
        </tbody>
      </table>
    );

    expect(screen.getByText('Cell Content')).toBeInTheDocument();
  });

  it('render StyledTableRow', () => {
    render(
      <table>
        <tbody>
          <StyledTableRow data-testid="row">
            <td>Row Content</td>
          </StyledTableRow>
        </tbody>
      </table>
    );

    expect(screen.getByTestId('row')).toBeInTheDocument();
  });

  it('render TableCellV2', () => {
    render(
      <table>
        <tbody>
          <tr>
            <TableCellV2>Cell V2</TableCellV2>
          </tr>
        </tbody>
      </table>
    );

    expect(screen.getByText('Cell V2')).toBeInTheDocument();
  });

  it('render TableRowV2', () => {
    render(
      <table>
        <tbody>
          <TableRowV2 data-testid="row-v2">
            <td>Row V2</td>
          </TableRowV2>
        </tbody>
      </table>
    );

    expect(screen.getByTestId('row-v2')).toBeInTheDocument();
  });
});
