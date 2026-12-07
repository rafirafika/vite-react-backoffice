import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import Modal from '@/components/Modal';

describe('Modal', () => {
  it('render default parameters', () => {
    render(
      <Modal open={true}>
        <Modal.Header>Header Modal</Modal.Header>
        <Modal.Content>Content Modal</Modal.Content>
        <Modal.Footer>Footer Modal</Modal.Footer>
      </Modal>
    );
    ['Header Modal', 'Content Modal', 'Footer Modal'].forEach((itm) =>
      expect(screen.getByText(itm)).toBeInTheDocument()
    );
  });
  it('add parameter sx in modal footer', () => {
    render(
      <Modal open={true}>
        <Modal.Header>Header Modal</Modal.Header>
        <Modal.Content>Content Modal</Modal.Content>
        <Modal.Footer sx={{ color: 'white' }}>Footer Modal</Modal.Footer>
      </Modal>
    );
    const footer = screen.getByText('Footer Modal');
    expect(globalThis.getComputedStyle(footer).color).toBe('rgb(255, 255, 255)');
  });
  it('add parameter sx in modal header', () => {
    render(
      <Modal open={true}>
        <Modal.Header sx={{ color: 'white' }}>Header Modal</Modal.Header>
        <Modal.Content>Content Modal</Modal.Content>
        <Modal.Footer>Footer Modal</Modal.Footer>
      </Modal>
    );
    const header = screen.getByText('Header Modal');
    expect(globalThis.getComputedStyle(header).color).toBe('rgb(255, 255, 255)');
  });
});
