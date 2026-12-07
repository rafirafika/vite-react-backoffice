import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { afterEach, expect, vi } from 'vitest';
import Editor from '@/components/RichTextEditor/Editor';
import MenuButtonLineBreak from '@/components/RichTextEditor/LineBreak';
import userEvent from '@testing-library/user-event';

document.elementFromPoint = vi.fn(() => null);

HTMLElement.prototype.getBoundingClientRect = vi.fn(() => ({
  x: 0,
  y: 0,
  top: 0,
  left: 0,
  bottom: 20,
  right: 100,
  width: 100,
  height: 20,
  toJSON: () => {},
}));

HTMLElement.prototype.getClientRects = vi.fn(() => [
  {
    x: 0,
    y: 0,
    top: 0,
    left: 0,
    bottom: 20,
    right: 100,
    width: 100,
    height: 20,
  },
]);

Range.prototype.getBoundingClientRect = vi.fn(() => ({
  x: 0,
  y: 0,
  top: 0,
  left: 0,
  bottom: 20,
  right: 100,
  width: 100,
  height: 20,
  toJSON: () => {},
}));

Range.prototype.getClientRects = vi.fn(() => [
  {
    x: 0,
    y: 0,
    top: 0,
    left: 0,
    bottom: 20,
    right: 100,
    width: 100,
    height: 20,
  },
]);

describe('Editor', () => {
  afterEach(() => {
    cleanup();
  });
  it('render value on editor', async () => {
    const mockOnChange = vi.fn();
    render(
      <Editor id="testEditor" name="emailTxt" value="this is an email" onChange={mockOnChange} />
    );
    expect(screen.getByText('this is an email')).toBeInTheDocument();
    const clsEditor = document.querySelector('.ProseMirror');
    expect(clsEditor).toBeInTheDocument();
    await userEvent.click(clsEditor);
    await userEvent.keyboard(' testing');
    expect(mockOnChange).toHaveBeenCalled();
    expect(mockOnChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        id: 'testEditor',
        name: 'emailTxt',
      })
    );
  });
  it('render disabled editor', () => {
    render(<Editor id="testEditor" name="emailTxt" value="this is an email" disabled={true} />);
    const clsEditor = document.querySelector('.ProseMirror');
    expect(globalThis.getComputedStyle(clsEditor).backgroundColor).toBe('rgb(245, 245, 245)');
    expect(globalThis.getComputedStyle(clsEditor).cursor).toBe('not-allowed');
  });
  it('trigger upload image', () => {
    globalThis.URL.createObjectURL = vi.fn(() => 'blob:test');
    const file = new File(['logo'], 'image.png', { type: 'image/png' });
    render(<Editor id="testEditor" name="emailTxt" value="this is an email" />);
    const input = document.querySelector('input[type="file"]');
    expect(input).toBeInTheDocument();

    fireEvent.change(input, {
      target: {
        files: [file],
      },
    });

    expect(globalThis.URL.createObjectURL).toHaveBeenCalledWith(file);
  });
});

describe('LineBreak', () => {
  afterEach(() => {
    cleanup();
  });
  it('trigger line break', () => {
    const runMock = vi.fn();

    const editorMock = {
      chain: vi.fn(() => ({
        focus: vi.fn(() => ({
          setHardBreak: vi.fn(() => ({
            run: runMock,
          })),
        })),
      })),
      can: vi.fn(() => ({
        chain: vi.fn(() => ({
          focus: vi.fn(() => ({
            setHardBreak: vi.fn(() => ({
              run: vi.fn(() => true),
            })),
          })),
        })),
      })),
    };
    render(<MenuButtonLineBreak editor={editorMock} />);
    const btnLB = document.querySelector('button[data-testid="line-break"]');
    expect(btnLB).toBeInTheDocument();
    fireEvent.click(btnLB);

    expect(runMock).toHaveBeenCalled();
  });
});
