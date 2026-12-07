import { render, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import Input from '@/components/Input/input';
import EditIcon from '@mui/icons-material/Edit';
import PersonIcon from '@mui/icons-material/Person';

describe('Input', () => {
  it('render default parameters', () => {
    render(<Input />);
    const input = document.querySelector('input:not([name])');
    expect(input).toBeInTheDocument();
    fireEvent.change(input, { target: { value: 'New Value' } });
    fireEvent.blur(input);
  });
  it('render loading', () => {
    render(<Input loading={true} />);
    const loading = document.querySelector('.MuiSkeleton-root');
    expect(loading).toBeInTheDocument();
  });
  it('render multiline, background white, maxLength, startAdornment ', () => {
    render(
      <Input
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
    render(<Input name="description" value="test data" onChange={mockOnChange} />);
    const btnClear = document.querySelector('button.clear-btn');
    expect(globalThis.getComputedStyle(btnClear).marginRight).toBe('0px');
    fireEvent.click(btnClear);
    expect(mockOnChange).toHaveBeenCalledWith({
      name: 'description',
      value: '',
    });
  });
  it('render endAdornment and button clear', () => {
    render(<Input name="description" value="test data" endAdornment={<EditIcon />} />);
    const iconEnd = document.querySelector('.MuiSvgIcon-root[data-testid="EditIcon"]');
    expect(iconEnd).toBeInTheDocument();
    const btnClear = document.querySelector('button.clear-btn');
    expect(globalThis.getComputedStyle(btnClear).marginRight).toBe('0.625rem');
  });
});
