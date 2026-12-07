import { render, screen } from '@testing-library/react';
import AppBarLayout from '@/components/AppBarLayout';

describe('AppBarLayout', () => {
  it('should render header text', () => {
    render(
      <AppBarLayout header="Header AppBar">
        <div>Content</div>
      </AppBarLayout>
    );
    expect(screen.getByText('Header AppBar')).toBeInTheDocument();
  });

  it('should render children content', () => {
    render(
      <AppBarLayout header="Header">
        <div>Test Content</div>
      </AppBarLayout>
    );

    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });
});
