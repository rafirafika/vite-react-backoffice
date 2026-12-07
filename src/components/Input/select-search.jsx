import { TextField, Skeleton, Autocomplete } from '@mui/material';
import { getOptionLabel, findObjInArr } from '@/utils/function';
import PropTypes from 'prop-types';
const SelectSearch = (props) => {
  const {
    id,
    name,
    value,
    label,
    placeholder,
    error,
    loading,
    options,
    bgWhite,
    loadText,
    onChange,
    disabled,
    keyOption,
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
      options={options ?? []}
      loading={loading}
      disabled={disabled}
      value={findObjInArr(options, keyOption, value)}
      getOptionLabel={(option) => getOptionLabel(option, labelOption)}
      onChange={(_, newValue) => {
        onChange({
          name: name,
          id: id ?? name,
          value: newValue?.[keyOption] ?? '',
          selectedObj: newValue ?? {},
        });
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          id={id ?? name}
          name={name}
          label={label}
          placeholder={placeholder}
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

SelectSearch.propTypes = {
  id: PropTypes.string,
  error: PropTypes.string,
  label: PropTypes.string,
  loading: PropTypes.bool,
  bgWhite: PropTypes.bool,
  loadText: PropTypes.bool,
  disabled: PropTypes.bool,
  onChange: PropTypes.func,
  options: PropTypes.array,
  placeholder: PropTypes.string,
  name: PropTypes.string.isRequired,
  keyOption: PropTypes.string.isRequired,
  labelOption: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
};

export default SelectSearch;
