import { Box, Typography, Divider, Drawer, Button, useMediaQuery } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { psNavbarClass } from './psNavbarStyle';
import { useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useTheme } from '@mui/material/styles';
import React from 'react';
import PropTypes from 'prop-types';
import IconInput from '@mui/icons-material/Input';
import Navigation from './Navigation/normal';
import CompactNavigation from './Navigation/compact';

function NavBar(props) {
  const {
    menus = [],
    openMobile = false,
    onMobileClose = () => {},
    onClickLogout = () => {},
  } = props;

  const { user } = useSelector((state) => state.auth);
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { isNavbarOpen } = useSelector((state) => state.system);

  const sideMenuWidth = '16rem';
  const theme = useTheme();
  const isMdUp = useMediaQuery(theme.breakpoints.up('md')); // Detect if screen is `md` or larger
  const isMdDown = useMediaQuery(theme.breakpoints.down('md')); // Detect if screen is `sm` or smaller

  const content = (
    <Box
      height="100%"
      display="flex"
      flexDirection="column"
      sx={{
        color: '#FFFFFF',
        paddingTop: '20px',
      }}
    >
      {!isMdUp && (
        <>
          <Box alignItems="center" display="flex" flexDirection="column" p={2}>
            <Typography variant="h6">Hi, {user.name}</Typography>
            <Box mt={'0.5rem'}>
              <Button
                size="medium"
                variant="contained"
                color="secondary"
                onClick={(event) => {
                  event.stopPropagation();
                  onClickLogout();
                }}
                endIcon={<IconInput />}
                data-testid="btn-logout-navbar"
              >
                {t('logout')}
              </Button>
            </Box>
          </Box>
          <Divider sx={{ mb: '1rem' }} />
          <Navigation menus={menus} pathname={pathname} />
        </>
      )}

      {!isMdDown && (
        <>
          {isNavbarOpen ? (
            <Navigation menus={menus} pathname={pathname} />
          ) : (
            <CompactNavigation menus={menus} pathname={pathname} />
          )}
        </>
      )}
    </Box>
  );
  return (
    <React.Fragment>
      {!isMdUp && (
        <Drawer
          anchor="left"
          sx={{
            zIndex: 1300,
            '& .MuiDrawer-paper': {
              width: sideMenuWidth,
              background: 'linear-gradient(89.71deg, #892331 0.25%, #4A4A4A 126.11%)',
            },
          }}
          onClose={onMobileClose}
          open={openMobile}
          variant="temporary"
          className={psNavbarClass}
        >
          {content}
        </Drawer>
      )}
      {!isMdDown && (
        <Drawer
          anchor="left"
          sx={{
            '& .MuiDrawer-paper': {
              border: 'none',
              width: isNavbarOpen ? sideMenuWidth : '4.375rem',
              top: '4rem',
              height: 'calc(100% - 4rem)',
              zIndex: 1,

              background: 'linear-gradient(89.71deg, #892331 0.25%, #4A4A4A 126.11%)',
              transition: (theme) =>
                theme.transitions.create('width', {
                  easing: isNavbarOpen
                    ? theme.transitions.easing.easeOut
                    : theme.transitions.easing.easeIn,
                  duration: isNavbarOpen
                    ? theme.transitions.duration.enteringScreen
                    : theme.transitions.duration.leavingScreen,
                }),
            },
          }}
          open
          variant="persistent"
          className={psNavbarClass}
        >
          {content}
        </Drawer>
      )}
    </React.Fragment>
  );
}

NavBar.propTypes = {
  menus: PropTypes.array,
  openMobile: PropTypes.bool,
  onMobileClose: PropTypes.func,
  onClickLogout: PropTypes.func,
};

export default NavBar;
