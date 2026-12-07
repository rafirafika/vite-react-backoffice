import React from 'react';
import ReactDOM from 'react-dom/client';
import Confirmation from './Confirmation';
import ThemeProvider from '@/components/Theme/themeFromSession';

export const confirm = (options = {}) => {
  return new Promise((resolve, reject) => {
    const div = document.createElement('div');
    document.body.appendChild(div);

    const root = ReactDOM.createRoot(div);
    const handleClose = () => {
      root.unmount();
      div.remove();
      reject(new Error('User cancelled confirmation'));
    };

    const handleConfirm = async () => {
      try {
        if (options.onConfirm) await options.onConfirm();
        root.unmount();
        div.remove();
        resolve();
      } catch (err) {
        console.error('onConfirm error:', err);
      }
    };

    root.render(
      <ThemeProvider>
        <Confirmation {...options} onConfirm={handleConfirm} onClose={handleClose} />
      </ThemeProvider>
    );
  });
};
