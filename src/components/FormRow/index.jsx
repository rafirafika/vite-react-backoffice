import { Grid, Typography, Divider } from '@mui/material';
import PropTypes from 'prop-types';
const FormRow = (props) => {
  const {
    title,
    children,
    showLine = true,
    alignItems = 'start',
    labelSize = { xs: 12, md: 2, lg: 2 },
    inputSize = { xs: 12, md: 5, lg: 4 },
  } = props;
  const parts = title?.split('*') ?? [''];

  return (
    <Grid container columnSpacing={2} alignItems={alignItems} data-testid={`FormRow-${title}`}>
      <Grid size={labelSize}>
        <Typography variant="subtitle1" fontWeight={500}>
          {parts[0]}
          {title?.includes('*') && <span className="redText">*</span>}
        </Typography>
      </Grid>
      <Grid size={inputSize}>{children}</Grid>
      {showLine && (
        <Grid size={12}>
          <Divider sx={{ marginTop: '0.75rem', borderColor: 'rgb(239, 239, 239)' }} />
        </Grid>
      )}
    </Grid>
  );
};
FormRow.propTypes = {
  title: PropTypes.string,
  showLine: PropTypes.bool,
  children: PropTypes.node,
  labelSize: PropTypes.object,
  inputSize: PropTypes.object,
  alignItems: PropTypes.string,
};

export default FormRow;
