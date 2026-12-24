import { useEffect, useState } from 'react';
import type { ChangeEvent } from 'react';

import {
  Alert,
  Box,
  Button,
  Card,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  LinearProgress,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import AddIcon from '@mui/icons-material/Add';
import SportsEsportsOutlinedIcon from '@mui/icons-material/SportsEsportsOutlined';
import LibraryBooksOutlinedIcon from '@mui/icons-material/LibraryBooksOutlined';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import FavoriteBorderOutlinedIcon from '@mui/icons-material/FavoriteBorderOutlined';

import { useGames } from '../hooks/useGames';
import { usePlatforms } from '../hooks/usePlatforms';
import PlatformCard from '../components/platforms/PlatformCard';
import { uploadPlatformImage } from '../services/platformService';

export default function HomePage() {
  const {
    platforms,
    loading,
    error,
    addPlatform,
    refreshPlatforms,
  } = usePlatforms();

  const { games, wishlist, loading: gamesLoading, error: gamesError, refreshGames } = useGames();
  const collection = games.filter(game => !game.wishlist);
  const totalGames = collection.length;
  const playingGames = collection.filter(game => game.status === 'PLAYING').length;
  const completedGames = collection.filter(game => game.status === 'COMPLETED').length;
  const pendingGames = collection.filter(game => game.status === 'PENDING').length;
  const percentage = (count: number) => totalGames ? count / totalGames * 100 : 0;
  const countForPlatform = (id: number) => collection.filter(game => game.platformId === id).length;
  const progress = [
    { label: 'Terminados', color: '#66CDAA', value: completedGames },
    { label: 'Jugando', color: '#B39DDB', value: playingGames },
    { label: 'Pendientes', color: '#FFB74D', value: pendingGames },
  ];
  const countsReady = !gamesLoading && !gamesError;

  const statistics = [
    {
      label: 'Juegos en posesión',
      value: totalGames,
      icon: LibraryBooksOutlinedIcon,
      color: '#7898E8',
    },
    {
      label: 'Jugando',
      value: playingGames,
      icon: SportsEsportsOutlinedIcon,
      color: '#B39DDB',
    },
    {
      label: 'Terminados',
      value: completedGames,
      icon: EmojiEventsOutlinedIcon,
      color: '#66CDAA',
    },
    {
      label: 'Lista de deseos',
      value: wishlist.length,
      icon: FavoriteBorderOutlinedIcon,
      color: '#E88BA7',
    },
  ];

  const [dialogOpen, setDialogOpen] = useState(false);
  const [name, setName] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [color, setColor] = useState('#6750A4');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setFormError('Selecciona una imagen PNG, JPG o WEBP.');
      return;
    }

    if (file.size === 0 || file.size > 5 * 1024 * 1024) {
      setFormError('La imagen debe tener un tamaño entre 1 byte y 5 MB.');
      return;
    }

    setImageFile(file);
    setUploadedUrl(null);
    setPreviewUrl(URL.createObjectURL(file));
    setFormError(null);
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setPreviewUrl('');
    setUploadedUrl(null);
    setFormError(null);
  };

  const handleOpenDialog = () => {
    setName('');
    handleRemoveImage();
    setColor('#6750A4');
    setFormError(null);
    setDialogOpen(true);
  };

  const handleCreatePlatform = async () => {
    if (!name.trim()) {
      setFormError('Introduce el nombre de la plataforma.');
      return;
    }

    const slug = name
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    if (!slug) {
      setFormError('Introduce un nombre válido.');
      return;
    }

    setSaving(true);
    setFormError(null);

    try {
      let imageUrl = uploadedUrl;
      if (imageFile && !imageUrl) {
        imageUrl = await uploadPlatformImage(imageFile);
        setUploadedUrl(imageUrl);
      }

      await addPlatform({
        name: name.trim(),
        slug,
        imageUrl,
        color,
        displayOrder:
          Math.max(0, ...platforms.map((p) => p.displayOrder)) + 1,
      });

      setDialogOpen(false);
      handleRemoveImage();
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'No se ha podido crear la plataforma.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box>
      {/* Bienvenida */}
      <Typography
        variant="h4"
        sx={{ fontWeight: 700 }}
      >
        Hola, Christian
      </Typography>

      <Typography
        color="text.secondary"
        sx={{ mt: 1 }}
      >
        Tu colección, a tu manera.
      </Typography>

      {/* Plataformas */}
      <Box sx={{ mt: 4 }}>
        <Stack
          direction="row"
          sx={{
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 2,
            mb: 2,
          }}
        >
          <Typography
            variant="h6"
            sx={{ fontWeight: 600 }}
          >
            Mis plataformas
          </Typography>

          <Button
            variant="outlined"
            startIcon={<AddIcon />}
            onClick={handleOpenDialog}
            disabled={loading || Boolean(error)}
          >
            Añadir plataforma
          </Button>
        </Stack>

        {loading && (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              py: 4,
            }}
          >
            <CircularProgress size={32} />
          </Box>
        )}

        {error && (
          <Alert
            severity="error"
            sx={{ mb: 2 }}
            action={
              <Button
                color="inherit"
                size="small"
                onClick={() => void refreshPlatforms()}
              >
                Reintentar
              </Button>
            }
          >
            {error}
          </Alert>
        )}

        {!loading && !error && platforms.length === 0 && (
          <Alert severity="info" sx={{ mb: 2 }}>
            Todavía no tienes plataformas. Añade tu primera
            plataforma para comenzar tu colección.
          </Alert>
        )}

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, minmax(0, 1fr))',
              lg: 'repeat(3, minmax(0, 1fr))',
              xl: 'repeat(4, minmax(0, 1fr))',
            },
            gap: 2,
          }}
        >
          {platforms.map((platform) => (
            <PlatformCard
              key={platform.id}
              platform={platform}
              gameCount={countsReady ? countForPlatform(platform.id) : undefined}
            />
          ))}
        </Box>
      </Box>

      {gamesError && <Alert severity="error" sx={{ mt: 3 }} action={<Button color="inherit" onClick={() => void refreshGames()}>Reintentar</Button>}>{gamesError}</Alert>}
      {gamesLoading && <LinearProgress sx={{ mt: 3 }} />}
      {/* Estadísticas */}
      <Box sx={{ mt: 4 }}>
        <Typography
          variant="h6"
          sx={{
            fontWeight: 600,
            mb: 2,
          }}
        >
          Mis estadísticas
        </Typography>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, minmax(0, 1fr))',
              lg: 'repeat(4, minmax(0, 1fr))',
            },
            gap: 2,
          }}
        >
          {statistics.map(({ label, value, icon: Icon, color }) => (
            <Card
              key={label}
              variant="outlined"
              sx={{
                p: 2.5,
                borderRadius: 3,
                backgroundColor: `${color}20`,
              }}
            >
              <Stack
                direction="row"
                sx={{
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Icon
                  sx={{
                    color,
                    fontSize: 28,
                  }}
                />

                <Typography
                  variant="h4"
                  sx={{ fontWeight: 700 }}
                >
                  {countsReady ? value : '—'}
                </Typography>
              </Stack>

              <Typography sx={{ mt: 2 }}>
                {label}
              </Typography>
            </Card>
          ))}
        </Box>
      </Box>

      {/* Progreso y colección */}
      <Box
        sx={{
          mt: 3,
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            lg: 'repeat(2, minmax(0, 1fr))',
          },
          gap: 3,
        }}
      >
        {/* Progreso de mi colección */}
        <Card
          variant="outlined"
          sx={{
            p: 3,
            borderRadius: 3,
          }}
        >
          <Typography
            variant="h6"
            sx={{ fontWeight: 600 }}
          >
            Progreso de mi colección
          </Typography>

          <Stack
            direction={{ xs: 'column', xl: 'row' }}
            spacing={4}
            sx={{
              alignItems: 'center',
              mt: 4,
              mb: 2,
            }}
          >
            <Box
              sx={{
                position: 'relative',
                display: 'inline-flex',
                flexShrink: 0,
              }}
            >
              <Box sx={{ width: 180, height: 180, borderRadius: '50%', background: countsReady && totalGames > 0 ? `conic-gradient(#66CDAA 0% ${percentage(completedGames)}%, #B39DDB ${percentage(completedGames)}% ${percentage(completedGames + playingGames)}%, #FFB74D ${percentage(completedGames + playingGames)}% 100%)` : undefined, bgcolor: 'action.selected', p: '10px' }}>
                <Box sx={{ width: '100%', height: '100%', borderRadius: '50%', bgcolor: 'background.paper' }} />
              </Box>

              <Box
                sx={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Typography
                  variant="h3"
                  sx={{ fontWeight: 700 }}
                >
                  {countsReady ? `${Math.round(percentage(completedGames))}%` : "—"}
                </Typography>

                <Typography color="text.secondary">
                  Completado
                </Typography>
              </Box>
            </Box>

            <Stack
              spacing={2.5}
              sx={{
                flex: 1,
                width: '100%',
              }}
            >
              {progress.map((item) => (
                <Stack
                  key={item.label}
                  direction="row"
                  spacing={1.5}
                  sx={{
                    alignItems: 'center',
                  }}
                >
                  <Box
                    sx={{
                      width: 14,
                      height: 14,
                      borderRadius: 1,
                      backgroundColor: item.color,
                      flexShrink: 0,
                    }}
                  />

                  <Typography sx={{ flex: 1 }}>
                    {item.label}
                  </Typography>

                  <Typography sx={{ fontWeight: 700 }}>
                    {countsReady ? item.value : "—"}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </Stack>
        </Card>

        {/* Colección por plataforma */}
        <Card
          variant="outlined"
          sx={{
            p: 3,
            borderRadius: 3,
          }}
        >
          <Typography
            variant="h6"
            sx={{ fontWeight: 600 }}
          >
            Colección por plataforma
          </Typography>

          <Stack
            spacing={2.5}
            sx={{ mt: 3 }}
          >
            {platforms.map((platform) => (
              <Box key={platform.id}>
                <Stack
                  direction="row"
                  sx={{
                    justifyContent: 'space-between',
                    mb: 1,
                  }}
                >
                  <Typography variant="body2">
                    {platform.name}
                  </Typography>

                  <Typography
                    variant="body2"
                    sx={{ fontWeight: 600 }}
                  >
                    {countsReady ? countForPlatform(platform.id) : "—"}
                  </Typography>
                </Stack>

                <LinearProgress
                  variant="determinate"
                  value={countsReady ? percentage(countForPlatform(platform.id)) : 0}
                  sx={{
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: 'action.selected',

                    '& .MuiLinearProgress-bar': {
                      backgroundColor: platform.color,
                      borderRadius: 4,
                    },
                  }}
                />
              </Box>
            ))}
          </Stack>
        </Card>
      </Box>

      {/* Diálogo para añadir plataformas */}
      <Dialog
        open={dialogOpen}
        onClose={() => {
          if (!saving) {
            setDialogOpen(false);
            handleRemoveImage();
          }
        }}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          Añadir plataforma
        </DialogTitle>

        <DialogContent>
          <Stack
            spacing={3}
            sx={{ mt: 1 }}
          >
            {formError && (
              <Alert severity="error">
                {formError}
              </Alert>
            )}

            <TextField
              label="Nombre de la plataforma"
              placeholder="Ej. PlayStation 4"
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              fullWidth
              required
              disabled={saving}
            />

            <Box>
              <Typography sx={{ mb: 1, fontWeight: 600 }}>
                Imagen de la plataforma (opcional)
              </Typography>
              <Button
                component="label"
                variant="outlined"
                fullWidth
                disabled={saving}
                startIcon={<AddIcon />}
              >
                {imageFile ? 'Cambiar imagen' : 'Seleccionar imagen'}
                <input
                  type="file"
                  hidden
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleImageChange}
                  disabled={saving}
                />
              </Button>
              <Typography variant="caption" color="text.secondary">
                PNG, JPG o WEBP · Máximo 5 MB
              </Typography>
              {previewUrl && (
                <Box sx={{ mt: 2 }}>
                  <Box sx={{
                    p: 2,
                    borderRadius: 3,
                    background: `radial-gradient(ellipse at center, ${color}40, transparent 80%)`,
                    border: '1px solid',
                    borderColor: 'divider',
                    borderBottom: `3px solid ${color}`,
                    textAlign: 'center',
                  }}>
                    <Box component="img" src={previewUrl} alt="Vista previa"
                      sx={{ width: '100%', height: 160, objectFit: 'contain' }} />
                    <Typography sx={{ fontWeight: 600 }}>
                      {name.trim() || 'Nueva plataforma'}
                    </Typography>
                  </Box>
                  <Typography variant="caption" sx={{ overflowWrap: 'anywhere' }}>
                    {imageFile?.name}
                  </Typography>
                  <Button size="small" color="error" disabled={saving}
                    onClick={handleRemoveImage}>
                    Quitar imagen
                  </Button>
                </Box>
              )}
            </Box>

            <TextField
              label="Color de la plataforma"
              type="color"
              value={color}
              onChange={(event) =>
                setColor(event.target.value)
              }
              fullWidth
              disabled={saving}
            />
          </Stack>
        </DialogContent>

        <DialogActions sx={{ p: 3 }}>
          <Button
            onClick={() => {
              setDialogOpen(false);
              handleRemoveImage();
            }}
            disabled={saving}
          >
            Cancelar
          </Button>

          <Button
            variant="contained"
            onClick={handleCreatePlatform}
            disabled={saving || !name.trim()}
          >
            {saving ? 'Guardando...' : 'Añadir plataforma'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}