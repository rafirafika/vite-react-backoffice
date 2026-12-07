import { Skeleton, TextField, IconButton, InputAdornment } from '@mui/material';
import { NumericFormat } from 'react-number-format';
import PropTypes from 'prop-types';
import { ClearIcon } from '@mui/x-date-pickers';
export const NumericFormatCustom = (props) => {
  const { onChange = () => {}, name, inputRef, ...other } = props;

  return (
    <NumericFormat
      name={name}
      decimalScale={2}
      decimalSeparator="."
      valueIsNumericString
      allowNegative={false}
      getInputRef={inputRef}
      thousandSeparator={true}
      allowLeadingZeros={false}
      onValueChange={(values, sourceInfo) => {
        if (sourceInfo.source !== 'event') {
          return;
        }
        onChange({
          target: {
            name,
            value: values.value,
          },
        });
      }}
      {...other}
    />
  );
};

NumericFormatCustom.propTypes = {
  onChange: PropTypes.func,
  name: PropTypes.string,
  inputRef: PropTypes.oneOfType([PropTypes.func, PropTypes.shape({ current: PropTypes.any })]),
};

const InputDecimal = (props) => {
  const {
    id,
    name,
    value,
    error,
    loading,
    bgWhite,
    disabled,
    maxLength,
    endAdornment,
    startAdornment,
    numberFormatProps,
    onBlur = () => {},
    onChange = () => {},
    textAlign = 'left',
    ...other
  } = props;

  if (loading) {
    return (
      <Skeleton height="35px" variant="rounded" animation="wave" style={{ minWidth: '50%' }} />
    );
  }

  const isAllowed = (values) => {
    if (!maxLength) return true;
    const decimalSeparator = numberFormatProps?.decimalSeparator ?? '.';
    const { value } = values;
    const [integerPart] = value.split(decimalSeparator);
    return integerPart.length <= maxLength;
  };

  return (
    <TextField
      fullWidth
      size="small"
      name={name}
      value={value}
      id={id ?? name}
      error={!!error}
      helperText={error}
      variant="outlined"
      disabled={disabled}
      onChange={(data) => onChange(data.target)}
      onBlur={(data) => onBlur(data.target)}
      sx={{
        '& input': {
          textAlign: textAlign,
        },
        '& .MuiInputBase-root': {
          ...(bgWhite && { backgroundColor: 'white' }),
        },
        '& .clear-btn': {
          opacity: 0,
          visibility: 'hidden',
          transition: 'all 0.2s ease',
        },
        '&:hover .clear-btn': {
          opacity: 1,
          visibility: 'visible',
        },
      }}
      slotProps={{
        input: {
          inputComponent: NumericFormatCustom,
          inputProps: {
            isAllowed,
            ...numberFormatProps,
          },
          ...(startAdornment && { startAdornment }),
          endAdornment: (
            <InputAdornment position="end">
              {value && !disabled && (
                <IconButton
                  size="small"
                  className="clear-btn"
                  sx={{ mr: endAdornment ? '0.625rem' : 0 }}
                  onClick={() =>
                    onChange({
                      id,
                      name,
                      value: '',
                    })
                  }
                >
                  <ClearIcon fontSize="small" />
                </IconButton>
              )}
              {endAdornment}
            </InputAdornment>
          ),
        },
      }}
      {...other}
    />
  );
};
InputDecimal.propTypes = {
  id: PropTypes.string,
  onBlur: PropTypes.func,
  error: PropTypes.string,
  loading: PropTypes.bool,
  bgWhite: PropTypes.bool,
  disabled: PropTypes.bool,
  onChange: PropTypes.func,
  textAlign: PropTypes.string,
  maxLength: PropTypes.number,
  endAdornment: PropTypes.any,
  startAdornment: PropTypes.any,
  name: PropTypes.string.isRequired,
  numberFormatProps: PropTypes.object,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
};

export default InputDecimal;
