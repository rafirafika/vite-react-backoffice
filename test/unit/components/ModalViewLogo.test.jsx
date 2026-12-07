import { render, waitFor, fireEvent } from '@testing-library/react';
import { expect, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import ModalViewLogo from '@/components/ModalViewLogo';

describe('ModalViewLogo', () => {
  it('render default parameters', () => {
    render(<ModalViewLogo />);
    expect(document.querySelector('img.imgFullFit')).not.toBeInTheDocument();
  });
  it('render default onClose parameters', async () => {
    render(<ModalViewLogo openImg={'data:image/png;base64,TEST_BASE64'} />);
    expect(document.querySelector('img.imgFullFit')).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
  });
  it('trigger onClose parameters', async () => {
    const mockOnClose = vi.fn();
    const mockImg = 'data:image/png;base64,TEST_BASE64';
    render(<ModalViewLogo onClose={mockOnClose} openImg={mockImg} />);
    expect(document.querySelector('img.imgFullFit')).toBeInTheDocument();

    await userEvent.keyboard('{Escape}');

    await waitFor(() => {
      expect(mockOnClose).toHaveBeenCalled();
    });
  });
  it('trigger onClose when load invalid image', async () => {
    const mockOnClose = vi.fn();
    const mockImg = 'invalid image';
    render(<ModalViewLogo onClose={mockOnClose} openImg={mockImg} />);
    const img = document.querySelector('img.imgFullFit');
    expect(img).toBeInTheDocument();
    fireEvent.error(img);
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });
});
