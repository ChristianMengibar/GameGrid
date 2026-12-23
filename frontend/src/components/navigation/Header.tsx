import {
  AppBar,
  Toolbar,
  Box,
  Typography,
  IconButton,
  Tooltip,
} from '@mui/material';

import SportsEsportsIcon from '@mui/icons-material/SportsEsports';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';

import { useThemeMode } from '../../hooks/useThemeMode';

export default function Header() {
  const { mode, toggleTheme } = useThemeMode();

  return (
    <AppBar
      position="sticky"
      color="default"
      elevation={0}
      sx={{
        backgroundColor: 'background.paper',
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <Toolbar sx={{ gap: 2 }}>
        <SportsEsportsIcon
          color="primary"
          sx={{ fontSize: 36 }}
        />

        <Typography
          variant="h5"
          component="div"
          sx={{ fontWeight: 700 }}
        >
          GameGrid
        </Typography>

        <Box sx={{ flexGrow: 1 }} />

        <Tooltip
          title={mode === 'dark' ? 'Modo claro' : 'Modo oscuro'}
        >
          <IconButton
            onClick={toggleTheme}
            color="primary"
            aria-label={
              mode === 'dark'
                ? 'Activar modo claro'
                : 'Activar modo oscuro'
            }
          >
            {mode === 'dark' ? <LightModeIcon /> : <DarkModeIcon />}
          </IconButton>
        </Tooltip>
      </Toolbar>
    </AppBar>
  );
}
