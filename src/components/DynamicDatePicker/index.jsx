import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterMoment } from '@mui/x-date-pickers/AdapterMoment';
import { Skeleton } from '@mui/material';
import { useState } from 'react';
import PropTypes from 'prop-types';
const DynamicDatePicker = ({
  PickerComponent,
  id,
  name,
  error,
  loading,
  bgWhite,
  disabled,
  value = null,
  clearable = false,
  onBlur = () => {},
  onChange = () => {},
  format = 'DD/MM/YYYY',
  label = '',
  placeholder = '',
  ...props
}) => {
  const [focused, setFocused] = useState(false);
  const [open, setOpen] = useState(false);

  const isActive = focused || open;
  if (loading) {
    return (
      <Skeleton height="35px" variant="rounded" animation="wave" style={{ minWidth: '50%' }} />
    );
  }

  const generateLabel = () => {
    if (placeholder) {
      return !value && !isActive ? placeholder : '';
    } else if (label) {
      return label;
    } else {
      return '';
    }
  };
  return (
    <LocalizationProvider dateAdapter={AdapterMoment}>
      {PickerComponent && (
        <PickerComponent
          open={open}
          onOpen={() => setOpen(true)}
          onClose={() => setOpen(false)}
          disabled={disabled}
          fullwidth={true}
          value={value}
          format={format}
          onChange={(e) => {
            onChange({ name, id: id ?? name, value: e });
          }}
          slotProps={{
            field: {
              clearable: clearable,
              onClear: () => onChange({ name, id: id ?? name, value: null }),
            },
            textField: {
              id: id || name,
              name: name,
              size: 'small',
              value: value,
              error: !!error,
              helperText: error,
              label: generateLabel(),
              variant: 'outlined',
              fullWidth: true,
              onFocus: () => {
                setFocused(true);
              },
              onBlur: () => {
                setFocused(false);
                onBlur({ name, id: id ?? name, value: value });
              },

              sx: {
                '& .MuiPickersInputBase-root': {
                  ...(bgWhite && { backgroundColor: 'white' }),
                },
                '& .MuiInputLabel-root': {
                  ...(!value && !isActive && { color: 'rgba(0, 0, 0, 0.36)' }),
                },
              },
            },
          }}
          {...props}
        />
      )}
    </LocalizationProvider>
  );
};
DynamicDatePicker.propTypes = {
  id: PropTypes.string,
  name: PropTypes.string.isRequired,
  error: PropTypes.string,
  label: PropTypes.string,
  format: PropTypes.string,
  onBlur: PropTypes.func,
  loading: PropTypes.bool,
  bgWhite: PropTypes.bool,
  disabled: PropTypes.bool,
  onChange: PropTypes.func,
  clearable: PropTypes.bool,
  placeholder: PropTypes.string,
  PickerComponent: PropTypes.elementType.isRequired,
  value: PropTypes.oneOfType([
    PropTypes.instanceOf(Date),
    PropTypes.object,
    PropTypes.oneOf([null]),
  ]),
};
export default DynamicDatePicker;
