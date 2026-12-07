/* eslint-disable jsx-a11y/anchor-is-valid */
import { Box, Popover, Grow, List, ListItem, ListItemButton } from '@mui/material';
import { useEffect, useState, useCallback } from 'react';
import Tooltip, { tooltipClasses } from '@mui/material/Tooltip';
import { navCompactClass } from './style.js';
import { Link, matchPath } from 'react-router-dom';
import { hasActiveChild } from './normal.jsx';
import { logoMenu } from '@/routes/roles-menu.js';
import { styled } from '@mui/material/styles';
import PropTypes from 'prop-types';
import PerfectScrollbar from 'perfect-scrollbar';

const BootstrapTooltip = styled(({ className, ...props }) => (
  <Tooltip {...props} arrow classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.arrow}`]: {
    color: theme.palette.primary.main,
  },
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: theme.palette.common.white,
    color: theme.palette.primary.main,
    fontSize: '1rem',
    boxShadow: theme.shadows[1],
  },
}));

const styles = {
  link: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
};

function Item(props) {
  const { label = '', path = '/', children, pathname = '', code = '' } = props;
  const Icon = logoMenu.find((ic) => ic.code === code)?.icon ?? null;

  let active = false;
  if (pathname === path) {
    active = true;
  } else {
    active = hasActiveChild(children, pathname);
  }

  const [anchorEl, setAnchorEl] = useState(null);
  const [open, setOpen] = useState(false);

  const handleOpen = useCallback((event) => {
    setAnchorEl(event.currentTarget);
    setOpen(true);
  }, []);

  const handleClose = useCallback(() => {
    setOpen(false);
    setAnchorEl(null);
  }, []);

  return (
    <li className={`${active ? 'active' : ''}`}>
      {(() => {
        const childShowOnNav = children.filter((item) => item.showOnNav);
        if (childShowOnNav?.length > 0) {
          return (
            <>
              <Link
                to={'#'}
                aria-haspopup="true"
                style={styles.link}
                onMouseEnter={handleOpen}
                onMouseLeave={(e) => {
                  const popover = document.getElementById('mouse-over-popover');
                  if (popover?.contains(e.relatedTarget)) return;
                  handleClose();
                }}
                aria-owns={open ? 'mouse-over-popover' : undefined}
              >
                {Icon && <Icon />}
              </Link>
              <Popover
                open={open}
                anchorEl={anchorEl}
                disableAutoFocus
                disableRestoreFocus
                disableEnforceFocus
                id="mouse-over-popover"
                slots={{ transition: Grow }}
                sx={{ pointerEvents: 'none' }}
                anchorOrigin={{
                  vertical: 'center',
                  horizontal: 'right',
                }}
                transformOrigin={{
                  vertical: 'center',
                  horizontal: 'left',
                }}
                slotProps={{
                  paper: {
                    onMouseLeave: (e) => {
                      const trigger = anchorEl;
                      if (trigger?.contains(e.relatedTarget)) return;
                      handleClose();
                    },
                    sx: {
                      p: '8px 0px',
                      minWidth: 150,
                      pointerEvents: 'auto',
                      color: 'primary.main',
                      overflow: 'visible',
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        width: 0,
                        height: 0,
                        borderTop: '6px solid transparent',
                        borderBottom: '6px solid transparent',
                        borderRight: `6px solid #ffffff`,
                        left: '-6px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                      },
                    },
                  },
                  transition: { timeout: 150 },
                }}
              >
                <Box>
                  <List sx={{ padding: '0rem' }}>
                    {children.map((item) => {
                      const pattern = item.path.endsWith('/*') ? item.path : `${item.path}/*`;
                      const isMatch = matchPath(pattern, pathname);
                      return (
                        <ListItem disablePadding key={item.code}>
                          <ListItemButton selected={!!isMatch}>
                            <Link to={item.path}>
                              <span>{item.label}</span>
                            </Link>
                          </ListItemButton>
                        </ListItem>
                      );
                    })}
                  </List>
                </Box>
              </Popover>
            </>
          );
        }
        return (
          <BootstrapTooltip title={label} placement="right">
            <Link to={path} style={styles.link}>
              {Icon && <Icon />}
            </Link>
          </BootstrapTooltip>
        );
      })()}
    </li>
  );
}

Item.propTypes = {
  label: PropTypes.string,
  path: PropTypes.string,
  children: PropTypes.node,
  pathname: PropTypes.string,
  code: PropTypes.string,
};

function CompactNavigation(props) {
  const { menus = [], pathname = '' } = props;

  useEffect(() => {
    let drawerPaper = null;
    let ps = null;
    setTimeout(() => {
      drawerPaper = document.querySelector('.MuiDrawer-paper');
      if (drawerPaper) {
        ps = new PerfectScrollbar(drawerPaper, {
          wheelPropagation: false,
        });
      }
    }, 300);
    return () => {
      if (ps) ps.destroy();
    };
  }, []);

  return (
    <ul className={navCompactClass}>
      {menus.map((item, index) => (
        <Item key={item.code} {...item} pathname={pathname} />
      ))}
    </ul>
  );
}
CompactNavigation.propTypes = {
  menus: PropTypes.string,
  pathname: PropTypes.string,
};
export default CompactNavigation;
