import { Box, Typography } from '@mui/material';

export default function HomePage() {
  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700 }}>
        Inicio
      </Typography>

      <Typography color="text.secondary" sx={{ mt: 1 }}>
        Bienvenido a GameGrid, tu colección de videojuegos.
      </Typography>
    </Box>
  );
}
