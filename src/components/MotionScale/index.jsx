import { keyframes, Box } from '@mui/system';
import PropTypes from 'prop-types';

const scaleIn = keyframes`
  from { transform: scale(0.95); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
`;

const MotionScale = ({ children }) => {
  return (
    <Box
      sx={{
        animation: `${scaleIn} 0.4s ease-out forwards`,
      }}
    >
      {children}
    </Box>
  );
};
MotionScale.propTypes = {
  children: PropTypes.any,
};
export default MotionScale;
