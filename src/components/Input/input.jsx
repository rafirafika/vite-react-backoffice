import { TextField, Skeleton, IconButton, InputAdornment } from '@mui/material';
import PropTypes from 'prop-types';
import ClearIcon from '@mui/icons-material/Clear';
const Input = (props) => {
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
    onBlur = () => {},
    onChange = () => {},
    textAlign = 'left',
    ...other
  } = props;

  const isMultiline = Boolean(other?.multiline);

  if (loading) {
    return (
      <Skeleton height="35px" variant="rounded" animation="wave" style={{ minWidth: '50%' }} />
    );
  }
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
          ...(isMultiline && { alignItems: 'start' }),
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
        htmlInput: {
          ...(maxLength && { maxLength }),
        },
        input: {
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

Input.propTypes = {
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
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
};

export default Input;
