import {
  Box,
  Typography,
  CircularProgress,
  Alert,
  Button,
} from '@mui/material';

import { useParams } from 'react-router-dom';

import { usePlatforms } from '../hooks/usePlatforms';
import NotFoundPage from './NotFoundPage';

export default function PlatformPage() {
  const { platformId } = useParams();

  const {
    platforms,
    loading,
    error,
    refreshPlatforms,
  } = usePlatforms();

  if (loading) {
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

  if (error) {
    return (
      <Alert
        severity="error"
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
    );
  }

  const platform = platforms.find(
    (item) => item.slug === platformId
  );

  if (!platform) {
    return <NotFoundPage />;
  }

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700 }}>
        {platform.name}
      </Typography>

      <Typography color="text.secondary" sx={{ mt: 1 }}>
        Gestiona tu colección de juegos de {platform.name}.
      </Typography>
    </Box>
  );
}