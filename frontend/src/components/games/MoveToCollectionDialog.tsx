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
  FormControl,
  FormControlLabel,
  FormLabel,
  Radio,
  RadioGroup,
  Stack,
  Typography,
} from '@mui/material';

import { alpha } from '@mui/material/styles';

import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import SportsEsportsOutlinedIcon from '@mui/icons-material/SportsEsportsOutlined';

import type {
  Game,
  GameFormat,
  GameStatus,
  MoveGameToCollectionRequest,
} from '../../types/game';

interface MoveToCollectionDialogProps {
  open: boolean;
  game: Game | null;
  onClose: () => void;
  onConfirm: (
    id: number,
    request: MoveGameToCollectionRequest
  ) => Promise<unknown>;
}

export default function MoveToCollectionDialog({
  open,
  game,
  onClose,
  onConfirm,
}: MoveToCollectionDialogProps) {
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
        <MoveToCollectionContent
          key={game.id}
          game={game}
          onClose={onClose}
          onConfirm={onConfirm}
        />
      )}
    </Dialog>
  );
}

interface MoveToCollectionContentProps {
  game: Game;
  onClose: () => void;
  onConfirm: (
    id: number,
    request: MoveGameToCollectionRequest
  ) => Promise<unknown>;
}

function MoveToCollectionContent({
  game,
  onClose,
  onConfirm,
}: MoveToCollectionContentProps) {
  const [format, setFormat] =
    useState<GameFormat>('PHYSICAL');

  const [status, setStatus] =
    useState<GameStatus>('PENDING');

  const [moving, setMoving] = useState(false);

  const [error, setError] =
    useState<string | null>(null);

  async function handleMove() {
    if (moving) {
      return;
    }

    setMoving(true);
    setError(null);

    try {
      await onConfirm(game.id, {
        format,
        status,
      });

      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se ha podido trasladar el videojuego.'
      );
    } finally {
      setMoving(false);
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
                theme.palette.success.main,
                0.15
              ),
              color: 'success.main',
            })}
          >
            <CheckCircleOutlinedIcon />
          </Box>

          <Typography
            variant="h6"
            sx={{ fontWeight: 700 }}
          >
            Añadir a mi colección
          </Typography>
        </Stack>
      </DialogTitle>

      {/* Contenido */}
      <DialogContent dividers>
        <Stack spacing={3}>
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
            {game.coverUrl ? (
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
            ) : (
              <Box
                sx={{
                  width: 80,
                  height: 80,
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 1.5,
                  backgroundColor: 'action.hover',
                  color: 'text.secondary',
                }}
              >
                <SportsEsportsOutlinedIcon
                  sx={{ fontSize: 36 }}
                />
              </Box>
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

          <Typography variant="body2">
            Selecciona el formato y el estado de
            tu nuevo videojuego.
          </Typography>

          {/* Formato */}
          <FormControl
            required
            disabled={moving}
          >
            <FormLabel>Formato</FormLabel>

            <RadioGroup
              row
              value={format}
              onChange={(event) =>
                setFormat(
                  event.target.value as GameFormat
                )
              }
            >
              <FormControlLabel
                value="PHYSICAL"
                control={<Radio />}
                label="Físico"
              />

              <FormControlLabel
                value="DIGITAL"
                control={<Radio />}
                label="Digital"
              />
            </RadioGroup>
          </FormControl>

          {/* Estado */}
          <FormControl
            required
            disabled={moving}
          >
            <FormLabel>Estado</FormLabel>

            <RadioGroup
              row
              value={status}
              onChange={(event) =>
                setStatus(
                  event.target.value as GameStatus
                )
              }
            >
              <FormControlLabel
                value="PENDING"
                control={<Radio />}
                label="Pendiente"
              />

              <FormControlLabel
                value="PLAYING"
                control={<Radio />}
                label="Jugando"
              />

              <FormControlLabel
                value="COMPLETED"
                control={<Radio />}
                label="Terminado"
              />
            </RadioGroup>
          </FormControl>

          {/* Información del traslado */}
          <Alert severity="info">
            El videojuego se trasladará
            automáticamente de tu lista de deseos
            a tu colección.
          </Alert>
        </Stack>
      </DialogContent>

      {/* Botones inferiores */}
      <DialogActions
        sx={{
          px: 3,
          py: 2,
          gap: 1,
          flexWrap: 'wrap',
        }}
      >
        <Button
          onClick={onClose}
          disabled={moving}
          color="inherit"
          sx={{
            textTransform: 'none',
          }}
        >
          Cancelar
        </Button>

        <Button
          variant="contained"
          color="success"
          onClick={() => void handleMove()}
          disabled={moving}
          startIcon={
            moving ? (
              <CircularProgress
                size={18}
                color="inherit"
              />
            ) : (
              <CheckCircleOutlinedIcon />
            )
          }
          sx={{
            textTransform: 'none',
            borderRadius: 2,
          }}
        >
          {moving
            ? 'Trasladando...'
            : 'Añadir a mi colección'}
        </Button>
      </DialogActions>
    </>
  );
}