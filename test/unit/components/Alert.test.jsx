import { render, screen, act, fireEvent } from '@testing-library/react';
import { expect, vi } from 'vitest';
import Alert from '@/components/Alert';

// mock MotionScale
vi.mock('@/components/MotionScale', () => ({
  default: ({ children }) => <div>{children}</div>,
}));

describe('Alert', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  it('should not render when open is false', () => {
    const { container } = render(<Alert open={false}>Test</Alert>);
    expect(container.firstChild).toBeNull();
  });

  it('should render children when open is true', () => {
    render(<Alert open={true}>Alert Content</Alert>);
    expect(screen.getByText('Alert Content')).toBeInTheDocument();
  });

  it('should call onClose after 10 seconds', () => {
    const onClose = vi.fn();
    render(
      <Alert open={true} onClose={onClose}>
        Timer Alert
      </Alert>
    );

    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(onClose).toHaveBeenCalledWith(false);
  });

  it('should call onClose when close button is clicked', () => {
    const onClose = vi.fn();

    render(
      <Alert open={true} onClose={onClose}>
        Click Close
      </Alert>
    );

    const button = screen.getByRole('button');
    button.click();
    expect(onClose).toHaveBeenCalledWith(false);
  });
  it('should use default props correctly', () => {
    render(<Alert open={true}>Default Props</Alert>);
    const alert = screen.getByText('Default Props');
    expect(alert).toBeInTheDocument();
  });

  it('trigger default onClose when close button is clicked', () => {
    const onClose = vi.fn();
    render(<Alert open={true}>Click Close</Alert>);
    const button = screen.getByRole('button');
    expect(() => {
      fireEvent.click(button);
    }).not.toThrow();
    expect(onClose).not.toHaveBeenCalled();
  });
});
