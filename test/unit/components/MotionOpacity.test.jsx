import { render, screen } from '@testing-library/react';
import MotionOpacity from '@/components/MotionOpacity';

describe('MotionOpacity', () => {
  it('render fade animation', () => {
    render(
      <MotionOpacity>
        <div>content</div>
      </MotionOpacity>
    );

    expect(screen.getByText('content')).toBeInTheDocument();

    expect(document.head.innerHTML).toContain('4s ease-out forwards');
  });
});
