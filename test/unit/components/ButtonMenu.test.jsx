import { render, screen, fireEvent } from '@testing-library/react';
import { expect, vi } from 'vitest';
import MuiButton from '@/components/ButtonMenu';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';

describe('MuiButton', () => {
  it('render button with default parameter', () => {
    render(
      <MuiButton>
        <MuiButton.Item></MuiButton.Item>
      </MuiButton>
    );
    const button = screen.getByRole('button', { name: /menu/i });
    expect(button).toBeInTheDocument();

    const menu = document.getElementById('menu-buttonMenu');
    expect(menu.querySelector('ul')).toBeInTheDocument();
    expect(menu.querySelectorAll('li').length).toBeGreaterThan(0);
  });
  it('render button with icon parameter', () => {
    render(<MuiButton icon={KeyboardArrowDownIcon}></MuiButton>);
    const button = screen.getByRole('button', { name: /menu/i });
    const icon = button.querySelector('svg');
    expect(icon).toBeInTheDocument();
  });

  it('render button with function handle menu and close', () => {
    const close = vi.fn();
    const onClickItem = vi.fn();
    render(
      <MuiButton>
        <MuiButton.Item
          handleClose={close}
          itemTxt="Item 1"
          onChange={onClickItem}
        ></MuiButton.Item>
      </MuiButton>
    );
    const liBefore = screen.queryByRole('menuitem', { name: 'Item 1' });
    expect(liBefore).not.toBeInTheDocument();
    const button = screen.getByRole('button', { name: /menu/i });
    fireEvent.click(button);
    const liAfter = screen.getByRole('menuitem', { name: 'Item 1' });
    expect(liAfter).toBeInTheDocument();
    fireEvent.click(liAfter);
    expect(onClickItem).toHaveBeenCalled();
    const liAfterClose = screen.queryByRole('menuitem', { name: 'Item 1' });
    expect(liAfterClose).not.toBeInTheDocument();
  });
});
