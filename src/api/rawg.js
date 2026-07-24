const BASE_URL = 'https://api.rawg.io/api';
const API_KEY = import.meta.env.VITE_RAWG_API_KEY;

/**
 * Thin wrapper around the RAWG REST API.
 * Docs: https://rawg.io/apidocs
 *
 * Every exported function returns a plain JS object/array (already parsed)
 * or throws an Error with a human-readable message, so callers in
 * GamesContext can catch one error shape everywhere.
 */

async function rawgFetch(path, params = {}) {
  if (!API_KEY) {
    throw new Error(
      'Missing RAWG API key. Add VITE_RAWG_API_KEY to a .env file (see .env.example).'
    );
  }

  const url = new URL(`${BASE_URL}${path}`);
  url.searchParams.set('key', API_KEY);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') {
      url.searchParams.set(k, v);
    }
  });

  const res = await fetch(url.toString());

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error('RAWG rejected the API key (401). Check VITE_RAWG_API_KEY.');
    }
    if (res.status === 429) {
      throw new Error('RAWG rate limit hit (429). Wait a moment and try again.');
    }
    throw new Error(`RAWG request failed (${res.status}).`);
  }

  return res.json();
}

/** Search / browse games with filters + pagination. */
export function fetchGames({ query, genre, ordering, page = 1, pageSize = 20 } = {}) {
  return rawgFetch('/games', {
    search: query,
    genres: genre,
    ordering,
    page,
    page_size: pageSize,
  });
}

/** Full detail for a single game, used by the details modal. */
export function fetchGameDetails(id) {
  return rawgFetch(`/games/${id}`);
}

/** Genre list, used to populate the Filters dropdown. */
export function fetchGenres() {
  return rawgFetch('/genres');
}
