const isProd = import.meta.env.MODE === 'production';
const API_ENDPOINTV1 = isProd
  ? `${globalThis.origin}/api/v1/`
  : `${globalThis.origin}/proxy-kif/api/v1/`;
const API_ENDPOINTV3 = isProd
  ? `${globalThis.origin}/api/v3/`
  : `${globalThis.origin}/proxy-kif/api/v3/`;
const API_ENDPOINTV2 = isProd
  ? `${globalThis.origin}/api/v2/`
  : `${globalThis.origin}/proxy-kif/api/v2/`;
const ENCRYPT_KEY = 'kaf-teravin';
const AUTH_STORAGE_KEY = 'kaf-auth';
const MENU_STORAGE_KEY = 'kaf-menu';
const STSLICE = {
  loading: 'loading',
  success: 'success',
  error: 'error',
};
export {
  AUTH_STORAGE_KEY,
  MENU_STORAGE_KEY,
  API_ENDPOINTV2,
  API_ENDPOINTV1,
  API_ENDPOINTV3,
  ENCRYPT_KEY,
  STSLICE,
};
