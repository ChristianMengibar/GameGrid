import type { Platform, PlatformRequest } from '../types/platform';

const BASE_URL = '/api/platforms';
const FILES_URL = '/api/files/platforms';

async function handleError(
  response: Response,
  defaultMessage: string
): Promise<never> {
  const data = await response.json().catch(() => null);

  throw new Error(
    typeof data?.message === 'string'
      ? data.message
      : defaultMessage
  );
}

export async function getPlatforms(): Promise<Platform[]> {
  const response = await fetch(BASE_URL);

  if (!response.ok) {
    await handleError(
      response,
      'No se han podido obtener las plataformas.'
    );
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
    await handleError(
      response,
      'No se ha podido obtener la plataforma.'
    );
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
    await handleError(
      response,
      'No se ha podido crear la plataforma.'
    );
  }

  return response.json();
}

export async function updatePlatform(
  id: number,
  platform: PlatformRequest
): Promise<Platform> {
  const response = await fetch(`${BASE_URL}/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(platform),
  });

  if (!response.ok) {
    await handleError(
      response,
      'No se ha podido actualizar la plataforma.'
    );
  }

  return response.json();
}

export async function deletePlatform(
  id: number
): Promise<void> {
  const response = await fetch(`${BASE_URL}/${id}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    await handleError(
      response,
      'No se ha podido eliminar la plataforma.'
    );
  }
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
    await handleError(
      response,
      'No se ha podido subir la imagen.'
    );
  }

  const data: { imageUrl: string } = await response.json();

  return data.imageUrl;
}