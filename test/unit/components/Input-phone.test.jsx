import { render, fireEvent } from '@testing-library/react';
import { expect, vi } from 'vitest';
import EditIcon from '@mui/icons-material/Edit';
import PersonIcon from '@mui/icons-material/Person';
import InputPhone from '@/components/Input/input-phone';
describe('InputPhone', () => {
  it('render default parameters with invalid value', () => {
    render(<InputPhone />);
    const input = document.querySelector('input:not([name])');
    expect(input).toBeInTheDocument();
    fireEvent.change(input, { target: { value: '123-765-' } });
    fireEvent.blur(input);
  });
  it('render default parameters with valid value', () => {
    render(<InputPhone />);
    const input = document.querySelector('input:not([name])');
    expect(input).toBeInTheDocument();
    fireEvent.change(input, { target: { value: '123-765' } });
    fireEvent.blur(input);
  });
  it('trigger onChange and onBlur with invalid value', () => {
    const mockOnChage = vi.fn();
    const mockOnBlur = vi.fn();
    render(<InputPhone name="mobileNo" onChange={mockOnChage} onBlur={mockOnBlur} />);
    const input = document.querySelector('input[name="mobileNo"]');
    fireEvent.change(input, { target: { value: '123-456-' } });
    expect(mockOnChage).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'mobileNo',
        value: '123-456-',
      })
    );
    fireEvent.blur(input);
    expect(mockOnBlur).toHaveBeenCalledWith({
      id: 'mobileNo',
      name: 'mobileNo',
      value: '123-456',
    });
  });
  it('trigger onChange failed when input invalid value', () => {
    const mockOnChage = vi.fn();
    render(<InputPhone name="mobileNo" onChange={mockOnChage} />);
    const input = document.querySelector('input[name="mobileNo"]');
    fireEvent.change(input, { target: { value: '-123-456--' } });
    expect(mockOnChage).not.toHaveBeenCalled();
  });
  it('render loading', () => {
    render(<InputPhone loading={true} />);
    const loading = document.querySelector('.MuiSkeleton-root');
    expect(loading).toBeInTheDocument();
  });
  it('render background white, maxLength, startAdornment ', () => {
    render(
      <InputPhone bgWhite={true} maxLength={10} id="mobileNo" startAdornment={<PersonIcon />} />
    );
    const input = document.querySelector('.MuiInputBase-root');
    expect(globalThis.getComputedStyle(input).backgroundColor).toBe('rgb(255, 255, 255)');
    const inputArea = document.querySelector('input#mobileNo');
    expect(inputArea).toHaveAttribute('maxlength', '10');
    const icon = document.querySelector('.MuiSvgIcon-root[data-testid="PersonIcon"]');
    expect(icon).toBeInTheDocument();
  });
  it('trigger onchange in clear button', () => {
    const mockOnChange = vi.fn();
    render(<InputPhone name="mobileNo" value="123-765" onChange={mockOnChange} />);
    const btnClear = document.querySelector('button.clear-btn');
    expect(globalThis.getComputedStyle(btnClear).marginRight).toBe('0px');
    fireEvent.click(btnClear);
    expect(mockOnChange).toHaveBeenCalledWith({
      name: 'mobileNo',
      value: '',
    });
  });
  it('render endAdornment and button clear', () => {
    render(<InputPhone name="mobileNo" value="123-765" endAdornment={<EditIcon />} />);
    const iconEnd = document.querySelector('.MuiSvgIcon-root[data-testid="EditIcon"]');
    expect(iconEnd).toBeInTheDocument();
    const btnClear = document.querySelector('button.clear-btn');
    expect(globalThis.getComputedStyle(btnClear).marginRight).toBe('0.625rem');
  });
});
