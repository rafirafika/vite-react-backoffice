import { Typography, Skeleton, Grid } from '@mui/material';
import PropTypes from 'prop-types';

const RenderInfo = (props) => {
  const {
    label,
    value,
    loading,
    alignItems = 'center',
    sizeLabel = { xs: 12, sm: 12, md: 4, lg: 4 },
    sizeValue = { xs: 12, sm: 12, md: 8, lg: 8 },
  } = props;
  const isString = typeof value === 'string';

  let infoComp = isString ? (
    <Typography variant="subtitle1" className="wordBreakWord">
      {value || '-'}
    </Typography>
  ) : (
    (value ?? '-')
  );

  if (loading) {
    infoComp = <Skeleton height="35px" width="50%" variant="rounded" animation="wave" />;
  }

  return (
    <Grid container columnSpacing={2} alignItems={alignItems}>
      <Grid size={sizeLabel} data-testid="render-info-label">
        <Typography variant="subtitle1" fontWeight={500}>
          {label}
        </Typography>
      </Grid>
      <Grid size={sizeValue} data-testid="render-info-value">
        {infoComp}
      </Grid>
    </Grid>
  );
};
RenderInfo.propTypes = {
  label: PropTypes.string,
  value: PropTypes.node,
  loading: PropTypes.bool,
  sizeLabel: PropTypes.object,
  sizeValue: PropTypes.object,
  alignItems: PropTypes.string,
};

export default RenderInfo;
