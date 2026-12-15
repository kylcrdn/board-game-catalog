import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGameStore } from '../core/game-store.js';
import { createMemoryGameRepository } from '../data/memory-game-repository.js';
import { createHttpGameRepository } from '../data/http-game-repository.js';
import { seedGames } from '../data/seed-games.js';
import { ValidationError } from '../core/game-model.js';

const makeStore = async () => {
  const store = createGameStore(createMemoryGameRepository(seedGames));
  await store.initialize(); return store;
};
const sample = { title: 'Test Game', genre: 'Family', gameType: 'Other', minPlayers: 2, maxPlayers: 4, duration: 30, status: 'owned' };

test('seed counts, read copies, refresh creates fresh data', async () => {
  const store = await makeStore();
  const games = store.getGames();
  assert.equal(games.length, 6);
  assert.equal(games.filter(g => g.status === 'owned').length, 4);
  assert.equal(games.filter(g => g.status === 'owned' && g.favorite).length, 2);
  games[0].title = 'mutated';
  assert.equal(store.getGame('game-001').title, 'Catan');
  await store.deleteGame('game-001');
  assert.equal((await makeStore()).getGames().length, 6);
});
test('create, update, delete, subscribe and immutable identity', async () => {
  const store = await makeStore(); let calls = 0;
  const off = store.subscribe(() => calls++);
  const created = await store.addGame(sample);
  assert.ok(created.id && created.dateAdded);
  assert.equal(created.favorite, false);
  const edited = await store.updateGame(created.id, { title: 'Edited', id: 'bad', dateAdded: 'bad' });
  assert.equal(edited.id, created.id); assert.equal(edited.dateAdded, created.dateAdded);
  assert.equal(store.getGame(created.id).title, 'Edited');
  assert.equal(await store.deleteGame(created.id), true);
  assert.equal(store.getGame(created.id), null); assert.equal(calls, 3);
  off(); await store.addGame(sample); assert.equal(calls, 3);
});
test('validation failure leaves state unchanged; next write succeeds', async () => {
  const store = await makeStore(); let calls = 0; store.subscribe(() => calls++);
  await assert.rejects(store.addGame({ ...sample, duration: -1 }), ValidationError);
  await assert.rejects(store.updateGame('game-001', { maxPlayers: 1 }), ValidationError);
  assert.equal(store.getGames().length, 6); assert.equal(calls, 0);
  await store.addGame(sample); assert.equal(calls, 1);
});
test('favorites and transfers; serialized toggles; missing record behavior', async () => {
  const store = await makeStore();
  await Promise.all([store.toggleFavorite('game-001'), store.toggleFavorite('game-001')]);
  assert.equal(store.getGame('game-001').favorite, false);
  assert.equal(await store.toggleFavorite('game-005'), null);
  const moved = await store.moveToCollection('game-005');
  assert.equal(moved.status, 'owned'); assert.equal(moved.favorite, false);
  assert.equal(await store.moveToCollection('game-005'), null);
  assert.equal(await store.updateGame('missing', { title: 'No' }), null);
  assert.equal(await store.deleteGame('missing'), false);
});
test('future HTTP adapter uses contract; store can consume it without change', async () => {
  const backend = createMemoryGameRepository(seedGames);
  const calls = [];
  const response = (body, status = 200) => new Response(JSON.stringify(body), { status });
  const fetchImpl = async (url, options) => {
    calls.push([url, options.method]);
    const id = url.split('/')[3];
    const body = options.body ? JSON.parse(options.body) : undefined;
    switch (options.method) {
      case 'GET': return response(await backend.list());
      case 'POST': return response(await backend.create(body), 201);
      case 'PATCH': { const game = await backend.update(id, body); return game ? response(game) : response({}, 404); }
      case 'DELETE': return await backend.remove(id) ? new Response(null, { status: 204 }) : response({}, 404);
    }
  };
  const store = createGameStore(createHttpGameRepository({ fetchImpl }));
  await store.initialize(); const game = await store.addGame(sample);
  await store.updateGame(game.id, { title: 'Remote' });
  assert.equal(store.getGame(game.id).title, 'Remote');
  assert.equal(await store.deleteGame(game.id), true);
  assert.equal(await store.deleteGame(game.id), false);
  assert.deepEqual(calls.map(c => c[1]), ['GET', 'POST', 'PATCH', 'DELETE', 'DELETE']);
});
test('HTTP validation and network errors do not change cache', async () => {
  let fail = false;
  const fetchImpl = async (url, { method }) => {
    if (fail) throw new Error('Network unavailable');
    return new Response(JSON.stringify(method === 'GET' ? seedGames : { errors: { title: 'Required' } }), { status: method === 'GET' ? 200 : 422 });
  };
  const store = createGameStore(createHttpGameRepository({ fetchImpl }));
  await store.initialize();
  await assert.rejects(store.addGame(sample), ValidationError);
  fail = true;
  await assert.rejects(store.deleteGame('game-001'), /Network unavailable/);
  assert.equal(store.getGames().length, 6);
});
