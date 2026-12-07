import { createContext, useContext, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import PropTypes from 'prop-types';

const LastPathContext = createContext();

export const LastPathProvider = ({ children }) => {
  const location = useLocation();
  const lastPathRef = useRef(null);

  useEffect(() => {
    if (lastPathRef.current !== location.pathname) {
      lastPathRef.current = location.pathname;
    }
  }, [location.pathname]);

  return (
    <LastPathContext.Provider value={lastPathRef.current}>{children}</LastPathContext.Provider>
  );
};

LastPathProvider.propTypes = {
  children: PropTypes.node,
};

export const useLastPath = () => {
  return useContext(LastPathContext);
};
