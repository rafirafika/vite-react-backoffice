import { CardContent } from '@mui/material';
import PropTypes from 'prop-types';

function ModalContent(props) {
  const { children, sx, ...rest } = props;

  return (
    <CardContent
      {...rest}
      sx={{
        flex: 1,
        overflowY: 'auto',
        ...sx,
      }}
    >
      {children}
    </CardContent>
  );
}
ModalContent.propTypes = {
  sx: PropTypes.object,
  children: PropTypes.node,
};
export default ModalContent;
