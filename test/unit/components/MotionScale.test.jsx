import { render, screen } from '@testing-library/react';
import MotionScale from '@/components/MotionScale';

describe('MotionScale', () => {
  it('render transform animation', () => {
    render(
      <MotionScale>
        <div>content</div>
      </MotionScale>
    );

    expect(screen.getByText('content')).toBeInTheDocument();

    expect(document.head.innerHTML).toContain('0.4s ease-out forwards');
  });
});
