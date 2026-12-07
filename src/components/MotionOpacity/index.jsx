import { keyframes, Box } from '@mui/material';
import PropTypes from 'prop-types';

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

function MotionOpacity(props) {
  const { children } = props;

  return (
    <Box
      sx={{
        animation: `${fadeIn} 4s ease-out forwards`,
      }}
    >
      {children}
    </Box>
  );
}
MotionOpacity.propTypes = {
  children: PropTypes.any,
};
export default MotionOpacity;
