import type { Platform, PlatformRequest } from '../types/platform';

const BASE_URL = '/api/platforms';
const FILES_URL = '/api/files/platforms';

export async function getPlatforms(): Promise<Platform[]> {
  const response = await fetch(BASE_URL);

  if (!response.ok) {
    throw new Error('No se han podido obtener las plataformas.');
  }

  return response.json();
}

export async function getPlatformBySlug(
  slug: string
): Promise<Platform> {
  const response = await fetch(
    `${BASE_URL}/${encodeURIComponent(slug)}`
  );

  if (!response.ok) {
    throw new Error('No se ha podido obtener la plataforma.');
  }

  return response.json();
}

export async function createPlatform(
  platform: PlatformRequest
): Promise<Platform> {
  const response = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(platform),
  });

  if (!response.ok) {
    throw new Error('No se ha podido crear la plataforma.');
  }

  return response.json();
}

export async function uploadPlatformImage(
  file: File
): Promise<string> {
  const formData = new FormData();

  formData.append('file', file);

  const response = await fetch(FILES_URL, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error('No se ha podido subir la imagen.');
  }

  const data: { imageUrl: string } = await response.json();

  return data.imageUrl;
}