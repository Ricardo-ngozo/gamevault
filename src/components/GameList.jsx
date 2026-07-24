import { useGames } from '../context/GamesContext';
import GameCard from './GameCard';

const PAGE_SIZE = 20;

export default function GameList() {
  const { state, actions } = useGames();
  const { games, status, error, page, pageCount } = state;
  const totalPages = Math.min(Math.ceil(pageCount / PAGE_SIZE), 500); // RAWG caps deep pagination

  if (status === 'loading' && games.length === 0) {
    return (
      <div className="game-list-status">
        <div className="loader" aria-hidden="true" />
        <p>Loading the vault…</p>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="game-list-status game-list-status--error">
        <p>Something broke: {error}</p>
      </div>
    );
  }

  if (status === 'success' && games.length === 0) {
    return (
      <div className="game-list-status">
        <p>No games matched. Try a different search or genre.</p>
      </div>
    );
  }

  return (
    <>
      <div className="game-grid">
        {games.map((game) => (
          <GameCard key={game.id} game={game} />
        ))}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button
            disabled={page <= 1}
            onClick={() => actions.setPage(page - 1)}
          >
            ← Prev
          </button>
          <span>
            Page {page} of {totalPages}
          </span>
          <button
            disabled={page >= totalPages}
            onClick={() => actions.setPage(page + 1)}
          >
            Next →
          </button>
        </div>
      )}
    </>
  );
}
