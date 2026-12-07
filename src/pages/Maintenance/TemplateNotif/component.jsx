import { Box, Card, AppBar, Toolbar, Skeleton, IconButton, Typography } from '@mui/material';
import PropTypes from 'prop-types';
import React, { Suspense } from 'react';

export const labelLang = {
  en: 'English',
  my: 'Malay',
};
export const Icons = {
  email: React.lazy(() => import('@mui/icons-material/Mail')),
  mobile: React.lazy(() => import('@mui/icons-material/Smartphone')),
  sms: React.lazy(() => import('@mui/icons-material/Sms')),
  share: React.lazy(() => import('@mui/icons-material/IosShare')),
};

export const AnimateLoading = (width = '100%') => {
  return <Skeleton height="35px" width={width} variant="rounded" animation="wave" />;
};

export const AppBarLayout = (props) => {
  const { children, type, greyBar } = props;
  const Icon = Icons[type];

  return (
    <Box data-testid={`AppBar-${type}`}>
      <AppBar
        position="static"
        sx={{
          boxShadow: 'none',
          borderTopLeftRadius: '5px',
          borderTopRightRadius: '5px',
          background: greyBar ? '#a6a6a6' : undefined,
        }}
      >
        <Toolbar variant="dense" disableGutters sx={{ pl: '1rem', pr: '1rem' }}>
          <IconButton edge="start" color="inherit">
            <Suspense fallback={null}>
              <Icon />
            </Suspense>
          </IconButton>
          <Typography variant="subtitle1" color="inherit" component="div">
            {type?.toUpperCase()}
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
  children: PropTypes.node,
  type: PropTypes.string,
  greyBar: PropTypes.bool,
};
