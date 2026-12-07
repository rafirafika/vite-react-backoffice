import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { getDecryptLogoComp, getDecryptMenu } from '@/utils/function';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { vi } from 'vitest';
import BaseLayout from '@/components/BaseLayout';
import authReducer, { logout } from '@/slices/Auth.slice.js';
import systemReducer from '@/slices/System.slice';

// mock module
vi.mock('@/utils/function.js', () => ({
  getDecryptMenu: vi.fn(),
  getDecryptLogoComp: vi.fn(),
  getParentPath: vi.fn(),
}));
vi.mock('@/slices/Auth.slice.js', async (importOriginal) => {
  const actual = await importOriginal();

  return {
    ...actual, //default export
    logout: vi.fn(), //override function
  };
});

const createMockStore = () =>
  configureStore({
    reducer: {
      system: () => ({
        isNavbarOpen: true,
      }),
      auth: () => ({
        user: { name: 'Admin' },
      }),
    },
  });

const TestPage = () => <div>Test Outlet Content</div>;
const renderWithProvider = (preloadedState) => {
  const store = configureStore({
    reducer: {
      system: systemReducer,
      auth: authReducer,
    },
    preloadedState,
  });

  const utils = render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/customer']}>
        <Routes>
          <Route path="/" element={<BaseLayout />}>
            <Route path="customer" element={<TestPage />} />
          </Route>
        </Routes>
      </MemoryRouter>
    </Provider>
  );

  return {
    store,
    ...utils,
  };
};

describe('BaseLayout', () => {
  beforeEach(() => {
    getDecryptLogoComp.mockReturnValue({
      logoTopBar: 'logo.png',
    });
    getDecryptMenu.mockReturnValue([
      {
        code: 'testing',
        homePage: false,
        level: 0,
        name: 'test hide menu',
        parentCode: '',
        path: '/testing',
        showOnNav: false,
      },
      {
        code: '105df2d8-dfa9-494d-baf8-f00f307d2208',
        homePage: false,
        level: 0,
        name: 'Customer',
        parentCode: '',
        path: '/customer',
        showOnNav: true,
      },

      {
        code: '7d3dd206-a125-4f6e-be89-cfd93cd9620b',
        create: true,
        delete: true,
        homePage: false,
        level: 1,
        name: 'Customer Management',
        parentCode: '105df2d8-dfa9-494d-baf8-f00f307d2208',
        path: '/customer_management',
        read: true,
        showOnNav: true,
        update: true,
      },
      {
        code: '7d3dd206-a125-4f6e-be89-cfd93cd962bb',
        create: true,
        delete: true,
        homePage: false,
        level: 2,
        name: 'Customer Portfolio',
        parentCode: '7d3dd206-a125-4f6e-be89-cfd93cd9620b',
        path: '/customer_Portfolio',
        read: true,
        showOnNav: true,
        update: true,
      },
      {
        code: '3da9fad7-f20e-4495-9387-1af5686deaf0',
        name: 'Marketing',
        level: 0,
        parentCode: '',
        path: '/marketing',
        homePage: false,
        showOnNav: true,
      },
      {
        code: 'c474754c-6388-4964-9c4c-2481bdc124f3',
        name: 'Page Background Configuration',
        level: 1,
        parentCode: '3da9fad7-f20e-4495-9387-1af5686deaf0',
        path: '/page_background_configuration',
        homePage: false,
        showOnNav: true,
        create: true,
        read: true,
        update: true,
        delete: true,
      },
      {
        code: '376f386e-1595-49f7-8246-870541047ba8',
        name: 'Campaign',
        level: 1,
        parentCode: '3da9fad7-f20e-4495-9387-1af5686deaf0',
        path: '/campaign',
        homePage: false,
        showOnNav: true,
        create: true,
        read: true,
        update: true,
        delete: true,
      },
    ]);
  });

  it('should render outlet content', () => {
    renderWithProvider();
    expect(screen.getByText('Test Outlet Content')).toBeInTheDocument();
  });

  it('should render parent and child menu from getDecryptMenu', () => {
    renderWithProvider();
    expect(screen.getAllByText('Customer')).not.toHaveLength(0);
    expect(screen.getAllByText('Customer Management')).not.toHaveLength(0);
    expect(screen.getAllByText('Customer Portfolio')).not.toHaveLength(0);
    expect(screen.getAllByText('Marketing')).not.toHaveLength(0);
    expect(screen.getAllByText('Campaign')).not.toHaveLength(0);
    expect(screen.getAllByText('Page Background Configuration')).not.toHaveLength(0);
    expect(screen.queryByText('test hide menu')).not.toBeInTheDocument();

    //make sure sorting A-Z is working
    const sorting = screen.getAllByText(/Campaign|Page Background Configuration/);
    expect(sorting[0]).toHaveTextContent('Campaign');
    expect(sorting[1]).toHaveTextContent('Page Background Configuration');
  });
  it('[TopBar] should render logout confirmation after click logout', async () => {
    renderWithProvider();
    const btnLogout = screen.getByTestId('btn-logout-topbar');
    fireEvent.click(btnLogout);
    expect(screen.getByText(/are you sure you want to log out/i)).toBeInTheDocument();
    const btnYes = screen.getByRole('button', { name: /Yes/i });
    fireEvent.click(btnYes);
    await Promise.resolve();
    expect(logout).toHaveBeenCalled();
  });
  it('[NavBar] should render logout confirmation after click logout', async () => {
    renderWithProvider();
    const btnLogout = screen.getByTestId('btn-logout-navbar');
    fireEvent.click(btnLogout);
    expect(screen.getByText(/are you sure you want to log out/i)).toBeInTheDocument();
    const btnYes = screen.getByRole('button', { name: /Yes/i });
    fireEvent.click(btnYes);
    await Promise.resolve();
    expect(logout).toHaveBeenCalled();
  });
  it('should show and hide screen menu mobile version', async () => {
    renderWithProvider();
    const btn = screen.getByTestId('mobile-menu-btn');
    fireEvent.click(btn);
    expect(screen.getByRole('presentation')).toBeInTheDocument();
    const backdrop = document.querySelector('.MuiBackdrop-root');
    fireEvent.click(backdrop);
    await waitFor(() => {
      expect(screen.queryByRole('presentation')).not.toBeInTheDocument();
    });
  });

  it('should show and hide left menu when click toggle control menu', async () => {
    const { store } = renderWithProvider({
      system: { isNavbarOpen: true },
      auth: { user: { name: 'Admin' } },
    });

    //initial width (open)
    let drawer = document.querySelector('.MuiDrawer-root .MuiPaper-root');
    expect(globalThis.window.getComputedStyle(drawer).width).toBe('16rem');

    //click toggle button
    const icon = screen.getByTestId('ChevronLeftIcon');
    const button = icon.closest('button');
    fireEvent.click(button);

    //make sure redux changes
    await waitFor(() => {
      expect(store.getState().system.isNavbarOpen).toBe(false);
    });

    //make sure UI changes
    await waitFor(() => {
      drawer = document.querySelector('.MuiDrawer-root .MuiPaper-root');
      expect(globalThis.window.getComputedStyle(drawer).width).toBe('4.375rem');
    });
  });
});
