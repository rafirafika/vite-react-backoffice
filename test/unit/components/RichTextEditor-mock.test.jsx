import { render, cleanup } from '@testing-library/react';
import { afterEach, expect, vi } from 'vitest';
import Editor from '@/components/RichTextEditor/Editor';
import * as MuiTiptap from 'mui-tiptap';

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
let withEditor = true;
let capturedProps;
const mocks = {
  setContent: vi.fn(),
};
vi.mock('mui-tiptap', async () => {
  const actual = await vi.importActual('mui-tiptap');
  const React = await vi.importActual('react');
  return {
    ...actual,
    insertImages: vi.fn(),
    RichTextEditor: React.forwardRef((props, ref) => {
      capturedProps = props;

      if (ref && withEditor) {
        ref.current = {
          editor: {
            getHTML: vi.fn(() => '<p>mock</p>'),
            getText: vi.fn(() => 'mock'),
            commands: {
              setContent: mocks.setContent,
            },
          },
        };
      }
      return <div data-testid="rte" />;
    }),
    LinkBubbleMenu: () => <div />,
    TableBubbleMenu: () => <div />,
  };
});

globalThis.DragEvent = class DragEvent {};

describe('Editor Mock', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });
  afterEach(() => {
    cleanup();
  });

  it('trigger handlePaste image upload', () => {
    globalThis.URL.createObjectURL = vi.fn(() => 'blob:test');
    render(<Editor />);
    const file = new File(['hello'], 'image.png', { type: 'image/png' });
    const event = {
      clipboardData: {
        files: [file],
      },
    };
    const result = capturedProps.editorProps.handlePaste(null, event);
    expect(result).toBe(true);
    expect(MuiTiptap.insertImages).toHaveBeenCalled();
  });
  it('trigger handlePaste empty image', () => {
    globalThis.URL.createObjectURL = vi.fn(() => 'blob:test');
    render(<Editor />);
    const event = {
      clipboardData: {
        files: [],
      },
    };
    const result = capturedProps.editorProps.handlePaste(null, event);
    expect(result).toBe(false);
  });
  it('trigger handleDrop image upload', () => {
    globalThis.URL.createObjectURL = vi.fn(() => 'blob:test');
    const file = new File(['hello'], 'image.png', { type: 'image/png' });
    const event = new DragEvent();
    event.dataTransfer = {
      files: [file],
    };
    event.clientX = 10;
    event.clientY = 20;
    event.preventDefault = vi.fn();
    const view = {
      posAtCoords: vi.fn(() => ({
        pos: 5,
      })),
    };
    const result = capturedProps.editorProps.handleDrop(view, event);
    expect(result).toBe(true);
    expect(event.preventDefault).toHaveBeenCalled();
  });
  it('trigger handleDrop empty image', () => {
    globalThis.URL.createObjectURL = vi.fn(() => 'blob:test');
    const event = new DragEvent();
    event.dataTransfer = {
      files: [],
    };
    event.clientX = 10;
    event.clientY = 20;
    event.preventDefault = vi.fn();
    const view = {
      posAtCoords: vi.fn(() => ({
        pos: 5,
      })),
    };
    const result = capturedProps.editorProps.handleDrop(view, event);
    expect(result).toBe(false);
  });
  it('trigger handleDrop non image', () => {
    globalThis.URL.createObjectURL = vi.fn(() => 'blob:test');
    const event = new DragEvent();
    const file = new File(['hello'], 'image.png', { type: '' });

    event.dataTransfer = {
      files: [file],
    };
    event.clientX = 10;
    event.clientY = 20;
    event.preventDefault = vi.fn();
    const view = {
      posAtCoords: vi.fn(() => ({
        pos: 5,
      })),
    };
    const result = capturedProps.editorProps.handleDrop(view, event);
    expect(result).toBe(false);
  });

  it('return false when paste no clipboardData', () => {
    render(<Editor />);
    const result = capturedProps.editorProps.handlePaste(null, {});
    expect(result).toBe(false);
  });
  it('return false when drop invalid event', () => {
    render(<Editor />);
    const result = capturedProps.editorProps.handleDrop({}, {});
    expect(result).toBe(false);
  });
  it('not call setContent when value same as editor html', () => {
    render(<Editor value="<p>mock</p>" />);
    expect(mocks.setContent).not.toHaveBeenCalled();
  });

  it('return early when editor not exist', () => {
    withEditor = false;
    render(<Editor />);
    const file = new File(['hello'], 'image.png', { type: 'image/png' });
    const result = capturedProps.editorProps.handlePaste(null, {
      clipboardData: {
        files: [file],
      },
    });
    expect(result).toBe(true);
    expect(MuiTiptap.insertImages).not.toHaveBeenCalled();
    withEditor = true;
  });
  it('not trigger onChange when onChange undefined', () => {
    render(<Editor id="editor" name="editor" value="<p>test</p>" />);
    const result = capturedProps.editorProps.handleDOMEvents.input();
    expect(result).toBe(false);
  });
});
