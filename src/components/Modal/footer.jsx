import { CardActions, Divider } from '@mui/material';
import PropTypes from 'prop-types';

function ModalFooter(props) {
  const { children } = props;
  let sx = {
    backgroundColor: '#f5f6f8',
    display: 'flex',
    justifyContent: 'right',
  };

  if (props.sx) {
    sx = { ...sx, ...props.sx };
  }

  return (
    <>
      <Divider />
      <CardActions {...props} sx={sx}>
        {children}
      </CardActions>
    </>
  );
}
ModalFooter.propTypes = {
  children: PropTypes.any,
  sx: PropTypes.object,
};
export default ModalFooter;
