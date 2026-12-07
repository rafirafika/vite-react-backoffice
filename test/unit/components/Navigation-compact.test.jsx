import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import CompactNavigation from '@/components/BaseLayout/Navigation/compact';

const menus = [
  {
    label: 'Dashboard',
    path: '/',
    code: 'MNU_DASHBOARD',
    children: [],
  },
  {
    label: 'Customer',
    path: '/customer',
    code: '105df2d8-dfa9-494d-baf8-f00f307d2208',
    children: [
      {
        code: '7d3dd206-a125-4f6e-be89-cfd93cd9620b',
        label: 'Customer Management',
        path: '/customer_management',
        children: [],
        showOnNav: true,
      },
    ],
  },
  {
    label: 'My Task',
    path: '/my_task',
    code: '200adcb9-190a-4fac-9cbe-428c3612a979',
    children: [
      {
        code: 'ea0adcb9-100a-4fac-9cbe-428c3612aaef',
        label: 'Approval Maintenance',
        path: '/approval_maintenance',
        children: [],
        showOnNav: true,
      },
      {
        code: '200adcb9-190a-4fac-9cbe-428c3612a980',
        label: 'Due Diligence Approval',
        path: '/due_diligence_approval',
        children: [],
        showOnNav: true,
      },
    ],
  },
];

describe('CompactNavigation', () => {
  it('render menu list', () => {
    render(
      <MemoryRouter>
        <CompactNavigation menus={menus} pathname={'/'} />
      </MemoryRouter>
    );
    const menuActive = document.querySelector('li.active');
    expect(menuActive).toBeInTheDocument();
    const iconCustMng = screen.getByTestId('ContactsIcon').closest('a');
    fireEvent.mouseEnter(iconCustMng);
    const nextMenu = screen.getByText('Customer Management');
    expect(nextMenu.closest('a')).toHaveAttribute('href', '/customer_management');
    const popover = document.querySelector('.MuiPaper-root');
    expect(popover).toBeInTheDocument();
    fireEvent.mouseLeave(popover, {
      relatedTarget: iconCustMng,
    });
  });
  it('trigger mouse leave in menu parent and child', () => {
    render(
      <MemoryRouter>
        <CompactNavigation menus={menus} pathname={'/'} />
      </MemoryRouter>
    );
    const menuActive = document.querySelector('li.active');
    expect(menuActive).toBeInTheDocument();
    const iconCustMng = screen.getByTestId('ContactsIcon').closest('a');
    const iconMyTask = screen.getByTestId('AssignmentIcon').closest('a');
    fireEvent.mouseEnter(iconCustMng);
    fireEvent.mouseLeave(iconCustMng, {
      relatedTarget: iconMyTask,
    });

    fireEvent.mouseEnter(iconMyTask);
    const apprvMtc = screen.getByText('Approval Maintenance').closest('a');
    fireEvent.mouseEnter(apprvMtc);
    fireEvent.mouseLeave(apprvMtc, {
      relatedTarget: document.body,
    });
  });
  it('trigger mouse leave in menu parent and child', () => {
    const singleMenu = [
      {
        label: 'Report',
        path: '/report',
        code: 'MNU_REPORT',
        children: [],
      },
    ];
    render(
      <MemoryRouter>
        <CompactNavigation menus={singleMenu} pathname={'/report'} />
      </MemoryRouter>
    );
    const Report = document.querySelector('a[href="/report"]');
    expect(Report.querySelector('svg')).not.toBeInTheDocument();
  });
});
