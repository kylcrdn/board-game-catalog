# Board Game Catalog

A collaborative, three-page interactive web MVP built with vanilla HTML, CSS and JavaScript. Based on the supplied EXT-Group Project mockups and group assignment brief.

**Starter status:** navigation, shared styles, model, async data repository and reactive store are working. Dashboard metrics, Collection filters/cards and Wishlist/CRUD dialogs are student tasks, not finished features.

## Run locally

From the repository root, use VS Code Live Server or `python -m http.server 5500` and open http://localhost:5500. Do not double-click index.html; the browser needs HTTP to load JS modules and HTML fragments. Node.js 22+ is only required to run `npm test` (no npm install or dependencies needed).

The MVP starts from six hardcoded seed records. CRUD changes exist in memory while the app is open. Refreshing or opening another tab starts a fresh catalog; there is no database, localStorage or Express server in this version. All three pages share one reactive store in the same tab.

## Team and file ownership

| Member | Branch | Owns |
| --- | --- | --- |
| Ivan | `feature/ivan-dashboard-core` | `features/dashboard/`, `core/`, `data/`, `index.html`, `tests/store.test.js`, `package.json`, `.gitignore`, README |
| Al | `feature/al-collection` | `features/collection/`, `tests/collection.test.js` (create), external project document |
| Kyle | `feature/kyle-crud-wishlist` | `features/wishlist/`, `features/game-actions/`, `tests/crud.test.js` (create), Trello board |

Ivan may create `tests/dashboard.test.js`. Each member can add unique image files under `assets/images/<feature>/`. Do not modify another person's files without agreement. Documentation files in `docs/` are shared reference; Ivan integrates revisions after group review.

## Architecture

```text
index.html                 # shell, three links and shared dialog containers
core/                      # Ivan: router, styles, model, store, service setup
data/                      # Ivan: seed + memory and optional HTTP repositories
features/
  dashboard/               # Ivan: page HTML, CSS and JS
  collection/              # Al: page HTML, CSS, JS and filters
  wishlist/                # Kyle: page HTML, CSS and JS
  game-actions/            # Kyle: shared forms, CRUD dialogs, validation, feedback
assets/                    # shared assets; use distinct names
tests/                    # separate test files by owner
docs/DEVELOPMENT_GUIDE.md # detailed instructions
```

All features import `store` from `../../core/services.js`. Reads `store.getGames()` and `store.getGame(id)` are synchronous snapshots after app initialization. Mutations (`addGame`, `updateGame`, `deleteGame`, `toggleFavorite`, `moveToCollection`) are async and must be awaited. Successful writes notify subscribers; failed writes do not. Use `store.subscribe(render)` and return its unsubscribe function or a combined cleanup function from `initPage(root)`. UI modules do not import seed data, call fetch for game data or access a database. The router fetches trusted HTML fragments only.

The shared form interface is `openAddGame(status)`, `openEditGame(id)`, `openDeleteGame(id)`, `closeGameDialog()` from `features/game-actions/crud.js`. `notify(message, type)` supports future shared success/error/info notices. Kyle owns these APIs; Ivan and Al call them.

## MVP target features and evaluation

- Dashboard: live owned/wishlist/favorite counts, average duration, genre distribution, quick stats.
- Collection: game cards/list, search + combined genre/player/duration/type criteria, sorting, favorites and filtered result count, empty state.
- Wishlist: table, add/edit/delete, move to collection. Reusable forms validate required fields and numeric ranges; delete requires confirmation. Visual feedback for success and errors.
- No separate Favorites, Statistics or Settings navigation pages. Favorites are a collection filter, statistics are on Dashboard.

## Future backend

`core/services.js` is the composition root. The active `createMemoryGameRepository(seedGames)` implements async `list/create/update/remove`. An inactive `createHttpGameRepository` implements the same interface against `/api/games`. After a tested Express server and database are ready, swap the repository in services.js, keeping the model and UI contracts stable. See the migration guide for routes, responses and caveats. Never put secrets in frontend files.

## Git and delivery

Use one shared repository, branch from the same updated main, commit periodically, review pull requests and preserve branches and commit history. Do not commit credentials or dependencies. Update this README with actual implemented features, usage and contributions before submission. Submit the repository link, external document and Trello/Jira board link; include Figma if used. Review the Classroom rubric separately.

Read [the development manual](docs/DEVELOPMENT_GUIDE.md) before writing code.
