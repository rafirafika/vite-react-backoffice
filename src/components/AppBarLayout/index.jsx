import { Box, Card, AppBar, Toolbar, Typography } from '@mui/material';
import PropTypes from 'prop-types';
import React from 'react';
const AppBarLayout = (props) => {
  const { children, header } = props;
  return (
    <Box data-testid={header}>
      <AppBar
        position="static"
        sx={{
          boxShadow: 'none',
          borderTopLeftRadius: '5px',
          borderTopRightRadius: '5px',
        }}
      >
        <Toolbar variant="dense" disableGutters sx={{ pl: '1rem', pr: '1rem' }}>
          <Typography variant="subtitle1" fontWeight={600}>
            {header}
          </Typography>
        </Toolbar>
      </AppBar>
      <Box
        component={Card}
        sx={{
          p: 2,
          borderRadius: 0,
          borderBottomLeftRadius: '5px',
          borderBottomRightRadius: '5px',
        }}
        variant="outlined"
      >
        {children}
      </Box>
    </Box>
  );
};
AppBarLayout.propTypes = {
  header: PropTypes.string,
  children: PropTypes.node,
};
export default AppBarLayout;
