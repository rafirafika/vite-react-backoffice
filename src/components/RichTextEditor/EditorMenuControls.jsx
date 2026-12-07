import { useTheme } from '@mui/material';
import {
  MenuDivider,
  isTouchDevice,
  MenuButtonBold,
  MenuButtonCode,
  MenuButtonRedo,
  MenuButtonUndo,
  MenuButtonIndent,
  MenuButtonItalic,
  MenuSelectHeading,
  MenuButtonEditLink,
  MenuButtonUnindent,
  MenuButtonAddTable,
  MenuButtonTaskList,
  MenuSelectTextAlign,
  MenuSelectFontSize,
  MenuButtonTextColor,
  MenuButtonCodeBlock,
  MenuButtonSubscript,
  MenuButtonUnderline,
  MenuButtonBlockquote,
  MenuSelectFontFamily,
  MenuControlsContainer,
  MenuButtonImageUpload,
  MenuButtonSuperscript,
  MenuButtonOrderedList,
  MenuButtonBulletedList,
  MenuButtonStrikethrough,
  MenuButtonHorizontalRule,
  MenuButtonHighlightColor,
  MenuButtonRemoveFormatting,
} from 'mui-tiptap';
import PropTypes from 'prop-types';
import MenuButtonLineBreak from './LineBreak';

const EditorMenuControls = (props) => {
  const { editor } = props;
  const theme = useTheme();
  return (
    <MenuControlsContainer>
      <MenuSelectFontFamily
        options={[
          { label: 'Comic Sans', value: 'Comic Sans MS, Comic Sans' },
          { label: 'Cursive', value: 'cursive' },
          { label: 'Monospace', value: 'monospace' },
          { label: 'Serif', value: 'serif' },
        ]}
      />

      <MenuDivider />

      <MenuSelectHeading />

      <MenuDivider />

      <MenuSelectFontSize />

      <MenuDivider />

      <MenuButtonBold />
      <MenuButtonItalic />
      <MenuButtonUnderline />
      <MenuButtonStrikethrough />
      <MenuButtonSubscript />
      <MenuButtonSuperscript />

      <MenuDivider />

      <MenuButtonTextColor
        defaultTextColor={theme.palette.text.primary}
        swatchColors={[
          { value: '#000000', label: 'Black' },
          { value: '#ffffff', label: 'White' },
          { value: '#888888', label: 'Grey' },
          { value: '#ff0000', label: 'Red' },
          { value: '#ff9900', label: 'Orange' },
          { value: '#ffff00', label: 'Yellow' },
          { value: '#00d000', label: 'Green' },
          { value: '#0000ff', label: 'Blue' },
        ]}
      />

      <MenuButtonHighlightColor
        swatchColors={[
          { value: '#595959', label: 'Dark grey' },
          { value: '#dddddd', label: 'Light grey' },
          { value: '#ffa6a6', label: 'Light red' },
          { value: '#ffd699', label: 'Light orange' },
          { value: '#ffff00', label: 'Yellow' },
          { value: '#99cc99', label: 'Light green' },
          { value: '#90c6ff', label: 'Light blue' },
          { value: '#8085e9', label: 'Light purple' },
        ]}
      />

      <MenuDivider />

      <MenuButtonEditLink />

      <MenuDivider />

      <MenuSelectTextAlign />

      <MenuDivider />

      <MenuButtonOrderedList />
      <MenuButtonBulletedList />
      <MenuButtonTaskList />

      {isTouchDevice() && (
        <>
          <MenuButtonIndent />
          <MenuButtonUnindent />
        </>
      )}

      <MenuDivider />

      <MenuButtonBlockquote />

      <MenuDivider />

      <MenuButtonCode />
      <MenuButtonCodeBlock />

      <MenuDivider />

      <MenuButtonImageUpload
        onUploadFiles={(files) =>
          files.map((file) => ({
            src: URL.createObjectURL(file),
            alt: file.name,
          }))
        }
      />

      <MenuDivider />

      <MenuButtonHorizontalRule />
      <MenuButtonLineBreak editor={editor} />
      <MenuButtonAddTable />

      <MenuDivider />

      <MenuButtonRemoveFormatting />

      <MenuDivider />

      <MenuButtonUndo />
      <MenuButtonRedo />
    </MenuControlsContainer>
  );
};

EditorMenuControls.propTypes = {
  editor: PropTypes.obj,
};
export default EditorMenuControls;
