import { Box } from '@mui/material';
import { Outlet } from 'react-router-dom';

import Header from '../components/navigation/Header';
import Sidebar from '../components/navigation/Sidebar';

export default function MainLayout() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Header />

      <Box sx={{ display: 'flex', flex: 1 }}>
        <Sidebar />

        <Box
          component="main"
          sx={{
            flex: 1,
            minWidth: 0,
            p: 4,
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
