import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import SelectMultiple from '@/components/Input/select-multiple';

const lovCountry = [
  {
    lovCode: '001',
    lovId: '0873dbb6-7bb6-44af-8b36-36e9c841c701',
    lovName: 'Andorra',
  },
  {
    lovCode: '002',
    lovId: '37155591-997e-4634-babf-2782c67e03dc',
    lovName: 'United Arab Emirates',
  },
];

describe('SelectMultiple', () => {
  it('render with default parameters', () => {
    render(<SelectMultiple />);
    expect(document.querySelector('.MuiInputBase-root input')).toBeInTheDocument();
    expect(
      document.querySelector('button svg[data-testid="ArrowDropDownIcon"]')
    ).toBeInTheDocument();
  });
  it('render loading', () => {
    render(<SelectMultiple loadText={true} />);
    const loading = document.querySelector('.MuiSkeleton-root');
    expect(loading).toBeInTheDocument();
  });
  it('render background white', () => {
    render(<SelectMultiple bgWhite={true} />);
    const input = document.querySelector('.MuiInputBase-root');
    expect(globalThis.getComputedStyle(input).backgroundColor).toBe('rgb(255, 255, 255)');
  });
  it('render with parameters', async () => {
    const mockOnChange = vi.fn();

    render(
      <SelectMultiple
        id="country"
        name="country"
        options={lovCountry}
        labelOption="lovName"
        keyOption="lovCode"
        keyValue="lovCode"
        onChange={mockOnChange}
      />
    );
    const input = screen.getByRole('combobox');
    await userEvent.click(input);
    const option = screen.getByText('Andorra');
    expect(option).toBeInTheDocument();
    await userEvent.click(option);
    expect(mockOnChange).toHaveBeenCalledWith({
      name: 'country',
      id: 'country',
      value: [
        expect.objectContaining({
          lovCode: '001',
          lovId: '0873dbb6-7bb6-44af-8b36-36e9c841c701',
          lovName: 'Andorra',
        }),
      ],
    });
  });
  it('select same data with current value', async () => {
    const mockOnChange = vi.fn();
    render(
      <SelectMultiple
        id="country"
        name="country"
        options={lovCountry}
        labelOption="lovName"
        keyOption="lovCode"
        keyValue="lovCode"
        onChange={mockOnChange}
        value={[
          {
            lovCode: '001',
            lovId: '0873dbb6-7bb6-44af-8b36-36e9c841c701',
            lovName: 'Andorra',
          },
        ]}
      />
    );
    const input = screen.getByRole('combobox');
    await userEvent.click(input);
    const option = screen.getByRole('option', {
      name: 'Andorra',
    });
    expect(option).toBeInTheDocument();
    await userEvent.click(option);
    expect(mockOnChange).toHaveBeenCalledWith({
      name: 'country',
      id: 'country',
      value: [],
    });
  });
});
