# Board Game Catalog | Team development manual

**Version 2 — modular MVP · Ivan / Al / Kyle**

This manual replaces the earlier starter and guide. It follows the three screens in your mockups: Dashboard (PDF page 1), My Collection and Wishlist (page 2), and the shared forms, empty state, confirmation and feedback (page 3). The teacher requires CRUD, combined filters, sorting, validation, visual feedback and live summary indicators, plus individual Git contributions and documentation.

## 01 / Assignment and scope

| Person & branch | Main responsibility | Deliverable |
| --- | --- | --- |
| Ivan — `feature/ivan-dashboard-core` | Dashboard & Core System | Dashboard statistics, shell, shared model/data store, repository adapter and README. |
| Al — `feature/al-collection` | My Collection | Cards/list, combined search and filters, sorting, favorites, filtered count and empty state. External project document. |
| Kyle — `feature/kyle-crud-wishlist` | Wishlist & CRUD | Wishlist table, reusable Add/Edit/Delete dialogs, validation, notices, move to collection. Trello. |

**MVP now:** vanilla HTML/CSS/JS, a shared seed array and in-memory CRUD; no database, backend, dependencies or accounts. Data resets on refresh intentionally. Only three navigation links. Favorites are a Collection filter; statistics are on Dashboard. Images use a fallback until the team adds licensed or self-provided covers.

**Full stack later:** keep the feature UI and store contract, replace the memory repository with the provided HTTP adapter, and implement Express routes + database behind that adapter. The starter includes the interface, not a running server.

## What's already built vs. what you build

| Included in starter | Still assigned to students |
| --- | --- |
| Shared layout, three routes and CSS tokens | All real feature page content and feature styles |
| Game model, shared validation rules and six seed records | Form field parsing, inline errors and modal UI |
| Async repository and reactive store; HTTP adapter template | Dashboard calculations, Collection filtering and Wishlist table |
| Placeholder Add buttons and dialogs | All real action wiring, notifications and feature tests |
| Six automated data-layer tests | End-to-end testing and final documentation |

The base is deliberately incomplete: each person must contribute actual feature code and regular commits. The mockup numbers are not the seed data totals. Do not hardcode dashboard metrics or UI counts to match the mockup.

**Manual navigation:** 02 Setup · 03 Architecture · 04 Data contract · 05–06 Ivan · 07–08 Al · 09–11 Kyle · 12 Integration · 13 Full-stack migration.

---

# 02 / Shared setup and Git workflow

## Step 1 — Repository owner (Kyle)

Extract the new ZIP into a clean folder. Create an empty GitHub repository and invite Ivan and Al. If you have not started the old repository, initialize the new starter directly:

```bash
git init
git add .
git commit -m "feat: initialize modular three-page MVP"
git branch -M main
git remote add origin https://github.com/USER/REPO.git
git push -u origin main
```

If the old starter is already in GitHub, do not overwrite history. Create `chore/modular-starter`, replace tracked old starter files with the new layout (preserve `.git/` and any unrelated work), inspect `git status`, commit and open a PR to main. Coordinate any existing feature changes first; do not delete completed work. Everyone branches from the same merged base.

## Step 2 — All members

Clone and create only your assigned branch. Skip clone if you already have the repository. If a branch exists, use `git switch branch-name` instead of `-c`.

```bash
git clone https://github.com/USER/REPO.git
cd REPO
git switch main
git pull origin main
# Choose ONE of these three commands:
git switch -c feature/ivan-dashboard-core
git switch -c feature/al-collection
git switch -c feature/kyle-crud-wishlist
# Publish YOUR current branch:
git push -u origin HEAD
git branch --show-current
```

## Step 3 — Run and test

```bash
python -m http.server 5500
# Open http://localhost:5500 (or use VS Code Live Server).
# In another terminal, with Node.js 22+:
npm test
```

No `npm install` is required. Do not open index.html via file://; the router uses fetch and JavaScript modules. Click all three links and the Add buttons: they intentionally open placeholders until Kyle finishes the dialogs. The six data-layer tests pass; browser navigation was not verified here because the environment blocked localhost. Run the above smoke test locally before branching.

