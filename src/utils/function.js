import { AUTH_STORAGE_KEY, MENU_STORAGE_KEY, ENCRYPT_KEY, STSLICE } from '@/utils/constant.js';
import { logoDefault } from '@/components/Theme/constant.js';
import { jwtDecode } from 'jwt-decode';
import mappingUrl, { getComponent } from '@/routes/mapping-url.js';
import moment, { DEFAULT_TIMEZONE } from '@/utils/moment';
import CryptoJS from 'crypto-js';
import storage from '@/utils/storage.js';
import i18next from '@/locales';
import SHA256 from 'crypto-js/sha256.js';
export const formatCampaignDate = (date, format = 'dd-mmm-yy') => {
  if (!date) return '';

  const m = moment(date);

  switch (format) {
    case 'dd-mmm-yy':
      return m.format('DD MMM YY');

    case 'mmm-dd-yyyy':
      return m.format('MMM DD, YYYY');

    case 'iso':
      return m.format('YYYY-MM-DD');

    default:
      return m.format(format);
  }
};

export const getDataLogin = () => {
  let data = {};
  const dataStorage = storage.get(AUTH_STORAGE_KEY);
  if (dataStorage) {
    const bytes = CryptoJS.AES.decrypt(dataStorage, ENCRYPT_KEY);
    data = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
  }
  return data;
};

export const getDecryptMenu = () => {
  const dataStorage = storage.get(MENU_STORAGE_KEY);
  let menu = [];
  if (dataStorage) {
    const bytes = CryptoJS.AES.decrypt(dataStorage, ENCRYPT_KEY);
    menu = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
  }
  return menu;
};

export const getRoleLogin = () => {
  let decoded = getDecodedToken();
  let role = 'unknown';
  if (decoded?.realm_access?.roles && decoded.realm_access.roles.length > 0) {
    if (decoded.realm_access.roles.includes('manager')) {
      role = 'manager';
    } else if (decoded.realm_access.roles.includes('operator')) {
      role = 'operator';
    } else if (decoded.realm_access.roles.includes('admin')) {
      role = 'admin';
    } else {
      role = 'other';
    }
  }
  return role;
};

export const getHomePagePathUrl = () => {
  let menu = getDecryptMenu();
  let homepage = '/';
  for (const item of menu) {
    if (item.homePage) {
      homepage = item.path;
      break;
    }
  }
  return homepage;
};
export const getHomePageComp = () => {
  let compHomePage = getComponent('MNU_DASHBOARD');
  let urlHomePage = getHomePagePathUrl();
  for (const item of mappingUrl) {
    if (item.path === urlHomePage) {
      compHomePage = item.Component;
      break;
    }
  }
  return compHomePage;
};

export const getDecodedToken = () => {
  let decoded = {};
  const dataStorage = storage.get(AUTH_STORAGE_KEY);
  if (dataStorage) {
    const bytes = CryptoJS.AES.decrypt(dataStorage, ENCRYPT_KEY);
    const dataJson = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    decoded = jwtDecode(dataJson.token);
  }
  return decoded;
};

export const getCifId = () => {
  const token = getDecodedToken();
  return token?.cifId ?? '';
};

export const getDecryptLogoComp = () => {
  const dataStorage = storage.get('logoComp-op');
  let logos = logoDefault;
  if (dataStorage) {
    const bytes = CryptoJS.AES.decrypt(dataStorage, ENCRYPT_KEY);
    logos = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
  }
  return logos;
};

export const getDecryptBgComp = () => {
  const dataStorage = storage.get('bgComp-op');
  let bg = null;
  if (dataStorage) {
    const bytes = CryptoJS.AES.decrypt(dataStorage, ENCRYPT_KEY);
    bg = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
  }
  return bg;
};

export const saveToSession = (name, data) => {
  let dataToSave = CryptoJS.AES.encrypt(JSON.stringify(data), ENCRYPT_KEY);
  storage.set(name, dataToSave.toString());
};

export const saveToLocal = (name, data) => {
  const dataToSave = CryptoJS.AES.encrypt(JSON.stringify(data), ENCRYPT_KEY);
  localStorage.setItem(name, dataToSave.toString());
};

export const getFromLocal = (name) => {
  try {
    const dataStorage = localStorage.getItem(name);
    if (!dataStorage) return null;

    const bytes = CryptoJS.AES.decrypt(dataStorage, ENCRYPT_KEY);
    const decrypted = bytes.toString(CryptoJS.enc.Utf8);

    if (!decrypted) return null;

    return JSON.parse(decrypted);
  } catch (error) {
    console.log('catch error', error);
    return null;
  }
};

