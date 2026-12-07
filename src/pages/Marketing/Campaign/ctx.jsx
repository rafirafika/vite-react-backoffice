import { createContext, useContext, useState, useMemo } from 'react';
import PropTypes from 'prop-types';

const CampaignContext = createContext();

const CampaignProvider = ({ children }) => {
  const [form, setForm] = useState({
    id: '',
    name: '',
    type: '',
    desc: '',
    extUrl: '',
    endDate: null,
    startDate: null,
    dateFormat: 'MM/DD/YYYY',
    productCategoryCd: '',
  });

  const value = useMemo(
    () => ({
      form,
      setForm,
    }),
    [form, setForm]
  );

  return <CampaignContext.Provider value={value}>{children}</CampaignContext.Provider>;
};

CampaignProvider.propTypes = {
  children: PropTypes.node,
};

export const useCampaign = () => {
  return useContext(CampaignContext);
};

export function withCampaignProvider(Component) {
  return function WrappedComponent(props) {
    return (
      <CampaignProvider>
        <Component {...props} />
      </CampaignProvider>
    );
  };
}
