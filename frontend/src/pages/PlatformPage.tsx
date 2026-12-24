import { useState } from 'react';

import {
  Box,
  Typography,
  CircularProgress,
  Alert,
  Snackbar,
  Button,
  Card,
  CardContent,
  Stack,
  Tabs,
  Tab,
  TextField,
  InputAdornment,
  MenuItem,
} from '@mui/material';

import { alpha } from '@mui/material/styles';

import AddIcon from '@mui/icons-material/Add';
import SportsEsportsOutlinedIcon from '@mui/icons-material/SportsEsportsOutlined';
import ScheduleOutlinedIcon from '@mui/icons-material/ScheduleOutlined';
import PlayCircleOutlinedIcon from '@mui/icons-material/PlayCircleOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import SearchIcon from '@mui/icons-material/Search';

import { useParams } from 'react-router-dom';

import { usePlatforms } from '../hooks/usePlatforms';
import { useGames } from '../hooks/useGames';

import { uploadGameImage } from '../services/gameService';

import GameCard from '../components/games/GameCard';
import GameFormDialog from '../components/games/GameFormDialog';
import DeleteGameDialog from '../components/games/DeleteGameDialog';
import NotFoundPage from './NotFoundPage';

import type {
  Game,
  GameFormat,
  GameRequest,
  GameStatus,
} from '../types/game';

type FormatFilter = 'ALL' | GameFormat;
type StatusFilter = 'ALL' | GameStatus;

