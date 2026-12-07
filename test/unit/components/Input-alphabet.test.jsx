import { render, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import EditIcon from '@mui/icons-material/Edit';
import PersonIcon from '@mui/icons-material/Person';
import InputAlphabet from '@/components/Input/input-alphabet';

describe('InputAlphabet', () => {
  it('render default parameters and change invalid value', () => {
    render(<InputAlphabet />);
    const input = document.querySelector('input:not([name])');
    expect(input).toBeInTheDocument();
    fireEvent.change(input, { target: { value: 'input 6 number' } });
    fireEvent.blur(input);
  });
  it('trigger default onChange with valid value', () => {
    render(<InputAlphabet name="inputAlpha" />);
    const input = document.querySelector('input[name="inputAlpha"]');
    expect(input).toBeInTheDocument();
    fireEvent.change(input, { target: { value: 'onlyAlphabet' } });
  });
  it('render loading', () => {
    render(<InputAlphabet loading={true} />);
    const loading = document.querySelector('.MuiSkeleton-root');
    expect(loading).toBeInTheDocument();
  });
  it('render background white, maxLength, startAdornment ', () => {
    render(
      <InputAlphabet
        bgWhite={true}
        maxLength={10}
        id="inputAlphaComp"
        startAdornment={<PersonIcon />}
      />
    );
    const input = document.querySelector('.MuiInputBase-root');
    expect(globalThis.getComputedStyle(input).backgroundColor).toBe('rgb(255, 255, 255)');
    const inputArea = document.querySelector('input#inputAlphaComp');
    expect(inputArea).toHaveAttribute('maxlength', '10');
    const icon = document.querySelector('.MuiSvgIcon-root[data-testid="PersonIcon"]');
    expect(icon).toBeInTheDocument();
  });
  it('trigger onchange in clear button', () => {
    const mockOnChange = vi.fn();
    render(<InputAlphabet name="description" value="test data" onChange={mockOnChange} />);
    const btnClear = document.querySelector('button.clear-btn');
    expect(globalThis.getComputedStyle(btnClear).marginRight).toBe('0px');
    fireEvent.click(btnClear);
    expect(mockOnChange).toHaveBeenCalledWith({
      name: 'description',
      value: '',
    });
  });
  it('render endAdornment and button clear', () => {
    render(<InputAlphabet name="description" value="test data" endAdornment={<EditIcon />} />);
    const iconEnd = document.querySelector('.MuiSvgIcon-root[data-testid="EditIcon"]');
    expect(iconEnd).toBeInTheDocument();
    const btnClear = document.querySelector('button.clear-btn');
    expect(globalThis.getComputedStyle(btnClear).marginRight).toBe('0.625rem');
  });
});
