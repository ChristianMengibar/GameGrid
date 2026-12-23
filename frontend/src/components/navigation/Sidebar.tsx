import {
  Box,
  Divider,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from '@mui/material';

import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import SportsEsportsOutlinedIcon from '@mui/icons-material/SportsEsportsOutlined';
import VideogameAssetOutlinedIcon from '@mui/icons-material/VideogameAssetOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';

import { NavLink } from 'react-router-dom';

const platforms = [
  {
    name: 'PlayStation 5',
    path: '/platform/ps5',
    icon: SportsEsportsOutlinedIcon,
  },
  {
    name: 'Nintendo Switch',
    path: '/platform/switch',
    icon: VideogameAssetOutlinedIcon,
  },
  {
    name: 'Nintendo Switch 2',
    path: '/platform/switch-2',
    icon: VideogameAssetOutlinedIcon,
  },
];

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
      </List>

      <Typography
        variant="overline"
        color="text.secondary"
        sx={{ px: 2 }}
      >
        Plataformas
      </Typography>

      <List>
        {platforms.map(({ name, path, icon: Icon }) => (
          <ListItemButton
            key={path}
            component={NavLink}
            to={path}
            sx={menuItemStyles}
          >
            <ListItemIcon>
              <Icon />
            </ListItemIcon>

            <ListItemText primary={name} />
          </ListItemButton>
        ))}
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
