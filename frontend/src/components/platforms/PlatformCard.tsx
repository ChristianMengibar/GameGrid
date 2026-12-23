import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  Typography,
} from '@mui/material';

import { alpha } from '@mui/material/styles';

import SportsEsportsOutlinedIcon from '@mui/icons-material/SportsEsportsOutlined';

import { Link } from 'react-router-dom';

import type { Platform } from '../../types/platform';

interface PlatformCardProps {
  platform: Platform;
}

export default function PlatformCard({
  platform,
}: PlatformCardProps) {
  const platformColor = platform.color ?? '#6750A4';

  return (
    <Card
      variant="outlined"
      sx={{
        height: '100%',
        borderRadius: 3,
        overflow: 'hidden',
        borderBottom: `4px solid ${platformColor}`,
        transition: 'transform 0.25s, box-shadow 0.25s',

        '&:hover': {
          transform: 'translateY(-5px)',
          boxShadow: `0 8px 24px ${alpha(platformColor, 0.25)}`,
        },

        '&:hover .platform-image': {
          transform: 'scale(1.07)',
        },
      }}
    >
      <CardActionArea
        component={Link}
        to={`/platform/${platform.slug}`}
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Imagen de la plataforma */}
        <Box
          sx={(theme) => ({
            width: '100%',
            height: 240,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            p: 2,
            background: `radial-gradient(
              ellipse at center,
              ${alpha(
                platformColor,
                theme.palette.mode === 'dark' ? 0.28 : 0.16,
              )} 0%,
              ${theme.palette.background.paper} 85%
            )`,
          })}
        >
          {platform.imageUrl ? (
            <Box
              component="img"
              className="platform-image"
              src={platform.imageUrl}
              alt={platform.name}
              sx={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                transition: 'transform 0.3s ease',
                filter: 'drop-shadow(0 8px 8px rgba(0,0,0,0.25))',
              }}
            />
          ) : (
            <SportsEsportsOutlinedIcon
              className="platform-image"
              sx={{
                fontSize: 90,
                color: platformColor,
                transition: 'transform 0.3s ease',
              }}
            />
          )}
        </Box>

        {/* Nombre de la plataforma */}
        <CardContent
          sx={{
            width: '100%',
            textAlign: 'center',
            py: 2,
            backgroundColor: 'background.paper',
          }}
        >
          <Typography
            variant="h6"
            sx={{
              fontWeight: 600,
            }}
          >
            {platform.name}
          </Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}