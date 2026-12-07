import { render, fireEvent } from '@testing-library/react';
import { expect, vi } from 'vitest';
import EditIcon from '@mui/icons-material/Edit';
import PersonIcon from '@mui/icons-material/Person';
import InputNumber from '@/components/Input/input-number';

describe('InputNumber', () => {
  it('render default parameters', () => {
    render(<InputNumber />);
    const input = document.querySelector('input:not([name])');
    expect(input).toBeInTheDocument();
    fireEvent.change(input, { target: { value: '6' } });
    fireEvent.blur(input);
  });
  it('trigger onChange with invalid value', () => {
    const mockOnChage = vi.fn();
    render(<InputNumber name="age" onChange={mockOnChage} />);
    const input = document.querySelector('input[name="age"]');
    fireEvent.change(input, { target: { value: '1onlynumber2' } });
    expect(mockOnChage).not.toHaveBeenCalled();
  });
  it('render loading', () => {
    render(<InputNumber loading={true} />);
    const loading = document.querySelector('.MuiSkeleton-root');
    expect(loading).toBeInTheDocument();
  });
  it('render background white, maxLength, startAdornment ', () => {
    render(<InputNumber bgWhite={true} maxLength={2} id="age" startAdornment={<PersonIcon />} />);
    const input = document.querySelector('.MuiInputBase-root');
    expect(globalThis.getComputedStyle(input).backgroundColor).toBe('rgb(255, 255, 255)');
    const inputArea = document.querySelector('input#age');
    expect(inputArea).toHaveAttribute('maxlength', '2');
    const icon = document.querySelector('.MuiSvgIcon-root[data-testid="PersonIcon"]');
    expect(icon).toBeInTheDocument();
  });
  it('trigger onchange in clear button', () => {
    const mockOnChange = vi.fn();
    render(<InputNumber name="age" value="2" onChange={mockOnChange} />);
    const btnClear = document.querySelector('button.clear-btn');
    expect(globalThis.getComputedStyle(btnClear).marginRight).toBe('0px');
    fireEvent.click(btnClear);
    expect(mockOnChange).toHaveBeenCalledWith({
      name: 'age',
      value: '',
    });
  });
  it('render endAdornment and button clear', () => {
    render(<InputNumber name="age" value="1" endAdornment={<EditIcon />} />);
    const iconEnd = document.querySelector('.MuiSvgIcon-root[data-testid="EditIcon"]');
    expect(iconEnd).toBeInTheDocument();
    const btnClear = document.querySelector('button.clear-btn');
    expect(globalThis.getComputedStyle(btnClear).marginRight).toBe('0.625rem');
  });
});
