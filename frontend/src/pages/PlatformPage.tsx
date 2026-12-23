import { Box, Typography } from '@mui/material';
import { useParams, Navigate } from 'react-router-dom';

const platformNames: Record<string, string> = {
  ps5: 'PlayStation 5',
  switch: 'Nintendo Switch',
  'switch-2': 'Nintendo Switch 2',
};

export default function PlatformPage() {
  const { platformId } = useParams();

  const platformName = platformNames[platformId ?? ''];

  if (!platformName) {
    return <Navigate to="/404" replace />;
  }

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700 }}>
        {platformName}
      </Typography>

      <Typography color="text.secondary" sx={{ mt: 1 }}>
        Gestiona tu colección de juegos de {platformName}.
      </Typography>
    </Box>
  );
}
