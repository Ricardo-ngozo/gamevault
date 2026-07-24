import { useEffect, useState } from 'react';
import { useGames } from '../context/GamesContext';
import { fetchGameDetails } from '../api/rawg';

export default function GameDetailsModal() {
  const { state, actions, isFavorite } = useGames();
  const { selectedGameId } = state;
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!selectedGameId) {
      setDetail(null);
      return;
    }
    setLoading(true);
    setError(null);
    fetchGameDetails(selectedGameId)
      .then(setDetail)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [selectedGameId]);

  if (!selectedGameId) return null;

  const favorite = detail ? isFavorite(detail.id) : false;

  return (
    <div className="modal-backdrop" onClick={actions.clearSelectedGame}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <button className="icon-btn modal__close" onClick={actions.clearSelectedGame} aria-label="Close">
          ×
        </button>

        {loading && <p className="modal__status">Loading details…</p>}
        {error && <p className="modal__status modal__status--error">{error}</p>}

        {detail && (
          <>
            {detail.background_image && (
              <img className="modal__hero" src={detail.background_image} alt="" />
            )}
            <div className="modal__body">
              <div className="modal__title-row">
                <h2>{detail.name}</h2>
                <button
                  className={`favorite-btn ${favorite ? 'is-active' : ''}`}
                  onClick={() => actions.toggleFavorite(detail)}
                  aria-pressed={favorite}
                >
                  ★
                </button>
              </div>

              <div className="modal__meta">
                <span>{detail.released ?? 'TBA'}</span>
                <span>Rating {detail.rating}/5</span>
                {detail.metacritic && <span>Metacritic {detail.metacritic}</span>}
                {detail.playtime > 0 && <span>~{detail.playtime}h to beat</span>}
              </div>

              {detail.genres?.length > 0 && (
                <div className="game-card__tags">
                  {detail.genres.map((g) => (
                    <span key={g.id} className="tag">{g.name}</span>
                  ))}
                </div>
              )}

              {detail.description_raw && (
                <p className="modal__description">
                  {detail.description_raw.slice(0, 600)}
                  {detail.description_raw.length > 600 ? '…' : ''}
                </p>
              )}

              {detail.platforms?.length > 0 && (
                <p className="modal__platforms">
                  <strong>Platforms:</strong>{' '}
                  {detail.platforms.map((p) => p.platform.name).join(', ')}
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
