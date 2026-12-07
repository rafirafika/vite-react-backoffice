import React, { useState } from 'react';
import { Button, Menu } from '@mui/material';
import PropTypes from 'prop-types';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';

function MuiButton(props) {
  const {
    children,
    disabled = false,
    id = 'buttonMenu',
    btnText = 'MENU',
    color = 'primary',
    size = 'small',
    variant = 'outlined',
    icon: IconComponent,
  } = props;
  const [anchor, setAnchor] = useState(null);
  const open = Boolean(anchor);

  const handleMenu = (event) => {
    setAnchor(event.currentTarget);
  };
  const handleClose = () => {
    setAnchor(null);
  };
  return (
    <>
      <Button
        disabled={disabled}
        size={size}
        aria-controls={`menu-${id}`}
        aria-haspopup="true"
        onClick={handleMenu}
        color={color}
        variant={variant}
      >
        {IconComponent && <IconComponent fontSize="small" />}
        &nbsp;
        {btnText}
        &nbsp;
        <ArrowDropDownIcon />
      </Button>
      <Menu
        id={`menu-${id}`}
        anchorEl={anchor}
        keepMounted
        open={open}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        {React.Children.map(children, (child) => React.cloneElement(child, { handleClose }))}
      </Menu>
    </>
  );
}
MuiButton.propTypes = {
  children: PropTypes.any,
  icon: PropTypes.any,
  disabled: PropTypes.bool,
  id: PropTypes.string,
  btnText: PropTypes.string,
  color: PropTypes.string,
  size: PropTypes.string,
  variant: PropTypes.string,
};
export default MuiButton;
