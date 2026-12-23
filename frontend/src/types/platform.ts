export interface Platform {
  id: number;
  name: string;
  slug: string;
  imageUrl: string | null;
  color: string;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface PlatformRequest {
  name: string;
  slug: string;
  imageUrl: string | null;
  color: string;
  displayOrder: number;
}