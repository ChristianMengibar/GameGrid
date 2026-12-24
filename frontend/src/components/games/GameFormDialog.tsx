import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';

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
  IconButton,
  MenuItem,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import { alpha } from '@mui/material/styles';

import CloseIcon from '@mui/icons-material/Close';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import CropIcon from '@mui/icons-material/Crop';

import ImageCropDialog from './ImageCropDialog';

import { usePlatforms } from '../../hooks/usePlatforms';

import type {
  Game,
  GameFormat,
  GameRequest,
  GameStatus,
} from '../../types/game';

interface GameFormDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (game: GameRequest) => Promise<unknown>;
  onUploadCover: (file: File) => Promise<string>;
  defaultPlatformId?: number;
  game?: Game | null;
  wishlist?: boolean;
}

export default function GameFormDialog({
  open,
  onClose,
  onSave,
  onUploadCover,
  defaultPlatformId,
  game,
  wishlist = false,
}: GameFormDialogProps) {
  const { platforms } = usePlatforms();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            borderRadius: 3,
          },
        },
      }}
    >
      {open && (
        <GameFormContent
          key={`${game?.id ?? 'new'}-${defaultPlatformId ?? ''}-${wishlist}`}
          platforms={platforms}
          onClose={onClose}
          onSave={onSave}
          onUploadCover={onUploadCover}
          defaultPlatformId={defaultPlatformId}
          game={game}
          wishlist={wishlist}
        />
      )}
    </Dialog>
  );
}

interface GameFormContentProps
  extends Omit<GameFormDialogProps, 'open'> {
  platforms: ReturnType<typeof usePlatforms>['platforms'];
}

