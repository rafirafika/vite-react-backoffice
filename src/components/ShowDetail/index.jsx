import { Grid, Typography, Divider, Stack, Skeleton } from '@mui/material';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';

const ShowDetail = (props) => {
  const {
    data = [],
    loading = false,
    alignItems = 'center',
    labelSize = { xs: 12, sm: 3, md: 3, lg: 2 },
    valueSize = { xs: 12, sm: 9, md: 9, lg: 10 },
  } = props;

  const renderInfo = (label, value, showLine = true, isLink = false) => {
    const isString = typeof value === 'string';
    let infoComp = isString ? (
      <Typography variant="subtitle1" className="wordBreakWord">
        {value || '-'}
      </Typography>
    ) : (
      (value ?? '-')
    );

    if (isLink) {
      infoComp = value ? (
        <Link to={value} target="_blank">
          <Typography variant="subtitle1" color="info" className="wordBreakWord">
            {value}
          </Typography>
        </Link>
      ) : (
        '-'
      );
    }

    if (loading) {
      infoComp = <Skeleton height="35px" width="50%" variant="rounded" animation="wave" />;
    }

    return (
      <Grid container columnSpacing={2} alignItems={alignItems} data-testid={`info-${label}`}>
        <Grid size={labelSize} data-testid="render-info-label">
          <Typography variant="subtitle1" fontWeight={500}>
            {label}
          </Typography>
        </Grid>
        <Grid size={valueSize} data-testid="render-info-value">
          {infoComp}
        </Grid>
        {showLine && (
          <Grid size={12}>
            <Divider sx={{ marginTop: '0.75rem', borderColor: 'rgb(239, 239, 239)' }} />
          </Grid>
        )}
      </Grid>
    );
  };
  return (
    <Stack spacing={2}>
      {data?.map((item) => renderInfo(item.label, item.value, item.showLine, item.isLink))}
    </Stack>
  );
};
ShowDetail.propTypes = {
  loading: PropTypes.bool,
  data: PropTypes.array,
  labelSize: PropTypes.object,
  valueSize: PropTypes.object,
  alignItems: PropTypes.string,
};

export default ShowDetail;
