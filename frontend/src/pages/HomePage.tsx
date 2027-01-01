import { useState } from 'react';

import {
  Alert,
  Box,
  Button,
  Card,
  CircularProgress,
  LinearProgress,
  Stack,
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
import PlatformFormDialog from '../components/platforms/PlatformFormDialog';
import DeletePlatformDialog from '../components/platforms/DeletePlatformDialog';
import type { Platform, PlatformRequest } from '../types/platform';
import { uploadPlatformImage } from '../services/platformService';

export default function HomePage() {
  const {
    platforms,
    loading,
    error,
    addPlatform,
    editPlatform,
    removePlatform,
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

  const [editingPlatform, setEditingPlatform] = useState<Platform | null>(null);
  const [deletingPlatform, setDeletingPlatform] = useState<Platform | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  function openForm(platform: Platform | null = null) {
    setEditingPlatform(platform);
    setSuccessMessage(null);
    setDialogOpen(true);
  }

  function closeForm() {
    setDialogOpen(false);
    setEditingPlatform(null);
  }

  function openDeleteDialog(platform: Platform) {
    setSuccessMessage(null);
    setDeletingPlatform(platform);
  }

  function closeDeleteDialog() {
    setDeletingPlatform(null);
  }

  async function confirmDeletePlatform(id: number): Promise<void> {
    await removePlatform(id);
    setSuccessMessage('Plataforma eliminada correctamente.');
  }

  async function savePlatform(request: PlatformRequest) {
    if (editingPlatform) {
      await editPlatform(editingPlatform.id, request);
      await refreshGames();
      setSuccessMessage('Plataforma actualizada correctamente.');
    } else {
      await addPlatform(request);
      setSuccessMessage('Plataforma añadida correctamente.');
    }
  }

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
            onClick={() => openForm()}
            disabled={loading || Boolean(error)}
          >
            Añadir plataforma
          </Button>
        </Stack>

        {successMessage && (
          <Alert severity="success" onClose={() => setSuccessMessage(null)} sx={{ mb: 2 }}>
            {successMessage}
          </Alert>
        )}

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
              onEdit={openForm}
              onDelete={openDeleteDialog}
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

      <PlatformFormDialog
        open={dialogOpen}
        nextDisplayOrder={Math.max(0, ...platforms.map(p => p.displayOrder)) + 1}
        platform={editingPlatform}
        onClose={closeForm}
        onSave={savePlatform}
        onUploadImage={uploadPlatformImage}
      />

      <DeletePlatformDialog
        open={deletingPlatform !== null}
        platform={deletingPlatform}
        onClose={closeDeleteDialog}
        onConfirm={confirmDeletePlatform}
      />
    </Box>
  );
}