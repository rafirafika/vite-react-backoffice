import { MenuItem } from '@mui/material';
import PropTypes from 'prop-types';

function Item(props) {
  const { handleClose, onChange, itemTxt } = props;

  return (
    <MenuItem
      onClick={() => {
        onChange();
        handleClose();
      }}
    >
      {itemTxt}
    </MenuItem>
  );
}
Item.propTypes = {
  handleClose: PropTypes.func,
  onChange: PropTypes.func,
  itemTxt: PropTypes.string,
};
export default Item;
