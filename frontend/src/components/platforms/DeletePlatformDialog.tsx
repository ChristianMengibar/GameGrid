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

import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import SportsEsportsOutlinedIcon from '@mui/icons-material/SportsEsportsOutlined';

import type { Platform } from '../../types/platform';

interface DeletePlatformDialogProps {
  open: boolean;
  platform: Platform | null;
  onClose: () => void;
  onConfirm: (id: number) => Promise<void>;
}

interface DeletePlatformContentProps {
  platform: Platform;
  onClose: () => void;
  onConfirm: (id: number) => Promise<void>;
}

function DeletePlatformContent({
  platform,
  onClose,
  onConfirm,
}: DeletePlatformContentProps) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const platformColor = platform.color ?? '#6750A4';

  async function handleDelete() {
    setDeleting(true);
    setError(null);

    try {
      await onConfirm(platform.id);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se ha podido eliminar la plataforma.'
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Dialog
      open
      onClose={() => {
        if (!deleting) {
          onClose();
        }
      }}
      fullWidth
      maxWidth="xs"
      aria-labelledby="delete-platform-title"
    >
      <DialogTitle
        id="delete-platform-title"
        sx={{ fontWeight: 600 }}
      >
        Eliminar plataforma
      </DialogTitle>

      <DialogContent>
        <Stack spacing={2.5}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              p: 2,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 2,
            }}
          >
            <Box
              sx={{
                width: 80,
                height: 80,
                flexShrink: 0,
                borderRadius: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: alpha(platformColor, 0.12),
                overflow: 'hidden',
                p: 1,
              }}
            >
              {platform.imageUrl ? (
                <Box
                  component="img"
                  src={platform.imageUrl}
                  alt={platform.name}
                  sx={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                  }}
                />
              ) : (
                <SportsEsportsOutlinedIcon
                  sx={{
                    fontSize: 40,
                    color: platformColor,
                  }}
                />
              )}
            </Box>

            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 600,
                  overflowWrap: 'anywhere',
                }}
              >
                {platform.name}
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
              >
                Plataforma
              </Typography>
            </Box>
          </Box>

          <Typography variant="body1">
            ¿Estás seguro de que quieres eliminar esta
            plataforma?
          </Typography>

          <Alert severity="warning">
            Solo podrás eliminar plataformas que no tengan
            videojuegos en tu colección ni en la lista de
            deseos.
          </Alert>

          <Typography
            variant="body2"
            color="text.secondary"
          >
            Esta acción no se puede deshacer.
          </Typography>

          {error && (
            <Alert severity="error">
              {error}
            </Alert>
          )}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3, pt: 1 }}>
        <Button
          onClick={onClose}
          disabled={deleting}
          color="inherit"
        >
          Cancelar
        </Button>

        <Button
          variant="contained"
          color="error"
          onClick={handleDelete}
          disabled={deleting}
          startIcon={
            deleting ? (
              <CircularProgress
                size={18}
                color="inherit"
              />
            ) : (
              <DeleteOutlinedIcon />
            )
          }
        >
          {deleting
            ? 'Eliminando...'
            : 'Eliminar plataforma'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default function DeletePlatformDialog({
  open,
  platform,
  onClose,
  onConfirm,
}: DeletePlatformDialogProps) {
  if (!open || !platform) {
    return null;
  }

  return (
    <DeletePlatformContent
      key={platform.id}
      platform={platform}
      onClose={onClose}
      onConfirm={onConfirm}
    />
  );
}