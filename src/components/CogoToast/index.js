import { toast } from 'react-toastify';


const ToastHandler = (type, message) => {
  let formattedMessage;

  if (typeof message === 'string') {
    formattedMessage = message;
  } else if (Array.isArray(message)) {
    formattedMessage = message.join(', '); // Merge arrays into strings
  } else {
    formattedMessage = JSON.stringify(message ?? 'Unknown error');
  }

  toast[type](formattedMessage);
};

// Override all cogoToast methods
const customToast = {
  error: (message) => ToastHandler('error', message),
  warn: (message) => ToastHandler('warn', message),
  warning: (message) => ToastHandler('warning', message),
  success: (message) => ToastHandler('success', message),
  info: (message) => ToastHandler('info', message),
  loading: (message) => ToastHandler('loading', message),
  dark: (message) => ToastHandler('dark', message),
};

export default customToast;
