import { render } from '@testing-library/react';
import Loader from '@/components/Loader';

describe('Loader', () => {
  it('render default parameters', () => {
    render(<Loader />);
    const input = document.querySelector('.rai-container.rai-dots');
    expect(input).toBeInTheDocument();
  });
  it('render type parameter', () => {
    render(<Loader type="levels" />);
    const input = document.querySelector('.rai-container.rai-levels');
    expect(input).toBeInTheDocument();
  });
});
