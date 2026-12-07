import {
  isAnyLoading,
  saveToSession,
  getFromSession,
  spasiToSnakeCase,
  getHomePagePathUrl,
  getDecryptLogoComp,
} from '@/utils/function.js';
import { AUTH_STORAGE_KEY, ENCRYPT_KEY, MENU_STORAGE_KEY } from '@/utils/constant.js';
import { resetData, login, getToken } from '@/slices/Auth.slice.js';
import { useDispatch, useSelector } from 'react-redux';
import { getRoleMenu, getAllMenu } from '@/slices/Security/RoleMng.slice.js';
import { Box, LinearProgress } from '@mui/material';
import { isAuthenticated } from '../Base/private-routes.jsx';
import { useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import { DataMenu } from '@/routes/url-path.js';
import moment from '@/utils/moment';
import storage from '@/utils/storage.js';
import CryptoJS from 'crypto-js';
import FormLogin from './formLogin.jsx';
import MotionScale from '@/components/MotionScale';
import CenterContainer from '@/components/CenterContainer';

function Login() {
  const dispatch = useDispatch();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const { statusLogin, statusGetToken } = useSelector((state) => state.auth);
  const { statusAllMenu, statusRoleMenu } = useSelector((state) => state.roleMng);
  const isLoading = isAnyLoading(statusLogin, statusAllMenu, statusRoleMenu, statusGetToken);

  useEffect(() => {
    const authorize = async () => {
      try {
        const resp = await dispatch(getToken()).unwrap();
        //decode token
        let decoded = jwtDecode(resp.token);

        //check expired token
        const exp = decoded.exp;
        const timeToken = moment(exp, 'X');
        const timeNow = moment();

        if (timeToken < timeNow) {
          sessionStorage.removeItem(AUTH_STORAGE_KEY);
          sessionStorage.removeItem(MENU_STORAGE_KEY);
          return;
        }

        //store data login to session storage
        const dataToStore = CryptoJS.AES.encrypt(
          JSON.stringify({ ...resp, status: true }),
          ENCRYPT_KEY
        );
        const stringDataToStore = dataToStore.toString();
        storage.set(AUTH_STORAGE_KEY, stringDataToStore);

        //get role user
        let roleToken = '';
        if (decoded?.roles?.length > 0) {
          roleToken = decoded.roles[0];
        }

        //get all menu backoffice
        const allMenu = await dispatch(getAllMenu()).unwrap();
        const parentMenu = allMenu.map((item) => ({
          code: item.id,
          name: item.name,
          level: 0,
          parentCode: '',
          path: `/${spasiToSnakeCase(item.name)}`,
          homePage: false,
          showOnNav: true,
        }));

        const mapChdMenu = (chd) => ({
          code: chd.id,
          name: chd.name,
          level: 1,
          parentCode: chd.parentMenu,
          path: `/${spasiToSnakeCase(chd.name)}`,
          homePage: false,
          showOnNav: true,
        });
        const childMenu = allMenu.flatMap((parent) => parent.submenus.map(mapChdMenu));
        const respRoleMenu = await dispatch(getRoleMenu(roleToken)).unwrap();
        const childId = new Set(respRoleMenu.map((item) => item.menuId));
        const roleChdMenu = childMenu.filter((item) => childId.has(item.code));
        for (const menu of roleChdMenu) {
          const findData = respRoleMenu.find((itm) => itm.menuId === menu.code) ?? {};
          menu.create = findData?.create;
          menu.read = findData?.read;
          menu.update = findData?.update;
          menu.delete = findData?.delete;
        }
        const parentId = new Set(roleChdMenu.map((item) => item.parentCode));
        let roleParentMenu = parentMenu.filter((item) => parentId.has(item.code));
        roleParentMenu = [
          {
            code: DataMenu.MNU_DASHBOARD.id,
            name: 'Dashboard',
            level: 0,
            parentCode: '',
            path: DataMenu.MNU_DASHBOARD.path,
            homePage: false,
            showOnNav: true,
          },
          ...roleParentMenu,
        ];
        const finalRoleMenu = roleParentMenu.concat(roleChdMenu);

        //store filtered menu to session store
        let menuToStore = CryptoJS.AES.encrypt(JSON.stringify(finalRoleMenu), ENCRYPT_KEY);
        storage.set(MENU_STORAGE_KEY, menuToStore.toString());

        //reset redux status and navigate to home page
        dispatch(resetData('statusLogin', 'statusGetToken'));
        handleRedirect();
      } catch {
        sessionStorage.removeItem(AUTH_STORAGE_KEY);
        sessionStorage.removeItem(MENU_STORAGE_KEY);
      }
    };

    const isLogin = isAuthenticated();
    if (isLogin) {
      handleRedirect();
    } else {
      void authorize();
    }
  }, []);

  const handleRedirect = () => {
    let redirect = searchParams.get('redirect');
    const directFromSession = getFromSession('redirect') ?? '';
    saveToSession('redirect', '');
    redirect = redirect || directFromSession;
    if (!redirect) {
      globalThis.location.href = getHomePagePathUrl();
      return;
    }

    try {
      const url = new URL(redirect, globalThis.location.origin);
      if (url.origin !== globalThis.location.origin) {
        globalThis.location.href = getHomePagePathUrl();
        return;
      }

      const target = `${url.pathname}${url.search}${url.hash}`;
      globalThis.location.href = target === '/' ? getHomePagePathUrl() : target;
    } catch {
      globalThis.location.href = getHomePagePathUrl();
    }
  };

  const onSubmitLogin = async () => {
    const redirect = searchParams.get('redirect');
    let redirectToSave = '';
    if (redirect) {
      try {
        const url = new URL(redirect, globalThis.location.origin);
        if (url.origin === globalThis.location.origin) {
          redirectToSave = `${url.pathname}${url.search}${url.hash}`;
          if (!redirectToSave.startsWith('/')) {
            redirectToSave = `/${redirectToSave}`;
          }
        }
      } catch {
        // invalid redirect
      }
    }

    saveToSession('redirect', redirectToSave);
    const resp = await dispatch(login()).unwrap();
    globalThis.location.href = resp.url;
  };

  return (
    <Box sx={{ backgroundImage: `url(data:image/png;base64,${getDecryptLogoComp().bgLogin})` }}>
      {isLoading && <LinearProgress color="secondary" />}
      <CenterContainer
        style={{
          width: '100vw',
          height: '100vh',
          backgroundSize: 'cover',
        }}
      >
        <MotionScale>
          <FormLogin loading={isLoading} onSubmit={onSubmitLogin} />
        </MotionScale>
      </CenterContainer>
    </Box>
  );
}

export default Login;
