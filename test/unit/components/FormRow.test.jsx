import { render, within } from '@testing-library/react';
import FormRow from '@/components/FormRow';

describe('FormRow', () => {
  it('render title and content', () => {
    render(
      <FormRow title="name">
        <p>this is content</p>
      </FormRow>
    );
    expect(
      within(document.querySelector('h6.MuiTypography-subtitle1')).getByText('name')
    ).toBeInTheDocument();
    expect(
      within(document.querySelector('.MuiGrid-root p')).getByText('this is content')
    ).toBeInTheDocument();
    expect(document.querySelector('.MuiDivider-root')).toBeInTheDocument();
  });
  it('render title mandatory (*)', () => {
    render(
      <FormRow title="code*">
        <p>this is content</p>
      </FormRow>
    );
    expect(within(document.querySelector('span.redText')).getByText('*')).toBeInTheDocument();
  });
  it('render with default parameters', () => {
    render(<FormRow />);
    expect(
      within(document.querySelector('h6.MuiTypography-subtitle1')).getByText('')
    ).toBeInTheDocument();
  });
});
