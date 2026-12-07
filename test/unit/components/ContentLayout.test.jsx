import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { render, screen, within } from '@testing-library/react';
import { getDecryptMenu } from '@/utils/function';
import { afterEach, vi } from 'vitest';
import { Provider } from 'react-redux';
import store from '@/stores';
import ContentLayout from '@/components/ContentLayout';

const renderWithProvider = (PageElm) => {
  const { path, initPath, page } = PageElm;
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[initPath]}>
        <Routes>
          <Route path="/">
            <Route path={path} element={page} />
          </Route>
        </Routes>
      </MemoryRouter>
    </Provider>
  );
};

// mock module
vi.mock('@/utils/function.js', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    getDecryptMenu: vi.fn(),
  };
});

describe('ContentLayout', () => {
  beforeEach(() => {
    getDecryptMenu.mockReturnValue([
      {
        code: 'e7b1ffa4-02c7-46e4-a650-343434343423',
        homePage: false,
        level: 0,
        name: 'Dashboard',
        parentCode: '',
        path: '/dashboard',
        showOnNav: true,
      },
      {
        code: 'e7b1ffa4-02c7-46e4-a650-de13e0562bed',
        homePage: false,
        level: 0,
        name: 'Report',
        parentCode: '',
        path: '/report',
        showOnNav: true,
      },
      {
        code: 'aede11c7-e377-43f8-8e79-de15b521da64',
        create: true,
        delete: true,
        homePage: false,
        level: 1,
        name: 'Referral',
        parentCode: 'e7b1ffa4-02c7-46e4-a650-de13e0562bed',
        path: '/referral',
        read: true,
        showOnNav: true,
        update: true,
      },
      {
        code: 'e679cf2d-2f87-49d0-9c58-a7f1e8bfa028',
        homePage: false,
        level: 0,
        name: 'Maintenance',
        parentCode: '',
        path: '/maintenance',
        showOnNav: true,
      },
      {
        code: 'f874725c-6344-4964-1a4c-54e1bdc1244d',
        create: true,
        delete: true,
        homePage: false,
        level: 1,
        name: 'Bank Management',
        parentCode: 'e679cf2d-2f87-49d0-9c58-a7f1e8bfa028',
        path: '/bank_management',
        read: true,
        showOnNav: true,
        update: true,
      },
      {
        code: '55ab9419-3472-453d-b03a-dd08bfeafbdb',
        create: true,
        delete: true,
        homePage: false,
        level: 1,
        name: 'Parameter Maintenance',
        parentCode: 'e679cf2d-2f87-49d0-9c58-a7f1e8bfa028',
        path: '/parameter_maintenance',
        read: true,
        showOnNav: true,
        update: true,
      },
    ]);
  });
  afterEach(() => {
    vi.clearAllMocks();
  });
  it('render component with url that doesnt exist in data menu', () => {
    const otherBreadCrumb = [<p key="Portfolio">Portfolio</p>];
    getDecryptMenu.mockReturnValue([]);
    const PageElm = {
      page: (
        <ContentLayout otherBreadCrumb={otherBreadCrumb} defaultTitle="Generate Portfolio">
          <p>this is content generate portfolio</p>
        </ContentLayout>
      ),
      path: 'gen_portfolio',
      initPath: '/gen_portfolio',
    };
    renderWithProvider(PageElm);

    const elmh5 = document.querySelector('h5');
    expect(within(elmh5).getByText('Generate Portfolio')).toBeInTheDocument();
    expect(screen.getByText('this is content generate portfolio')).toBeInTheDocument();

    const elmI = document.querySelector('li p');
    expect(within(elmI).getByText('Portfolio')).toBeInTheDocument();
  });
  it('render component with url 1 path segment', () => {
    const otherBreadCrumb = [<p key="generate">Generate</p>];
    const PageElm = {
      page: (
        <ContentLayout otherBreadCrumb={otherBreadCrumb}>
          <p>this is content generate referral report </p>
        </ContentLayout>
      ),
      path: 'referral',
      initPath: '/referral',
    };
    renderWithProvider(PageElm);

    const elmh5 = document.querySelector('h5');
    expect(within(elmh5).getByText('Referral')).toBeInTheDocument();
    expect(screen.getByText('this is content generate referral report')).toBeInTheDocument();

    const elmI = document.querySelector('li p');
    expect(within(elmI).getByText('Generate')).toBeInTheDocument();
  });

  const caseMenu = [
    {
      page: 'this is content edit bank management',
      path: 'bank_management/edit',
      initPath: '/bank_management/edit',
      title: 'Edit',
    },
    {
      page: 'this is content create bank management',
      path: 'bank_management/create',
      initPath: '/bank_management/create',
      title: 'Create',
    },
    {
      page: 'this is content detail bank management',
      path: 'bank_management/show',
      initPath: '/bank_management/show',
      title: 'Detail',
    },
  ];

  it.each(caseMenu)(
    'render component with url 2 path segment, last path $title',
    async ({ page, path, initPath, title }) => {
      const PageElm = {
        page: (
          <ContentLayout>
            <p>{page}</p>
          </ContentLayout>
        ),
        path: path,
        initPath: initPath,
      };

      renderWithProvider(PageElm);
      const elmh5 = document.querySelector('h5');
      expect(within(elmh5).getByText(`${title} Bank Management`)).toBeInTheDocument();
      expect(screen.getByText(page)).toBeInTheDocument();

      const breadcrumb = document.querySelectorAll('li h6');
      const found = Array.from(breadcrumb).find((el) => within(el).queryByText(title));
      expect(found).toBeTruthy();
    }
  );
  it('render component with url 3 path segment', () => {
    const PageElm = {
      page: (
        <ContentLayout>
          <p>this is content parameter create marital</p>
        </ContentLayout>
      ),
      path: 'parameter_maintenance/marital_status/create',
      initPath: '/parameter_maintenance/marital_status/create',
    };

    renderWithProvider(PageElm);
    const elmh5 = document.querySelector('h5');
    expect(within(elmh5).getByText('Create Parameter Maintenance')).toBeInTheDocument();
    expect(screen.getByText('this is content parameter create marital')).toBeInTheDocument();

    const breadcrumb = document.querySelectorAll('li h6');
    const found = Array.from(breadcrumb).find((el) => within(el).queryByText('Create'));
    expect(found).not.toBeTruthy();
  });
  it('render component without parent menu', () => {
    const otherBreadCrumb = [<p key="Home">Home</p>];
    const PageElm = {
      page: (
        <ContentLayout otherBreadCrumb={otherBreadCrumb}>
          <p>this is content dashboard</p>
        </ContentLayout>
      ),
      path: 'dashboard',
      initPath: '/dashboard',
    };
    renderWithProvider(PageElm);
    const elmh5 = document.querySelector('h5');
    expect(within(elmh5).getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('this is content dashboard')).toBeInTheDocument();

    const elmI = document.querySelector('li p');
    expect(within(elmI).getByText('Home')).toBeInTheDocument();
  });
});
