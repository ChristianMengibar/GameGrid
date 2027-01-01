import { createContext } from 'react';
import type { Platform, PlatformRequest } from '../types/platform';

export interface PlatformContextType {
  platforms: Platform[];
  loading: boolean;
  error: string | null;
  refreshPlatforms: () => Promise<void>;
  addPlatform: (platform: PlatformRequest) => Promise<Platform>;
  editPlatform: (
    id: number,
    platform: PlatformRequest
  ) => Promise<Platform>;
  removePlatform: (id: number) => Promise<void>;
}

export const PlatformContext =
  createContext<PlatformContextType | undefined>(undefined);