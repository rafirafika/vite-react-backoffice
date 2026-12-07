import { TextField, Skeleton, Autocomplete } from '@mui/material';
import { getOptionLabel } from '@/utils/function';
import PropTypes from 'prop-types';
const SelectMultiple = (props) => {
  const {
    id,
    name,
    value,
    label,
    error,
    loading,
    options,
    bgWhite,
    loadText,
    onChange,
    disabled,
    keyOption,
    keyValue,
    labelOption,

    ...other
  } = props;

  if (loadText) {
    return (
      <Skeleton height="35px" variant="rounded" animation="wave" style={{ minWidth: '50%' }} />
    );
  }
  return (
    <Autocomplete
      multiple
      options={options ?? []}
      loading={loading}
      disabled={disabled}
      value={value ?? []}
      getOptionLabel={(option) => getOptionLabel(option, labelOption)}
      isOptionEqualToValue={(option, value) => option[keyOption] === value[keyValue]}
      onChange={(_, newValue) => {
        onChange({
          name: name,
          id: id,
          value: newValue,
        });
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          id={id ?? name}
          name={name}
          label={label}
          size={'small'}
          error={!!error}
          variant="outlined"
          helperText={error}
          sx={{
            '& .MuiInputBase-root': {
              ...(bgWhite && { backgroundColor: 'white' }),
            },
          }}
        />
      )}
      {...other}
    />
  );
};

SelectMultiple.propTypes = {
  id: PropTypes.string,
  error: PropTypes.string,
  label: PropTypes.string,
  loading: PropTypes.bool,
  bgWhite: PropTypes.bool,
  loadText: PropTypes.bool,
  disabled: PropTypes.bool,
  onChange: PropTypes.func,
  options: PropTypes.array,
  name: PropTypes.string.isRequired,
  keyOption: PropTypes.string.isRequired,
  keyValue: PropTypes.string.isRequired,
  labelOption: PropTypes.string.isRequired,
  value: PropTypes.array.isRequired,
};

export default SelectMultiple;
