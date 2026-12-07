import { fireEvent, screen, render } from '@testing-library/react';
import { confirm } from '@/components/Confirmation';
import { vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import Confirmation from '@/components/Confirmation/Confirmation';

describe('Confirmation', () => {
  it('render component with empty parameters and close component', async () => {
    const promise = confirm();
    expect(await screen.findByText('Confirmation')).toBeInTheDocument();
    const btnY = await screen.findByRole('button', { name: /yes/i });
    const btnN = await screen.findByRole('button', { name: /no/i });
    expect(btnY).toBeInTheDocument();
    expect(btnN).toBeInTheDocument();
    fireEvent.click(btnN);
    await expect(promise).rejects.toThrow('User cancelled confirmation');
  });

  it('render component with parameters', async () => {
    const confirmYes = vi.fn();
    confirm({
      message: 'delete file?',
      onConfirm: confirmYes,
    });

    expect(await screen.findByText('delete file?')).toBeInTheDocument();
    const btnY = await screen.findByRole('button', { name: /yes/i });
    await userEvent.click(btnY);
    await Promise.resolve();
    expect(confirmYes).toHaveBeenCalled();
  });

  it('render component with parameters then throw catch error ', async () => {
    const error = new Error('failed confirm');
    const confirmYes = vi.fn().mockRejectedValue(error);
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    confirm({
      message: 'delete file?',
      onConfirm: confirmYes,
    });

    const btnY = await screen.findByRole('button', { name: /yes/i });

    await userEvent.click(btnY);
    await Promise.resolve();
    expect(confirmYes).toHaveBeenCalled();
    expect(consoleSpy).toHaveBeenCalledWith('onConfirm error:', error);
    consoleSpy.mockRestore();
  });
  it('call default funct when click Yes', async () => {
    render(<Confirmation message="this is test yes button" />);
    expect(screen.getByText('this is test yes button')).toBeInTheDocument();

    const yesBtn = screen.getByRole('button', { name: /yes/i });
    expect(() => {
      fireEvent.click(yesBtn);
    }).not.toThrow();
  });

  it('call default funct when click No', async () => {
    render(<Confirmation message="this is test no button" />);
    expect(screen.getByText('this is test no button')).toBeInTheDocument();
    const noBtn = screen.getByRole('button', { name: /no/i });
    expect(() => {
      fireEvent.click(noBtn);
    }).not.toThrow();
  });
});
