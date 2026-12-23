import { Box, Typography } from '@mui/material';

export default function SettingsPage() {
  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700 }}>
        Ajustes
      </Typography>

      <Typography color="text.secondary" sx={{ mt: 1 }}>
        Personaliza tu experiencia en GameGrid.
      </Typography>
    </Box>
  );
}
