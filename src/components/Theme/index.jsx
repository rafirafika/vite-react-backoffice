import { useEffect, useState } from 'react';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import { saveToSession, changeFavicon } from '@/utils/function.js';
import { colorDefault, logoDefault } from './constant.js';
import PropTypes from 'prop-types';
import PageLoader from '@/components/PageLoader';

const initTheme = createTheme({
  palette: {
    primary: {
      main: colorDefault.primary,
      light: colorDefault.primaryLight,
      dark: colorDefault.primaryDark,
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: colorDefault.secondary,
    },
  },
  typography: {
    fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: (theme) => ({
        '*': {
          '--primary-main': colorDefault.primary,
          '--primary-main-dark': colorDefault.primaryDark,
          '--secondary': colorDefault.secondary,
          '--hover-color': theme.palette.action.hover,
          '--divider-color': theme.palette.divider,
        },
        'html, body': {
          fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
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

    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          '& fieldset': {
            border: '1px solid #E8EDF2',
          },
          '&.Mui-error .MuiOutlinedInput-notchedOutline': {
            borderColor: '#E8EDF2',
          },
          '&.Mui-disabled .MuiOutlinedInput-notchedOutline': {
            borderColor: '#E8EDF2',
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: '#E8EDF2',
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: '#E8EDF2',
          },
          '&.Mui-disabled': {
            backgroundColor: '#f5f5f5',
          },
        },
        notchedOutline: {
          borderRadius: 8,
        },
      },
    },
    MuiPickersTextField: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          '& fieldset': {
            border: '1px solid #E8EDF2',
          },
        },
      },
    },
    MuiPickersOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          '& fieldset': {
            border: '1px solid #E8EDF2',
          },
          '&.Mui-error .MuiPickersOutlinedInput-notchedOutline': {
            borderColor: '#E8EDF2',
          },
          '&.Mui-disabled .MuiPickersOutlinedInput-notchedOutline': {
            borderColor: '#E8EDF2',
          },
          '&:hover .MuiPickersOutlinedInput-notchedOutline': {
            borderColor: '#E8EDF2',
          },
          '&.Mui-focused:not(.Mui-error) .MuiPickersOutlinedInput-notchedOutline': {
            borderColor: '#E8EDF2',
          },
          '&.Mui-disabled': {
            backgroundColor: '#f5f5f5',
          },
        },
        notchedOutline: {},
      },
    },
    MuiPaper: {
      styleOverrides: {
        rounded: {
          borderRadius: 8,
        },
        outlined: {
          borderRadius: 8,
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 8,
        },
        contained: {
          borderRadius: 8,
        },
        outlined: {
          borderRadius: 8,
        },
        text: {
          borderRadius: 8,
        },
      },
    },
    MuiPaginationItem: {
      styleOverrides: {
        root: {
          borderRadius: 8,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        filledSuccess: {
          color: '#14bb38',
          backgroundColor: '#e3f8e8',
        },
        filledError: {
          backgroundColor: '#FCE4E4',
          color: '#7D1212',
        },
      },
    },
    MuiCheckbox: {
      styleOverrides: {
        root: {
          color: '#C6CBD9',
        },
      },
    },
  },
});

function MyThemeProvider({ children }) {
  const [loadColorLogo, setLoadColorLogo] = useState(true);

  useEffect(() => {
    saveToSession('color-op', colorDefault);
    saveToSession('logoComp-op', logoDefault);
    changeFavicon(logoDefault.logoFavicon);
    setLoadColorLogo(false);
  }, []);

  if (loadColorLogo) {
    return <PageLoader open={true} />;
  } else {
    return (
      <ThemeProvider theme={initTheme}>
        <CssBaseline>{children}</CssBaseline>
      </ThemeProvider>
    );
  }
}
MyThemeProvider.propTypes = {
  children: PropTypes.any,
};
export default MyThemeProvider;