export const getFromSession = (name) => {
  const dataStorage = storage.get(name);
  let string = null;
  if (dataStorage) {
    const bytes = CryptoJS.AES.decrypt(dataStorage, ENCRYPT_KEY);
    string = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
  }
  return string;
};

export const changeFavicon = (base64) => {
  let $favicon = document.querySelector('link[rel="icon"]');
  if ($favicon) {
    $favicon.href = `data:image/x-icon;base64,${base64}`;
  } else {
    $favicon = document.createElement('link');
    $favicon.rel = 'icon';
    $favicon.href = `data:image/x-icon;base64,${base64}`;
    document.head.appendChild($favicon);
  }
};

export const isEmptyObject = (obj) =>
  obj && typeof obj === 'object' && !Array.isArray(obj) && Object.keys(obj).length === 0;

export const checkEmpty = (errors, form) => {
  let errorCount = 0;

  for (const error of Object.keys(errors)) {
    if (!Array.isArray(form[error])) {
      const formErr = form[error];
      const isEmptyObj =
        typeof formErr === 'object' && (formErr === null || Object.keys(formErr).length <= 0);

      const isEmptyErr =
        typeof formErr !== 'object' &&
        (formErr === null || formErr === undefined || formErr.toString().trim() === '');

      if (isEmptyObj || isEmptyErr) {
        errorCount = errorCount + 1;
      }
    } else if (Array.isArray(form[error])) {
      if (form[error].length === 0) {
        errorCount = errorCount + 1;
      }
    }
  }
  return errorCount === 0;
};

export const messagesCheckEmpty = (errors, form) => {
  for (const error of Object.keys(errors)) {
    if (!Array.isArray(form[error])) {
      const formErr = form[error];
      const isEmptyObj =
        typeof formErr === 'object' && (formErr === null || Object.keys(formErr).length <= 0);

      const isEmptyStr = typeof formErr === 'string' && formErr.trim() === '';
      const isEmptyNonObj =
        typeof formErr !== 'object' && (form[error] === null || form[error] === undefined);

      if (isEmptyObj || isEmptyStr || isEmptyNonObj) {
        errors[error] = i18next.t('required');
      }
    } else if (Array.isArray(form[error])) {
      if (form[error].length === 0) {
        errors[error] = i18next.t('required');
      }
    }
  }
  return errors;
};

const countErrorOnObj = (obj) => {
  let count = 0;
  for (const key of Object.keys(obj)) {
    if (obj[key]) {
      count += 1;
    }
  }
  return count;
};
const countErrOnArry = (data) => {
  let count = 0;
  for (const item of data) {
    if (typeof item === 'object' && !Array.isArray(item)) {
      count += countErrorOnObj(item);
    } else if (item) {
      count += 1;
    }
  }
  return count;
};
export const checkError = (errors) => {
  let countError = 0;
  if (Array.isArray(errors)) {
    countError += countErrOnArry(errors);
  } else if (typeof errors === 'object' && errors !== null) {
    for (const item of Object.keys(errors)) {
      if (Array.isArray(errors[item])) {
        countError += countErrOnArry(errors[item]);
      } else if (typeof errors[item] === 'object' && errors[item] !== null) {
        countError += countErrorOnObj(errors[item]);
      } else if (typeof errors[item] === 'string' && errors[item]) {
        countError += 1;
      }
    }
  }

  return countError === 0;
};

export const isEqual = (anythingOne, anythingTwo) => {
  const hashOne = SHA256(anythingOne);
  const hashTwo = SHA256(anythingTwo);
  return hashOne === hashTwo;
};

export const compare = (a, b) => {
  return a
    ?.toString()
    .toUpperCase()
    .localeCompare(b?.toString().toUpperCase(), 'en', { numeric: true });
};

export const invertedCompare = (a, b) => {
  return -compare(a, b);
};

export const delay = async (ms) => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

export const blobToFile = (blob, fileName) => {
  return new File([blob], fileName, {
    lastModified: Date.now(),
    type: blob.type,
  });
};

export const downloadBlobFromUrl = (blobUrl, fileName) => {
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
};

export const findObjInArr = (arr, attrKey, valKey) => {
  if (!Array.isArray(arr)) return null;

  return (
    arr.find(
      (item) => String(item?.[attrKey] ?? '').toLowerCase() === String(valKey ?? '').toLowerCase()
    ) || null
  );
};

export const getOptionLabel = (option, key = 'name') =>
  typeof option === 'string' ? option : option?.[key] || '';