## Step 4 — Commit small changes every session

```bash
git status
git add features/YOUR-FEATURE/YOUR-FILE
git commit -m "feat: describe one completed change"
git push
# When main changes, commit or stash your work first:
git fetch origin
git merge origin/main
```

Check branch and staged files before each commit. Pull requests target main; use merge commits, not squash, to retain individual commit evidence. Keep feature branches after merging. No direct pushes to main after the initial setup.

---

# 03 / Modular architecture and ownership

## Folder map

```text
board-game-catalog/
  index.html                     Ivan: shell + three links
  core/
    app.js                       Ivan: router + page lifecycle
    global.css                   Ivan: common visual tokens
    game-model.js                Ivan: model, shared validation
    game-store.js                Ivan: reactive application cache
    services.js                  Ivan: selects repository
  data/
    seed-games.js                Ivan: hardcoded demo data
    memory-game-repository.js    Ivan: active MVP adapter
    http-game-repository.js      Ivan: inactive future API adapter
  features/
    dashboard/                   Ivan: HTML, CSS, JS
    collection/                  Al: HTML, CSS, JS, filters.js
    wishlist/                    Kyle: HTML, CSS, JS
    game-actions/                Kyle: crud.js, validation.js,
                                 notifications.js, fragments, CSS
  assets/images/                 unique filenames by feature
  assets/icons/                  shared icons
  tests/                         separate test files per member
  docs/DEVELOPMENT_GUIDE.md      shared reference
  README.md, package.json, .gitignore   Ivan maintains
```

## Dependency direction

```text
  Dashboard          My Collection          Wishlist / CRUD
      |                    |                      |
      +--------------------+----------------------+
                           |
                   core/services.js (store)
                           |
                   core/game-store.js
                           |
                  Async repository interface
                      /                 \
       memory-game-repository       http-game-repository
         seed-games.js                 /api/games (later)
```

The router mounts each feature's HTML fragment and calls its `initPage(root)`. Other features may import Kyle's public dialog functions, but never his private markup or helpers. Never import another page's JS module. Never import seed data into a feature or maintain separate arrays of games. Only `services.js` selects a repository. The store is a cache, not a database; data goes through the repository for all writes.

## Visual agreement and file boundaries

Use `--primary`, `--sidebar`, `--background`, `--surface`, `--text`, `--border`, `--radius` and shared `.card`, `.page-header`, `.btn-primary`, `.btn-secondary`, `.btn-danger`. Scope CSS to `.dashboard-page`, `.collection-page`, `.wishlist-page` or `.game-dialog`. Do not add global `button` or `input` selectors in feature CSS. Agree on shared changes with Ivan; keep IDs, import paths and public signatures stable.

Add new feature tests in your own file, not someone else's. Use unique asset paths, e.g. `assets/images/collection/catan.jpg`. No secrets or DB credentials in frontend files.

---

# 04 / Shared model and API contract

## One game record

```js
{
  id: 'game-001', title: 'Catan', genre: 'Strategy',
  gameType: 'Economic', designer: 'Klaus Teuber', publisher: '',
  minPlayers: 3, maxPlayers: 4, duration: 60,
  description: '', image: '', status: 'owned', favorite: false,
  dateAdded: '2026-01-01T00:00:00.000Z'
}
```

`status` is `owned` or `wishlist`; favorites only belong to owned games. `duration` is one integer in minutes (simpler than mockup ranges). The repository generates immutable `id` and `dateAdded`. New forms send editable fields only. Import `genres`, `gameTypes`, `validateGame` and `ValidationError` from `../../core/game-model.js`. Shared validation checks required fields, positive integers, maximum players ≥ minimum, valid categories/status and favorite rules. Kyle renders errors; Ivan owns the invariant implementation.

## Public store methods (all features)

| Method | Contract |
| --- | --- |
| `getGames()` / `getGame(id)` | Sync snapshot copies; one record or null. |
| `initialize()` / `reload()` | Async list refresh; router initializes once before mounting. |
| `addGame(input)` | Async; created record. ID/date generated by adapter. |
| `updateGame(id, changes)` | Async; updated record or null if missing. |
| `deleteGame(id)` | Async; true on removal, false if missing. |
| `toggleFavorite(id)` | Async; owned record or null if missing/not owned. |
| `moveToCollection(id)` | Async; updated record or null if missing/not wishlist. |
| `subscribe(listener)` | Called after successful changes; returns unsubscribe. |

