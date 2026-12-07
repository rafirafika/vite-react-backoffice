import { render, screen } from '@testing-library/react';
import TextCurrency from '@/components/TextCurrency/TextCurrency';

describe('TextCurrency', () => {
  it('render text format currency', () => {
    render(<TextCurrency value={10000} prefix="RM " suffix="/day" decimalScale={4} />);
    expect(screen.getByText('RM 10,000/day')).toBeInTheDocument();
  });
});
