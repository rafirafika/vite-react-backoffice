import { getDecryptMenu, getDecryptLogoComp } from '@/utils/function';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { toggleNavbar } from '@/slices/System.slice';
import { useTheme } from '@mui/material/styles';
import { Link } from 'react-router-dom';
import { Box, Button, AppBar, Toolbar, IconButton, Typography, useMediaQuery } from '@mui/material';

import IconMenu from '@mui/icons-material/Menu';
import PropTypes from 'prop-types';
import IconInput from '@mui/icons-material/Input';
import ChevronLeft from '@mui/icons-material/ChevronLeft';
import ChevronRigt from '@mui/icons-material/ChevronRight';

function TopBar(props) {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { t } = useTranslation();
  const { isNavbarOpen } = useSelector((state) => state.system);
  const { onClickMobileMenu = () => {}, onClickLogout = () => {} } = props;

  const menus = getDecryptMenu();
  const theme = useTheme();
  const isMdUp = useMediaQuery(theme.breakpoints.up('md')); // Detect if screen is `md` or larger
  const isMdDown = useMediaQuery(theme.breakpoints.down('md')); // Detect if screen is `sm` or smaller

  return (
    <AppBar elevation={0}>
      <Toolbar
        className="toolbar"
        variant="regular"
        sx={(theme) => ({
          color: '#000',
          backgroundColor: '#fff',
          zIndex: theme.zIndex.drawer + 1,
          boxShadow: 'rgba(0, 0, 0, 0.05) 0px 1px 2px 0px',
        })}
      >
        <Box
          sx={{
            left: 0,
            width: '16rem',
            height: '100%',
            display: 'flex',
            fontWeight: 600,
            color: '#FFFFFF',
            fontSize: '1.2rem',
            alignItems: 'center',
            position: 'absolute',
            letterSpacing: '0.2rem',
            justifyContent: 'center',
            borderRight: '1px solid #E8EDF2',
          }}
        >
          <Link to="/" style={{ marginTop: '10px' }}>
            <img
              alt="logo"
              src={`data:image/png;base64,${getDecryptLogoComp().logoTopBar}`}
              style={{ width: '13rem' }}
            />
          </Link>
        </Box>
        {!isMdDown && (
          <>
            <IconButton
              onClick={() => dispatch(toggleNavbar(!isNavbarOpen))}
              color="primary"
              sx={(theme) => ({
                padding: '5px',
                border: '1px solid rgb(225, 229, 235)',
                boxShadow: '0px 4px 8px 0px #0000001A',
                position: 'absolute',
                left: '14.813rem',
                background: '#ffffff',
                '&:hover': {
                  backgroundColor: theme.palette.primary.main,
                  color: '#ffffff',
                  border: 'none',
                },
              })}
            >
              {isNavbarOpen && <ChevronLeft fontSize="medium" />}
              {!isNavbarOpen && <ChevronRigt fontSize="medium" />}
            </IconButton>
            <Box ml={'2rem'}>
              <Typography variant="h6">Hi, {user.name}</Typography>
            </Box>
          </>
        )}
        <Box flexGrow={1} />
        {!isMdDown && (
          <Button
            size="large"
            variant="contained"
            color="primary"
            onClick={onClickLogout}
            endIcon={<IconInput />}
            data-testid="btn-logout-topbar"
          >
            {t('logout')}
          </Button>
        )}
        {menus && menus.length > 0 && !isMdUp && (
          <IconButton data-testid="mobile-menu-btn" onClick={onClickMobileMenu} size="large">
            <IconMenu color={'primary'} />
          </IconButton>
        )}
      </Toolbar>
    </AppBar>
  );
}

TopBar.propTypes = {
  onClickMobileMenu: PropTypes.func,
  onClickLogout: PropTypes.func,
};
export default TopBar;
