import { createTheme } from '@mui/material/styles';
import '@fontsource/barlow/latin-400.css';
import '@fontsource/barlow/latin-500.css';
import '@fontsource/barlow/latin-600.css';
import '@fontsource/barlow-condensed/latin-600.css';

// Colours and lettering borrowed from UK A-road signs and number plates.
export const signGreen = '#00523c';
export const signYellow = '#ffd200';
export const displayFont = '"Barlow Condensed", "Arial Narrow", sans-serif';

const ink = '#16211c';
const heading = { fontFamily: displayFont, fontWeight: 600 };

const theme = createTheme({
  palette: {
    primary: { main: signGreen },
    secondary: { main: signYellow },
    error: { main: '#b3261e' },
    text: { primary: ink, secondary: '#52605a' },
    background: { default: '#edf0ee', paper: '#fff' },
    divider: '#d3dad6',
  },
  shape: { borderRadius: 6 },
  typography: {
    fontFamily: '"Barlow", "Segoe UI", sans-serif',
    h4: { ...heading, fontSize: '2.25rem', lineHeight: 1.1 },
    h5: { ...heading, fontSize: '1.625rem', lineHeight: 1.2 },
    h6: { ...heading, fontSize: '1.375rem', lineHeight: 1.2 },
    button: { fontWeight: 600, textTransform: 'none' },
  },
  components: {
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiPaper: { defaultProps: { variant: 'outlined' } },
    MuiMenu: {
      defaultProps: { slotProps: { paper: { variant: 'elevation', elevation: 4 } } },
    },
    MuiTableCell: {
      styleOverrides: { head: { fontWeight: 600, whiteSpace: 'nowrap' } },
    },
  },
});

export default theme;
