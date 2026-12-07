import React, { useEffect } from 'react';
import { getDataLogin, getDecodedToken, getDecryptMenu } from '@/utils/function.js';
import { Navigate, Outlet, useLocation, matchPath } from 'react-router-dom';
import { AUTH_STORAGE_KEY, MENU_STORAGE_KEY } from '@/utils/constant.js';
import { useDispatch } from 'react-redux';
import { jwtDecode } from 'jwt-decode';
import { DataMenu } from '@/routes/url-path.js';
import { setUser } from '@/slices/Auth.slice.js';
import Toast from '@/components/CogoToast';
import moment from '@/utils/moment';

export const isAuthenticated = () => {
  const dataLogin = getDataLogin();
  if (Object.keys(dataLogin).length > 0) {
    const decodedToken = jwtDecode(dataLogin.token);
    const status = dataLogin.status;
    const exp = decodedToken.exp;
    const timeToken = moment(exp, 'X');
    const timeNow = moment();

    if (status && exp > 0 && timeToken > timeNow) {
      return true;
    } else {
      Toast.error('Your token has expired, please re-login.');
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
      sessionStorage.removeItem(MENU_STORAGE_KEY);
      return false;
    }
  }
  return false;
};

const PrivateRoute = () => {
  const location = useLocation();
  const dispatch = useDispatch();
  const auth = isAuthenticated();

  useEffect(() => {
    if (auth) {
      const decoded = getDecodedToken();
      const newUser = {
        name: decoded.name ?? 'Admin',
        last_login: '',
      };
      dispatch(setUser(newUser));
    }
  }, [auth]);

  if (!auth) {
    return (
      <Navigate
        replace
        to={{
          pathname: DataMenu.PG_LOGIN.path,
          search: `?redirect=${location.pathname}${location.search}`,
        }}
      />
    );
  }

  // Logic for route based on menu or default 404 redirection
  const menu = getDecryptMenu();
  const menuPath = menu.map((item) => item.path);
  const isMatched = menuPath?.some((path) =>
    matchPath({ path, end: path === '/' }, location?.pathname)
  );
  if (isMatched) {
    return <Outlet />;
  }

  return <Navigate replace to={{ pathname: DataMenu.PG_ERR_404.path }} />;
};

export default PrivateRoute;
