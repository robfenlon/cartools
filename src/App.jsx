import * as React from 'react';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import CssBaseline from '@mui/material/CssBaseline';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import MenuIcon from '@mui/icons-material/Menu';
import { ThemeProvider } from '@mui/material/styles';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';

import { applications } from './applications';
import UpdateNotice from './components/UpdateNotice';
import Home from './Home';
import theme, { signGreen, signYellow } from './theme';
import useHashRoute from './useHashRoute';

const drawerWidth = 240;

const drawerPaperStyles = {
  width: drawerWidth,
  boxSizing: 'border-box',
  bgcolor: signGreen,
  color: '#fff',
  border: 0,
};

function App() {
  // anything after the id is up to the tool
  const [selectedId] = useHashRoute().split('/');
  const selectedApplication = applications.find(({ id }) => id === selectedId);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [isClosing, setIsClosing] = React.useState(false);

  const handleDrawerClose = () => {
    setIsClosing(true);
    setMobileOpen(false);
  };

  const handleDrawerTransitionEnd = () => {
    setIsClosing(false);
  };

  const handleDrawerToggle = () => {
    if (!isClosing) {
      setMobileOpen(!mobileOpen);
    }
  };

  const drawerComponents =
    <>
      <Brand onClick={handleDrawerClose} />
      <List component="nav" aria-label="Tools" sx={{ px: 1.5 }}>
        {applications.map(({ id, name, Icon }) => (
          <ToolListItem
            key={id}
            href={`#/${id}`}
            onClick={handleDrawerClose}
            selected={id === selectedId}
            text={name}>
            <Icon />
          </ToolListItem>
        ))}
      </List>
    </>;

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: 'flex' }}>
        <AppBar position="fixed" elevation={0} sx={{ display: { sm: 'none' }, border: 0 }}>
          <Toolbar>
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ mr: 1 }}
            >
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" noWrap component="div">Car Tools</Typography>
          </Toolbar>
        </AppBar>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onTransitionEnd={handleDrawerTransitionEnd}
          onClose={handleDrawerClose}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': drawerPaperStyles,
          }}
          anchor="left"
        >
          {drawerComponents}
        </Drawer>
        <Drawer
          sx={{
            display: { xs: 'none', sm: 'block' },
            width: drawerWidth,
            flexShrink: 0,
            '& .MuiDrawer-paper': drawerPaperStyles,
          }}
          open
          variant="permanent"
          anchor="left"
        >
          {drawerComponents}
        </Drawer>
        <Box component="main" sx={{ flexGrow: 1, minWidth: 0, p: 3 }}>
          <Toolbar sx={{ display: { sm: 'none' } }} />
          <React.Suspense fallback={<CircularProgress />}>
            {selectedApplication ? <selectedApplication.Component /> : <Home />}
          </React.Suspense>
        </Box>
      </Box>
      <UpdateNotice />
    </ThemeProvider>
  );
}

// Styled like a road sign: a white line set in from the edge of a green panel.
const Brand = ({ onClick }) =>
  <Box
    component="a"
    href="#/"
    onClick={onClick}
    sx={{
      display: 'flex',
      alignItems: 'center',
      gap: 1.25,
      m: 1.5,
      px: 1.5,
      py: 1.25,
      border: '2px solid #fff',
      borderRadius: 1.5,
      color: '#fff',
      textDecoration: 'none',
      '&:focus-visible': { outline: `3px solid ${signYellow}`, outlineOffset: 2 },
    }}
  >
    <DirectionsCarIcon sx={{ color: signYellow, fontSize: 30 }} />
    <Typography variant="h5" component="span">Car Tools</Typography>
  </Box>;

const ToolListItem = ({ href, onClick, selected, text, children }) =>
  <ListItem disablePadding component="div" sx={{ mb: 0.5 }}>
    <ListItemButton
      component="a"
      href={href}
      onClick={onClick}
      selected={selected}
      aria-current={selected ? 'page' : undefined}
      sx={{
        borderRadius: 1,
        px: 1.5,
        '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' },
        '&.Mui-focusVisible': { outline: `2px solid ${signYellow}`, bgcolor: 'transparent' },
        '&.Mui-selected, &.Mui-selected:hover, &.Mui-selected.Mui-focusVisible': {
          bgcolor: 'rgba(0, 0, 0, 0.28)',
          color: signYellow,
        },
      }}
    >
      <ListItemIcon sx={{ color: 'inherit', minWidth: 38 }}>
        {children}
      </ListItemIcon>
      <ListItemText primary={text} slotProps={{ primary: { sx: { fontWeight: 500 } } }} />
    </ListItemButton>
  </ListItem>;

export default App;
