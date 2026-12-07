import { render, screen } from '@testing-library/react';
import CenterContainer from '@/components/CenterContainer';

describe('CenterContainer', () => {
  it('render children', () => {
    render(
      <CenterContainer data-testid="centerXY">
        <p>Child Content</p>
      </CenterContainer>
    );
    expect(screen.getByText('Child Content')).toBeInTheDocument();
    const elm = screen.getByTestId('centerXY');
    expect(elm).toHaveStyle({
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
    });
  });
  it('render with parameter center x', () => {
    render(
      <CenterContainer center="x" data-testid="centerX">
        <p>Child Content</p>
      </CenterContainer>
    );
    const elm = screen.getByTestId('centerX');
    expect(elm).toHaveStyle({
      display: 'flex',
      justifyContent: 'center',
    });
  });
  it('render with parameter center y', () => {
    render(
      <CenterContainer center="y" data-testid="centerY">
        <p>Child Content</p>
      </CenterContainer>
    );
    const elm = screen.getByTestId('centerY');
    expect(elm).toHaveStyle({
      display: 'flex',
      alignItems: 'center',
    });
  });
});
