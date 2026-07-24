# State Management — GameVault

## 1. Choice: Context API + `useReducer` (not Redux)

We chose **React Context combined with `useReducer`** over Redux for this app.

**Why Context wins here:**

- **Scope is small and single-purpose.** All shared state describes one
  domain — "the current game search session" (query, filters, results,
  favorites, selection). There's no need to coordinate multiple independent
  slices across a large app, which is where Redux's separate store,
  reducers-per-slice, and middleware pipeline start to earn their cost.
- **One provider is enough.** `GamesProvider` wraps the whole app once in
  `App.jsx`. Every component that needs shared state calls a single
  `useGames()` hook — no store wiring, no `Provider` boilerplate from a
  third-party library, no extra dependency to install or version.
- **`useReducer` already gives us Redux's best idea for free.** Actions are
  dispatched with a `type` + `payload`, handled by one pure reducer function,
  and are easy to trace, test, and extend — the same mental model as Redux,
  built into React.
- **Team size and skill ramp.** Fewer moving parts means less onboarding for
  teammates picking up a component for the first time; they only need to
  learn `useGames()`, not a store, slices, selectors, and a separate DevTools
  extension.
- **When we'd reach for Redux instead:** if the app grew multiple unrelated
  domains (e.g. auth, a shopping cart, a chat feed) that needed to be
  inspected/persisted/time-travelled independently, or if we needed
  middleware (logging, undo/redo, async orchestration) beyond what a
  `useEffect` can express cleanly, Redux Toolkit would be the better trade.

## 2. State shape

All shared state lives in one object inside `GamesContext.jsx`, updated by a
single reducer and exposed via the `useGames()` hook as `{ state, actions,
isFavorite }`.

```mermaid
flowchart TD
    subgraph GamesProvider["GamesProvider (useReducer)"]
        Q["query: string"]
        G["genre: string"]
        O["ordering: string"]
        P["page: number"]
        GM["games: Game[]"]
        PC["pageCount: number"]
        ST["status: 'idle' | 'loading' | 'success' | 'error'"]
        ER["error: string | null"]
        GEN["genres: Genre[]"]
        FAV["favorites: FavoriteGame[]"]
        SEL["selectedGameId: number | null"]
    end

    SB["SearchBar"] -- "setQuery()" --> Q
    FL["Filters"] -- "setGenre() / setOrdering()" --> G
    FL -- "setGenre() / setOrdering()" --> O
    GL["GameList"] -- "setPage()" --> P

    Q -- "read" --> GL
    G -- "read" --> FL
    O -- "read" --> FL
    P -- "read" --> GL

    GM -- "read" --> GL
    PC -- "read" --> GL
    ST -- "read" --> GL
    ER -- "read" --> GL
    GEN -- "read" --> FL

    GC["GameCard"] -- "toggleFavorite() / selectGame()" --> FAV
    GC -- "toggleFavorite() / selectGame()" --> SEL
    FAV -- "read" --> GC
    FAV -- "read/write (remove)" --> FVD["Favorites (drawer)"]
    SEL -- "read" --> DM["GameDetailsModal"]
    DM -- "clearSelectedGame() / toggleFavorite()" --> SEL
    DM -- "clearSelectedGame() / toggleFavorite()" --> FAV
```

## 3. Read/write map

| State field       | Type                                          | Written by                              | Read by                                  |
|--------------------|------------------------------------------------|------------------------------------------|---------------------------------------------|
| `query`            | `string`                                       | `SearchBar`                               | `GameList` (drives the fetch effect)        |
| `genre`             | `string` (RAWG genre slug)                    | `Filters`                                 | `Filters` (controlled `<select>`), fetch effect |
| `ordering`          | `string` (RAWG ordering param)                 | `Filters`                                 | `Filters`, fetch effect                     |
| `page`              | `number`                                       | `GameList` (Prev/Next), reset by `SearchBar`/`Filters` on change | `GameList`, fetch effect |
| `games`             | `Game[]`                                       | reducer only, on `FETCH_SUCCESS`          | `GameList` → renders `GameCard` per item    |
| `pageCount`         | `number` (RAWG's total result count)           | reducer only, on `FETCH_SUCCESS`          | `GameList` (pagination controls)            |
| `status`            | `'idle' \| 'loading' \| 'success' \| 'error'` | reducer only, via `FETCH_START/SUCCESS/ERROR` | `GameList` (loading/error/empty states) |
| `error`             | `string \| null`                               | reducer only, on `FETCH_ERROR`            | `GameList`                                  |
| `genres`            | `Genre[]`                                      | reducer only, loaded once on mount        | `Filters` (dropdown options)                |
| `favorites`         | `FavoriteGame[]` (persisted to `localStorage`) | `GameCard`, `Favorites`, `GameDetailsModal` | `GameCard`, `Favorites`, `GameDetailsModal` |
| `selectedGameId`    | `number \| null`                                | `GameCard`, `Favorites`, `GameDetailsModal` | `GameDetailsModal` (also triggers its own detail fetch) |

## 4. Data flow summary

1. `SearchBar` / `Filters` dispatch small, targeted actions (`SET_QUERY`,
   `SET_GENRE`, `SET_ORDERING`) that also reset `page` to `1`.
2. A `useEffect` inside `GamesProvider` watches `query`, `genre`, `ordering`,
   and `page`. On change it dispatches `FETCH_START`, calls
   `fetchGames()` from `src/api/rawg.js`, then dispatches `FETCH_SUCCESS` or
   `FETCH_ERROR`. Typing is debounced (400ms); filter/page changes fire
   immediately.
3. `GameList` reads `status`/`games`/`error`/`pageCount` to render loading,
   error, empty, or grid states, and renders one `GameCard` per result.
4. `GameCard` reads `favorites` (via `isFavorite()`) to show the star state,
   and dispatches `TOGGLE_FAVORITE` / `SELECT_GAME` on interaction.
5. `Favorites` (the drawer) reads the same `favorites` array and can remove
   an entry, dispatching the same `TOGGLE_FAVORITE` action — there is only
   one source of truth, so the star in the grid and the drawer entry always
   agree.
6. `GameDetailsModal` reads `selectedGameId`, fetches full detail directly
   from `fetchGameDetails()` (separate from the shared `games` list, since
   list items are summaries), and can clear the selection or toggle the
   favorite from inside the modal.