Import the singleton store from `../../core/services.js`. All writes may reject; catch errors and display feedback. Always await them even though memory is fast. Never render success before a resolved mutation. A missing record is not a successful operation. On a stale API 404, reload the store and notify the user.

## Standard page lifecycle

```js
import { store } from '../../core/services.js';
export function initPage(root) {
  function render() { /* use store.getGames(); render within root */ }
  render();
  const unsubscribe = store.subscribe(render);
  return () => { unsubscribe(); /* remove listeners / timers */ };
}
```

Preserve each starter's Add button wiring and cleanup. Use event delegation on stable containers, not duplicate listeners on each render. Use `textContent` for user-supplied values; trusted static HTML templates may be loaded with fetch. Reuse shared actions: `openAddGame(status)`, `openEditGame(id)`, `openDeleteGame(id)`, `closeGameDialog()` and `notify(message, type)`.

---

# 05 / Ivan — Dashboard implementation

**Branch:** `feature/ivan-dashboard-core`  
**Owns:** `features/dashboard/dashboard.html`, `dashboard.css`, `dashboard.js`; `core/`, `data/`, `index.html`, `tests/store.test.js`, `package.json`, `.gitignore`, README. Create `tests/dashboard.test.js` if useful.

**Goal:** recreate Screen 1 in the mockup: live summary cards, genre donut and quick statistics. Do not edit Al's Collection or Kyle's forms.

## Step 1 — HTML layout

Replace the `data-feature-content` placeholder with four metric cards (Owned, Wishlist, Favorites, Avg. Duration), a chart + legend and quick statistics. Keep the existing Add Game button. Give metric elements meaningful attributes, e.g. `data-metric="owned"`. Include a text legend for the donut so the chart is not the only representation.

## Step 2 — Pure calculations

Create a pure `calculateMetrics(games)` function in dashboard.js or a new `metrics.js` in your feature folder. Return counts, mean duration, genre counts, shortest/longest duration, most common game type and most frequent player range. Calculate all metrics based on owned games except the Wishlist count. Use deterministic tie handling (e.g. alphabetical). Empty data should show 0 or an em dash, never NaN.

```js
const owned = games.filter(g => g.status === 'owned');
const wishlist = games.filter(g => g.status === 'wishlist');
const favorites = owned.filter(g => g.favorite).length;
const average = owned.length ? Math.round(owned.reduce(
  (total, g) => total + g.duration, 0) / owned.length) : 0;
const byGenre = new Map();
for (const game of owned) {
  byGenre.set(game.genre, (byGenre.get(game.genre) || 0) + 1);
}
```

## Step 3 — Render and style

Use `root.querySelector('[data-metric="owned"]').textContent = owned.length` and repeat for each metric. Set up a CSS grid for summary cards and two lower panels; collapse into fewer columns on small screens. Use CSS `conic-gradient` or SVG for the donut. For each genre, use `count / owned.length * 100` to create cumulative stops; no division by zero. Show a neutral circle when there are no games.

## Step 4 — Make it reactive

The starter already subscribes to store updates. In `render()`, call `calculateMetrics(store.getGames())`, then update metric text and chart. This also runs when the dashboard is mounted after visiting another page. Keep `openAddGame('owned')` on the header; Kyle will implement that dialog independently.

## Step 5 — Quick stats and polish

Display shortest/longest duration, most common game type and common player range. Add accessible labels, consistent spacing and responsive behavior. Do not display mockup month-over-month changes unless you actually implement historical logic. A seed-only date is not a real growth measure.

---

# 06 / Ivan — Core responsibilities and testing

## Step 6 — Maintain the shared foundation

The base already implements the router, shared styles, data model, seed data, async memory repository and store. You are responsible for keeping these stable, not rewriting them unnecessarily. Inspect `core/app.js` to understand routing: `#dashboard`, `#collection`, `#wishlist`. It cleans up the old page, closes shared dialogs, loads a trusted fragment and calls `initPage(root)`.

