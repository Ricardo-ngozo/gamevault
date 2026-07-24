import { useGames } from '../context/GamesContext';

const ORDER_OPTIONS = [
  { value: '-rating', label: 'Top rated' },
  { value: '-released', label: 'Newest' },
  { value: 'released', label: 'Oldest' },
  { value: '-metacritic', label: 'Metacritic' },
  { value: 'name', label: 'A → Z' },
];

export default function Filters() {
  const { state, actions } = useGames();

  return (
    <div className="filters">
      <label className="filters__field">
        <span>Genre</span>
        <select
          value={state.genre}
          onChange={(e) => actions.setGenre(e.target.value)}
        >
          <option value="">All genres</option>
          {state.genres.map((g) => (
            <option key={g.id} value={g.slug}>
              {g.name}
            </option>
          ))}
        </select>
      </label>

      <label className="filters__field">
        <span>Sort</span>
        <select
          value={state.ordering}
          onChange={(e) => actions.setOrdering(e.target.value)}
        >
          {ORDER_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
