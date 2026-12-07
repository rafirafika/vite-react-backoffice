import { render, screen } from '@testing-library/react';
import MotionY from '@/components/MotionY';

describe('MotionY', () => {
  it('render transform translateY animation', () => {
    render(
      <MotionY>
        <div>content</div>
      </MotionY>
    );

    expect(screen.getByText('content')).toBeInTheDocument();

    expect(document.head.innerHTML).toContain('0.5s ease-out forwards');
  });
});
