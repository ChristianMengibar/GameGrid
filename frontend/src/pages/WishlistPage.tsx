import { useState } from 'react';
import { Alert, Box, Button, Card, CardContent, CircularProgress, InputAdornment, MenuItem, Snackbar, Stack, TextField, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import AddIcon from '@mui/icons-material/Add';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import SportsEsportsOutlinedIcon from '@mui/icons-material/SportsEsportsOutlined';
import SearchIcon from '@mui/icons-material/Search';
import { usePlatforms } from '../hooks/usePlatforms';
import { useGames } from '../hooks/useGames';
import { uploadGameImage } from '../services/gameService';
import WishlistCard from '../components/games/WishlistCard';
import GameFormDialog from '../components/games/GameFormDialog';
import DeleteGameDialog from '../components/games/DeleteGameDialog';
import MoveToCollectionDialog from '../components/games/MoveToCollectionDialog';
import type { Game, GameRequest, MoveGameToCollectionRequest } from '../types/game';

export default function WishlistPage() {
  const { platforms, loading: platformsLoading, error: platformsError, refreshPlatforms } = usePlatforms();
  const { wishlist, loading: gamesLoading, error: gamesError, refreshGames, addGame, editGame, removeGame, moveToCollection } = useGames();
  const [search, setSearch] = useState('');
  const [platformFilter, setPlatformFilter] = useState<number | 'ALL'>('ALL');
  const [formOpen, setFormOpen] = useState(false);
  const [editingGame, setEditingGame] = useState<Game | null>(null);
  const [deletingGame, setDeletingGame] = useState<Game | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [movingGame, setMovingGame] = useState<Game | null>(null);

  function openForm(game: Game | null = null) {
    setEditingGame(game);
    setSuccessMessage(null);
    setFormOpen(true);
  }
  function closeForm() {
    setFormOpen(false);
    setEditingGame(null);
  }
  async function saveGame(request: GameRequest) {
    if (editingGame) {
      await editGame(editingGame.id, request);
      setSuccessMessage('Videojuego actualizado correctamente.');
    } else {
      await addGame(request);
      setSuccessMessage('Videojuego añadido a la lista de deseos.');
    }
    setSearch('');
    setPlatformFilter('ALL');
  }
  async function confirmDelete(id: number) {
    await removeGame(id);
    setSuccessMessage('Videojuego eliminado de la lista de deseos.');
  }
  async function confirmMove(id: number, request: MoveGameToCollectionRequest) {
    const name = movingGame?.name ?? 'Videojuego';
    const platformName = movingGame?.platformName;
    await moveToCollection(id, request);
    setSuccessMessage(platformName ? `${name} añadido a tu colección de ${platformName}.` : `${name} añadido a tu colección.`);
  }
  if (platformsLoading || gamesLoading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}><CircularProgress /></Box>;
  }
  if (platformsError || gamesError) {
    return <Alert severity="error" action={<Button color="inherit" size="small" onClick={() => { void refreshPlatforms(); void refreshGames(); }}>Reintentar</Button>}>{platformsError || gamesError}</Alert>;
  }
  const filteredGames = wishlist.filter(game => game.name.toLowerCase().includes(search.trim().toLowerCase()) && (platformFilter === 'ALL' || game.platformId === platformFilter)).sort((a, b) => a.name.localeCompare(b.name, 'es'));
  const stats = [
    { label: 'Videojuegos deseados', value: wishlist.length, icon: FavoriteBorderIcon, color: '#AB80E5' },
    { label: 'Plataformas', value: new Set(wishlist.map(game => game.platformId)).size, icon: SportsEsportsOutlinedIcon, color: '#2196F3' },
  ];
  return (
    <Box>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 3, justifyContent: 'space-between', alignItems: { xs: 'stretch', sm: 'center' } }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>Lista de deseos</Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>Gestiona los videojuegos que te gustaría añadir a tu colección.</Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => openForm()} sx={{ textTransform: 'none', borderRadius: 2, px: 3, py: 1.2 }}>Añadir videojuego</Button>
      </Stack>
      <Snackbar
        open={Boolean(successMessage)}
        autoHideDuration={5000}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        onClose={(_, reason) => {
          if (reason !== 'clickaway') setSuccessMessage(null);
        }}
      >
        <Alert severity="success" variant="filled" onClose={() => setSuccessMessage(null)}>
          {successMessage}
        </Alert>
      </Snackbar>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 2, mb: 3 }}>
        {stats.map(stat => {
          const Icon = stat.icon;
          return <Card key={stat.label} variant="outlined" sx={{ borderRadius: 3, borderBottom: `3px solid ${stat.color}` }}><CardContent><Stack spacing={1.5}>
            <Box sx={{ width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 2, backgroundColor: alpha(stat.color, 0.15), color: stat.color }}><Icon /></Box>
            <Typography variant="h4" sx={{ fontWeight: 700 }}>{stat.value}</Typography>
            <Typography variant="body2" color="text.secondary">{stat.label}</Typography>
          </Stack></CardContent></Card>;
        })}
      </Box>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 3 }}>
        <TextField fullWidth size="small" placeholder="Buscar videojuego..." value={search} onChange={event => setSearch(event.target.value)} slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> } }} />
        <TextField select size="small" label="Plataforma" value={platformFilter} onChange={event => setPlatformFilter(event.target.value === 'ALL' ? 'ALL' : Number(event.target.value))} sx={{ minWidth: { sm: 230 } }}>
          <MenuItem value="ALL">Todas las plataformas</MenuItem>
          {platforms.map(platform => <MenuItem key={platform.id} value={platform.id}>{platform.name}</MenuItem>)}
        </TextField>
      </Stack>
      {filteredGames.length > 0 ? (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(3, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))', xl: 'repeat(5, minmax(0, 1fr))' }, gap: 2.5 }}>
          {filteredGames.map(game => <WishlistCard key={game.id} game={game} platformColor={platforms.find(platform => platform.id === game.platformId)?.color ?? '#6750A4'} onEdit={openForm} onDelete={game => { setSuccessMessage(null); setDeletingGame(game); }} onMoveToCollection={game => { setSuccessMessage(null); setMovingGame(game); }} />)}
        </Box>
      ) : (
        <Card variant="outlined" sx={{ borderRadius: 3, borderStyle: 'dashed' }}><CardContent sx={{ textAlign: 'center', py: 7 }}>
          <FavoriteBorderIcon sx={{ fontSize: 70, color: 'primary.main', opacity: 0.65, mb: 2 }} />
          <Typography variant="h6" sx={{ fontWeight: 600 }}>{wishlist.length === 0 ? 'Tu lista de deseos está vacía' : 'No se han encontrado videojuegos'}</Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>{wishlist.length === 0 ? 'Añade los videojuegos que te gustaría comprar.' : 'Prueba a cambiar la búsqueda o los filtros.'}</Typography>
          {wishlist.length === 0 ? <Button variant="contained" startIcon={<AddIcon />} onClick={() => openForm()} sx={{ mt: 3, textTransform: 'none' }}>Añadir mi primer videojuego</Button> : <Button variant="outlined" onClick={() => { setSearch(''); setPlatformFilter('ALL'); }} sx={{ mt: 3, textTransform: 'none' }}>Limpiar filtros</Button>}
        </CardContent></Card>
      )}
      <GameFormDialog open={formOpen} onClose={closeForm} onSave={saveGame} onUploadCover={uploadGameImage} game={editingGame} wishlist />
      <MoveToCollectionDialog open={Boolean(movingGame)} game={movingGame} onClose={() => setMovingGame(null)} onConfirm={confirmMove} />
      <DeleteGameDialog open={Boolean(deletingGame)} game={deletingGame} onClose={() => setDeletingGame(null)} onConfirm={confirmDelete} />
    </Box>
  );
}
