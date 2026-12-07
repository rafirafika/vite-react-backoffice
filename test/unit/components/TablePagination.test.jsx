import { fireEvent, render, screen, within } from '@testing-library/react';
import { c_date12time, ucfirst } from '@/utils/function';
import { expect, vi } from 'vitest';
import TablePagination from '@/components/TablePagination';

const page = {
  first: 1,
  last: 1,
  numPages: 1,
  size: 10,
  totalPages: 2,
};
const dataRaw = [
  {
    approvedBy: null,
    approvedDate: null,
    createdBy: 'Administrator',
    createdDate: '2026-03-28T15:52:47.000Z',
    id: '91595803-da22-4721-a769-6d94026b8440',
    lastUpdated: null,
    module: 'parameter-maintenance',
    moduleDesc: 'Parameter Maintenance',
    status: 1,
    type: 'update',
    updatedBy: null,
  },
  {
    approvedBy: null,
    approvedDate: null,
    createdBy: 'Rora',
    createdDate: '2026-03-31T10:21:23.000Z',
    id: '65799e94-2a26-4ceb-8221-3eb7e54622f7',
    lastUpdated: null,
    module: 'feeds',
    moduleDesc: 'News Feeds',
    status: 1,
    type: 'create',
    updatedBy: null,
  },
];
const dataMaping = [
  {
    label: 'Date & Time',
    width: 250,
    key: 'createdDate',
    child: (row) => c_date12time(row.createdDate),
  },
  {
    label: 'Module',
    width: 600,
    key: 'moduleDesc',
  },
  {
    label: 'Type',
    width: 150,
    key: 'type',
    child: (row) => ucfirst(row?.type),
  },
];

describe('TablePagination', () => {
  it('render default parameters', () => {
    render(<TablePagination />);
    const rowCell = document.querySelector('tbody tr td');
    expect(within(rowCell).getByText('No data found')).toBeInTheDocument();
  });
  it('render loading', () => {
    render(<TablePagination loading={true} />);
    const loading = screen.getByTestId('rai-activity-indicator');
    expect(loading).toBeInTheDocument();
  });
  it('render data table', () => {
    const mockHandlePg = vi.fn();
    const mockOnClick = vi.fn();
    render(
      <TablePagination
        keyBody="idTest"
        pagination={page}
        handlePage={mockHandlePg}
        dataRaw={dataRaw}
        onClick={mockOnClick}
        dataMaping={dataMaping}
      />
    );
    const expectTextHeader = ['Date & Time', 'Module', 'Type'];
    const headElm = document.querySelectorAll('table thead tr th');
    headElm.forEach((th, index) => {
      expect(within(th).getByText(expectTextHeader[index])).toBeInTheDocument();
    });

    const expectTextBody = [
      ['28/03/2026', 'Parameter Maintenance', 'Update'],
      ['31/03/2026', 'News Feeds', 'Create'],
    ];

    const bodyElm = document.querySelectorAll('table tbody tr');
    bodyElm.forEach((tr, idxP) => {
      const tdBody = tr.querySelectorAll('td');

      tdBody.forEach((cell, idxChd) => {
        expect(
          within(cell).getByText(new RegExp(expectTextBody[idxP][idxChd]), 'i')
        ).toBeInTheDocument();
      });
      fireEvent.click(tr);
      expect(mockOnClick).toHaveBeenCalled();
    });
    const btnPg2 = screen.getByText('2');
    fireEvent.click(btnPg2);
    expect(mockHandlePg).toHaveBeenCalledWith(expect.anything(), 2);
  });
  it('render disabled click', () => {
    const mockHandlePg = vi.fn();
    const mockOnClick = vi.fn();
    render(
      <TablePagination
        keyBody="idTest"
        pagination={page}
        handlePage={mockHandlePg}
        dataRaw={dataRaw}
        onClick={mockOnClick}
        dataMaping={dataMaping}
        disabledClick={true}
      />
    );
    const clsPointer = document.querySelector('.pointer');
    expect(clsPointer).not.toBeInTheDocument();
    const bodyElm = document.querySelectorAll('table tbody tr');
    bodyElm.forEach((tr) => {
      fireEvent.click(tr);
      expect(mockOnClick).not.toHaveBeenCalled();
    });
  });
  it('trigger default funct onClick and handlePage', () => {
    render(
      <TablePagination
        keyBody="idTest"
        pagination={page}
        dataRaw={dataRaw}
        dataMaping={dataMaping}
      />
    );
    const bodyElm = document.querySelectorAll('table tbody tr');
    const btnPg2 = screen.getByText('2');

    expect(() => {
      bodyElm.forEach((tr) => fireEvent.click(tr));
      fireEvent.click(btnPg2);
    }).not.toThrow();
  });
});
