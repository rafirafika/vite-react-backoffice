import { render, fireEvent, screen } from '@testing-library/react';
import { vi } from 'vitest';
import EditIcon from '@mui/icons-material/Edit';
import PersonIcon from '@mui/icons-material/Person';
import InputAlphaSpace from '@/components/Input/input-alphaSpace';

describe('InputAlphaSpace', () => {
  it('render default parameters and change invalid value', () => {
    render(<InputAlphaSpace value="@random %text" />);
    const input = document.querySelector('input[value="random text"]');
    expect(input).toBeInTheDocument();
    fireEvent.change(input, { target: { value: 'input 5 space here' } });
    fireEvent.blur(input);
  });
  it('trigger default onChange with valid value', () => {
    render(<InputAlphaSpace name="inputAlphaspace" />);
    const input = document.querySelector('input[name="inputAlphaspace"]');
    expect(input).toBeInTheDocument();
    fireEvent.change(input, { target: { value: 'only Alphabet and space' } });
  });
  it('render loading', () => {
    render(<InputAlphaSpace loading={true} />);
    const loading = document.querySelector('.MuiSkeleton-root');
    expect(loading).toBeInTheDocument();
  });
  it('render multiline, background white, maxLength, startAdornment ', () => {
    render(
      <InputAlphaSpace
        multiline={true}
        bgWhite={true}
        maxLength={10}
        id="inputcomp"
        startAdornment={<PersonIcon />}
      />
    );
    const input = document.querySelector('.MuiInputBase-root');
    expect(globalThis.getComputedStyle(input).backgroundColor).toBe('rgb(255, 255, 255)');
    expect(globalThis.getComputedStyle(input).alignItems).toBe('start');
    const textArea = document.querySelector('textarea#inputcomp');
    expect(textArea).toHaveAttribute('maxlength', '10');
    const icon = document.querySelector('.MuiSvgIcon-root[data-testid="PersonIcon"]');
    expect(icon).toBeInTheDocument();
  });
  it('trigger onchange in clear button', () => {
    const mockOnChange = vi.fn();
    render(<InputAlphaSpace name="description" value="testdata" onChange={mockOnChange} />);
    const btnClear = document.querySelector('button.clear-btn');
    expect(globalThis.getComputedStyle(btnClear).marginRight).toBe('0px');
    fireEvent.click(btnClear);
    expect(mockOnChange).toHaveBeenCalledWith({
      name: 'description',
      value: '',
    });
  });
  it('render endAdornment and button clear', () => {
    render(<InputAlphaSpace name="description" value="test data" endAdornment={<EditIcon />} />);
    const iconEnd = document.querySelector('.MuiSvgIcon-root[data-testid="EditIcon"]');
    expect(iconEnd).toBeInTheDocument();
    const btnClear = document.querySelector('button.clear-btn');
    expect(globalThis.getComputedStyle(btnClear).marginRight).toBe('0.625rem');
  });
});
