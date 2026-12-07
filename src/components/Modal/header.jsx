import { CardActions, Divider } from '@mui/material';
import PropTypes from 'prop-types';

function ModalHeader(props) {
  const { children } = props;
  let sx = { backgroundColor: 'primary.main', color: 'white' };

  if (props.sx) {
    sx = { ...sx, ...props.sx };
  }
  return (
    <>
      <CardActions {...props} sx={sx}>
        {children}
      </CardActions>
      <Divider />
    </>
  );
}
ModalHeader.propTypes = {
  children: PropTypes.any,
  sx: PropTypes.object,
};
export default ModalHeader;
