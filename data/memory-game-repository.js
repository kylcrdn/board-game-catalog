// Ivan: MVP adapter. No database or browser storage. Reload restores seed data.
import { normalizeGame, pickEditableFields } from '../core/game-model.js';

export function createMemoryGameRepository(seed = []) {
  let records = structuredClone(seed);
  const clone = value => structuredClone(value);
  return {
    async list() { return clone(records); },
    async create(input) {
      const game = { ...normalizeGame(input), id: crypto.randomUUID(), dateAdded: new Date().toISOString() };
      records.push(game);
      return clone(game);
    },
    async update(id, changes) {
      const index = records.findIndex(game => game.id === id);
      if (index === -1) return null;
      const current = records[index];
      const game = { ...normalizeGame({ ...current, ...pickEditableFields(changes) }), id: current.id, dateAdded: current.dateAdded };
      records[index] = game;
      return clone(game);
    },
    async remove(id) {
      const index = records.findIndex(game => game.id === id);
      if (index === -1) return false;
      records.splice(index, 1);
      return true;
    }
  };
}
