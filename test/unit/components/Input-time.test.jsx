import { render, fireEvent, screen } from '@testing-library/react';
import { expect, vi } from 'vitest';
import InputTime from '@/components/Input/input-time';

describe('InputTime', () => {
  it('render default parameters and input invalid value', () => {
    render(<InputTime />);
    const input = document.querySelector('input:not([name])');
    expect(input).toBeInTheDocument();
    fireEvent.change(input, { target: { value: '2' } });
    fireEvent.blur(input);
  });
  it('render loading', () => {
    render(<InputTime loading={true} />);
    const loading = document.querySelector('.MuiSkeleton-root');
    expect(loading).toBeInTheDocument();
  });
  it('render background white', () => {
    render(<InputTime bgWhite={true} id="trxTime" />);
    const input = document.querySelector('.MuiPickersInputBase-root');
    expect(globalThis.getComputedStyle(input).backgroundColor).toBe('rgb(255, 255, 255)');
  });
  it('trigger mock onChange', () => {
    const mockOnChage = vi.fn();
    render(<InputTime name="trxTime" id="trxTime" onChange={mockOnChage} />);
    const input = document.querySelector('input:not([name])');
    fireEvent.change(input, { target: { value: '12:30' } });
    expect(mockOnChage).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'trxTime',
        id: 'trxTime',
        string: '12:30',
      })
    );
  });
});
