import { render, fireEvent, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import InputFileChildComp from '@/components/Input/input-file-childcomp';

const file = new File(['hello'], 'hello.png', { type: 'image/png' });

describe('InputFileChildComp', () => {
  beforeEach(() => {
    globalThis.FileReader = vi.fn(function () {
      this.readAsDataURL = vi.fn();
      setTimeout(() => {
        this.result = 'data:image/png;base64,TEST_BASE64';

        if (this.onload) {
          this.onload();
        }
      }, 0);
    });
  });
  it('render component with default parameters and trigger default onChange', () => {
    render(<InputFileChildComp />);
    const input = document.querySelector('input#file-upload');
    expect(input).toBeInTheDocument();
    fireEvent.change(input, { target: { files: [file] } });
  });
  it('trigger mock onChange and base64 false', async () => {
    const mockOnChange = vi.fn();
    render(<InputFileChildComp onChange={mockOnChange} base64={false} />);
    const input = document.querySelector('input#file-upload');
    fireEvent.change(input, { target: { files: [file] } });
    await waitFor(() => {
      expect(mockOnChange).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          name: 'hello.png',
          type: 'image/png',
        })
      );
    });
  });
  it('trigger mock onChange for multiple value and base64', async () => {
    const mockOnChange = vi.fn();
    const file1 = new File(['a'], 'a.png', { type: 'image/png' });
    const file2 = new File(['b'], 'b.png', { type: 'image/png' });
    render(<InputFileChildComp onChange={mockOnChange} multiple={true} />);
    const input = document.querySelector('input#file-upload');
    fireEvent.change(input, { target: { files: [file1, file2] } });
    await waitFor(() => {
      expect(mockOnChange).toHaveBeenCalled();
    });
    const secondArg = mockOnChange.mock.calls[0][1];
    expect(secondArg).toHaveLength(2);
  });
});
