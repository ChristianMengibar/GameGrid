import { useState } from 'react';

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from '@mui/material';

import { alpha } from '@mui/material/styles';

import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';

import type { Game } from '../../types/game';

interface DeleteGameDialogProps {
  open: boolean;
  game: Game | null;
  onClose: () => void;
  onConfirm: (id: number) => Promise<unknown>;
}

export default function DeleteGameDialog({
  open,
  game,
  onClose,
  onConfirm,
}: DeleteGameDialogProps) {
  return (
    <Dialog
      open={open}
      maxWidth="xs"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            borderRadius: 3,
          },
        },
      }}
    >
      {open && game && (
        <DeleteGameContent
          key={game.id}
          game={game}
          onClose={onClose}
          onConfirm={onConfirm}
        />
      )}
    </Dialog>
  );
}

interface DeleteGameContentProps {
  game: Game;
  onClose: () => void;
  onConfirm: (id: number) => Promise<unknown>;
}

function DeleteGameContent({
  game,
  onClose,
  onConfirm,
}: DeleteGameContentProps) {
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState<string | null>(
    null
  );

  async function handleDelete() {
    if (deleting) {
      return;
    }

    setDeleting(true);
    setError(null);

    try {
      await onConfirm(game.id);

      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se ha podido eliminar el videojuego.'
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      {/* Cabecera */}
      <DialogTitle>
        <Stack
          direction="row"
          spacing={2}
          sx={{
            alignItems: 'center',
          }}
        >
          <Box
            sx={(theme) => ({
              width: 48,
              height: 48,
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '50%',
              backgroundColor: alpha(
                theme.palette.error.main,
                0.15
              ),
              color: 'error.main',
            })}
          >
            <DeleteOutlineIcon />
          </Box>

          <Typography
            variant="h6"
            sx={{ fontWeight: 700 }}
          >
            Eliminar videojuego
          </Typography>
        </Stack>
      </DialogTitle>

      {/* Contenido */}
      <DialogContent dividers>
        <Stack spacing={2}>
          {error && (
            <Alert severity="error">
              {error}
            </Alert>
          )}

          {/* Información del videojuego */}
          <Stack
            direction="row"
            spacing={2}
            sx={{
              alignItems: 'center',
              p: 1.5,
              border: 1,
              borderColor: 'divider',
              borderRadius: 2,
            }}
          >
            {game.coverUrl && (
              <Box
                component="img"
                src={game.coverUrl}
                alt={game.name}
                sx={{
                  width: 80,
                  height: 80,
                  objectFit: 'cover',
                  borderRadius: 1.5,
                  flexShrink: 0,
                }}
              />
            )}

            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 600,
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
            </Box>
          </Stack>

          <Typography variant="body1">
            ¿Estás seguro de que quieres eliminar
            este videojuego de{' '}
            {game.wishlist
              ? 'tu lista de deseos'
              : 'tu colección'}
            ?
          </Typography>

          <Alert severity="warning">
            Esta acción no se puede deshacer.
          </Alert>
        </Stack>
      </DialogContent>

      {/* Botones inferiores */}
      <DialogActions
        sx={{
          px: 3,
          py: 2,
          gap: 1,
        }}
      >
        <Button
          onClick={onClose}
          disabled={deleting}
          color="inherit"
          sx={{
            textTransform: 'none',
          }}
        >
          Cancelar
        </Button>

        <Button
          variant="contained"
          color="error"
          onClick={() => void handleDelete()}
          disabled={deleting}
          startIcon={
            deleting ? (
              <CircularProgress
                size={18}
                color="inherit"
              />
            ) : (
              <DeleteOutlineIcon />
            )
          }
          sx={{
            textTransform: 'none',
            borderRadius: 2,
          }}
        >
          {deleting
            ? 'Eliminando...'
            : 'Eliminar videojuego'}
        </Button>
      </DialogActions>
    </>
  );
}