import { Select, Skeleton, MenuItem, InputLabel, FormControl, FormHelperText } from '@mui/material';
import PropTypes from 'prop-types';
import Loader from '../Loader';
const SelectCustom = (props) => {
  const {
    id,
    name,
    value,
    error,
    label,
    loading,
    loadText,
    bgWhite,
    onChange,
    disabled,
    showNone,
    options,
    ...other
  } = props;

  if (loadText) {
    return (
      <Skeleton height="35px" variant="rounded" animation="wave" style={{ minWidth: '50%' }} />
    );
  }
  return (
    <FormControl
      fullWidth
      size="small"
      sx={{
        '& .MuiOutlinedInput-root': {
          ...(bgWhite && { backgroundColor: 'white' }),
        },
      }}
    >
      {label && <InputLabel id="comp-select-label">{label}</InputLabel>}
      <Select
        name={name}
        value={value}
        label={label}
        id={id ?? name}
        disabled={disabled}
        labelId="comp-select-label"
        onChange={(data) => onChange(data.target)}
        {...other}
      >
        {loading && (
          <MenuItem disabled>
            <Loader style={{ fontSize: '0.625rem' }} />
          </MenuItem>
        )}
        {!loading && showNone && (
          <MenuItem value="">
            <em>None</em>
          </MenuItem>
        )}
        {!loading &&
          options?.map((item) => (
            <MenuItem key={item.value} value={item.value}>
              {item.label}
            </MenuItem>
          ))}
      </Select>
      <FormHelperText error={!!error}>{error}</FormHelperText>
    </FormControl>
  );
};

SelectCustom.propTypes = {
  id: PropTypes.string,
  error: PropTypes.string,
  label: PropTypes.string,
  loading: PropTypes.bool,
  bgWhite: PropTypes.bool,
  showNone: PropTypes.bool,
  loadText: PropTypes.bool,
  disabled: PropTypes.bool,
  onChange: PropTypes.func,
  endAdornment: PropTypes.any,
  startAdornment: PropTypes.any,
  name: PropTypes.string.isRequired,
  options: PropTypes.array,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
};

export default SelectCustom;
