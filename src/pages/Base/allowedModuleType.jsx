import { Navigate, useParams, useLocation, matchPath } from 'react-router-dom';
import { getDecryptMenu } from '@/utils/function.js';
import { DataMenu } from '@/routes/url-path';
import PropTypes from 'prop-types';

const AllowedModuleType = ({ children }) => {
  const { moduleType } = useParams();
  const { pathname } = useLocation();

  const allowedModule = ['create', 'edit'];
  const roleMenu = getDecryptMenu();
  const found =
    roleMenu?.find((item) => {
      if (!item?.path || !pathname) return false;

      const pattern = item.path.endsWith('/*') ? item.path : `${item.path}/*`;
      return !!matchPath(pattern, pathname);
    }) ?? {};

  const segments = pathname.split('/').filter(Boolean);
  const pageType = segments.find((seg) => ['create', 'edit', 'show'].includes(seg));
  const permissionMap = {
    create: found?.create,
    edit: found?.update,
    show: found?.read,
  };

  const hasPermission = pageType in permissionMap ? permissionMap[pageType] !== false : true;
  const invalidModuleType = moduleType && !allowedModule.includes(moduleType);

  if (!hasPermission || invalidModuleType) {
    return <Navigate to={DataMenu.PG_ERR_404.path} replace />;
  }

  return children;
};
AllowedModuleType.propTypes = {
  children: PropTypes.node,
};

export default AllowedModuleType;
