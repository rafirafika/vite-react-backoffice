import { LinkBubbleMenu, RichTextEditor, TableBubbleMenu, insertImages } from 'mui-tiptap';
import { useCallback, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import useExtensions from './useExtensions';
import EditorMenuControls from './EditorMenuControls.jsx';

function fileListToImageFiles(fileList) {
  return Array.from(fileList).filter((file) => {
    const mimeType = (file.type || '').toLowerCase();
    return mimeType.startsWith('image/');
  });
}

function Editor({ id, name, value, disabled = false, onChange }) {
  const extensions = useExtensions({
    placeholder: 'Add your own content here...',
  });
  const rteRef = useRef(null);

  // --- Image handlers ---
  const handleNewImageFiles = useCallback((files, insertPosition) => {
    if (!rteRef.current?.editor) return;

    const attributesForImageFiles = files.map((file) => ({
      src: URL.createObjectURL(file),
      alt: file.name,
    }));

    insertImages({
      images: attributesForImageFiles,
      editor: rteRef.current.editor,
      position: insertPosition,
    });
  }, []);

  const handleDrop = useCallback(
    (view, event) => {
      if (!(event instanceof DragEvent) || !event.dataTransfer) return false;

      const imageFiles = fileListToImageFiles(event.dataTransfer.files);
      if (imageFiles.length > 0) {
        const insertPosition = view.posAtCoords({
          left: event.clientX,
          top: event.clientY,
        })?.pos;

        handleNewImageFiles(imageFiles, insertPosition);
        event.preventDefault();
        return true;
      }
      return false;
    },
    [handleNewImageFiles]
  );

  const handlePaste = useCallback(
    (_view, event) => {
      if (!event.clipboardData) return false;

      const pastedImageFiles = fileListToImageFiles(event.clipboardData.files);
      if (pastedImageFiles.length > 0) {
        handleNewImageFiles(pastedImageFiles);
        return true;
      }

      return false;
    },
    [handleNewImageFiles]
  );

  // --- Keep editor content in sync if parent value changes ---
  useEffect(() => {
    if (rteRef.current?.editor && rteRef.current.editor.getHTML() !== value) {
      rteRef.current.editor.commands.setContent(value || '');
    }
  }, [value]);

  return (
    <RichTextEditor
      ref={rteRef}
      extensions={extensions}
      content={value}
      editorProps={{
        editable: () => !disabled,
        handleDrop,
        handlePaste,
        handleDOMEvents: {
          input: () => {
            if (rteRef.current?.editor && onChange && !disabled) {
              onChange({
                id,
                name,
                value: rteRef.current.editor.getHTML(),
                text: rteRef.current.editor.getText(),
              });
            }
            return false;
          },
        },
      }}
      onUpdate={({ editor }) => {
        if (onChange && !disabled) {
          onChange({ id, name, value: editor.getHTML(), text: editor.getText() });
        }
      }}
      renderControls={() => <EditorMenuControls editor={rteRef.current?.editor} />}
      RichTextFieldProps={{
        variant: 'outlined',
        MenuBarProps: { hide: false },
      }}
      sx={{
        '& .ProseMirror': {
          minHeight: '200px',
          backgroundColor: disabled ? '#f5f5f5' : '#ffffff',
          cursor: disabled ? 'not-allowed' : 'text',
          '& h1, & h2, & h3, & h4, & h5, & h6': {
            scrollMarginTop: 50,
          },
        },
      }}
    >
      {() => (
        <>
          <LinkBubbleMenu />
          <TableBubbleMenu />
        </>
      )}
    </RichTextEditor>
  );
}
Editor.propTypes = {
  id: PropTypes.string,
  name: PropTypes.string,
  value: PropTypes.string,
  onChange: PropTypes.func,
  disabled: PropTypes.bool,
};
export default Editor;
