import { MenuButton } from 'mui-tiptap';
import PropTypes from 'prop-types';
import KeyboardReturnIcon from '@mui/icons-material/KeyboardReturn';
const MenuButtonLineBreak = (props) => {
  const { editor } = props;
  return (
    <MenuButton
      data-testid="line-break"
      tooltipLabel="Line Break (Shift + Enter)"
      onClick={() => {
        editor?.chain().focus().setHardBreak().run();
      }}
      disabled={!editor?.can().chain().focus().setHardBreak().run()}
    >
      <KeyboardReturnIcon sx={{ fontSize: '1.25rem' }} />
    </MenuButton>
  );
};
MenuButtonLineBreak.propTypes = {
  editor: PropTypes.obj,
};
export default MenuButtonLineBreak;
