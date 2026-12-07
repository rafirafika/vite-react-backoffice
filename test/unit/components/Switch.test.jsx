import { render, screen, within, waitFor, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import Switch from '@/components/Input/switch';

describe('Switch', () => {
  it('render with default parameters', () => {
    render(<Switch />);
    const thumb = document.querySelector('.MuiSwitch-root span.MuiSwitch-thumb');
    expect(thumb).toBeInTheDocument();
    fireEvent.click(thumb);
  });
  it('render loading', () => {
    render(<Switch loading={true} />);
    const loading = document.querySelector('.MuiSkeleton-root');
    expect(loading).toBeInTheDocument();
  });
  it('trigger onChange', () => {
    const mockOnChange = vi.fn();
    render(<Switch name="isActive" onChange={mockOnChange} />);
    const thumb = document.querySelector('.MuiSwitch-root span.MuiSwitch-thumb');
    fireEvent.click(thumb);
    expect(mockOnChange).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'isActive',
        checked: true,
      })
    );
  });
});
