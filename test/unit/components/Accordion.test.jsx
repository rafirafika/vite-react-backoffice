import { render, screen } from '@testing-library/react';
import Accordion from '@/components/Accordion';
describe('Accordion', () => {
  it('should render header text', () => {
    render(
      <Accordion header="Test Header">
        <div>Content</div>
      </Accordion>
    );

    expect(screen.getByText('Test Header')).toBeInTheDocument();
  });

  it('should render children content', () => {
    render(
      <Accordion header="Header">
        <div>Test Content</div>
      </Accordion>
    );

    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });

  it('should be expanded by default', () => {
    render(
      <Accordion header="Header">
        <div>Expanded Content</div>
      </Accordion>
    );

    expect(screen.getByText('Expanded Content')).toBeVisible();
  });

  it('should have correct accordion id', () => {
    render(
      <Accordion header="MyAccordion">
        <div>Content</div>
      </Accordion>
    );

    const accordion = document.getElementById('MyAccordion');
    expect(accordion).toBeInTheDocument();
  });
});
