import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterMoment } from '@mui/x-date-pickers/AdapterMoment';
import { TimeField } from '@mui/x-date-pickers/TimeField';
import { Skeleton } from '@mui/material';
import PropTypes from 'prop-types';

const InputTime = (props) => {
  const {
    id,
    name,
    error,
    loading,
    bgWhite,
    disabled,
    value = null,
    format = 'HH:mm',
    onChange = () => {},
    sx = {},
    ...other
  } = props;

  const handleChange = (newValue) => {
    const output = {
      id: id,
      name: name,
      value: newValue,
      string: newValue ? newValue.format(format) : '',
    };
    onChange(output);
  };
  if (loading) {
    return (
      <Skeleton height="35px" variant="rounded" animation="wave" style={{ minWidth: '50%' }} />
    );
  }
  return (
    <LocalizationProvider dateAdapter={AdapterMoment}>
      <TimeField
        fullWidth
        size="small"
        value={value}
        format={format}
        error={!!error}
        helperText={error}
        variant="outlined"
        disabled={disabled}
        onChange={handleChange}
        sx={{
          '& .MuiPickersInputBase-root': {
            ...(bgWhite && { backgroundColor: 'white' }),
          },
          ...sx,
        }}
        {...other}
      />
    </LocalizationProvider>
  );
};

InputTime.propTypes = {
  id: PropTypes.string,
  sx: PropTypes.object,
  value: PropTypes.object,
  error: PropTypes.string,
  loading: PropTypes.bool,
  bgWhite: PropTypes.bool,
  format: PropTypes.string,
  disabled: PropTypes.bool,
  onChange: PropTypes.func,
  name: PropTypes.string.isRequired,
};

export default InputTime;
