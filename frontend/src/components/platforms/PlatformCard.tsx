import { useState } from 'react';
import type { MouseEvent } from 'react';

import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Typography,
} from '@mui/material';

import { alpha } from '@mui/material/styles';

import SportsEsportsOutlinedIcon from '@mui/icons-material/SportsEsportsOutlined';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';

import { Link } from 'react-router-dom';

import type { Platform } from '../../types/platform';

interface PlatformCardProps {
  platform: Platform;
  gameCount?: number;
  onEdit?: (platform: Platform) => void;
  onDelete?: (platform: Platform) => void;
}

export default function PlatformCard({
  platform,
  gameCount,
  onEdit,
  onDelete,
}: PlatformCardProps) {
  const platformColor = platform.color ?? '#6750A4';

  const [anchorEl, setAnchorEl] =
    useState<HTMLElement | null>(null);

  const menuOpen = Boolean(anchorEl);

  function handleOpenMenu(event: MouseEvent<HTMLElement>) {
    event.preventDefault();
    event.stopPropagation();

    setAnchorEl(event.currentTarget);
  }

  function handleCloseMenu() {
    setAnchorEl(null);
  }

  function handleEdit() {
    handleCloseMenu();
    onEdit?.(platform);
  }

  function handleDelete() {
    handleCloseMenu();
    onDelete?.(platform);
  }

  return (
    <Card
      variant="outlined"
      sx={{
        position: 'relative',
        height: '100%',
        borderRadius: 3,
        overflow: 'hidden',
        borderBottom: `4px solid ${platformColor}`,
        transition: 'transform 0.25s, box-shadow 0.25s',

        '&:hover': {
          transform: 'translateY(-5px)',
          boxShadow: `0 8px 24px ${alpha(
            platformColor,
            0.25
          )}`,
        },

        '&:hover .platform-image': {
          transform: 'scale(1.07)',
        },
      }}
    >
      <CardActionArea
        component={Link}
        to={`/platform/${platform.slug}`}
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Imagen de la plataforma */}
        <Box
          sx={(theme) => ({
            width: '100%',
            height: 240,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            p: 2,
            background: `radial-gradient(
              ellipse at center,
              ${alpha(
                platformColor,
                theme.palette.mode === 'dark'
                  ? 0.28
                  : 0.16
              )} 0%,
              ${theme.palette.background.paper} 85%
            )`,
          })}
        >
          {platform.imageUrl ? (
            <Box
              component="img"
              className="platform-image"
              src={platform.imageUrl}
              alt={platform.name}
              sx={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                transition: 'transform 0.3s ease',
                filter:
                  'drop-shadow(0 8px 8px rgba(0,0,0,0.25))',
              }}
            />
          ) : (
            <SportsEsportsOutlinedIcon
              className="platform-image"
              sx={{
                fontSize: 90,
                color: platformColor,
                transition: 'transform 0.3s ease',
              }}
            />
          )}
        </Box>

        {/* Nombre y contador de videojuegos */}
        <CardContent
          sx={{
            width: '100%',
            textAlign: 'center',
            py: 2,
            backgroundColor: 'background.paper',
          }}
        >
          <Typography
            variant="h6"
            sx={{ fontWeight: 600 }}
          >
            {platform.name}
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mt: 0.5 }}
          >
            {gameCount === undefined
              ? '—'
              : `${gameCount} ${
                  gameCount === 1
                    ? 'videojuego'
                    : 'videojuegos'
                }`}
          </Typography>
        </CardContent>
      </CardActionArea>

      {/* Menú de opciones */}
      {(onEdit || onDelete) && (
        <>
          <IconButton
            aria-label={`Opciones de ${platform.name}`}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={handleOpenMenu}
            sx={(theme) => ({
              position: 'absolute',
              top: 12,
              right: 12,
              zIndex: 2,
              backgroundColor: alpha(
                theme.palette.background.paper,
                0.85
              ),
              backdropFilter: 'blur(6px)',
              border: '1px solid',
              borderColor: 'divider',

              '&:hover': {
                backgroundColor:
                  theme.palette.background.paper,
              },
            })}
          >
            <MoreVertIcon />
          </IconButton>

          <Menu
            anchorEl={anchorEl}
            open={menuOpen}
            onClose={handleCloseMenu}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'right',
            }}
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
          >
            {onEdit && (
              <MenuItem onClick={handleEdit}>
                <ListItemIcon>
                  <EditOutlinedIcon fontSize="small" />
                </ListItemIcon>

                <ListItemText>
                  Editar plataforma
                </ListItemText>
              </MenuItem>
            )}

            {onDelete && (
              <MenuItem
                onClick={handleDelete}
                sx={{ color: 'error.main' }}
              >
                <ListItemIcon
                  sx={{ color: 'error.main' }}
                >
                  <DeleteOutlinedIcon fontSize="small" />
                </ListItemIcon>

                <ListItemText>
                  Eliminar plataforma
                </ListItemText>
              </MenuItem>
            )}
          </Menu>
        </>
      )}
    </Card>
  );
}