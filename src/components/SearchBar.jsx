import { useGames } from '../context/GamesContext';

export default function SearchBar() {
  const { state, actions } = useGames();

  return (
    <div className="search-bar">
      <span className="search-bar__glyph" aria-hidden="true">⌕</span>
      <input
        type="text"
        className="search-bar__input"
        placeholder="Search the vault… (e.g. Hades, Elden Ring, Stardew)"
        value={state.query}
        onChange={(e) => actions.setQuery(e.target.value)}
        aria-label="Search games"
      />
      {state.query && (
        <button
          className="search-bar__clear"
          onClick={() => actions.setQuery('')}
          aria-label="Clear search"
        >
          ×
        </button>
      )}
    </div>
  );
}
