/* eslint-disable jsx-a11y/anchor-is-valid */
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link, matchPath } from 'react-router-dom';
import { navigationClass } from './style.js';
import { logoMenu } from '@/routes/roles-menu.js';
import PropTypes from 'prop-types';
import PerfectScrollbar from 'perfect-scrollbar';
import { getParentPath } from '@/utils/function.js';

const styles = {
  link: {
    display: 'flex',
    gap: '10px',
    justifyContent: 'left',
    alignItems: 'center',
  },
  txtMenu: {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    width: '150px',
  },
};

function Chevron() {
  return (
    <svg
      className="chevron-icon"
      height={10}
      width={10}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 320 512"
    >
      <path
        fill="currentColor"
        d="M285.476 272.971L91.132 467.314c-9.373 9.373-24.569 9.373-33.941 0l-22.667-22.667
        c-9.357-9.357-9.375-24.522-.04-33.901L188.505 256 
        34.484 101.255c-9.335-9.379-9.317-24.544.04-33.901
        l22.667-22.667c9.373-9.373 24.569-9.373 33.941 0
        L285.475 239.03c9.373 9.372 9.373 24.568.001 33.941z"
      />
    </svg>
  );
}

function Item(props) {
  const {
    code = '',
    label = '',
    path = '/',
    pathname = '',
    children,
    onToggle,
    onActivate,
    openItems,
    activePath,
  } = props;

  const Icon = logoMenu.find((ic) => ic.code === code)?.icon ?? null;
  const isActive = activePath === path;

  // single menu (without children)
  if (!children?.length) {
    return (
      <li className={`${isActive ? 'active' : ''}`}>
        <Link
          to={path}
          style={styles.link}
          onClick={() => onActivate(path)} // activated when clicked
          data-testid={`singleMenu-${label}`}
        >
          {Icon && <Icon />}
          <span style={styles.txtMenu}>{label}</span>
        </Link>
      </li>
    );
  }
  // !! show parent as link if has no child that need to be shown
  const childShowOnNav = children.filter((item) => item.showOnNav);
  if (!childShowOnNav?.length) {
    const pattern = `${path}/*`;
    const isMatch = matchPath(pattern, activePath);
    return (
      <li className={`${isMatch ? 'active' : ''}`}>
        <Link to={path} style={styles.link} onClick={() => onActivate(path)}>
          {Icon && <Icon />}
          <span style={styles.txtMenu}>{label}</span>
        </Link>
      </li>
    );
  }
  // !! if has children that need to be shown
  return (
    <MultiItem
      {...props}
      Icon={Icon}
      pathname={pathname}
      openItems={openItems}
      onToggle={onToggle}
      onActivate={onActivate}
      activePath={activePath}
    />
  );
}

Item.propTypes = {
  label: PropTypes.string,
  path: PropTypes.string,
  children: PropTypes.node,
  pathname: PropTypes.string,
  code: PropTypes.string,
  onToggle: PropTypes.func,
  onActivate: PropTypes.func,
  openItems: PropTypes.arrayOf(PropTypes.string),
  activePath: PropTypes.string,
};

function MultiItem(props) {
  const {
    label = '',
    children = [],
    pathname,
    Icon = null,
    code,
    onToggle,
    openItems,
    activePath,
    onActivate,
  } = props;
  const submenuRef = useRef(null);

  const isActive = hasActiveChild(children, activePath);
  const isOpen = openItems.includes(code);
  return (
    <li className={`${isActive ? 'active' : ''}`}>
      <a
        href="#"
        onClick={() => onToggle(code)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggle(code);
          }
        }}
        style={{ position: 'relative', ...styles.link, cursor: 'pointer' }}
        data-testid={`parentMenu-${label}`}
      >
        {Icon && <Icon />}
        <span style={styles.txtMenu}>{label}</span>
        <span style={{ position: 'absolute', right: 10 }}>
          <Chevron
            style={{
              transform: isOpen ? 'rotate(90deg)' : 'rotate(0deg)',
              transition: 'transform 0.3s ease',
            }}
          />
        </span>
      </a>
      <ul
        ref={submenuRef}
        style={{
          maxHeight: isOpen ? `${submenuRef.current?.scrollHeight}px` : '0px',
          overflow: 'hidden',
          opacity: isOpen ? 1 : 0,
          transition: 'max-height 0.3s ease, opacity 0.3s ease',
        }}
      >
        {children
          .filter((item) => item.showOnNav !== false)
          .map((item) => (
            <Item
              key={item.code}
              {...item}
              pathname={pathname}
              openItems={openItems}
              onToggle={onToggle}
              onActivate={onActivate}
              activePath={activePath}
            />
          ))}
      </ul>
    </li>
  );
}

