import { createTheme } from '@mui/material/styles';
import type { PaletteMode } from '@mui/material';

export const getTheme = (mode: PaletteMode) =>
  createTheme({
    palette: {
      mode,
      primary: {
        main: mode === 'light' ? '#6750A4' : '#C4B5FD',
      },
      background: {
        default: mode === 'light' ? '#F5F6FA' : '#121318',
        paper: mode === 'light' ? '#FFFFFF' : '#1E2028',
      },
      text: {
        primary: mode === 'light' ? '#1C1B1F' : '#F1F1F5',
        secondary: mode === 'light' ? '#666666' : '#A1A1AA',
      },
    },

    typography: {
      fontFamily: '"Roboto", sans-serif',
      button: {
        textTransform: 'none',
        fontWeight: 500,
      },
    },

    shape: {
      borderRadius: 16,
    },

    components: {
      MuiButton: {
        defaultProps: {
          disableElevation: true,
        },
        styleOverrides: {
          root: {
            borderRadius: 24,
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
          },
        },
      },
    },
  });
