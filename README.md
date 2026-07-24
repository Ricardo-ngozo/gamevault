# GameVault

A small React app for browsing the [RAWG Video Games Database](https://rawg.io/apidocs). Search, filter by genre, sort, favorite games, and view details — all backed by one shared piece of state.

## Stack

- React 19 + Vite
- Context API + `useReducer` for shared state (see `docs/state-management.md` for the justification)
- RAWG REST API (`/games`, `/games/{id}`, `/genres`)
- `localStorage` to persist favorites across reloads

## Setup

1. Get a free RAWG API key at https://rawg.io/apidocs (click **"Get API key"**).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy the env template and add your key:
   ```bash
   cp .env.example .env
   # then edit .env and set VITE_RAWG_API_KEY=your_key
   ```
4. Run the dev server:
   ```bash
   npm run dev
   ```
5. Open the printed local URL in your browser.

## Build

```bash
npm run build
npm run preview
```

## Project structure

```
src/
  api/
    rawg.js               # all fetch() calls to RAWG live here
  context/
    GamesContext.jsx      # shared state: provider + reducer + actions
  components/
    SearchBar.jsx
    Filters.jsx
    GameList.jsx
    GameCard.jsx
    Favorites.jsx
    GameDetailsModal.jsx
  App.jsx
  main.jsx
  index.css
docs/
  state-management.md     # state shape diagram + read/write map
```

## Verifying shared state in DevTools

Because this app uses Context + `useReducer` rather than Redux, there's no
separate Redux DevTools panel. To watch state live:

1. Install the **React Developer Tools** browser extension.
2. Open DevTools → **Components** tab.
3. Select `GamesProvider` in the tree — its `hooks → state` panel shows the
   full reducer state (`query`, `genre`, `ordering`, `games`, `favorites`,
   `selectedGameId`, etc.) updating in real time as you type, filter, or
   favorite a game.
