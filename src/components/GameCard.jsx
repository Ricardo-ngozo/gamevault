import { useGames } from '../context/GamesContext';

// Segmented "health bar" meter — the signature visual element.
// RAWG ratings are 0-5; we render 5 segments and fill by rating.
function RatingMeter({ rating = 0 }) {
  const segments = Array.from({ length: 5 }, (_, i) => i < Math.round(rating));
  return (
    <div className="rating-meter" title={`${rating.toFixed(1)} / 5`}>
      {segments.map((filled, i) => (
        <span key={i} className={`rating-meter__seg ${filled ? 'is-filled' : ''}`} />
      ))}
    </div>
  );
}

export default function GameCard({ game }) {
  const { actions, isFavorite } = useGames();
  const favorite = isFavorite(game.id);

  return (
    <article className="game-card">
      <button
        className="game-card__media"
        onClick={() => actions.selectGame(game.id)}
        aria-label={`View details for ${game.name}`}
      >
        {game.background_image ? (
          <img src={game.background_image} alt="" loading="lazy" />
        ) : (
          <div className="game-card__media-fallback">No cover art</div>
        )}
        <span className="game-card__scanline" aria-hidden="true" />
      </button>

      <div className="game-card__body">
        <div className="game-card__title-row">
          <h3 className="game-card__title">{game.name}</h3>
          <button
            className={`favorite-btn ${favorite ? 'is-active' : ''}`}
            onClick={() => actions.toggleFavorite(game)}
            aria-pressed={favorite}
            aria-label={favorite ? `Remove ${game.name} from favorites` : `Add ${game.name} to favorites`}
          >
            ★
          </button>
        </div>

        <RatingMeter rating={game.rating} />

        <div className="game-card__meta">
          <span>{game.released ?? 'TBA'}</span>
          {game.metacritic && <span className="game-card__metacritic">MC {game.metacritic}</span>}
        </div>

        {game.genres?.length > 0 && (
          <div className="game-card__tags">
            {game.genres.slice(0, 3).map((g) => (
              <span key={g.id} className="tag">{g.name}</span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
