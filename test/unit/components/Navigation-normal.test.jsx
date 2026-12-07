import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

import Navigation, {
  findAncestorsForPath,
  hasActiveChild,
} from '@/components/BaseLayout/Navigation/normal';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');

  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('perfect-scrollbar', () => {
  return {
    default: vi.fn().mockImplementation(() => ({
      destroy: vi.fn(),
    })),
  };
});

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

describe('findAncestorsForPath', () => {
  it('should return ancestors', () => {
    const result = findAncestorsForPath(menus, '/customer_management');
    expect(result).toEqual(['105df2d8-dfa9-494d-baf8-f00f307d2208']);
  });

  it('should return empty array when not found', () => {
    const result = findAncestorsForPath(menus, '/not-found');
    expect(result).toEqual([]);
  });
});

describe('hasActiveChild', () => {
  it('should return true when child active', () => {
    const result = hasActiveChild(menus[1].children, '/customer_management');
    expect(result).toBe(true);
  });

  it('should return false when activePath empty', () => {
    const result = hasActiveChild(menus[1].children, '');
    expect(result).toBe(false);
  });

  it('should return false when child not active', () => {
    const result = hasActiveChild(menus[1].children, '/other');
    expect(result).toBe(false);
  });
  it('should return true when nested child active', () => {
    const nestedMenu = [
      {
        label: 'Customer',
        path: '/customer',
        code: '105df2d8-dfa9-494d-baf8-f00f307d2208',
        children: [
          {
            code: '7d3dd206-a125-4f6e-be89-cfd93cd9620b',
            label: 'Customer Management',
            path: '/customer_management',
            children: [
              {
                code: 'CUSTOMER_PORTFOLIO',
                label: 'Customer Portfolio',
                path: '/customer_portfolio',
                children: [],
                showOnNav: true,
              },
            ],
            showOnNav: true,
          },
        ],
      },
    ];
    const result = hasActiveChild(nestedMenu[0].children, '/customer_portfolio');
    expect(result).toBe(true);
  });
});

describe('Navigation', () => {
  it('render menu items', () => {
    render(
      <MemoryRouter>
        <Navigation menus={menus} pathname="/" />
      </MemoryRouter>
    );

    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Customer')).toBeInTheDocument();
  });

  it('click single menu link', () => {
    render(
      <MemoryRouter>
        <Navigation menus={menus} pathname="/" />
      </MemoryRouter>
    );

    const dashboard = screen.getByText('Dashboard');

    fireEvent.click(dashboard);

    expect(dashboard.closest('a')).toHaveAttribute('href', '/');
  });

  it('toggle multi menu and navigate to first child', async () => {
    render(
      <MemoryRouter>
        <Navigation menus={menus} pathname="/" />
      </MemoryRouter>
    );

    const Customer = screen.getByText('Customer');

    fireEvent.click(Customer);

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/customer_management');
    });

    expect(screen.getByText('Customer Management')).toBeInTheDocument();
  });

  it('trigger keydown enter on multi menu', () => {
    render(
      <MemoryRouter>
        <Navigation menus={menus} pathname="/" />
      </MemoryRouter>
    );

    const Customer = screen.getByText('Customer').closest('a');

    fireEvent.keyDown(Customer, {
      key: 'Enter',
    });

    expect(mockNavigate).toHaveBeenCalledWith('/customer_management');
  });

  it('trigger keydown space on multi menu', () => {
    render(
      <MemoryRouter>
        <Navigation menus={menus} pathname="/" />
      </MemoryRouter>
    );

    const Customer = screen.getByText('Customer').closest('a');

    fireEvent.keyDown(Customer, {
      key: ' ',
    });

    expect(mockNavigate).toHaveBeenCalledWith('/customer_management');
  });

  it('render parent without visible child as single link', () => {
    render(
      <MemoryRouter>
        <Navigation menus={menus} pathname="/" />
      </MemoryRouter>
    );

    const hiddenParent = screen.getByText('Dashboard');

    expect(hiddenParent.closest('a')).toHaveAttribute('href', '/');
  });

  it('render active class', () => {
    render(
      <MemoryRouter>
        <Navigation menus={menus} pathname="/" />
      </MemoryRouter>
    );

    const activeLi = screen.getByText('Dashboard').closest('li');

    expect(activeLi).toHaveClass('active');
  });
  it('render parent menu as link if there is children with showOnNav is true', () => {
    const singleMenu = [
      {
        code: 'e7b1ffa4-02c7-46e4-a650-de13e0562bed',
        label: 'Report',
        path: '/report',
        children: [
          {
            children: [],
            code: '9e0c9acf-e0fd-4cf5-a71f-521e611eb5cd',
            label: 'Activity Logs',
            path: '/activity_logs',
            showOnNav: false,
          },
        ],
      },
    ];
    render(
      <MemoryRouter>
        <Navigation menus={singleMenu} pathname="/report" />
      </MemoryRouter>
    );

    const menuReport = screen.getByText('Report');
    const activeLi = menuReport.closest('li');
    expect(activeLi).toHaveClass('active');
    expect(screen.queryByText('Activity Logs')).not.toBeInTheDocument();
    const link = menuReport.closest('a');
    fireEvent.click(link);
  });
});
