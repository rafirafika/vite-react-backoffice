import { fireEvent, render, screen, within } from '@testing-library/react';
import { c_date12time, ucfirst } from '@/utils/function';
import { expect, vi } from 'vitest';
import TableCollapsePagination from '@/components/TableCollapsePagination';
import CollapseRow from '@/components/TableCollapsePagination/collapse-row';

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
    customValue: (row) => c_date12time(row.createdDate),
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
    customValue: (row) => ucfirst(row?.type),
  },
];

describe('TableCollapsePagination', () => {
  it('render default parameters', () => {
    render(<TableCollapsePagination />);
    const rowCell = document.querySelector('tbody tr td');
    expect(within(rowCell).getByText('No data found')).toBeInTheDocument();
  });
  it('render loading', () => {
    render(<TableCollapsePagination loading={true} />);
    const loading = screen.getByTestId('rai-activity-indicator');
    expect(loading).toBeInTheDocument();
  });
  it('render data table', () => {
    const mockHandlePg = vi.fn();
    render(
      <TableCollapsePagination
        keyBody="idTest"
        pagination={page}
        handlePage={mockHandlePg}
        dataRaw={dataRaw}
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
    });
    const btnPg2 = screen.getByText('2');
    fireEvent.click(btnPg2);
    expect(mockHandlePg).toHaveBeenCalledWith(expect.anything(), 2);
  });
  it('render disabled click', () => {
    const mockHandlePg = vi.fn();
    const mockOnClick = vi.fn();
    render(
      <TableCollapsePagination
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
      <TableCollapsePagination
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

const dataRaw2 = [
  {
    id: '123222',
    agentCode: 'R020229',
    agentName: 'WAN NORASI',
    currentValue: '2000',
    fundCd: 'KIDIF',
    nav: '0.8590',
    fund: {
      name: 'KAF Islamic Dividend Income Fund',
    },
    data: [
      {
        id: '766',
        agentCode: 'R000060',
        agentName: 'KAF EFUND ONLINE',
        currentValue: '19177',
        fundCd: 'KIDIF',
        nav: '0.8590',
        fund: {
          name: 'KAF Islamic Dividend Income Fund',
        },
      },
    ],
  },
  {
    id: '125566',
    agentCode: 'R000060',
    agentName: 'KAF EFUND ONLINE',
    currentValue: '7262.01',
    fundCd: 'KMF',
    nav: '0.5638',
    fund: {
      name: 'KAF Millennium Fund',
    },
    data: [
      {
        id: '987667',
        agentCode: 'R020625',
        agentName: 'MOHAMMED N',
        currentValue: '26500',
        fundCd: 'KMF',
        nav: '0.5638',
        fund: {
          name: 'KAF Millennium Fund',
        },
      },
      {
        id: '456dhgfdg',
        agentCode: 'R020229',
        agentName: 'WAN NORASI',
        currentValue: '3000',
        fundCd: 'KMF',
        nav: '0.5638',
        fund: {
          name: 'KAF Millennium Fund',
        },
      },
      {
        id: '874534',
        agentCode: 'R000000',
        agentName: 'KAF INVEST',
        currentValue: '2000',
        fundCd: 'KMF',
        nav: '0.5638',
        fund: {
          name: 'KAF Millennium Fund',
        },
      },
    ],
  },
  {
    id: 'hjg5554',
    agentCode: 'R000060',
    agentName: 'KAF EFUND ONLINE',
    currentValue: '7279.12',
    fundCd: 'KICF',
    nav: '0.5638',
    fund: {
      name: 'KAF iCash Fund',
    },
  },
];
const dataMaping2 = [
  {
    label: 'Fund Name',
    key: 'fundName',
    width: 250,
    hideInChild: true,
    customValue: (row) => row?.fund?.name,
  },
  {
    label: 'Agent',
    key: 'agent',
    width: 200,
    hAlign: 'center',
    bAlign: 'center',
    customValue: (row) => `${row.agentCode} - ${row.agentName}`,
  },
  {
    label: 'Last Nav',
    key: 'nav',
    hAlign: 'center',
    bAlign: 'center',
  },
  {
    label: 'Investment',
    key: 'currentValue',
    hAlign: 'center',
    bAlign: 'center',
  },
];
describe('CollapseRow', () => {
  it.each(dataRaw2.map((row, indexRow) => ({ row, indexRow })))(
    'trigger collapse row data $indexRow',
    ({ row, indexRow }) => {
      const { container } = render(
        <CollapseRow
          row={row}
          keyBody={'id'}
          indexRow={indexRow}
          childName={'data'}
          dataMaping={dataMaping2}
          key={row['id'] || indexRow}
        />
      );
      const btnCollapse = container.querySelector(
        'button:has([data-testid="KeyboardArrowDownIcon"])'
      );
      if (btnCollapse) {
        fireEvent.click(btnCollapse);
        const childTr = container.querySelectorAll('[data-testid="row-child"]');
        expect(childTr).toHaveLength(row.data.length);
      }
    }
  );
});
