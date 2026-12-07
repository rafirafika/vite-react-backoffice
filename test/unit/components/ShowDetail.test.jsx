import { render, within, waitFor, fireEvent, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ShowDetail from '@/components/ShowDetail';
import AcUnitIcon from '@mui/icons-material/AcUnit';

describe('ShowDetail', () => {
  it('render value string', () => {
    const data = [
      {
        label: 'Gender',
        value: 'Male',
        showLine: true,
        isLink: false,
      },
    ];
    render(<ShowDetail data={data} />);
    const elmValue = document.querySelector('.MuiTypography-subtitle1.wordBreakWord');
    expect(elmValue).toBeInTheDocument();
    expect(within(elmValue).getByText('Male')).toBeInTheDocument();
    expect(document.querySelector('hr.MuiDivider-root')).toBeInTheDocument();
  });
  it('render value link', () => {
    const data = [
      {
        label: 'URL Imag',
        value: 'www.tera.com',
        showLine: false,
        isLink: true,
      },
    ];
    render(
      <MemoryRouter>
        <ShowDetail data={data} />
      </MemoryRouter>
    );
    expect(document.querySelector('a[href="/www.tera.com"]')).toBeInTheDocument();
    expect(document.querySelector('hr.MuiDivider-root')).not.toBeInTheDocument();
  });
  it('render value node', () => {
    const data = [
      {
        label: 'Icon',
        value: <AcUnitIcon />,
      },
    ];
    render(<ShowDetail data={data} />);
    const elmvalue = document.querySelector('.MuiTypography-subtitle1.wordBreakWord');
    expect(elmvalue).not.toBeInTheDocument();
    const svg = document.querySelector('svg[data-testid="AcUnitIcon"]');
    expect(svg).toBeInTheDocument();
  });
  it('render loading', () => {
    const data = [
      {
        label: 'Name',
        value: 'Rona',
      },
    ];
    render(<ShowDetail data={data} loading={true} />);
    const loading = document.querySelector('.MuiSkeleton-root');
    expect(loading).toBeInTheDocument();
  });
  it('render empty string', () => {
    const data = [
      {
        label: 'Name',
        value: '',
      },
    ];
    render(<ShowDetail data={data} />);
    const elmValue = document.querySelector('.MuiTypography-subtitle1.wordBreakWord');
    expect(elmValue).toBeInTheDocument();
    expect(within(elmValue).getByText('-')).toBeInTheDocument();
  });
  it('render null value', () => {
    const data = [
      {
        label: 'Name',
        value: null,
      },
    ];
    render(<ShowDetail data={data} />);
    const elmvalue = document.querySelector('.MuiTypography-subtitle1.wordBreakWord');
    expect(elmvalue).not.toBeInTheDocument();
    expect(screen.getByText('-')).toBeInTheDocument();
  });
  it('render empty link', () => {
    const data = [
      {
        label: 'URL Imag',
        value: '',
        isLink: true,
      },
    ];
    render(
      <MemoryRouter>
        <ShowDetail data={data} />
      </MemoryRouter>
    );
    expect(document.querySelector('a')).not.toBeInTheDocument();
    expect(screen.getByText('-')).toBeInTheDocument();
  });
});
