import { keyframes, Box } from '@mui/material';
import PropTypes from 'prop-types';

const slideIn = keyframes`
  from {  transform: translateY(20px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
`;
function MotionY(props) {
  const { children } = props;
  return (
    <Box
      sx={{
        animation: `${slideIn} 0.5s ease-out forwards`,
      }}
    >
      {children}
    </Box>
  );
}
MotionY.propTypes = {
  children: PropTypes.any,
};
export default MotionY;
