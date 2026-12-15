// Ivan: composition root. This is the only file that chooses a data adapter.
import { seedGames } from '../data/seed-games.js';
import { createMemoryGameRepository } from '../data/memory-game-repository.js';
import { createGameStore } from './game-store.js';
const repository = createMemoryGameRepository(seedGames);
export const store = createGameStore(repository);

// Future API (after the server is ready):
// import { createHttpGameRepository } from '../data/http-game-repository.js';
// Replace the repository declaration with:
// const repository = createHttpGameRepository({ baseUrl: '/api/games' });