Check that new feature CSS files are linked in index.html if added. Keep sidebar at three links. Coordinate any breaking model or API changes with both members before editing. If you add fields, update seed data, validation, repository and tests together and document defaults.

## Step 7 — Understand the repository

`data/memory-game-repository.js` clones seed records and exposes `list`, `create`, `update`, `remove`. It validates writes and creates IDs/dateAdded. `core/game-store.js` uses a serialized promise queue, caches the authoritative returned records, and publishes successful changes. Features should not call adapters or mutate the seed array. No database or localStorage is used.

If a request fails, leave the last confirmed state visible; do not publish a fake success. The future HTTP adapter expects the same record shape. The store intentionally does not handle live multi-user sync; later that requires a refresh or polling/WebSocket design.

## Step 8 — Test metrics and shared behavior

Fresh seed: 4 owned, 2 wishlist, 2 owned favorites, 65 min average (260/4). Owned genre counts: Strategy 2, Family 1, Tile Placement 1. Shortest 35 min, longest 120 min, most common type Economic. Most common player range 2–5. Verify an empty dataset produces safe values.

```bash
npm test
# Create your own metric test file if you extract a pure helper:
node --test tests/dashboard.test.js
```

- [ ] Every dashboard metric derives from current records, not literal mockup values.
- [ ] After Kyle adds an owned game, Owned increases and average updates.
- [ ] After Al toggles a favorite, the favorite count changes.
- [ ] Moving Wingspan to owned: Owned 5, Wishlist 1, average 66 min.
- [ ] Navigate repeatedly: no duplicate subscriptions, errors or stale views.
- [ ] All six supplied store tests pass. Document new APIs in README if agreed.

## Suggested commits

```bash
git add features/dashboard/dashboard.html features/dashboard/dashboard.css
git commit -m "feat: build dashboard layout"
# After implementing calculations and rendering:
git add features/dashboard/dashboard.js
git commit -m "feat: compute and render live catalog metrics"
git push
```

Add separate commits for chart, responsive improvements, tests and README. Review Kyle's public CRUD API and Al's use of store rather than editing their files. Open your pull request when the checklist passes.

---

# 07 / Al — My Collection layout and filtering

**Branch:** `feature/al-collection`  
**Owns:** `features/collection/collection.html`, `collection.css`, `collection.js`, `filters.js`; create `tests/collection.test.js`. Add uniquely named image assets under your own folder.

**Goal:** build Screen 2 of the mockup: cards, search, combined filters, sorting, view toggle, hearts and result count. Keep the existing Add button and no separate Favorites page.

## Step 1 — Build the HTML controls

Replace the placeholder with a toolbar: text search, genre select, player count, maximum duration, game type, favorites-only checkbox, sort select, grid/list buttons, Clear Filters. Add `data-results-count` and `data-results` containers. Populate category options using `genres` and `gameTypes` from game-model.js, rather than redefining lists. Associate labels with controls. Use the same `name` attributes as your JS filter state.

## Step 2 — Implement a pure filter helper

Edit `filters.js`, keeping its `filterAndSortGames(games, filters)` export. Choose a consistent filter object such as `{ query, genre, players, maxDuration, gameType, favoritesOnly, sort }`. Empty fields represent no restriction. Convert numeric controls using `Number` only when nonempty. Search title/designer/publisher case-insensitively. Combine all active criteria with AND.

```js
const q = (filters.query || '').trim().toLowerCase();
const result = games.filter(g =>
  g.status === 'owned' &&
  (!q || [g.title, g.designer, g.publisher].some(v =>
    (v || '').toLowerCase().includes(q))) &&
  (!filters.genre || g.genre === filters.genre) &&
  (!filters.players || (g.minPlayers <= filters.players &&
                       g.maxPlayers >= filters.players)) &&
  (!filters.maxDuration || g.duration <= filters.maxDuration) &&
  (!filters.gameType || g.gameType === filters.gameType) &&
  (!filters.favoritesOnly || g.favorite)
);
```

## Step 3 — Sort only matching games

