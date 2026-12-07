import { ToastContainer, Flip } from 'react-toastify';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import Base from '@/pages/Base';
import store from '@/stores';
import ThemeProvider from '@/components/Theme';
import '@/locales';

const container = document.getElementById('root');
const root = createRoot(container);
root.render(
  <ThemeProvider>
    <Provider store={store}>
      <Base />
    </Provider>
    <ToastContainer
      theme="dark"
      autoClose={2000}
      transition={Flip}
      position="top-center"
      pauseOnHover={true}
    />
  </ThemeProvider>
);
