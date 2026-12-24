export type GameFormat = 'PHYSICAL' | 'DIGITAL';

export type GameStatus = 'PENDING' | 'PLAYING' | 'COMPLETED';

export interface Game {
    id: number;
    name: string;
    platformId: number;
    platformName: string;
    platformSlug: string;
    coverUrl: string | null;
    format: GameFormat | null;
    status: GameStatus | null;
    wishlist: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface GameRequest {
    name: string;
    platformId: number;
    coverUrl: string | null;
    format: GameFormat | null;
    status: GameStatus | null;
    wishlist: boolean;
}

export interface MoveGameToCollectionRequest {
    format: GameFormat;
    status: GameStatus;
}

export interface GameImageUploadResponse {
    imageUrl: string;
}