import { useContext } from 'react';
import { PlatformContext } from '../context/PlatformContext';

export function usePlatforms() {
  const context = useContext(PlatformContext);

  if (!context) {
    throw new Error(
      'usePlatforms debe utilizarse dentro de PlatformProvider.'
    );
  }

  return context;
}