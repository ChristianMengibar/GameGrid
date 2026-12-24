import type {
  Game,
  GameRequest,
  MoveGameToCollectionRequest,
  GameImageUploadResponse,
} from '../types/game';

const BASE_URL = '/api/games';
const FILES_URL = '/api/files/games';

async function handleError(
  response: Response,
  defaultMessage: string
): Promise<never> {
  let message = defaultMessage;

  try {
    const data = await response.json();

    if (typeof data.message === 'string' && data.message.trim()) {
      message = data.message;
    }
  } catch {
    // Si la respuesta no contiene JSON,
    // utilizamos el mensaje por defecto.
  }

  throw new Error(message);
}

export async function getGames(): Promise<Game[]> {
  const response = await fetch(BASE_URL);

  if (!response.ok) {
    await handleError(
      response,
      'No se han podido obtener los videojuegos.'
    );
  }

  return response.json();
}

export async function getGamesByPlatform(
  platformId: number
): Promise<Game[]> {
  const response = await fetch(
    `${BASE_URL}/platform/${platformId}`
  );

  if (!response.ok) {
    await handleError(
      response,
      'No se han podido obtener los videojuegos de la plataforma.'
    );
  }

  return response.json();
}

export async function getWishlist(): Promise<Game[]> {
  const response = await fetch(`${BASE_URL}/wishlist`);

  if (!response.ok) {
    await handleError(
      response,
      'No se ha podido obtener la lista de deseos.'
    );
  }

  return response.json();
}

export async function createGame(
  game: GameRequest
): Promise<Game> {
  const response = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(game),
  });

  if (!response.ok) {
    await handleError(
      response,
      'No se ha podido crear el videojuego.'
    );
  }

  return response.json();
}

export async function updateGame(
  id: number,
  game: GameRequest
): Promise<Game> {
  const response = await fetch(`${BASE_URL}/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(game),
  });

  if (!response.ok) {
    await handleError(
      response,
      'No se ha podido actualizar el videojuego.'
    );
  }

  return response.json();
}

export async function deleteGame(
  id: number
): Promise<void> {
  const response = await fetch(`${BASE_URL}/${id}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    await handleError(
      response,
      'No se ha podido eliminar el videojuego.'
    );
  }
}

export async function moveGameToCollection(
  id: number,
  request: MoveGameToCollectionRequest
): Promise<Game> {
  const response = await fetch(
    `${BASE_URL}/${id}/move-to-collection`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    }
  );

  if (!response.ok) {
    await handleError(
      response,
      'No se ha podido trasladar el videojuego a la colección.'
    );
  }

  return response.json();
}

export async function uploadGameImage(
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
      'No se ha podido subir la portada.'
    );
  }

  const data: GameImageUploadResponse = await response.json();

  return data.imageUrl;
}