MultiItem.propTypes = {
  label: PropTypes.string,
  path: PropTypes.string,
  children: PropTypes.node,
  pathname: PropTypes.string,
  Icon: PropTypes.string,
  code: PropTypes.string,
  onToggle: PropTypes.func,
  onActivate: PropTypes.func,
  openItems: PropTypes.arrayOf(PropTypes.string),
  activePath: PropTypes.string,
};

export function findAncestorsForPath(menus, targetPath, nestingKey = 'children', codeKey = 'code') {
  const stack = [];

  const dfs = (items) => {
    for (const item of items) {
      stack.push(item);
      const pattern = item.path.endsWith('/*') ? item.path : `${item.path}/*`;

      const isMatch = matchPath(pattern, targetPath);
      if (isMatch) {
        return true;
      }

      if (item[nestingKey]?.length) {
        const found = dfs(item[nestingKey]);
        if (found) {
          return true;
        }
      }

      stack.pop();
    }
    return false;
  };

  const found = dfs(menus);
  if (!found) return [];

  const ancestors = stack
    .slice(0, -1)
    .map((n) => n[codeKey])
    .filter(Boolean);

  return ancestors;
}

export function hasActiveChild(children, activePath) {
  if (!activePath) return false;

  return children.some((child) => {
    // check exact or pattern match
    const isMatch =
      matchPath({ path: child.path, end: false }, activePath) || matchPath(child.path, activePath);

    if (isMatch) return true;

    // recheck if any nested children
    if (child.children?.length > 0) {
      return hasActiveChild(child.children, activePath);
    }

    return false;
  });
}

function Navigation({ menus = [], pathname = '' }) {
  const navigate = useNavigate();
  const [openItems, setOpenItems] = useState([]);
  const [activePath, setActivePath] = useState(pathname);

  const onToggle = (code) => {
    setOpenItems((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
    //when click menu with children, auto navigate to first sub menu
    const child = menus.find((itm) => itm.code === code)?.children || [];
    const showChild = child.filter((item) => item.showOnNav);
    if (showChild.length > 0) {
      onActivate(showChild[0].path);
      navigate(showChild[0].path);
    }
  };

  const onActivate = (path) => {
    setActivePath(path);
  };

  useEffect(() => {
    const drawerPaper = document.querySelector('.MuiDrawer-paper');
    let ps = null;
    if (drawerPaper) {
      ps = new PerfectScrollbar(drawerPaper, { wheelPropagation: false });
    }
    return () => {
      if (ps) ps.destroy();
    };
  }, []);

  useEffect(() => {
    setActivePath(getParentPath(pathname));
    const ancestors = findAncestorsForPath(menus, pathname, 'children', 'code');
    setOpenItems(() => [...new Set(ancestors)]);
  }, [pathname, menus]);

  return (
    <ul className={navigationClass}>
      {menus.map((item, index) => (
        <Item
          key={item.code}
          {...item}
          pathname={pathname}
          openItems={openItems}
          onToggle={onToggle}
          onActivate={onActivate}
          activePath={activePath}
        />
      ))}
    </ul>
  );
}

Navigation.propTypes = {
  menus: PropTypes.array,
  pathname: PropTypes.string,
};
export default Navigation;