Use a comparator map keyed by the sort selector values. Implement title A–Z/Z–A, duration shortest/longest, player count fewest/most (define using maxPlayers), date newest/oldest. Use `localeCompare` for titles and `Date.parse` for dates. `filter()` already creates a fresh array; do not sort the source records. Provide a default order and stable tie-break by title or ID. Return the result array.

## Step 4 — Create card and list rendering

In collection.js use DOM elements or clone a trusted template. Populate text with `textContent`. Each card shows cover/fallback, title, player range, duration, genre, favorite heart and Edit/Delete controls. Store the game ID in each action's dataset; never use the index in a filtered array. Use accessible labels on icon buttons. For images use safe local paths or allowed HTTP(S) URLs and a fallback.

---

# 08 / Al — Actions, state and tests

## Step 5 — Wire filtering and views

Read current controls into a local `filters` object. Listen for `input` on search and `change` on selects/checkboxes. Use `filterAndSortGames(store.getGames(), filters)` each render. Preserve active controls and view selection on store updates. Show “Showing X of Y games” where Y is all owned records; when X is zero, show No games found and a Clear Filters button. Clear resets search and criteria; define whether sort returns to its default and keep it consistent.

Grid/list toggles only change the visual view, not the underlying records. Use scoped CSS to make the grid responsive. One results container can use a delegated click listener that reads `event.target.closest('[data-action]')` and the game ID.

## Step 6 — Connect Kyle's dialogs and the store

```js
import { store } from '../../core/services.js';
import { openAddGame, openEditGame, openDeleteGame }
  from '../game-actions/crud.js';
import { notify } from '../game-actions/notifications.js';
```

Use `openAddGame('owned')`, `openEditGame(id)`, `openDeleteGame(id)` from your buttons. These are placeholders until Kyle completes them. Favorite is a real async store write; disable the clicked button while awaiting the result, handle null as missing/not owned, and display error feedback. `notify` is initially console-only; Kyle will replace it with a visual implementation. A subscriber rerenders the current results after each successful write. Do not duplicate the forms or update the DOM as if a failed mutation succeeded.

## Step 7 — Test filtering independently of the UI

Create `tests/collection.test.js` with Node's `node:test` and `node:assert/strict`. Import your pure helper and `seedGames` from `../data/seed-games.js` in tests only. Include criteria combinations, sorting, no matches and nonmutation of the input.

- [ ] Fresh seed: 4 owned games; Wishlist records never appear.
- [ ] Strategy + player count 4 returns Catan and Terraforming Mars.
- [ ] Add maximum duration 90: only Catan remains; search “xyz” yields 0.
- [ ] Title A–Z returns Carcassonne, Catan, Terraforming Mars, Ticket to Ride.
- [ ] Favorites-only returns Ticket to Ride and Terraforming Mars initially.
- [ ] Favorite toggle and CRUD changes rerender with filters still active.
- [ ] Clear Filters restores all owned games; grid/list and keyboard work.
- [ ] Empty catalog and zero matches display meaningful text, no errors.

## Step 8 — Commit and document

```bash
git add features/collection/collection.html features/collection/collection.css
git commit -m "feat: build collection controls and layout"
git add features/collection/filters.js tests/collection.test.js
git commit -m "feat: implement combined filters and sorting"
git push
```

Use separate commits for rendering, actions, empty state and tests. Maintain the external project document, including the final architecture, feature scope and each member's actual contributions. Share its link with Ivan for README.

---

# 09 / Kyle — Shared form layout and validation

**Branch:** `feature/kyle-crud-wishlist`  
**Owns:** `features/game-actions/` (all seven files), `features/wishlist/` (HTML, CSS, JS), create `tests/crud.test.js`. You also maintain Trello. Ivan and Al depend on your public dialog functions; do not edit their pages.

**Goal:** implement Screen 3 and the Page 3 mockups: shared Add/Edit Game form, delete confirmation, validation errors and success/error notifications. These dialogs are used by all three screens.

## Step 1 — Build one reusable form

