import { useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';

import { PlatformContext } from './PlatformContext';
import type { Platform, PlatformRequest } from '../types/platform';

import {
  getPlatforms,
  createPlatform,
  updatePlatform,
  deletePlatform,
} from '../services/platformService';

interface PlatformProviderProps {
  children: ReactNode;
}

export function PlatformProvider({
  children,
}: PlatformProviderProps) {
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    getPlatforms()
      .then((data) => {
        if (active) {
          setPlatforms(data);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Error al cargar las plataformas.'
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

  const refreshPlatforms = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await getPlatforms();
      setPlatforms(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Error al cargar las plataformas.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const addPlatform = async (
    platform: PlatformRequest
  ): Promise<Platform> => {
    const newPlatform = await createPlatform(platform);

    setPlatforms((current) =>
      [...current, newPlatform].sort(
        (a, b) => a.displayOrder - b.displayOrder || a.id - b.id
      )
    );

    return newPlatform;
  };

  const editPlatform = async (
    id: number,
    platform: PlatformRequest
  ): Promise<Platform> => {
    const updatedPlatform = await updatePlatform(id, platform);

    setPlatforms((current) =>
      current
        .map((item) =>
          item.id === id ? updatedPlatform : item
        )
        .sort(
          (a, b) => a.displayOrder - b.displayOrder || a.id - b.id
        )
    );

    return updatedPlatform;
  };

  const removePlatform = async (
    id: number
  ): Promise<void> => {
    await deletePlatform(id);

    setPlatforms((current) =>
      current.filter((platform) => platform.id !== id)
    );
  };

  return (
    <PlatformContext.Provider
      value={{
        platforms,
        loading,
        error,
        refreshPlatforms,
        addPlatform,
        editPlatform,
        removePlatform,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
}