import { Box, Backdrop, Typography } from '@mui/material';
import kafLoader from '@/assets/images/kaf-loader.gif';
import PropTypes from 'prop-types';

function PageLoader(props) {
  const { open = false, loadingText = '' } = props;

  return (
    <Backdrop
      sx={(theme) => ({
        zIndex: theme.zIndex.drawer + 2,
        backgroundColor: 'rgba(255, 255, 255, 0.6)',
        backdropFilter: 'blur(1px) grayscale(80%)',
      })}
      open={open}
      data-testid="pageloader-comp"
    >
      <Box textAlign={'center'}>
        <img src={kafLoader} alt="kafLoader" width={'60%'} />
        <Typography variant="subtitle1" color="primary">
          {loadingText}
        </Typography>
      </Box>
    </Backdrop>
  );
}
PageLoader.propTypes = {
  open: PropTypes.bool,
  loadingText: PropTypes.string,
};
export default PageLoader;
