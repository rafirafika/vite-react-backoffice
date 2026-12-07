import { fireEvent, render, screen, within } from '@testing-library/react';
import { DatePicker } from '@mui/x-date-pickers';
import { expect, vi } from 'vitest';
import moment from '@/utils/moment';
import userEvent from '@testing-library/user-event';
import DynamicDatePicker from '@/components/DynamicDatePicker';

describe('DynamicDatePicker', () => {
  it('render with default parameters', () => {
    render(<DynamicDatePicker />);
    expect(document.querySelector('.MuiPickersInputBase-root')).not.toBeInTheDocument();
  });
  it('render loading animation', () => {
    render(<DynamicDatePicker loading={true} />);
    expect(document.querySelector('.MuiSkeleton-root')).toBeInTheDocument();
  });
  it('render with parameters', async () => {
    const onBlurMock = vi.fn();
    const onChangeMock = vi.fn();
    render(
      <DynamicDatePicker
        PickerComponent={DatePicker}
        id="unittestdate"
        name="dateStart"
        error="this an error"
        value={moment()}
        clearable={true}
        onBlur={onBlurMock}
        onChange={onChangeMock}
        label="Date Start"
      />
    );
    expect(document.querySelector('.MuiPickersInputBase-root')).toBeInTheDocument();
    expect(
      within(document.querySelector('.MuiFormLabel-root')).getByText('Date Start')
    ).toBeInTheDocument();
    expect(
      within(document.querySelector('.MuiFormHelperText-root')).getByText('this an error')
    ).toBeInTheDocument();
    const inputDate = document.querySelector('input#unittestdate');
    expect(inputDate).toBeInTheDocument();
    expect(inputDate).toHaveValue(moment().format('DD/MM/YYYY'));
    fireEvent.change(inputDate, { target: { value: moment().add(1, 'day') } });

    const user = userEvent.setup();
    await user.type(inputDate, '06/05/2026');
    await user.tab();
    expect(onChangeMock).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'dateStart',
        id: 'unittestdate',
      })
    );
  });
  it('render with name instead id', async () => {
    const onBlurMock = vi.fn();
    const onChangeMock = vi.fn();
    render(
      <DynamicDatePicker
        PickerComponent={DatePicker}
        name="dateStart"
        onBlur={onBlurMock}
        onChange={onChangeMock}
      />
    );
    const inputDate = document.querySelector('.MuiPickersInputBase-input#dateStart');
    expect(inputDate).toBeInTheDocument();

    const user = userEvent.setup();
    await user.type(inputDate, '06/05/2026');
    await user.tab();
    expect(onChangeMock).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'dateStart',
        id: 'dateStart',
      })
    );
  });
  it('trigger default onChange and onBlur', async () => {
    render(<DynamicDatePicker PickerComponent={DatePicker} id="unittestdate" name="dateStart" />);
    const inputDate = document.querySelector('.MuiPickersInputBase-input#unittestdate');
    expect(inputDate).toBeInTheDocument();

    const user = userEvent.setup();
    await user.type(inputDate, '06/05/2026');
    await user.tab();
  });
  it('trigger onOpen and onClose', () => {
    const handleOpen = vi.fn();
    const handleClose = vi.fn();
    const MockDatePicker = ({ onOpen, onClose }) => (
      <div>
        <button
          onClick={() => {
            handleOpen();
            onOpen();
          }}
        >
          open
        </button>
        <button
          onClick={() => {
            handleClose();
            onClose();
          }}
        >
          close
        </button>
      </div>
    );
    render(<DynamicDatePicker PickerComponent={MockDatePicker} name="dateStart" />);

    const openBtn = screen.getByText('open');
    const closeBtn = screen.getByText('close');

    fireEvent.click(openBtn);
    fireEvent.click(closeBtn);

    expect(handleOpen).toHaveBeenCalledTimes(1);
    expect(handleClose).toHaveBeenCalledTimes(1);
  });
  it('trigger onClear', () => {
    const MockDatePicker = ({ slotProps }) => {
      return <button onClick={slotProps?.field?.onClear}>clear</button>;
    };
    const onChangeMock = vi.fn();
    render(
      <DynamicDatePicker
        PickerComponent={MockDatePicker}
        name="dateStart"
        onChange={onChangeMock}
        clearable
      />
    );

    fireEvent.click(screen.getByText('clear'));

    expect(onChangeMock).toHaveBeenCalledWith({
      name: 'dateStart',
      id: 'dateStart',
      value: null,
    });
  });
  it('render placeholder', async () => {
    render(
      <DynamicDatePicker
        PickerComponent={DatePicker}
        id="unittestdate"
        name="dateStart"
        placeholder="Date Start"
      />
    );
    const fieldset = document.querySelector('fieldset legend');
    expect(within(fieldset).getByText('Date Start')).toBeInTheDocument();
  });
  it('hide placeholder when value is not empty', async () => {
    render(
      <DynamicDatePicker
        PickerComponent={DatePicker}
        id="unittestdate"
        name="dateStart"
        value={moment()}
        placeholder="select date"
      />
    );
    expect(screen.queryByText('select date')).not.toBeInTheDocument();
  });

  it('render background white', async () => {
    render(
      <DynamicDatePicker
        PickerComponent={DatePicker}
        id="unittestdate"
        name="dateStart"
        bgWhite={true}
      />
    );
    const elm = document.querySelector('.MuiPickersInputBase-root');
    expect(globalThis.getComputedStyle(elm).backgroundColor).toBe('rgb(255, 255, 255)');
  });
});