export default function PlatformPage() {
  const { platformId } = useParams();

  const {
    platforms,
    loading: platformsLoading,
    error: platformsError,
    refreshPlatforms,
  } = usePlatforms();

  const {
    games,
    loading: gamesLoading,
    error: gamesError,
    refreshGames,
    addGame,
    editGame,
    removeGame,
  } = useGames();

  const [formatFilter, setFormatFilter] =
    useState<FormatFilter>('ALL');

  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>('ALL');

  const [search, setSearch] = useState('');

  const [formOpen, setFormOpen] = useState(false);

  const [editingGame, setEditingGame] =
    useState<Game | null>(null);

  const [deletingGame, setDeletingGame] = useState<Game | null>(null);

  const [successMessage, setSuccessMessage] =
    useState<string | null>(null);

  // Abrir formulario de creación
  function handleAddGame() {
    setEditingGame(null);
    setSuccessMessage(null);
    setFormOpen(true);
  }

  // Abrir formulario de edición
  function handleEditGame(game: Game) {
    setEditingGame(game);
    setSuccessMessage(null);
    setFormOpen(true);
  }

  // Cerrar formulario
  function handleCloseForm() {
    setFormOpen(false);
    setEditingGame(null);
  }

  function handleDeleteGame(game: Game) {
    setSuccessMessage(null);
    setDeletingGame(game);
  }

  function handleCloseDelete() {
    setDeletingGame(null);
  }

  async function handleConfirmDelete(id: number) {
    await removeGame(id);
    setSuccessMessage('Videojuego eliminado correctamente.');
  }

  // Guardar videojuego
  async function handleSaveGame(
    request: GameRequest
  ) {
    if (editingGame) {
      await editGame(editingGame.id, request);

      setSuccessMessage(
        'Videojuego actualizado correctamente.'
      );
    } else {
      await addGame(request);

      setSuccessMessage(
        'Videojuego añadido correctamente.'
      );
    }

    setSearch('');
    setFormatFilter('ALL');
    setStatusFilter('ALL');
  }

  if (platformsLoading || gamesLoading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          py: 6,
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (platformsError || gamesError) {
    return (
      <Alert
        severity="error"
        action={
          <Button
            color="inherit"
            size="small"
            onClick={() => {
              void refreshPlatforms();
              void refreshGames();
            }}
          >
            Reintentar
          </Button>
        }
      >
        {platformsError || gamesError}
      </Alert>
    );
  }

  const platform = platforms.find(
    (item) => item.slug === platformId
  );

  if (!platform) {
    return <NotFoundPage />;
  }

  const platformColor =
    platform.color ?? '#6750A4';

  // Videojuegos de la plataforma actual
  const platformGames = games.filter(
    (game) =>
      game.platformId === platform.id &&
      !game.wishlist
  );

  // Contadores
  const totalGames = platformGames.length;

  const pendingGames = platformGames.filter(
    (game) => game.status === 'PENDING'
  ).length;

  const playingGames = platformGames.filter(
    (game) => game.status === 'PLAYING'
  ).length;

  const completedGames = platformGames.filter(
    (game) => game.status === 'COMPLETED'
  ).length;

  const physicalGames = platformGames.filter(
    (game) => game.format === 'PHYSICAL'
  ).length;

  const digitalGames = platformGames.filter(
    (game) => game.format === 'DIGITAL'
  ).length;

  // Buscador y filtros
  const filteredGames = platformGames
    .filter((game) => {
      const matchesSearch = game.name
        .toLowerCase()
        .includes(search.trim().toLowerCase());

      const matchesFormat =
        formatFilter === 'ALL' ||
        game.format === formatFilter;

      const matchesStatus =
        statusFilter === 'ALL' ||
        game.status === statusFilter;

      return (
        matchesSearch &&
        matchesFormat &&
        matchesStatus
      );
    })
    .sort((a, b) =>
      a.name.localeCompare(b.name, 'es')
    );

  const stats = [
    {
      label: 'Total videojuegos',
      value: totalGames,
      icon: SportsEsportsOutlinedIcon,
      color: platformColor,
    },
    {
      label: 'Pendientes',
      value: pendingGames,
      icon: ScheduleOutlinedIcon,
      color: '#9E9E9E',
    },
    {
      label: 'Jugando',
      value: playingGames,
      icon: PlayCircleOutlinedIcon,
      color: '#2196F3',
    },
    {
      label: 'Terminados',
      value: completedGames,
      icon: CheckCircleOutlinedIcon,
      color: '#4CAF50',
    },
  ];

  return (
    <Box>
      {/* Cabecera de la plataforma */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{
          mb: 3,
          justifyContent: 'space-between',
          alignItems: {
            xs: 'stretch',
            sm: 'center',
          },
        }}
      >
        <Box>
          <Typography
            variant="h4"
            sx={{ fontWeight: 700 }}
          >
            {platform.name}
          </Typography>

          <Typography
            color="text.secondary"
            sx={{ mt: 1 }}
          >
            Gestiona tu colección de juegos de{' '}
            {platform.name}.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleAddGame}
          sx={{
            textTransform: 'none',
            borderRadius: 2,
            px: 3,
            py: 1.2,
            backgroundColor: platformColor,
            color: '#ffffff',

            '&:hover': {
              backgroundColor: platformColor,
              filter: 'brightness(0.9)',
            },
          }}
        >
          Añadir videojuego
        </Button>
      </Stack>

      {/* Notificación flotante */}
      <Snackbar
        open={successMessage !== null}
        autoHideDuration={5000}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        onClose={(_, reason) => {
          if (reason !== 'clickaway') setSuccessMessage(null);
        }}
      >
        <Alert
          severity="success"
          variant="filled"
          onClose={() => setSuccessMessage(null)}
          sx={{ width: '100%' }}
        >
          {successMessage}
        </Alert>
      </Snackbar>

      {/* Estadísticas de la plataforma */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(2, minmax(0, 1fr))',
            md: 'repeat(4, minmax(0, 1fr))',
          },
          gap: 2,
          mb: 3,
        }}
      >
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <Card
              key={stat.label}
              variant="outlined"
              sx={{
                borderRadius: 3,
                borderBottom: `3px solid ${stat.color}`,
              }}
            >
              <CardContent>
                <Stack spacing={1.5}>
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: 2,
                      backgroundColor: alpha(
                        stat.color,
                        0.15
                      ),
                      color: stat.color,
                    }}
                  >
                    <Icon />
                  </Box>

                  <Typography
                    variant="h4"
                    sx={{ fontWeight: 700 }}
                  >
                    {stat.value}
                  </Typography>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    {stat.label}
                  </Typography>
                </Stack>
              </CardContent>
            </Card>
          );
        })}
      </Box>

      {/* Pestañas de formato */}
      <Box
        sx={{
          borderBottom: 1,
          borderColor: 'divider',
          mb: 3,
        }}
      >
        <Tabs
          value={formatFilter}
          onChange={(_, value: FormatFilter) =>
            setFormatFilter(value)
          }
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            '& .MuiTabs-indicator': {
              backgroundColor: platformColor,
            },

            '& .MuiTab-root': {
              textTransform: 'none',
              fontWeight: 600,
            },

            '& .MuiTab-root.Mui-selected': {
              color: platformColor,
            },
          }}
        >
          <Tab
            label={`Todos (${totalGames})`}
            value="ALL"
          />

          <Tab
            label={`Físicos (${physicalGames})`}
            value="PHYSICAL"
          />

          <Tab
            label={`Digitales (${digitalGames})`}
            value="DIGITAL"
          />
        </Tabs>
      </Box>

      {/* Buscador y filtro de estado */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <TextField
          fullWidth
          size="small"
          placeholder="Buscar videojuego..."
          value={search}
          onChange={(event) =>
            setSearch(event.target.value)
          }
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            },
          }}
        />

        <TextField
          select
          size="small"
          label="Estado"
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(
              event.target.value as StatusFilter
            )
          }
          sx={{
            minWidth: { sm: 210 },
          }}
        >
          <MenuItem value="ALL">
            Todos los estados
          </MenuItem>

          <MenuItem value="PENDING">
            Pendientes
          </MenuItem>

          <MenuItem value="PLAYING">
            Jugando
          </MenuItem>

          <MenuItem value="COMPLETED">
            Terminados
          </MenuItem>
        </TextField>
      </Stack>

      {/* Listado de videojuegos */}
      {filteredGames.length > 0 ? (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: 'repeat(2, minmax(0, 1fr))',
              sm: 'repeat(3, minmax(0, 1fr))',
              md: 'repeat(4, minmax(0, 1fr))',
              xl: 'repeat(5, minmax(0, 1fr))',
            },
            gap: 2.5,
          }}
        >
          {filteredGames.map((game) => (
            <GameCard
              key={game.id}
              game={game}
              platformColor={platformColor}
              onEdit={handleEditGame}
              onDelete={() => handleDeleteGame(game)}
            />
          ))}
        </Box>
      ) : (
        <Card
          variant="outlined"
          sx={{
            borderRadius: 3,
            borderStyle: 'dashed',
          }}
        >
          <CardContent
            sx={{
              textAlign: 'center',
              py: 7,
            }}
          >
            <SportsEsportsOutlinedIcon
              sx={{
                fontSize: 70,
                color: platformColor,
                opacity: 0.65,
                mb: 2,
              }}
            />

            <Typography
              variant="h6"
              sx={{ fontWeight: 600 }}
            >
              {totalGames === 0
                ? 'Todavía no tienes videojuegos'
                : 'No se han encontrado videojuegos'}
            </Typography>

            <Typography
              color="text.secondary"
              sx={{ mt: 1 }}
            >
              {totalGames === 0
                ? `Tu colección de ${platform.name} está vacía.`
                : 'Prueba a cambiar la búsqueda o los filtros.'}
            </Typography>

            {totalGames === 0 ? (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleAddGame}
                sx={{
                  mt: 3,
                  textTransform: 'none',
                  backgroundColor: platformColor,
                  color: '#ffffff',

                  '&:hover': {
                    backgroundColor: platformColor,
                    filter: 'brightness(0.9)',
                  },
                }}
              >
                Añadir mi primer videojuego
              </Button>
            ) : (
              <Button
                variant="outlined"
                onClick={() => {
                  setSearch('');
                  setFormatFilter('ALL');
                  setStatusFilter('ALL');
                }}
                sx={{
                  mt: 3,
                  textTransform: 'none',
                }}
              >
                Limpiar filtros
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Formulario de creación y edición */}
      <GameFormDialog
        open={formOpen}
        onClose={handleCloseForm}
        onSave={handleSaveGame}
        onUploadCover={uploadGameImage}
        defaultPlatformId={platform.id}
        game={editingGame}
      />

      <DeleteGameDialog
        open={deletingGame !== null}
        game={deletingGame}
        onClose={handleCloseDelete}
        onConfirm={handleConfirmDelete}
      />
    </Box>
  );
}