import { render, screen } from '@testing-library/react';
import { ToastContainer } from 'react-toastify';
import { beforeEach } from 'vitest';
import customToast from '@/components/CogoToast';

const caseType = [
  { type: 'error', msg: 'this is an error', cls: 'Toastify__toast--error' },
  { type: 'warning', msg: 'this is warning', cls: 'Toastify__toast--warning' },
  { type: 'warn', msg: 'this is warning', cls: 'Toastify__toast--warning' },
  { type: 'success', msg: 'this is success', cls: 'Toastify__toast--success' },
  { type: 'info', msg: 'this is an info', cls: 'Toastify__toast--info' },
  { type: 'loading', msg: 'this is loading', cls: ' Toastify__toast--default' },
  { type: 'dark', msg: 'this is dark type', cls: ' Toastify__toast-theme--dark' },
];
describe('customToast', () => {
  beforeEach(() => {
    render(<ToastContainer />);
  });
  it.each(caseType)('render alert $type message string ', async ({ type, msg, cls }) => {
    customToast[type](msg);
    const el = await screen.findByText(msg);
    expect(el).toBeInTheDocument();
    const toast = el.closest('.Toastify__toast');
    expect(toast).toHaveClass(cls);
  });
  it('render alert message array', async () => {
    customToast.error(['this', 'is', 'array', 'message']);
    const el = await screen.findByText('this, is, array, message');
    expect(el).toBeInTheDocument();
  });
  it('render alert message object', async () => {
    customToast.error({ message: 'this is object message' });
    const el = await screen.findByText('{"message":"this is object message"}');
    expect(el).toBeInTheDocument();
  });
  it('render alert empty message', async () => {
    customToast.error(null);
    const el = await screen.findByText('"Unknown error"');
    expect(el).toBeInTheDocument();
  });
});
