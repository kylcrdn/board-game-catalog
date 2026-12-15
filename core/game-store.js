// Ivan: reactive application cache. Features never call a repository directly.
export function createGameStore(repository) {
  let games = [];
  let ready = false;
  let tail = Promise.resolve();
  const listeners = new Set();
  const copy = value => structuredClone(value);
  const getGames = () => copy(games);
  const getGame = id => copy(games.find(game => game.id === id) ?? null);
  function publish() {
    for (const listener of [...listeners]) {
      try { listener(getGames()); } catch (error) { console.error('Catalog subscriber failed:', error); }
    }
  }
  // Serialize mutations and reloads. A failed operation does not poison the queue.
  function enqueue(operation) {
    const result = tail.then(operation);
    tail = result.catch(() => {});
    return result;
  }
  function requireReady() { if (!ready) throw new Error('Catalog is not initialized.'); }
  function applyRecord(game) {
    if (!game) return null;
    const index = games.findIndex(current => current.id === game.id);
    if (index === -1) games.push(copy(game));
    else games[index] = copy(game);
    publish();
    return copy(game);
  }
  const initialize = () => enqueue(async () => {
    games = copy(await repository.list()); ready = true; publish(); return getGames();
  });
  return {
    initialize, reload: initialize, getGames, getGame,
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
    addGame: input => enqueue(async () => { requireReady(); return applyRecord(await repository.create(copy(input))); }),
    updateGame: (id, changes) => enqueue(async () => { requireReady(); return applyRecord(await repository.update(id, copy(changes))); }),
    deleteGame: id => enqueue(async () => {
      requireReady(); const removed = await repository.remove(id);
      if (removed) { games = games.filter(game => game.id !== id); publish(); }
      return removed;
    }),
    toggleFavorite: id => enqueue(async () => {
      requireReady(); const game = getGame(id);
      if (!game || game.status !== 'owned') return null;
      return applyRecord(await repository.update(id, { favorite: !game.favorite }));
    }),
    moveToCollection: id => enqueue(async () => {
      requireReady(); const game = getGame(id);
      if (!game || game.status !== 'wishlist') return null;
      return applyRecord(await repository.update(id, { status: 'owned', favorite: false }));
    })
  };
}