Edit `game-form.html`: include title, genre, game type, optional designer/publisher, min/max players, duration, optional image path and description. Use `name` matching the model, HTML `required`, `type="number"`, `min="1"`, `step="1"` and labeled inline error elements (e.g. `data-error-for="title"`). Populate select options from the shared model. For the MVP, use an optional local asset path or safe HTTP(S) image URL; actual file upload/storage can come later. Scope styles to `.game-dialog` and `.game-form`.

## Step 2 — Replace the placeholder dialogs

In crud.js preserve the exports `openAddGame(status='owned')`, `openEditGame(id)`, `openDeleteGame(id)`, `closeGameDialog()`. Use `#modal-container`, native `<dialog>`, `aria-labelledby`, `showModal()`, close/cancel and cleanup. Load trusted fragments with `fetch('features/game-actions/game-form.html')` or use a static template; handle failures. If loading asynchronously, use a generation token so navigating away or closing prevents a late fragment from opening. The router calls `closeGameDialog()` on navigation, so invalidate pending dialog opens there.

Add mode uses blank/default fields and the passed status. Edit mode reads `store.getGame(id)`; prefill all fields and preserve status, favorite, id and dateAdded. If absent, notify and do not open. Capture the ID, not array index. Closing/canceling never writes data.

## Step 3 — Parse and validate input

Edit `validation.js`. Keep `validateForm(game)` as a wrapper around `validateGame`. Add a pure parser for FormData so it can be tested independently. Trim title and text. Convert numeric inputs only if nonempty; use NaN for blanks to trigger validation. The browser's `required`/min constraints supplement, not replace, model validation.

```js
const values = Object.fromEntries(new FormData(form));
const number = v => String(v ?? '').trim() === '' ? NaN : Number(v);
const input = { ...values,
  minPlayers: number(values.minPlayers),
  maxPlayers: number(values.maxPlayers),
  duration: number(values.duration), status,
  favorite: existingGame?.favorite ?? false
};
const errors = validateForm(input);
```

Render errors under the matching fields, add `aria-invalid` and `aria-describedby`; clear old errors on retry. Focus the first invalid input. When errors exist, do not call the store. A valid form should send editable fields only, never `id`/`dateAdded`.

---

# 10 / Kyle — CRUD mutations and feedback

## Step 4 — Submit asynchronously (Add and Edit)

Import `store` from `../../core/services.js` and `ValidationError` from the model. In the submit handler use `event.preventDefault()`. After validating, disable submit (and prevent repeat submissions), await the correct store method, and only then notify success and close. If the operation is rejected, retain the form and show inline/server errors. If the edited record was deleted meanwhile, notify, reload the store if necessary and let the user close the stale form.

```js
// Inside a valid form's async submit handler:
submitButton.disabled = true;
try {
  const saved = editId
    ? await store.updateGame(editId, input)
    : await store.addGame(input);
  if (!saved) throw new Error('Game no longer exists.');
  notify(editId ? 'Game updated successfully!' : 'Game added successfully!');
  // Close only this dialog if it is still the active one.
  if (dialog.isConnected) closeGameDialog();
} catch (error) {
  if (error instanceof ValidationError) showErrors(error.errors);
  else notify(error.message || 'Unable to save game.', 'error');
} finally { submitButton.disabled = false; }
```

`showErrors`, `dialog`, `input` and `editId` above are your own local helpers/state, not starter exports. Do not reopen a dialog after navigation while a write is pending. A confirmed write still updates the store if the user left the page; avoid closing a different dialog.

## Step 5 — Delete confirmation

Build `delete-modal.html` with the game title and Cancel/Delete controls. Insert the title with textContent, not HTML. On confirm, await `store.deleteGame(id)`. True means deleted; false means missing, not success. Notify success/error and close only the active dialog. Disable confirmation while pending. Escape and Cancel must never delete anything. Every successful deletion updates the store, so Collection and Dashboard recalculate automatically.

## Step 6 — Visual notifications

Implement `notify(message, type='success')` in notifications.js. Render within `#notification-container` (already `aria-live="polite"`). Create a DOM node, set its `textContent`, apply a class for success/error/info, offer a dismiss button and optionally remove it after a short timeout. Important form errors remain inline. Scope CSS to this container. Do not use alert() or write user input with innerHTML. Al can reuse notify for favorites.

## Step 7 — Verify CRUD before integration

