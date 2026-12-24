import { createContext } from 'react';

import type {
  Game,
  GameRequest,
  MoveGameToCollectionRequest,
} from '../types/game';

export interface GameContextType {
  games: Game[];
  wishlist: Game[];
  loading: boolean;
  error: string | null;

  refreshGames: () => Promise<void>;

  addGame: (game: GameRequest) => Promise<Game>;

  editGame: (
    id: number,
    game: GameRequest
  ) => Promise<Game>;

  removeGame: (id: number) => Promise<void>;

  moveToCollection: (
    id: number,
    request: MoveGameToCollectionRequest
  ) => Promise<Game>;
}

export const GameContext = createContext<
  GameContextType | undefined
>(undefined);