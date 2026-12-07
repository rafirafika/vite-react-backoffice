import { render, within, waitFor, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import SelectFlag from '@/components/SelectFlag';
import userEvent from '@testing-library/user-event';

const areaCode = [
  {
    lovCode: '60',
    lovName: 'Malaysia',
    lovLabel: '+60 - Malaysia',
  },
  {
    lovCode: '65',
    lovName: 'Singapore',
    lovLabel: '+65 - Singapore',
  },
  {
    lovCode: '62',
    lovName: 'Indonesia',
    lovLabel: '+62 - Indonesia',
  },
];

describe('SelectFlag', () => {
  it('render default parameters', () => {
    render(<SelectFlag />);
    const btn = document.querySelector('button[data-testid="btn-select-flag"]');
    expect(btn).toBeInTheDocument();
  });
  it('render loading ', () => {
    render(<SelectFlag loadText={true} />);
    const loading = document.querySelector('.MuiSkeleton-root');
    expect(loading).toBeInTheDocument();
  });
  it('trigger select option list', () => {
    const mockOnChange = vi.fn();
    render(
      <SelectFlag
        id="country"
        name="areaCode"
        keyOption="lovCode"
        labelOption="lovLabel"
        options={areaCode}
        onChange={mockOnChange}
      />
    );
    const btn = document.querySelector('button[data-testid="btn-select-flag"]');
    expect(btn).toBeInTheDocument();
    fireEvent.click(btn);
    const list = document.querySelector('.MuiList-root');
    const opt = within(list).queryByText('+60 - Malaysia').closest('.MuiButtonBase-root');
    fireEvent.click(opt);
    expect(mockOnChange).toHaveBeenCalledWith({
      name: 'areaCode',
      id: 'country',
      value: '60',
      selectedObj: expect.objectContaining({
        lovCode: '60',
        lovName: 'Malaysia',
        lovLabel: '+60 - Malaysia',
      }),
    });
  });
  it('search flag', () => {
    const mockOnChange = vi.fn();
    render(
      <SelectFlag
        id="country"
        name="areaCode"
        keyOption="lovCode"
        labelOption="lovLabel"
        options={areaCode}
        onChange={mockOnChange}
      />
    );
    const btn = document.querySelector('button[data-testid="btn-select-flag"]');
    expect(btn).toBeInTheDocument();
    fireEvent.click(btn);
    const input = document.querySelector('input');
    fireEvent.change(input, { target: { value: '65' } });
    const list = document.querySelector('.MuiList-root');
    const opt = within(list).getByText(/65/i).closest('.MuiButtonBase-root');
    fireEvent.click(opt);
    expect(mockOnChange).toHaveBeenCalledWith({
      name: 'areaCode',
      id: 'country',
      value: '65',
      selectedObj: expect.objectContaining({
        lovCode: '65',
        lovName: 'Singapore',
        lovLabel: '+65 - Singapore',
      }),
    });
  });
  it('close list option', async () => {
    render(
      <SelectFlag
        id="country"
        name="areaCode"
        keyOption="lovCode"
        labelOption="lovLabel"
        options={areaCode}
      />
    );

    const btn = document.querySelector('button[data-testid="btn-select-flag"]');
    expect(btn).toBeInTheDocument();
    fireEvent.click(btn);
    expect(document.querySelector('.MuiPopover-root')).toBeInTheDocument();
    userEvent.click(document.querySelector('.MuiBackdrop-root'));
    await waitFor(() => expect(document.querySelector('.MuiPopover-root')).not.toBeInTheDocument());
  });
  it('render flag in button', async () => {
    render(
      <SelectFlag
        id="country"
        name="areaCode"
        keyOption="lovCode"
        labelOption="lovLabel"
        options={areaCode}
        value="65"
      />
    );

    const svg = document.querySelector('button img[alt="65"]');
    expect(svg).toBeInTheDocument();
  });
  it('render without id', () => {
    const mockOnChange = vi.fn();
    render(
      <SelectFlag
        name="areaCode"
        keyOption="lovCode"
        labelOption="lovLabel"
        options={areaCode}
        onChange={mockOnChange}
      />
    );
    const btn = document.querySelector('button[data-testid="btn-select-flag"]');
    expect(btn).toBeInTheDocument();
    fireEvent.click(btn);
    const list = document.querySelector('.MuiList-root');
    const opt = within(list).queryByText('+60 - Malaysia').closest('.MuiButtonBase-root');
    fireEvent.click(opt);
    expect(mockOnChange).toHaveBeenCalledWith({
      name: 'areaCode',
      id: 'areaCode',
      value: '60',
      selectedObj: expect.objectContaining({
        lovCode: '60',
        lovName: 'Malaysia',
        lovLabel: '+60 - Malaysia',
      }),
    });
  });
  it('render option with incorrect keyOption', () => {
    const mockOnChange = vi.fn();
    const areas = [
      {
        code: '65',
        lovName: 'Malaysia',
        lovLabel: '+60 - Malaysia',
      },
    ];
    render(
      <SelectFlag
        name="areaCode"
        keyOption="lovCode"
        labelOption="lovLabel"
        options={areas}
        onChange={mockOnChange}
      />
    );
    const btn = document.querySelector('button[data-testid="btn-select-flag"]');
    expect(btn).toBeInTheDocument();
    fireEvent.click(btn);
    const list = document.querySelector('.MuiList-root');
    const opt = within(list).queryByText('+60 - Malaysia').closest('.MuiButtonBase-root');
    fireEvent.click(opt);
    expect(mockOnChange).toHaveBeenCalledWith({
      name: 'areaCode',
      id: 'areaCode',
      value: '',
      selectedObj: expect.objectContaining({
        code: '65',
        lovName: 'Malaysia',
        lovLabel: '+60 - Malaysia',
      }),
    });
  });
});