Add tests for your pure parser/validation helpers in `tests/crud.test.js`; `node --test tests/crud.test.js`. Test blank title, minimum 0, maximum below minimum, negative/noninteger duration, unknown category and invalid favorite status. Confirm a valid input works, generated ID/date are preserved after editing, and cancel leaves data unchanged. The six base store tests already cover repository-level behavior; your tests must cover form-specific logic and manual dialog flows.

---

# 11 / Kyle — Wishlist and completion

## Step 8 — Build Wishlist UI

In `features/wishlist/wishlist.html`, replace the placeholder with a table matching Screen 3: cover/title, genre, players, duration, actions. Keep the Add to Wishlist header, which calls `openAddGame('wishlist')`. Add a count and meaningful empty state. The mockup includes row checkboxes; bulk operations are optional, so avoid nonfunctional checkboxes. Style the table responsively (horizontal scroll if necessary). Add labels for edit/delete/cart icons.

## Step 9 — Render and connect row actions

In wishlist.js use `store.getGames().filter(g => g.status === 'wishlist')`; render rows from this snapshot. Use `data-id` and `data-action` on buttons. Delegate click events from the stable table element. Edit and Delete use the same public functions as Collection. A purchase/cart action moves the record into owned, not a second copy.

```js
try {
  const moved = await store.moveToCollection(id);
  if (!moved) { notify('Game is no longer in the wishlist.', 'error'); return; }
  notify('Game moved to My Collection!');
} catch (error) {
  notify(error.message || 'Unable to move game.', 'error');
}
```

Disable the action while pending; use `finally` for cleanup. Keep the starter's render subscription and return cleanup for all listeners. The store updates status, keeps the ID/date and resets favorite to false. The row disappears from Wishlist; navigating to Collection shows the same game, and Dashboard counts update. No extra API call or direct manipulation of Al's page is needed.

## Step 10 — Manual acceptance tests

- [ ] Fresh Wishlist has Wingspan and Ark Nova (2 records).
- [ ] Add to Wishlist creates a wishlist game, not an owned game.
- [ ] Add Game from Dashboard or Collection creates an owned game.
- [ ] Edit preserves ID, dateAdded, favorite and status. Cancel changes nothing.
- [ ] Missing required fields, 0 players, max < min and invalid duration show inline errors.
- [ ] Delete confirmation Cancel preserves record; confirm removes it and shows success.
- [ ] Move Wingspan: Wishlist 1, owned 5; no duplicates; metrics update.
- [ ] All errors show visual feedback, and repeated submit clicks cannot duplicate writes.
- [ ] Dialogs close on navigation; no late dialog appears; mobile and keyboard usable.

## Step 11 — Commit and manage Trello

```bash
git add features/game-actions/game-form.html features/game-actions/forms.css
git commit -m "feat: build shared game form"
# Commit validation, CRUD, feedback and wishlist separately as completed.
git add features/wishlist/
git commit -m "feat: implement wishlist and transfer actions"
git push
```

Create Trello lists To Do, In Progress, Review/Testing, Done. Assign individual tasks to Ivan, Al and Kyle, link their PRs, and keep status current. Share the board link with Ivan for README. Open your PR after your feature tests and integration checks pass.

---

# 12 / Integration, review and submission

## Merge plan

1. Ivan opens Dashboard/Core PR first. Al or Kyle reviews the unchanged interfaces, dashboard calculations, navigation and tests. Merge with Create a merge commit.
2. Kyle merges `origin/main` into his own branch and tests CRUD/Wishlist with Ivan's changes. Open PR; Ivan/Al review validation, dialog exports, async writes and errors. Merge.
3. Al merges latest main into his branch, verifies Collection actions against Kyle's real dialogs and filters against the store. Open PR; others review and merge.
4. All three pull main and test the same end-to-end flows. Fix defects on the owner's branch or a new fix branch. Retain feature branches and all commit history.

Merge order is a recommendation, not a blocking dependency; the starter provides compatible placeholders so parallel work can begin immediately. If shared signatures must change, discuss and integrate the shared change first. Git may merge cleanly while the application still has logic bugs, so review behavior, not just conflicts.

