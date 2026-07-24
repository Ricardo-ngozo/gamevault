import { useState } from 'react';
import { GamesProvider, useGames } from './context/GamesContext';
import SearchBar from './components/SearchBar';
import Filters from './components/Filters';
import GameList from './components/GameList';
import Favorites from './components/Favorites';
import GameDetailsModal from './components/GameDetailsModal';

function TopBar({ onOpenFavorites }) {
  const { state } = useGames();
  return (
    <header className="topbar">
      <div className="topbar__brand">
        <span className="topbar__glyph">▮▮</span>
        <div>
          <h1>GameVault</h1>
          <p>a RAWG-powered game explorer</p>
        </div>
      </div>
      <button className="favorites-toggle" onClick={onOpenFavorites}>
        ★ Favorites
        {state.favorites.length > 0 && (
          <span className="favorites-toggle__count">{state.favorites.length}</span>
        )}
      </button>
    </header>
  );
}

function AppShell() {
  const [favoritesOpen, setFavoritesOpen] = useState(false);

  return (
    <div className="app">
      <TopBar onOpenFavorites={() => setFavoritesOpen(true)} />

      <main className="app__main">
        <section className="control-panel">
          <SearchBar />
          <Filters />
        </section>

        <GameList />
      </main>

      <Favorites open={favoritesOpen} onClose={() => setFavoritesOpen(false)} />
      {favoritesOpen && <div className="scrim" onClick={() => setFavoritesOpen(false)} />}

      <GameDetailsModal />
    </div>
  );
}

export default function App() {
  return (
    <GamesProvider>
      <AppShell />
    </GamesProvider>
  );
}
