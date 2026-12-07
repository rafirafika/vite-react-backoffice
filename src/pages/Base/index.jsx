import {
  Route,
  Routes,
  matchPath,
  unstable_HistoryRouter as HistoryRouter,
} from 'react-router-dom';
import { getHomePageComp, getDecryptMenu } from '@/utils/function.js';
import { Helmet, HelmetProvider } from '@dr.pogodin/react-helmet';
import { LastPathProvider } from '@/utils/context/last-path-context';
import { Suspense } from 'react';
import { history } from '@/routes/history.js';
import mappingUrl from '@/routes/mapping-url.js';
import PageLoader from '@/components/PageLoader';
import BaseLayout from '@/components/BaseLayout';
import PrivateRoute from '@/pages/Base/private-routes.jsx';
import AllowedModuleType from './allowedModuleType';
import '@/assets/css/custom.css';

function Base() {
  const PageNotFound = mappingUrl.find((r) => r.name === 'PG_ERR_NOTFOUND').Component;
  const newRoutes = mappingUrl.map((item) => {
    if (item.path === '/') {
      item.Component = getHomePageComp();
    }
    return item;
  });
  const authRoutes = newRoutes.filter((r) => r.auth);
  const publicRoutes = newRoutes.filter((r) => !r.auth);
  const roleMenu = getDecryptMenu();
  return (
    <HelmetProvider>
      <HistoryRouter history={history}>
        <LastPathProvider>
          <Suspense fallback={<PageLoader open={true} />}>
            <Routes>
              <Route element={<PrivateRoute />}>
                <Route element={<BaseLayout />}>
                  {authRoutes.map((route) => {
                    const found =
                      roleMenu?.find((item) => {
                        if (!item?.path || !route?.path) return false;

                        const pattern = item.path.endsWith('/*') ? item.path : `${item.path}/*`;
                        return !!matchPath(pattern, route.path);
                      }) ?? {};
                    return (
                      <Route
                        key={route.name}
                        path={route.path}
                        element={
                          <Suspense fallback={<PageLoader open={true} />}>
                            <AllowedModuleType>
                              <Helmet>
                                <title>{route.title}</title>
                              </Helmet>
                              <route.Component
                                title={route.title}
                                path={route.path}
                                ableToRead={found?.read}
                                ableToCreate={found?.create}
                                ableToUpdate={found?.update}
                                ableToDelete={found?.delete}
                              />
                            </AllowedModuleType>
                          </Suspense>
                        }
                      />
                    );
                  })}
                </Route>
              </Route>

              {publicRoutes.map((route) => (
                <Route
                  key={route.name}
                  path={route.path}
                  element={
                    <Suspense fallback={<PageLoader open={true} />}>
                      <Helmet>
                        <title>{route.title}</title>
                      </Helmet>
                      <route.Component title={route.title} path={route.path} />
                    </Suspense>
                  }
                />
              ))}

              {/* Handle Page Not Found (404) */}
              <Route
                path="*"
                element={
                  <Suspense fallback={<PageLoader open={true} />}>
                    <Helmet>
                      <title>Not Found</title>
                    </Helmet>
                    <PageNotFound />
                  </Suspense>
                }
              />
            </Routes>
          </Suspense>
        </LastPathProvider>
      </HistoryRouter>
    </HelmetProvider>
  );
}

export default Base;
