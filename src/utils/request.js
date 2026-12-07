import { AUTH_STORAGE_KEY, ENCRYPT_KEY, MENU_STORAGE_KEY } from '@/utils/constant.js';
import { getRootPath } from './function';
import { DataMenu } from '@/routes/url-path';
import { history } from '@/routes/history.js';
import storage from '@/utils/storage.js';
import i18next from '@/locales';
import CryptoJS from 'crypto-js';
import Toast from '@/components/CogoToast';

const headersWithAuth = (data, headerOptions = {}) => {
  const headers = new Headers();

  const dataStorage = storage.get(AUTH_STORAGE_KEY);
  if (dataStorage) {
    const bytes = CryptoJS.AES.decrypt(dataStorage, ENCRYPT_KEY);
    const dataJSON = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    const token = dataJSON.token;
    headers.set('Authorization', `Bearer ${token}`);
  }

  headers.set('x-timezone', 'Asia/Kuala_Lumpur');

  // Default Content-Type (NON FormData)
  if (!(data instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  // Override manual headers
  for (const [key, value] of Object.entries(headerOptions)) {
    headers.set(key, value);
  }

  return headers;
};

const getUrlData = (url, requestType, data) => {
  let newUrl = url;
  let body = null;
  if (requestType === 'GET') {
    newUrl = new URL(url);
    for (const key of Object.keys(data)) {
      newUrl.searchParams.append(key, data[key]);
    }
  } else if (requestType === 'POST_NON_JSON') {
    body = data;
  } else if (['POST', 'DELETE', 'PUT', 'PATCH'].includes(requestType)) {
    body = JSON.stringify(data);
  }
  return { newUrl, body };
};

export const submit = (requestType, url, data = {}, requestOptions = {}, handleErr = true) => {
  const headers = headersWithAuth(data, requestOptions);

  const handleResponse = async (response) => {
    const contentType = response.headers.get('content-type');

    // SUCCESS RESPONSE
    // =====================
    if (response.ok) {
      if (contentType?.includes('application/json')) {
        return response.json();
      }

      if (contentType?.includes('text/plain')) {
        return response.text();
      }

      if (contentType && typeof response.blob === 'function') {
        return response.blob();
      }

      return null;
    }

    // ERROR BODY HANDLING
    // =====================
    let errorBody;

    try {
      errorBody = contentType?.includes('application/json')
        ? await response.json()
        : await response.text();
    } catch {
      errorBody = {
        errorCode: response.status,
        message: 'Unexpected Error',
      };
    }

    const error = new Error(errorBody?.message || 'Unexpected Error');
    error.status = response.status;
    error.body = errorBody;

    throw error;
  };

  const handleResponseError = (error) => {
    const { status, body } = error;
    const { errorCode, message } = body;

    const errorCodeList = {
      ['LOV-00002']: {
        callback: () => {
          history.push(getRootPath());
        },
      },
      ['FD-00404']: {
        callback: () => {
          history.push(getRootPath());
        },
      },
      ['F-0404']: {
        callback: () => {
          history.push(getRootPath());
        },
      },
      ['CPG-0404']: {
        callback: () => {
          history.push(getRootPath());
        },
      },
      ['TNC-00404']: {
        callback: () => {
          history.push(getRootPath());
        },
      },
      ['LP-00404']: {
        callback: () => {
          history.push(getRootPath());
        },
      },
      ['TCO-00404']: {
        callback: () => {
          history.push(getRootPath());
        },
      },
      ['CS-00404']: {
        callback: () => {
          history.push(getRootPath());
        },
      },
      ['RPI-0404']: {
        callback: () => {
          history.push(getRootPath());
        },
      },
      ['T-00404']: {
        callback: () => {
          history.push(getRootPath());
        },
      },
      ['PBC-00404']: {
        callback: () => {
          history.push(getRootPath());
        },
      },
      ['BNK-0404']: {
        callback: () => {
          history.push(getRootPath());
        },
      },
      ['AL-00404']: {
        callback: () => {
          history.push(getRootPath());
        },
      },
      ['EV']: {
        callback: () => {},
      },

      ['ERROR']: {
        callback: () => {},
      },
    };

    if (status === 404) {
      Toast.error(i18next.t('noService'));
      history.push(getRootPath());
      return;
    }

    if (status === 502 || status === 504) {
      history.push(DataMenu.PG_ERR_500.path);
      return;
    }
    if (status === 403) {
      history.push(DataMenu.PG_ERR_403.path);
      return;
    }
    if (status === 409 || status === 401) {
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
      sessionStorage.removeItem(MENU_STORAGE_KEY);
      const path = status === 409 ? DataMenu.PG_ERR_409.path : DataMenu.PG_ERR_401.path;
      history.push(path);
      return;
    }

    if (errorCodeList[errorCode]) {
      Toast.error(message);
      setTimeout(() => errorCodeList[errorCode].callback(), 1000);
    } else if (errorCode === 'access_denied') {
      Toast.error(i18next.t('accessDenied'));
    } else {
      Toast.error(`Error ${status} : ${message ?? 'Unexpected Error'}`);
    }
  };

  return new Promise((resolve, reject) => {
    const { newUrl, body } = getUrlData(url, requestType, data);
    const newData = {
      method: requestType === 'POST_NON_JSON' ? 'POST' : requestType,
      headers,
      ...(body ? { body } : {}),
      ...(requestOptions.withCredentials ? { credentials: 'include' } : {}),
    };
    fetch(newUrl, newData)
      .then(handleResponse)
      .then(resolve)
      .catch((error) => {
        if (handleErr) {
          handleResponseError(error);
        }
        reject(error);
      });
  });
};