function GameFormContent({
  platforms,
  onClose,
  onSave,
  onUploadCover,
  defaultPlatformId,
  game,
  wishlist = false,
}: GameFormContentProps) {
  const isWishlist = game?.wishlist ?? wishlist;

  const [name, setName] = useState(game?.name ?? '');

  const [platformId, setPlatformId] = useState<number | ''>(
    game?.platformId ??
      defaultPlatformId ??
      platforms[0]?.id ??
      ''
  );

  const [format, setFormat] = useState<GameFormat>(
    game?.format ?? 'PHYSICAL'
  );

  const [status, setStatus] = useState<GameStatus>(
    game?.status ?? 'PENDING'
  );

  const [coverUrl, setCoverUrl] = useState<string | null>(
    game?.coverUrl ?? null
  );

  const [coverFile, setCoverFile] = useState<File | null>(
    null
  );

  const [previewUrl, setPreviewUrl] = useState<
    string | null
  >(null);

  const [originalSource, setOriginalSource] = useState<string | null>(null);
  const [cropSource, setCropSource] = useState<string | null>(null);
  const objectUrls = useRef<string[]>([]);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState<string | null>(
    null
  );

  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedPlatform = platforms.find(
    (platform) => platform.id === platformId
  );

  const platformColor =
    selectedPlatform?.color ?? '#6750A4';

  const displayedCover = previewUrl ?? coverUrl;

  useEffect(() => {
    const urls = objectUrls.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.length = 0;
    };
  }, []);

  function createLocalUrl(file: File): string {
    const url = URL.createObjectURL(file);
    objectUrls.current.push(url);
    return url;
  }

  function handleCoverChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    event.target.value = '';

    setError(null);

    const validTypes = [
      'image/jpeg',
      'image/png',
    ];

    if (!validTypes.includes(file.type)) {
      setError(
        'Solo se permiten imágenes PNG y JPG.'
      );

      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError(
        'La imagen no puede superar los 5 MB.'
      );

      return;
    }

    setCropSource(createLocalUrl(file));
  }

  function handleApplyCrop(file: File) {
    setOriginalSource(cropSource);
    setCoverFile(file);
    setPreviewUrl(createLocalUrl(file));
    setCropSource(null);
    setError(null);
  }

  function handleReadjustCover() {
    const source = originalSource ?? displayedCover;
    if (source) {
      setCropSource(source);
    }
  }

  function handleRemoveCover() {
    setOriginalSource(null);
    setCropSource(null);
    setCoverFile(null);
    setPreviewUrl(null);
    setCoverUrl(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (saving || cropSource) {
      return;
    }

    setError(null);

    const trimmedName = name.trim();

    if (!trimmedName) {
      setError(
        'Debes introducir el nombre del videojuego.'
      );

      return;
    }

    if (trimmedName.length > 200) {
      setError(
        'El nombre no puede superar los 200 caracteres.'
      );

      return;
    }

    if (!platformId || !selectedPlatform) {
      setError('Debes seleccionar una plataforma.');

      return;
    }

    setSaving(true);

    try {
      let finalCoverUrl = coverUrl;

      if (coverFile) {
        finalCoverUrl = await onUploadCover(
          coverFile
        );

        setCoverUrl(finalCoverUrl);
        setCoverFile(null);
        setPreviewUrl(null);
      }

      const request: GameRequest = {
        name: trimmedName,
        platformId,
        coverUrl: finalCoverUrl,
        format: isWishlist ? null : format,
        status: isWishlist ? null : status,
        wishlist: isWishlist,
      };

      await onSave(request);

      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se ha podido guardar el videojuego.'
      );
    } finally {
      setSaving(false);
    }
  }

  const dialogTitle = game
    ? 'Editar videojuego'
    : isWishlist
      ? 'Añadir a la lista de deseos'
      : 'Añadir videojuego';

  return (
    <>
      <Box
        component="form"
        onSubmit={handleSubmit}
      >
        {/* Cabecera del formulario */}
        <DialogTitle
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontWeight: 700,
          }}
        >
          {dialogTitle}

          <IconButton
            aria-label="Cerrar formulario"
            onClick={onClose}
            disabled={saving}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers>
          <Stack spacing={3}>
            {/* Mensajes de error */}
            {error && (
              <Alert
                severity="error"
                onClose={() => setError(null)}
              >
                {error}
              </Alert>
            )}

            {/* Selector de portada */}
            <Box>
              <Typography
                variant="subtitle2"
                sx={{
                  fontWeight: 600,
                  mb: 1.5,
                }}
              >
                Portada del videojuego
              </Typography>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg"
                onChange={handleCoverChange}
                disabled={saving}
                hidden
              />

              <Box
                sx={(theme) => ({
                  minHeight: 220,
                  border: `2px dashed ${alpha(
                    platformColor,
                    0.5
                  )}`,
                  borderRadius: 3,
                  backgroundColor: alpha(
                    platformColor,
                    theme.palette.mode === 'dark'
                      ? 0.08
                      : 0.04
                  ),
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 2,
                  p: 2,
                })}
              >
                {displayedCover ? (
                  <>
                    <Box
                      component="img"
                      src={displayedCover}
                      alt="Vista previa de la portada"
                      sx={{
                        width: '100%',
                        maxWidth: 240,
                        aspectRatio: '1 / 1',
                        objectFit: 'contain',
                        borderRadius: 2,
                      }}
                    />

                    <Stack
                      direction="row"
                      sx={{
                        gap: 1,
                        justifyContent: 'center',
                        flexWrap: 'wrap',
                      }}
                    >
                      <Button
                        variant="outlined"
                        size="small"
                        startIcon={
                          <UploadFileOutlinedIcon />
                        }
                        onClick={() =>
                          fileInputRef.current?.click()
                        }
                        disabled={saving}
                        sx={{
                          textTransform: 'none',
                        }}
                      >
                        Cambiar portada
                      </Button>

                      <Button
                        type="button"
                        variant="outlined"
                        size="small"
                        startIcon={<CropIcon />}
                        onClick={handleReadjustCover}
                        disabled={saving}
                        sx={{ textTransform: 'none' }}
                      >
                        Reajustar portada
                      </Button>

                      <Button
                        color="error"
                        size="small"
                        startIcon={
                          <DeleteOutlinedIcon />
                        }
                        onClick={handleRemoveCover}
                        disabled={saving}
                        sx={{
                          textTransform: 'none',
                        }}
                      >
                        Quitar
                      </Button>
                    </Stack>
                  </>
                ) : (
                  <>
                    <ImageOutlinedIcon
                      sx={{
                        fontSize: 64,
                        color: platformColor,
                        opacity: 0.7,
                      }}
                    />

                    <Typography
                      variant="subtitle1"
                      sx={{ fontWeight: 600 }}
                    >
                      Seleccionar portada
                    </Typography>

                    <Typography
                      variant="body2"
                      color="text.secondary"
                    >
                      PNG o JPG · Máximo 5 MB
                    </Typography>

                    <Button
                      variant="outlined"
                      startIcon={
                        <UploadFileOutlinedIcon />
                      }
                      onClick={() =>
                        fileInputRef.current?.click()
                      }
                      disabled={saving}
                      sx={{
                        textTransform: 'none',
                        borderColor: platformColor,
                        color: platformColor,
                      }}
                    >
                      Subir imagen
                    </Button>
                  </>
                )}
              </Box>
            </Box>

            {/* Nombre del videojuego */}
            <TextField
              label="Nombre del videojuego"
              placeholder="Ej. God of War Ragnarök"
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              required
              fullWidth
              disabled={saving}
              slotProps={{
                htmlInput: {
                  maxLength: 200,
                },
              }}
            />

            {/* Plataforma */}
            <TextField
              select
              label="Plataforma"
              value={platformId}
              onChange={(event) =>
                setPlatformId(
                  Number(event.target.value)
                )
              }
              required
              fullWidth
              disabled={saving}
            >
              {platforms.map((platform) => (
                <MenuItem
                  key={platform.id}
                  value={platform.id}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.5,
                    }}
                  >
                    <Box
                      sx={{
                        width: 12,
                        height: 12,
                        borderRadius: '50%',
                        backgroundColor:
                          platform.color ?? '#6750A4',
                      }}
                    />

                    {platform.name}
                  </Box>
                </MenuItem>
              ))}
            </TextField>

            {/* Formato y estado */}
            {!isWishlist && (
              <>
                <FormControl
                  required
                  disabled={saving}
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

                <FormControl
                  required
                  disabled={saving}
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
              </>
            )}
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
            disabled={saving}
            color="inherit"
            sx={{
              textTransform: 'none',
            }}
          >
            Cancelar
          </Button>

          <Button
            type="submit"
            variant="contained"
            disabled={
              saving ||
              Boolean(cropSource) ||
              !name.trim() ||
              !platformId
            }
            startIcon={
              saving ? (
                <CircularProgress
                  size={18}
                  color="inherit"
                />
              ) : (
                <SaveOutlinedIcon />
              )
            }
            sx={{
              textTransform: 'none',
              borderRadius: 2,
              px: 3,
              backgroundColor: platformColor,
              color: '#ffffff',

              '&:hover': {
                backgroundColor: platformColor,
                filter: 'brightness(0.9)',
              },
            }}
          >
            {saving
              ? 'Guardando...'
              : game
                ? 'Guardar cambios'
                : 'Guardar videojuego'}
          </Button>
        </DialogActions>
      </Box>
      {cropSource && (
        <ImageCropDialog
          open={true}
          image={cropSource}
          onClose={() => setCropSource(null)}
          onApply={handleApplyCrop}
        />
      )}
    </>
  );
}
