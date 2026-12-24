import { useContext } from 'react';

import { GameContext } from '../context/GameContext';

export function useGames() {
  const context = useContext(GameContext);

  if (context === undefined) {
    throw new Error(
      'useGames debe utilizarse dentro de GameProvider.'
    );
  }

  return context;
}