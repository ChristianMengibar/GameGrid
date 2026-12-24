import { useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';

import { GameContext } from './GameContext';

import {
  getGames,
  getWishlist,
  createGame,
  updateGame,
  deleteGame,
  moveGameToCollection,
} from '../services/gameService';

import type {
  Game,
  GameRequest,
  MoveGameToCollectionRequest,
} from '../types/game';

interface GameProviderProps {
  children: ReactNode;
}

export function GameProvider({
  children,
}: GameProviderProps) {
  const [games, setGames] = useState<Game[]>([]);
  const [wishlist, setWishlist] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshGames = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [gamesData, wishlistData] = await Promise.all([
        getGames(),
        getWishlist(),
      ]);

      setGames(gamesData);
      setWishlist(wishlistData);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se han podido cargar los videojuegos.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    Promise.all([
      getGames(),
      getWishlist(),
    ])
      .then(([gamesData, wishlistData]) => {
        if (active) {
          setGames(gamesData);
          setWishlist(wishlistData);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'No se han podido cargar los videojuegos.'
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  function syncGame(game: Game) {
    setGames((previous) => {
      const remaining = previous.filter(
        (item) => item.id !== game.id
      );

      return game.wishlist
        ? remaining
        : [...remaining, game];
    });

    setWishlist((previous) => {
      const remaining = previous.filter(
        (item) => item.id !== game.id
      );

      return game.wishlist
        ? [...remaining, game]
        : remaining;
    });
  }

  async function addGame(
    game: GameRequest
  ): Promise<Game> {
    const newGame = await createGame(game);

    syncGame(newGame);

    return newGame;
  }

  async function editGame(
    id: number,
    game: GameRequest
  ): Promise<Game> {
    const updatedGame = await updateGame(id, game);

    syncGame(updatedGame);

    return updatedGame;
  }

  async function removeGame(
    id: number
  ): Promise<void> {
    await deleteGame(id);

    setGames((previous) =>
      previous.filter((game) => game.id !== id)
    );

    setWishlist((previous) =>
      previous.filter((game) => game.id !== id)
    );
  }

  async function moveToCollection(
    id: number,
    request: MoveGameToCollectionRequest
  ): Promise<Game> {
    const updatedGame = await moveGameToCollection(
      id,
      request
    );

    syncGame(updatedGame);

    return updatedGame;
  }

  return (
    <GameContext.Provider
      value={{
        games,
        wishlist,
        loading,
        error,
        refreshGames,
        addGame,
        editGame,
        removeGame,
        moveToCollection,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}