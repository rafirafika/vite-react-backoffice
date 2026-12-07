import { render, screen, within } from '@testing-library/react';
import { expect } from 'vitest';
import RenderInfo from '@/components/RenderInfo';
import AcUnitIcon from '@mui/icons-material/AcUnit';
describe('RenderInfo', () => {
  it('render component with param value string', () => {
    render(<RenderInfo label="Gender" value="Male" />);
    const elmValue = document.querySelector('.MuiTypography-subtitle1.wordBreakWord');
    expect(elmValue).toBeInTheDocument();
    expect(within(elmValue).getByText('Male')).toBeInTheDocument();
  });
  it('render component with param value empty string', () => {
    render(<RenderInfo label="Gender" value="" />);
    const elmValue = document.querySelector('.MuiTypography-subtitle1.wordBreakWord');
    expect(elmValue).toBeInTheDocument();
    expect(within(elmValue).getByText('-')).toBeInTheDocument();
  });
  it('render component with param value non string', () => {
    render(<RenderInfo label="Gender" value={<AcUnitIcon />} />);
    const elmvalue = document.querySelector('.MuiTypography-subtitle1.wordBreakWord');
    expect(elmvalue).not.toBeInTheDocument();
    const svg = document.querySelector('svg[data-testid="AcUnitIcon"]');
    expect(svg).toBeInTheDocument();
  });
  it('render component with param value null', () => {
    render(<RenderInfo label="Gender" value={null} />);
    const elmvalue = document.querySelector('.MuiTypography-subtitle1.wordBreakWord');
    expect(elmvalue).not.toBeInTheDocument();
    expect(screen.getByText('-')).toBeInTheDocument();
  });
  it('render loading', () => {
    render(<RenderInfo loading={true} />);
    const loading = document.querySelector('.MuiSkeleton-root');
    expect(loading).toBeInTheDocument();
  });
});
