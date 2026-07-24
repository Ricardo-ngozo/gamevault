import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react';
import { fetchGames, fetchGenres } from '../api/rawg';

const GamesContext = createContext(null);

const FAVORITES_KEY = 'gamevault:favorites';

function loadFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

const initialState = {
  // filters (write: SearchBar, Filters | read: GameList, Filters, state-management.md)
  query: '',
  genre: '',
  ordering: '-rating',
  page: 1,

  // fetched results (write: reducer only, via FETCH_* | read: GameList)
  games: [],
  pageCount: 0,
  status: 'idle', // 'idle' | 'loading' | 'success' | 'error'
  error: null,

  // reference data (write: reducer on mount | read: Filters)
  genres: [],

  // favorites (write: GameCard, Favorites | read: GameCard, Favorites)
  favorites: loadFavorites(),

  // selected game for the details modal (write: GameCard, GameDetailsModal | read: GameDetailsModal)
  selectedGameId: null,
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_QUERY':
      return { ...state, query: action.payload, page: 1 };
    case 'SET_GENRE':
      return { ...state, genre: action.payload, page: 1 };
    case 'SET_ORDERING':
      return { ...state, ordering: action.payload, page: 1 };
    case 'SET_PAGE':
      return { ...state, page: action.payload };
    case 'FETCH_START':
      return { ...state, status: 'loading', error: null };
    case 'FETCH_SUCCESS':
      return {
        ...state,
        status: 'success',
        games: action.payload.results,
        pageCount: action.payload.count,
      };
    case 'FETCH_ERROR':
      return { ...state, status: 'error', error: action.payload };
    case 'SET_GENRES':
      return { ...state, genres: action.payload };
    case 'TOGGLE_FAVORITE': {
      const game = action.payload;
      const exists = state.favorites.some((f) => f.id === game.id);
      const favorites = exists
        ? state.favorites.filter((f) => f.id !== game.id)
        : [...state.favorites, { id: game.id, name: game.name, background_image: game.background_image, rating: game.rating }];
      return { ...state, favorites };
    }
    case 'SELECT_GAME':
      return { ...state, selectedGameId: action.payload };
    case 'CLEAR_SELECTED_GAME':
      return { ...state, selectedGameId: null };
    default:
      return state;
  }
}

export function GamesProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Persist favorites to localStorage whenever they change.
  useEffect(() => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(state.favorites));
  }, [state.favorites]);

  // Load the genre list once, on mount, for the Filters dropdown.
  useEffect(() => {
    fetchGenres()
      .then((data) => dispatch({ type: 'SET_GENRES', payload: data.results ?? [] }))
      .catch(() => {
        /* Genre dropdown just stays empty; not fatal to the app. */
      });
  }, []);

  // Re-fetch games whenever query/genre/ordering/page change (debounced on query).
  useEffect(() => {
    const handle = setTimeout(() => {
      dispatch({ type: 'FETCH_START' });
      fetchGames({ query: state.query, genre: state.genre, ordering: state.ordering, page: state.page })
        .then((data) => dispatch({ type: 'FETCH_SUCCESS', payload: data }))
        .catch((err) => dispatch({ type: 'FETCH_ERROR', payload: err.message }));
    }, state.query ? 400 : 0); // debounce typing, but not filter/page changes

    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.query, state.genre, state.ordering, state.page]);

  const actions = useMemo(
    () => ({
      setQuery: (q) => dispatch({ type: 'SET_QUERY', payload: q }),
      setGenre: (g) => dispatch({ type: 'SET_GENRE', payload: g }),
      setOrdering: (o) => dispatch({ type: 'SET_ORDERING', payload: o }),
      setPage: (p) => dispatch({ type: 'SET_PAGE', payload: p }),
      toggleFavorite: (game) => dispatch({ type: 'TOGGLE_FAVORITE', payload: game }),
      selectGame: (id) => dispatch({ type: 'SELECT_GAME', payload: id }),
      clearSelectedGame: () => dispatch({ type: 'CLEAR_SELECTED_GAME' }),
    }),
    []
  );

  const isFavorite = useCallback(
    (id) => state.favorites.some((f) => f.id === id),
    [state.favorites]
  );

  const value = useMemo(
    () => ({ state, actions, isFavorite }),
    [state, actions, isFavorite]
  );

  return <GamesContext.Provider value={value}>{children}</GamesContext.Provider>;
}

export function useGames() {
  const ctx = useContext(GamesContext);
  if (!ctx) throw new Error('useGames must be used inside a <GamesProvider>');
  return ctx;
}