export const blobToBase64 = (blob) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onloadend = () => {
      const result = reader.result;
      const base64Prefix = result.match(/^data:(.*);base64,/);
      if (base64Prefix) {
        const mimeType = base64Prefix[1];
        const base64 = result.replace(/^data:(.*);base64,/, '');
        const fileSize = blob.size;

        resolve({ base64, mimeType, fileSize });
      } else {
        reject(new Error('Invalid base64 data'));
      }
    };

    reader.onerror = (event) => {
      reject(new Error(`FileReader error: ${event?.message || 'Unknown error'}`));
    };

    reader.readAsDataURL(blob); // convert blob to base64
  });
};

export const base64ToBlob = (base64, mimeType = '') => {
  // Separate URL data prefix if any
  const base64String = base64.split(',')[1] || base64;

  // Decode base64 to byte array
  const byteCharacters = atob(base64String);
  const byteNumbers = Array.from(byteCharacters, (char) => char.codePointAt(0));
  const byteArray = new Uint8Array(byteNumbers);

  // Create a blob using a byte array
  return new Blob([byteArray], { type: mimeType });
};

export const ucfirst = (str) => {
  if (str) {
    return str
      .split(' ')
      .map((itm) => itm.charAt(0).toUpperCase() + itm.slice(1))
      .join(' ');
  }

  return '';
};

export const isNumber = (text) => {
  const pattern = /^\d+$/;
  if (text !== undefined && text !== null) {
    return pattern.test(String(text)); // Konversi eksplisit ke string
  }
  return false;
};

export const formatBytes = (bytes, decimals = 2) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = Math.max(0, decimals);
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

export const convertMBToBytes = (mb) => {
  const base = 1048576;
  let bytes = mb * base;
  return bytes;
};

export const autoScrollTo = (idElement) => {
  let offset = 100;
  if (document.getElementById(idElement)) {
    window.scrollTo({
      behavior: 'smooth',
      top:
        document.getElementById(idElement).getBoundingClientRect().top -
        document.body.getBoundingClientRect().top -
        offset,
    });
  }
};

export const isAnyLoading = (...statuses) => statuses.includes(STSLICE.loading);
export const isAnySuccess = (...statuses) => statuses.includes(STSLICE.success);
export const isAnyError = (...statuses) => statuses.includes(STSLICE.error);
export const isAnyFulfilled = (...statuses) => statuses.includes('fulfilled');

export const lowerString = (str) => String(str ?? '').toLowerCase();

export const convertToMils = (seconds) => {
  let val = 20000;
  const numSeconds = Number(seconds);
  if (!Number.isNaN(numSeconds) && numSeconds > 0) {
    val = numSeconds * 1000;
  }
  return val;
};

export const downloadFromUrl = (url, filename = 'download.pdf') => {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();

  URL.revokeObjectURL(url); // Bersihkan URL blob setelah digunakan
};

export const getQueryString = (field, url) => {
  const href = url ?? globalThis.location.search;
  const reg = new RegExp('[?&]' + field + '=([^&#]*)', 'i');
  const string = reg.exec(href);
  return string ? string[1] : null;
};

export const imageUrlToBase64 = async (url) => {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch image');

    const blob = await response.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = () => {
        const base64data = reader.result.split(',')[1];
        resolve(base64data);
      };
      reader.onerror = () => {
        console.error('Error reading file');
        resolve(null);
      };
    });
  } catch (error) {
    console.error('Error converting image:', error);
    return null;
  }
};

export const decodeFileFromURL = (url, fileName = 'download', extension = 'png') => {
  if (url) {
    fetch(url)
      .then((resp) => resp.blob())
      .then((blob) => {
        const file = new File([blob], fileName, { type: extension });
        const url = globalThis.URL.createObjectURL(file);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        globalThis.URL.revokeObjectURL(url);
      });
  }
};

export const getTypeDecodeFile = (ext) => {
  let typeDecode = 'data:image/png';
  let typeFile = ext.toLowerCase();
  if (typeFile === 'xls' || typeFile === 'xlsx') {
    typeDecode = 'data:application/vnd.ms-excel';
  } else if (typeFile === 'doc' || typeFile === 'docx') {
    typeDecode = 'data:application/msword';
  } else if (typeFile === 'ppt' || typeFile === 'pptx') {
    typeDecode = 'data:application/vnd.ms-powerpoint';
  } else if (typeFile === 'pdf') {
    typeDecode = 'data:application/pdf';
  } else if (typeFile === 'jpg' || typeFile === 'jpeg') {
    typeDecode = 'data:image/jpeg';
  } else if (typeFile === 'bmp') {
    typeDecode = 'data:image/bmp';
  } else if (typeFile === 'gif') {
    typeDecode = 'data:image/gif';
  } else if (typeFile === 'txt') {
    typeDecode = 'data:text/plain';
  }
  return typeDecode;
};

