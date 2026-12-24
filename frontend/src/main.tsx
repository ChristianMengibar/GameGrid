import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import '@fontsource/roboto/300.css';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';

import './index.css';
import App from './App.tsx';

import { ThemeProvider } from './context/ThemeProvider';
import { PlatformProvider } from './context/PlatformProvider';
import { GameProvider } from './context/GameProvider';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <PlatformProvider>
        <GameProvider>
          <App />
        </GameProvider>
      </PlatformProvider>
    </ThemeProvider>
  </StrictMode>,
);