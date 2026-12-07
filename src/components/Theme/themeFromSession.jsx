import React from 'react';
import { getDecryptColor } from '@/components/Theme/constant.js';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import PropTypes from 'prop-types';

function MyThemeProvider({ children }) {
  const colors = React.useMemo(() => getDecryptColor(), []);

  const initTheme = React.useMemo(
    () =>
      createTheme({
        palette: {
          primary: {
            main: colors.primary,
            light: colors.primaryLight,
            dark: colors.primaryDark,
            contrastText: '#FFFFFF',
          },
          secondary: {
            main: colors.secondary,
          },
        },
        typography: { fontFamily: 'Poppins' },
        components: {
          MuiCssBaseline: {
            styleOverrides: (theme) => ({
              '*': {
                '--primary-main': colors.primary,
                '--primary-main-dark': colors.primaryDark,
                '--secondary': colors.secondary,
                '--hover-color': theme.palette.action.hover,
                '--divider-color': theme.palette.divider,
              },
              'html, body': {
                fontFamily: 'Poppins',
                height: '100%',
                backgroundColor: '#F5F5FA',
                margin: '0rem',
                fontSize: '16px',
                [theme.breakpoints.down('lg')]: {
                  fontSize: '14px',
                },
                [theme.breakpoints.down('sm')]: {
                  fontSize: '12px',
                },
                // QHD (2560px up)
                '@media (min-width:2560px)': {
                  fontSize: '20px',
                },

                // 4K (3840px up)
                '@media (min-width:3840px)': {
                  fontSize: '22px',
                },
              },
            }),
          },
        },
      }),
    [colors]
  );

  return (
    <ThemeProvider theme={initTheme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}
MyThemeProvider.propTypes = {
  children: PropTypes.any,
};
export default MyThemeProvider;