export const debounce = (fn, delay) => {
  let handler;
  return (...args) => {
    if (handler) {
      clearTimeout(handler);
    }
    handler = setTimeout(() => {
      fn(...args);
    }, delay);
  };
};

export const getBase64FromUrl = (url) => {
  return fetch(url)
    .then((response) => response.blob())
    .then((blob) => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result.split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    })
    .catch((err) => console.log('get image error:', err));
};
export const getRootPath = () => {
  const path = globalThis.location.pathname;
  return '/' + path.split('/')[1];
};

export const getParentPath = (pathname) => {
  const first = pathname.split('/').find(Boolean);
  return first ? `/${first}` : '/';
};

export const c_date = (value) => {
  if (!value) return '';
  return moment(value).format('DD/MM/YYYY');
};

export const c_datetime = (value) => {
  if (!value) return '';
  return moment(value).format('DD/MM/YYYY HH:mm:ss');
};
export const c_date12time = (value) => {
  if (!value) return '';
  return moment(value).format('DD/MM/YYYY hh:mm:ss A');
};

export const c_dateStr = (value) => {
  if (!value) return '';
  const date = moment(value);
  return date.isValid() ? date.format('DD/MM/YYYY') : value;
};

export const c_time12 = (value) => {
  if (!value) return '';
  return moment(value, 'HH:mm:ss').format('hh:mm A');
};

export const c_ISOtoTime24 = (value) => {
  if (!value) return '';

  //change year to current one, avoid issue gmt malay in 1970 different with now, from gmt+7:30 to gmt+8
  const utc = moment.utc(value);
  const m = moment.utc({
    year: moment().year(),
    month: moment().month(),
    date: moment().date(),
    hour: utc.hour(),
    minute: utc.minute(),
    second: utc.second(),
  });

  return m.tz(DEFAULT_TIMEZONE).format('HH:mm:ss');
};

export const safeFixed = (num, fix = 2) => (Number.isFinite(num) ? num.toFixed(fix) : '0.00');

export const stripHtml = (htmlString = '') => {
  const doc = new DOMParser().parseFromString(htmlString, 'text/html');
  return doc.body.textContent || '';
};

export const stripHtmlAddSpace = (htmlString = '') => {
  const doc = new DOMParser().parseFromString(htmlString, 'text/html');

  // add spase inter block element
  const blockTags = ['p', 'li', 'ul', 'ol', 'br'];
  for (const tag of blockTags) {
    for (const el of doc.querySelectorAll(tag)) {
      el.after(' ');
    }
  }

  return doc.body.textContent || '';
};

export const isUrlValid = (value) => {
  if (!value) return false;
  const regexUrl = /https?:\/\/[\w.-]+\.[A-Za-z]{2,}/;
  return regexUrl.test(value);
};

export const isValidDomain = (value, whiteDomain = []) => {
  if (!value) return true;
  try {
    const domain = new URL(value).hostname;
    return whiteDomain.includes(domain);
  } catch {
    return false;
  }
};

export const extractFiles = (files) => {
  const { name, size, type } = files;
  const extension = name.substring(name.lastIndexOf('.') + 1);
  const lastIndex = name.lastIndexOf(extension);
  const fileName = name.substring(0, lastIndex - 1);
  const regx = new RegExp(/^[a-zA-Z0-9 ]{1,200}$/);
  const validName = regx.test(fileName);

  return { name, size, validName, extension, type };
};

export const isISODateString = (value) =>
  typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/.test(value);

export const c_IsoToDate = (value) => {
  if (!isISODateString(value)) return null;

  const m = moment(value, moment.ISO_8601, true);
  return m.isValid() ? m : null;
};

export const spasiToSnakeCase = (val) => {
  if (!val) return '';
  return val.replace(/\s+/g, '_').toLowerCase(); //NOSONAR
};

export const spasiToCamelCase = (val) => {
  if (!val) return '';
  return val
    ?.trim()
    .toLowerCase()
    .split(/\s+/)
    .map((word, i) => (i === 0 ? word : word.charAt(0).toUpperCase() + word.slice(1)))
    .join('');
};

export const snakeToSpasiUpperCase = (val) => {
  if (!val) {
    return '';
  }
  return val.replaceAll('_', ' ').replace(/\b\w/g, (char) => char.toUpperCase()); //NOSONAR
};

export const isEmpty = (v) => v === null || v === undefined || v === '';
export const trim = (v) => {
  return String(v ?? '')
    .replace(/\s+/g, ' ')
    .trim();
};
