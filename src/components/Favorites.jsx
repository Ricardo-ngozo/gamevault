import { useGames } from '../context/GamesContext';

export default function Favorites({ open, onClose }) {
  const { state, actions } = useGames();

  return (
    <aside className={`favorites-drawer ${open ? 'is-open' : ''}`} aria-hidden={!open}>
      <div className="favorites-drawer__header">
        <h2>Favorites ({state.favorites.length})</h2>
        <button className="icon-btn" onClick={onClose} aria-label="Close favorites">
          ×
        </button>
      </div>

      {state.favorites.length === 0 ? (
        <p className="favorites-drawer__empty">
          Tap the ★ on any game to pin it here.
        </p>
      ) : (
        <ul className="favorites-drawer__list">
          {state.favorites.map((game) => (
            <li key={game.id} className="favorites-drawer__item">
              <button
                className="favorites-drawer__thumb-btn"
                onClick={() => actions.selectGame(game.id)}
              >
                {game.background_image ? (
                  <img src={game.background_image} alt="" loading="lazy" />
                ) : (
                  <div className="game-card__media-fallback favorites-drawer__thumb-fallback" />
                )}
              </button>
              <span className="favorites-drawer__name">{game.name}</span>
              <button
                className="icon-btn"
                onClick={() => actions.toggleFavorite(game)}
                aria-label={`Remove ${game.name} from favorites`}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
