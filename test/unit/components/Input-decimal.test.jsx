import { render, fireEvent } from '@testing-library/react';
import { expect, vi } from 'vitest';
import InputDecimal, { NumericFormatCustom } from '@/components/Input/input-decimal';
import EditIcon from '@mui/icons-material/Edit';
import userEvent from '@testing-library/user-event';
import PersonIcon from '@mui/icons-material/Person';

describe('NumericFormatCustom', () => {
  it('trigger default onchange', async () => {
    render(<NumericFormatCustom name="age" />);
    const input = document.querySelector('input');
    fireEvent.change(input, { target: { value: '34' } });
    expect(input).toHaveValue('34');
  });
});
describe('InputDecimal', () => {
  it('render default parameters', () => {
    render(<InputDecimal />);
    const input = document.querySelector('input:not([name])');
    expect(input).toBeInTheDocument();
    fireEvent.change(input, { target: { value: '34' } });
    fireEvent.blur(input);
  });

  it('render loading', () => {
    render(<InputDecimal loading={true} />);
    const loading = document.querySelector('.MuiSkeleton-root');
    expect(loading).toBeInTheDocument();
  });
  it('render background white, startAdornment ', () => {
    render(<InputDecimal bgWhite={true} id="inputDecimal" startAdornment={<PersonIcon />} />);
    const input = document.querySelector('.MuiInputBase-root');
    expect(globalThis.getComputedStyle(input).backgroundColor).toBe('rgb(255, 255, 255)');
    const icon = document.querySelector('.MuiSvgIcon-root[data-testid="PersonIcon"]');
    expect(icon).toBeInTheDocument();
  });
  it('trigger onchange in clear button', () => {
    const mockOnChange = vi.fn();
    render(<InputDecimal name="age" value="33" onChange={mockOnChange} />);
    const btnClear = document.querySelector('button.clear-btn');
    expect(globalThis.getComputedStyle(btnClear).marginRight).toBe('0px');
    fireEvent.click(btnClear);
    expect(mockOnChange).toHaveBeenCalledWith({
      name: 'age',
      value: '',
    });
  });
  it('render endAdornment and button clear', () => {
    render(<InputDecimal name="age" value="13" endAdornment={<EditIcon />} />);
    const iconEnd = document.querySelector('.MuiSvgIcon-root[data-testid="EditIcon"]');
    expect(iconEnd).toBeInTheDocument();
    const btnClear = document.querySelector('button.clear-btn');
    expect(globalThis.getComputedStyle(btnClear).marginRight).toBe('0.625rem');
  });
  it('trigger isAllowed define max length', async () => {
    const mockOnChange = vi.fn();
    render(<InputDecimal name="age" value="" onChange={mockOnChange} maxLength={1} />);
    const input = document.querySelector('input[id="age"]');
    const user = userEvent.setup();
    await user.type(input, '34');
    await user.tab();
    expect(mockOnChange).toHaveBeenCalled(
      expect.objectContaining({
        name: 'age',
        value: '3',
      })
    );
  });
});
