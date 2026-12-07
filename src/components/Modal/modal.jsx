import { Card, Modal, Grid, Box } from '@mui/material';
import MotionScale from '@/components/MotionScale';
import PropTypes from 'prop-types';

function ModalWrap(props) {
  const { children, sizeGrid = { xs: 10, sm: 6, md: 3, xl: 3 }, ...nProps } = props;

  const style = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: '100%',
  };
  return (
    <Modal {...nProps}>
      <Box sx={style}>
        <MotionScale>
          <Grid container spacing={2} justifyContent="center">
            <Grid size={sizeGrid}>
              <Card
                sx={{
                  maxHeight: '90vh',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                {children}
              </Card>
            </Grid>
          </Grid>
        </MotionScale>
      </Box>
    </Modal>
  );
}
ModalWrap.propTypes = {
  children: PropTypes.any,
  sizeGrid: PropTypes.object,
};
export default ModalWrap;
