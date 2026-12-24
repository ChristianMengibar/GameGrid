import { useState } from 'react';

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

import MoreVertIcon from '@mui/icons-material/MoreVert';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import SportsEsportsOutlinedIcon from '@mui/icons-material/SportsEsportsOutlined';

import type { Game } from '../../types/game';

interface WishlistCardProps {
  game: Game;
  platformColor: string;
  onEdit: (game: Game) => void;
  onDelete: (game: Game) => void;
  onMoveToCollection: (game: Game) => void;
}

export default function WishlistCard({
  game,
  platformColor,
  onEdit,
  onDelete,
  onMoveToCollection,
}: WishlistCardProps) {
  const [anchorEl, setAnchorEl] =
    useState<HTMLElement | null>(null);

  function handleCloseMenu() {
    setAnchorEl(null);
  }

  function handleEdit() {
    handleCloseMenu();
    onEdit(game);
  }

  function handleDelete() {
    handleCloseMenu();
    onDelete(game);
  }

  return (
    <Card
      variant="outlined"
      sx={{
        borderRadius: 3,
        overflow: 'hidden',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'transform 0.2s, box-shadow 0.2s',

        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: 4,
        },
      }}
    >
      {/* Portada */}
      <Box
        sx={{
          position: 'relative',
          width: '100%',
          aspectRatio: '1 / 1',
          overflow: 'hidden',
          backgroundColor: alpha(platformColor, 0.12),
        }}
      >
        {game.coverUrl ? (
          <Box
            component="img"
            src={game.coverUrl}
            alt={game.name}
            sx={{
              width: '100%',
              height: '100%',
              display: 'block',
              objectFit: 'cover',
            }}
          />
        ) : (
          <Box
            sx={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <SportsEsportsOutlinedIcon
              sx={{
                fontSize: 64,
                color: platformColor,
                opacity: 0.6,
              }}
            />
          </Box>
        )}

        {/* Menú de opciones */}
        <IconButton
          aria-label={`Opciones de ${game.name}`}
          onClick={(event) =>
            setAnchorEl(event.currentTarget)
          }
          size="small"
          sx={{
            position: 'absolute',
            top: 12,
            right: 12,
            color: '#ffffff',
            backgroundColor: 'rgba(0, 0, 0, 0.65)',

            '&:hover': {
              backgroundColor: 'rgba(0, 0, 0, 0.85)',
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
          p: 2,

          '&:last-child': {
            pb: 2,
          },
        }}
      >
        <Stack
          spacing={1.5}
          sx={{ flexGrow: 1 }}
        >
          <Typography
            variant="subtitle1"
            title={game.name}
            sx={{
              fontWeight: 700,
              lineHeight: 1.4,
              minHeight: '2.8em',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {game.name}
          </Typography>

          {/* Plataforma */}
          <Box>
            <Chip
              label={game.platformName}
              size="small"
              sx={{
                maxWidth: '100%',
                fontWeight: 600,
                color: platformColor,
                backgroundColor: alpha(
                  platformColor,
                  0.12
                ),
                border: `1px solid ${alpha(
                  platformColor,
                  0.3
                )}`,
              }}
            />
          </Box>

          {/* Botón para trasladar a la colección */}
          <Box sx={{ flexGrow: 1 }} />

          <Button
            fullWidth
            variant="outlined"
            color="success"
            startIcon={<CheckCircleOutlinedIcon />}
            onClick={() => onMoveToCollection(game)}
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              borderRadius: 2,
            }}
          >
            Ya lo tengo
          </Button>
        </Stack>
      </CardContent>

      {/* Opciones de edición y eliminación */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleCloseMenu}
      >
        <MenuItem onClick={handleEdit}>
          <ListItemIcon>
            <EditOutlinedIcon fontSize="small" />
          </ListItemIcon>

          <ListItemText>Editar</ListItemText>
        </MenuItem>

        <MenuItem
          onClick={handleDelete}
          sx={{ color: 'error.main' }}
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