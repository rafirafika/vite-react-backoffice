import { Alert } from '@mui/material';
import { useEffect } from 'react';
import PropTypes from 'prop-types';
import MotionScale from '../MotionScale';

const AlertTimer = (props) => {
  const { open, onClose = () => {}, children, variant = 'standard', type = 'error' } = props;

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      onClose(false);
    }, 10000);

    return () => clearTimeout(timer);
  }, [open]);

  if (!open) return null;
  return (
    <MotionScale>
      <Alert
        severity={type}
        variant={variant}
        onClose={() => {
          onClose(false);
        }}
      >
        {children}
      </Alert>
    </MotionScale>
  );
};

AlertTimer.propTypes = {
  type: PropTypes.string,
  onClose: PropTypes.func,
  children: PropTypes.node,
  variant: PropTypes.string,
  open: PropTypes.bool.isRequired,
};
export default AlertTimer;
