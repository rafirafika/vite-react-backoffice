import { render, screen } from '@testing-library/react';
import PageLoader from '@/components/PageLoader';

describe('PageLoader', () => {
  it('render text loading', () => {
    render(<PageLoader open={true} loadingText="data saving" />);
    const elm = document.querySelector('.MuiBackdrop-root');
    expect(elm).toBeInTheDocument();
    expect(screen.getByText('data saving')).toBeInTheDocument();
  });
});
