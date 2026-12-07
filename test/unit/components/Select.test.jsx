import { render, screen, within, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import Select from '@/components/Input/select';

describe('Select', () => {
  it('render with default parameters', () => {
    render(<Select />);
    expect(document.querySelector('input.MuiSelect-nativeInput')).toBeInTheDocument();
  });
  it('render loading', () => {
    render(<Select loadText={true} />);
    const loading = document.querySelector('.MuiSkeleton-root');
    expect(loading).toBeInTheDocument();
  });
  it('render background white, label, loading option', async () => {
    render(<Select bgWhite={true} label="select country" loading={true} />);
    const input = document.querySelector('.MuiOutlinedInput-root');
    expect(globalThis.getComputedStyle(input).backgroundColor).toBe('rgb(255, 255, 255)');

    const label = document.querySelector('#comp-select-label');
    expect(label).toBeInTheDocument();
    expect(within(label).getByText('select country')).toBeInTheDocument();

    const selectOpt = screen.getByRole('combobox');
    await userEvent.click(selectOpt);
    await waitFor(() => {
      expect(screen.getByTestId('rai-activity-indicator')).toBeInTheDocument();
    });
  });
  it('render show none option', async () => {
    render(<Select showNone={true} />);
    const selectOpt = screen.getByRole('combobox');
    await userEvent.click(selectOpt);
    await waitFor(() => {
      expect(screen.getByText('None')).toBeInTheDocument();
    });
  });
  it('trigger onChange', async () => {
    const option = [
      {
        value: '001',
        label: 'Andorra',
      },
      {
        value: '002',
        label: 'United Arab Emirates',
      },
    ];
    const mockOnChange = vi.fn();
    render(<Select options={option} onChange={mockOnChange} value="" name="countryCode" />);
    const input = screen.getByRole('combobox');
    await userEvent.click(input);
    const opt = screen.getByText('Andorra');
    expect(opt).toBeInTheDocument();
    await userEvent.click(opt);
    expect(mockOnChange).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'countryCode',
        value: '001',
      })
    );
  });
});
