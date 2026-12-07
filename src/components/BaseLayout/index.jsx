import { logout } from '@/slices/Auth.slice.js';
import { Outlet } from 'react-router-dom';
import { confirm } from '@/components/Confirmation';
import { Grid, Box } from '@mui/material';
import { useWindowSize } from '@/utils/hooks.js';
import { useTranslation } from 'react-i18next';
import { getDecryptMenu } from '@/utils/function.js';
import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { AUTH_STORAGE_KEY, MENU_STORAGE_KEY } from '@/utils/constant.js';
import TopBar from './TopBar.jsx';
import NavBar from './NavBar.jsx';

const BaseLayout = () => {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const { isNavbarOpen } = useSelector((state) => state.system);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [menus, setMenus] = useState([]);
  const windowSize = useWindowSize();

  const onClickLogout = () => {
    setMobileNavOpen(false);
    confirm({
      message: t('confirmLogout'),
      onConfirm: async () => {
        const resp = await dispatch(logout()).unwrap();
        sessionStorage.removeItem(AUTH_STORAGE_KEY);
        sessionStorage.removeItem(MENU_STORAGE_KEY);
        globalThis.location.href = resp.url;
      },
    }).catch(() => {});
  };

  useEffect(() => {
    setMobileNavOpen(false);
  }, [windowSize]);

  useEffect(() => {
    const menu = getDecryptMenu();
    const getChildren = (parent) => {
      let children = [];

      for (const chd of menu) {
        if (chd.level === 1 && chd.parentCode === parent.code) {
          const child = {
            code: chd.code,
            label: chd.name,
            path: chd.path,
            children: [],
            showOnNav: chd.showOnNav,
          };

          const childrenLevel2 = menu.filter((x) => x.level === 2 && x.parentCode === chd.code);
          if (childrenLevel2.length > 0) {
            child.children = childrenLevel2.map((lv2) => ({
              code: lv2.code,
              label: lv2.name,
              path: lv2.path,
              showOnNav: lv2.showOnNav,
            }));
          }

          children.push(child);
        }
      }

      children.sort((a, b) => a.label.localeCompare(b.label));
      return children;
    };

    let newMenu = [];
    for (const item of menu) {
      if (item.showOnNav) {
        if (item.level === 0) {
          let children = getChildren(item);
          const parent = {
            label: item.name,
            path: item.path,
            code: item.code,
            children: children,
          };
          newMenu.push(parent);
        }
      }
    }
    setMenus(newMenu);
  }, []);

  return (
    <Box
      sx={(theme) => ({
        backgroundColor: theme.palette.background.dark,
        display: 'flex',
        height: '100%',
        overflow: 'hidden',
        width: '100%',
      })}
    >
      <TopBar onClickMobileMenu={() => setMobileNavOpen(true)} onClickLogout={onClickLogout} />
      {menus.length > 0 && (
        <NavBar
          onMobileClose={() => setMobileNavOpen(false)}
          openMobile={mobileNavOpen}
          onClickLogout={onClickLogout}
          menus={menus}
        />
      )}
      <Box
        sx={{
          display: 'flex',
          flex: '1 1 auto',
          overflow: 'hidden',
          paddingTop: '4rem',
          backgroundColor: 'white',
          minHeight: '100vh',
          paddingLeft: { xs: '0px', md: '4.375rem' },
          transition: (theme) =>
            theme.transitions.create('padding', {
              easing: theme.transitions.easing.easeIn,
              duration: theme.transitions.duration.leavingScreen,
            }),
          ...(menus.length > 0 &&
            isNavbarOpen === true && {
              paddingLeft: { xs: '0px', md: '16rem' },
              transition: (theme) =>
                theme.transitions.create('padding', {
                  easing: theme.transitions.easing.easeOut,
                  duration: theme.transitions.duration.enteringScreen,
                }),
            }),
        }}
      >
        <Grid
          container
          width={'100%'}
          style={{
            background: '#F5F5FA',
          }}
        >
          <Grid size={{ xs: 12, sm: 12, md: 12 }}>
            <Outlet />
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
};

export default BaseLayout;
