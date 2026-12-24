import {
  Box,
  Divider,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  CircularProgress,
} from '@mui/material';

import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import SportsEsportsOutlinedIcon from '@mui/icons-material/SportsEsportsOutlined';
import VideogameAssetOutlinedIcon from '@mui/icons-material/VideogameAssetOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import FavoriteOutlinedIcon from '@mui/icons-material/FavoriteOutlined';

import { NavLink } from 'react-router-dom';

import { usePlatforms } from '../../hooks/usePlatforms';

const menuItemStyles = {
  borderRadius: 2,
  mb: 0.5,
  minHeight: 48,

  '&.active': {
    backgroundColor: 'action.selected',
    color: 'primary.main',

    '& .MuiListItemIcon-root': {
      color: 'primary.main',
    },
  },
};

export default function Sidebar() {
  const { platforms, loading, error } = usePlatforms();

  return (
    <Box
      component="aside"
      sx={{
        width: 260,
        flexShrink: 0,
        backgroundColor: 'background.paper',
        borderRight: 1,
        borderColor: 'divider',
        display: 'flex',
        flexDirection: 'column',
        p: 2,
      }}
    >
      <Typography
        variant="overline"
        color="text.secondary"
        sx={{ px: 2 }}
      >
        Menú principal
      </Typography>

      <List>
        <ListItemButton
          component={NavLink}
          to="/"
          end
          sx={menuItemStyles}
        >
          <ListItemIcon>
            <HomeOutlinedIcon />
          </ListItemIcon>

          <ListItemText primary="Inicio" />
        </ListItemButton>

        <ListItemButton
          component={NavLink}
          to="/wishlist"
          sx={menuItemStyles}
        >
          <ListItemIcon>
            <FavoriteOutlinedIcon />
          </ListItemIcon>

          <ListItemText primary="Lista de deseos" />
        </ListItemButton>
      </List>

      <Typography
        variant="overline"
        color="text.secondary"
        sx={{ px: 2 }}
      >
        Plataformas
      </Typography>

      <List>
        {loading && (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              py: 2,
            }}
          >
            <CircularProgress size={24} />
          </Box>
        )}

        {!loading && error && (
          <Typography
            variant="body2"
            color="error"
            sx={{ px: 2, py: 1 }}
          >
            {error}
          </Typography>
        )}

        {!loading && !error && platforms.length === 0 && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ px: 2, py: 1 }}
          >
            No hay plataformas.
          </Typography>
        )}

        {!loading &&
          !error &&
          platforms.map((platform) => {
            const Icon = platform.slug.startsWith('switch')
              ? VideogameAssetOutlinedIcon
              : SportsEsportsOutlinedIcon;

            return (
              <ListItemButton
                key={platform.id}
                component={NavLink}
                to={`/platform/${platform.slug}`}
                sx={menuItemStyles}
              >
                <ListItemIcon>
                  <Icon />
                </ListItemIcon>

                <ListItemText primary={platform.name} />
              </ListItemButton>
            );
          })}
      </List>

      <Divider sx={{ my: 1 }} />

      <List>
        <ListItemButton
          component={NavLink}
          to="/settings"
          sx={menuItemStyles}
        >
          <ListItemIcon>
            <SettingsOutlinedIcon />
          </ListItemIcon>

          <ListItemText primary="Ajustes" />
        </ListItemButton>
      </List>

      <Box sx={{ flexGrow: 1 }} />

      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ textAlign: 'center', py: 2 }}
      >
        GameGrid · v0.1.0
      </Typography>
    </Box>
  );
}