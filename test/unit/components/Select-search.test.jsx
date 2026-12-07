import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import SelectSearch from '@/components/Input/select-search';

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

describe('SelectSearch', () => {
  it('render with default parameters', () => {
    render(<SelectSearch />);
    expect(document.querySelector('.MuiInputBase-root input')).toBeInTheDocument();
    expect(
      document.querySelector('button svg[data-testid="ArrowDropDownIcon"]')
    ).toBeInTheDocument();
  });
  it('render loading', () => {
    render(<SelectSearch loadText={true} />);
    const loading = document.querySelector('.MuiSkeleton-root');
    expect(loading).toBeInTheDocument();
  });
  it('render background white', () => {
    render(<SelectSearch bgWhite={true} />);
    const input = document.querySelector('.MuiInputBase-root');
    expect(globalThis.getComputedStyle(input).backgroundColor).toBe('rgb(255, 255, 255)');
  });
  it('render with parameters', async () => {
    const mockOnChange = vi.fn();
    render(
      <SelectSearch
        id="countryId"
        name="countryName"
        options={lovCountry}
        labelOption="lovName"
        keyOption="lovCode"
        onChange={mockOnChange}
      />
    );
    const input = screen.getByRole('combobox');
    await userEvent.click(input);
    const option = screen.getByText('Andorra');
    expect(option).toBeInTheDocument();
    await userEvent.click(option);
    expect(mockOnChange).toHaveBeenCalledWith({
      name: 'countryName',
      id: 'countryId',
      value: '001',
      selectedObj: expect.objectContaining({
        lovCode: '001',
        lovId: '0873dbb6-7bb6-44af-8b36-36e9c841c701',
        lovName: 'Andorra',
      }),
    });
  });
  it('render name instead id', async () => {
    const mockOnChange = vi.fn();
    render(
      <SelectSearch
        name="countryName"
        options={lovCountry}
        labelOption="lovName"
        keyOption="lovCode"
        onChange={mockOnChange}
      />
    );
    const input = screen.getByRole('combobox');
    await userEvent.click(input);
    const option = screen.getByText('Andorra');
    expect(option).toBeInTheDocument();
    await userEvent.click(option);
    expect(mockOnChange).toHaveBeenCalledWith({
      name: 'countryName',
      id: 'countryName',
      value: '001',
      selectedObj: expect.objectContaining({
        lovCode: '001',
        lovId: '0873dbb6-7bb6-44af-8b36-36e9c841c701',
        lovName: 'Andorra',
      }),
    });
  });
  it('trigger clear button', async () => {
    const mockOnChange = vi.fn();
    render(
      <SelectSearch
        name="countryName"
        options={lovCountry}
        labelOption="lovName"
        keyOption="lovCode"
        onChange={mockOnChange}
        value="001"
      />
    );

    const btnClear = document.querySelector('button.MuiAutocomplete-clearIndicator');
    expect(btnClear).toBeInTheDocument();
    await userEvent.click(btnClear);
    expect(mockOnChange).toHaveBeenCalledWith({
      name: 'countryName',
      id: 'countryName',
      value: '',
      selectedObj: {},
    });
  });
});
