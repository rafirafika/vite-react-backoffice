import { render, fireEvent, screen } from '@testing-library/react';
import { vi } from 'vitest';
import EditIcon from '@mui/icons-material/Edit';
import PersonIcon from '@mui/icons-material/Person';
import InputAlphaNum from '@/components/Input/input-alphanum';

describe('InputAlphaNum', () => {
  it('render default parameters and change invalid value', () => {
    render(<InputAlphaNum value="@random %text" />);
    const input = document.querySelector('input[value="randomtext"]');
    expect(input).toBeInTheDocument();
    fireEvent.change(input, { target: { value: 'input space here' } });
    fireEvent.blur(input);
  });
  it('trigger default onChange with valid value', () => {
    render(<InputAlphaNum name="inputAlphanum" />);
    const input = document.querySelector('input[name="inputAlphanum"]');
    expect(input).toBeInTheDocument();
    fireEvent.change(input, { target: { value: 'onlyAlphabet' } });
  });
  it('render loading', () => {
    render(<InputAlphaNum loading={true} />);
    const loading = document.querySelector('.MuiSkeleton-root');
    expect(loading).toBeInTheDocument();
  });
  it('render background white, maxLength, startAdornment ', () => {
    render(
      <InputAlphaNum
        bgWhite={true}
        maxLength={10}
        id="inputAlphaNumComp"
        startAdornment={<PersonIcon />}
      />
    );
    const input = document.querySelector('.MuiInputBase-root');
    expect(globalThis.getComputedStyle(input).backgroundColor).toBe('rgb(255, 255, 255)');
    const inputArea = document.querySelector('input#inputAlphaNumComp');
    expect(inputArea).toHaveAttribute('maxlength', '10');
    const icon = document.querySelector('.MuiSvgIcon-root[data-testid="PersonIcon"]');
    expect(icon).toBeInTheDocument();
  });
  it('trigger onchange in clear button', () => {
    const mockOnChange = vi.fn();
    render(<InputAlphaNum name="description" value="testdata" onChange={mockOnChange} />);
    const btnClear = document.querySelector('button.clear-btn');
    expect(globalThis.getComputedStyle(btnClear).marginRight).toBe('0px');
    fireEvent.click(btnClear);
    expect(mockOnChange).toHaveBeenCalledWith({
      name: 'description',
      value: '',
    });
  });
  it('render endAdornment and button clear', () => {
    render(<InputAlphaNum name="description" value="test data" endAdornment={<EditIcon />} />);
    const iconEnd = document.querySelector('.MuiSvgIcon-root[data-testid="EditIcon"]');
    expect(iconEnd).toBeInTheDocument();
    const btnClear = document.querySelector('button.clear-btn');
    expect(globalThis.getComputedStyle(btnClear).marginRight).toBe('0.625rem');
  });
});
