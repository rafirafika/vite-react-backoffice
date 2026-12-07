import { fireEvent, render } from '@testing-library/react';
import { ThemeProvider } from '@emotion/react';
import { createTheme } from '@mui/material';
import { expect, vi } from 'vitest';
import PaginationCustom from '@/components/PaginationCustom';
describe('PaginationCustom', () => {
  it('trigger handleFirstPageButtonClick', () => {
    const mockChangePg = vi.fn();
    render(<PaginationCustom count={100} page={3} rowsPerPage={10} onPageChange={mockChangePg} />);
    const svgs = document.querySelectorAll('svg[data-testid]');
    const testID = Array.from(svgs).map((icon) => icon.dataset.testid);
    expect(testID).toEqual([
      'FirstPageIcon',
      'KeyboardArrowLeftIcon',
      'KeyboardArrowRightIcon',
      'LastPageIcon',
    ]);
    const firsBtn = document.querySelector('button[aria-label="first page"]');
    fireEvent.click(firsBtn);
    expect(mockChangePg).toHaveBeenCalledWith(expect.any(Object), 0);
  });
  it('trigger handleBackButtonClick', () => {
    const mockChangePg = vi.fn();
    render(<PaginationCustom count={100} page={3} rowsPerPage={10} onPageChange={mockChangePg} />);
    const prevBtn = document.querySelector('button[aria-label="previous page"]');
    fireEvent.click(prevBtn);
    expect(mockChangePg).toHaveBeenCalledWith(expect.any(Object), 2);
  });
  it('trigger handleNextButtonClick', () => {
    const mockChangePg = vi.fn();
    render(<PaginationCustom count={100} page={3} rowsPerPage={10} onPageChange={mockChangePg} />);
    const nextBtn = document.querySelector('button[aria-label="next page"]');
    fireEvent.click(nextBtn);
    expect(mockChangePg).toHaveBeenCalledWith(expect.any(Object), 4);
  });
  it('trigger handleLastPageButtonClick', () => {
    const mockChangePg = vi.fn();
    render(<PaginationCustom count={100} page={3} rowsPerPage={10} onPageChange={mockChangePg} />);
    const lastBtn = document.querySelector('button[aria-label="last page"]');
    fireEvent.click(lastBtn);
    expect(mockChangePg).toHaveBeenCalledWith(expect.any(Object), 9);
  });
  it('rnder rtl', () => {
    const theme = createTheme({
      direction: 'rtl',
    });

    render(
      <ThemeProvider theme={theme}>
        <PaginationCustom count={100} page={3} rowsPerPage={10} />
      </ThemeProvider>
    );
    const svgs = document.querySelectorAll('svg[data-testid]');
    const testID = Array.from(svgs).map((icon) => icon.dataset.testid);
    expect(testID).toEqual([
      'LastPageIcon',
      'KeyboardArrowRightIcon',
      'KeyboardArrowLeftIcon',
      'FirstPageIcon',
    ]);
  });
});
