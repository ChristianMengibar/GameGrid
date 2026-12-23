import { Box, Button, Typography } from '@mui/material';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <Box sx={{ textAlign: 'center', py: 10 }}>
      <Typography
        variant="h1"
        color="primary"
        sx={{ fontWeight: 700 }}
      >
        404
      </Typography>

      <Typography variant="h5" sx={{ mt: 2 }}>
        Página no encontrada
      </Typography>

      <Typography color="text.secondary" sx={{ mt: 1 }}>
        La página que buscas no existe.
      </Typography>

      <Button
        component={Link}
        to="/"
        variant="contained"
        sx={{ mt: 4 }}
      >
        Volver al inicio
      </Button>
    </Box>
  );
}
