import { useState } from 'react';
import type { MouseEvent } from 'react';

import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material';

import { alpha } from '@mui/material/styles';

import SportsEsportsOutlinedIcon from '@mui/icons-material/SportsEsportsOutlined';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import AlbumOutlinedIcon from '@mui/icons-material/AlbumOutlined';
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import AddShoppingCartOutlinedIcon from '@mui/icons-material/AddShoppingCartOutlined';

import type { Game, GameStatus } from '../../types/game';

interface GameCardProps {
  game: Game;
  platformColor?: string;
  onEdit: (game: Game) => void;
  onDelete: (game: Game) => void;
  onMoveToCollection?: (game: Game) => void;
}

const STATUS_CONFIG: Record<
  GameStatus,
  {
    label: string;
    color: 'default' | 'info' | 'success';
  }
> = {
  PENDING: {
    label: 'Pendiente',
    color: 'default',
  },
  PLAYING: {
    label: 'Jugando',
    color: 'info',
  },
  COMPLETED: {
    label: 'Terminado',
    color: 'success',
  },
};

export default function GameCard({
  game,
  platformColor = '#6750A4',
  onEdit,
  onDelete,
  onMoveToCollection,
}: GameCardProps) {
  const [anchorEl, setAnchorEl] =
    useState<HTMLElement | null>(null);

  const menuOpen = Boolean(anchorEl);

  const statusConfig = game.status
    ? STATUS_CONFIG[game.status]
    : null;

  function handleMenuOpen(
    event: MouseEvent<HTMLButtonElement>
  ) {
    setAnchorEl(event.currentTarget);
  }

  function handleMenuClose() {
    setAnchorEl(null);
  }

  function handleEdit() {
    handleMenuClose();
    onEdit(game);
  }

  function handleDelete() {
    handleMenuClose();
    onDelete(game);
  }

  return (
    <Card
      variant="outlined"
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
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

        '&:hover .game-cover': {
          transform: 'scale(1.05)',
        },
      }}
    >
      {/* Portada del videojuego */}
      <Box
        sx={(theme) => ({
          position: 'relative',
          width: '100%',
          aspectRatio: '1 / 1',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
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
        {game.coverUrl ? (
          <Box
            component="img"
            className="game-cover"
            src={game.coverUrl}
            alt={game.name}
            loading="lazy"
            sx={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              transition: 'transform 0.3s ease',
            }}
          />
        ) : (
          <SportsEsportsOutlinedIcon
            className="game-cover"
            sx={{
              fontSize: 80,
              color: platformColor,
              transition: 'transform 0.3s ease',
            }}
          />
        )}

        {/* Menú de acciones */}
        <IconButton
          aria-label={`Opciones de ${game.name}`}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          onClick={handleMenuOpen}
          sx={{
            position: 'absolute',
            top: 16,
            right: 16,
            width: 40,
            height: 40,
            color: '#ffffff',
            backgroundColor: 'rgba(0, 0, 0, 0.65)',
            backdropFilter: 'blur(6px)',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.25)',
            transition: 'background-color 0.2s, transform 0.2s',

            '&:hover': {
              backgroundColor: 'rgba(0, 0, 0, 0.85)',
              transform: 'scale(1.08)',
            },
          }}
        >
          <MoreVertIcon />
        </IconButton>
      </Box>

      {/* Información del videojuego */}
      <CardContent
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
          p: 2,

          '&:last-child': {
            pb: 2,
          },
        }}
      >
        <Typography
          variant="subtitle1"
          title={game.name}
          sx={{
            fontWeight: 700,
            lineHeight: 1.4,
            overflowWrap: 'anywhere',
          }}
        >
          {game.name}
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
        >
          {game.platformName}
        </Typography>

        {!game.wishlist ? (
          <Stack
            direction="row"
            sx={{
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 1,
              mt: 'auto',
              pt: 1,
            }}
          >
            {game.format && (
              <Stack
                direction="row"
                spacing={0.5}
                sx={{
                  alignItems: 'center',
                }}
              >
                {game.format === 'PHYSICAL' ? (
                  <AlbumOutlinedIcon
                    fontSize="small"
                    color="action"
                  />
                ) : (
                  <DownloadOutlinedIcon
                    fontSize="small"
                    color="action"
                  />
                )}

                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  {game.format === 'PHYSICAL'
                    ? 'Físico'
                    : 'Digital'}
                </Typography>
              </Stack>
            )}

            {statusConfig && (
              <Chip
                label={statusConfig.label}
                color={statusConfig.color}
                size="small"
                sx={{
                  fontWeight: 600,
                }}
              />
            )}
          </Stack>
        ) : (
          onMoveToCollection && (
            <Button
              variant="outlined"
              size="small"
              fullWidth
              startIcon={
                <AddShoppingCartOutlinedIcon />
              }
              onClick={() => onMoveToCollection(game)}
              sx={{
                mt: 'auto',
                textTransform: 'none',
                borderColor: platformColor,
                color: platformColor,
              }}
            >
              Añadir a colección
            </Button>
          )
        )}
      </CardContent>

      {/* Opciones del videojuego */}
      <Menu
        anchorEl={anchorEl}
        open={menuOpen}
        onClose={handleMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        <MenuItem onClick={handleEdit}>
          <ListItemIcon>
            <EditOutlinedIcon fontSize="small" />
          </ListItemIcon>

          <ListItemText>Editar</ListItemText>
        </MenuItem>

        <MenuItem
          onClick={handleDelete}
          sx={{
            color: 'error.main',
          }}
        >
          <ListItemIcon>
            <DeleteOutlinedIcon
              fontSize="small"
              color="error"
            />
          </ListItemIcon>

          <ListItemText>Eliminar</ListItemText>
        </MenuItem>
      </Menu>
    </Card>
  );
}