## End-to-end sequence (fresh seed each run)

| Action | Expected outcome |
| --- | --- |
| Initial Dashboard | 4 owned, 2 wishlist, 2 favorites, avg 65 min. |
| Strategy + 4 players + duration ≤ 90 | Catan only; counter 1 of 4. |
| Add owned 30-minute game | Owned 5; avg 58 min; appears in Collection when filters allow. |
| Edit its duration to 50 | Same ID; avg 62 min. |
| Delete it after confirmation | Owned 4; avg 65 min. |
| Toggle Catan favorite | Favorites 3. |
| Transfer Wingspan | Owned 5, Wishlist 1, favorites 3, avg 66 min. |
| Invalid form / failed save | No data change; explanatory inline error/notice. |
| Clear filters / search no matches | 5 results restored / 0 with empty state. |
| Refresh browser | Fresh seed (4/2/2, avg 65), by design. |

Also test all three pages on narrow screens, keyboard navigation, repeated route changes, pending/error states, and `npm test`. No hardcoded success counts. Browser DevTools should show no unexpected exceptions.

## Required submission evidence

Ivan updates README with actual features, validation/usage and real responsibilities. Al maintains the external project document (topic, purpose, features, architecture, work breakdown). Kyle maintains Trello/Jira with actual task assignments and progress. Everyone provides periodic descriptive commits and reviews the Classroom rubric (not supplied here). Add Figma link if used. Submit repository URL, external document and board links via Classroom. Main must contain all finished, tested code; preserve branches/history.

---

# 13 / Future migration to Express and a database

The starter deliberately separates data transport from UI. Migration should be additive, but backend responses, loading/errors, identity and multi-user behavior still need testing. It is not a promise that no code changes will ever be needed.

## Phase A — Freeze the working MVP

Finish all three features; tag the stable commit (e.g. `git tag mvp-v1` and `git push origin mvp-v1`). Create a separate `feature/fullstack-api` branch. Keep current data tests and add regression tests around forms/filters/dashboard. Do not change data shape and UI simultaneously. Decide whether existing seed records should be imported into the database or remain demo-only.

## Phase B — Build a server behind the same contract

Add a server directory (e.g. `server/app.js`, `server/routes/games.js`, `server/services/game-service.js`, `server/repositories/db-game-repository.js`). Use Express for JSON request parsing, routes, error middleware, server-side validation and database access. Keep database configuration and credentials in server environment variables. Serve frontend from its current root via an explicit public/static directory or allowlist; do not expose server code, secrets or repository internals. Prefer same-origin deployment so `/api/games` works; use controlled CORS only for separate origins.

| HTTP contract expected by starter | Success response |
| --- | --- |
| GET `/api/games` | 200, array of complete game records |
| POST `/api/games` | 201, created record with server-generated ID/date |
| PATCH `/api/games/:id` | 200, complete updated record; 404 if missing |
| DELETE `/api/games/:id` | 204, no body; 404 if missing |
| Invalid input | 400 or 422, JSON `{ "errors": { "field": "message" } }` |

Use immutable string IDs, ISO date strings, actual numeric/boolean JSON values, valid enums and defaults. Validate merged PATCH data on the server; never trust browser validation. Use database constraints and safe parameterized queries. Add authentication/authorization before exposing personal collections or multi-user writes; do not expose private data by trusting a client-supplied owner ID. Keep server failures meaningful but do not reveal internal secrets.

## Phase C — Switch one composition root

In `core/services.js`, replace the memory adapter selection (and remove its unused imports) with:

```js
import { createHttpGameRepository } from '../data/http-game-repository.js';
import { createGameStore } from './game-store.js';
const repository = createHttpGameRepository({ baseUrl: '/api/games' });
export const store = createGameStore(repository);
```

The HTTP adapter is already included and tested against mocked fetch responses; there is no live API today. Feature imports stay the same because reads use the store cache and all writes already use async/await. Verify loading, invalid inputs, network failure, 404, slow requests and persistence after refresh. For multiple users/tabs, add explicit reload/polling/live sync and concurrency safeguards (e.g. version checks); the current store queue only serializes writes within one tab. Run regression tests before merging.
