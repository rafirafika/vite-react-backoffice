import { FormControlLabel, Skeleton, Switch, styled } from '@mui/material';
import PropTypes from 'prop-types';

const Android12Switch = styled(Switch)(({ theme }) => ({
  padding: 8,
  '& .MuiSwitch-track': {
    borderRadius: 22 / 2,
    '&::before, &::after': {
      content: '""',
      position: 'absolute',
      top: '50%',
      transform: 'translateY(-50%)',
      width: 16,
      height: 16,
    },
    '&::before': {
      backgroundImage: `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" height="16" width="16" viewBox="0 0 24 24"><path fill="${encodeURIComponent(
        theme.palette.getContrastText(theme.palette.primary.main)
      )}" d="M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z"/></svg>')`,
      left: 12,
    },
    '&::after': {
      backgroundImage: `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" height="16" width="16" viewBox="0 0 24 24"><path fill="${encodeURIComponent(
        theme.palette.getContrastText(theme.palette.primary.main)
      )}" d="M19,13H5V11H19V13Z" /></svg>')`,
      right: 12,
    },
  },
  '& .MuiSwitch-thumb': {
    boxShadow: 'none',
    width: 16,
    height: 16,
    margin: 2,
  },
}));

const CustomSwitch = (props) => {
  const { id, name, label, loading, disabled, checked, onChange = () => {} } = props;

  if (loading) {
    return (
      <Skeleton height="35px" variant="rounded" animation="wave" style={{ minWidth: '50%' }} />
    );
  }
  return (
    <FormControlLabel
      sx={{ marginLeft: 0, marginRight: '0' }}
      control={
        <Android12Switch
          name={name}
          color="primary"
          id={id ?? name}
          checked={checked}
          disabled={disabled}
          onChange={(data) => onChange(data.target)}
        />
      }
      label={label}
      labelPlacement="end"
    />
  );
};

CustomSwitch.propTypes = {
  id: PropTypes.string,
  label: PropTypes.node,
  name: PropTypes.string,
  checked: PropTypes.bool,
  loading: PropTypes.bool,
  disabled: PropTypes.bool,
  onChange: PropTypes.func,
};

export default CustomSwitch;
