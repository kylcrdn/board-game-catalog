// Ivan: stable domain contract. Kyle uses validateGame in the form.
export const genres = Object.freeze(['Strategy', 'Family', 'Party', 'Card', 'Cooperative', 'Deck Building', 'Tile Placement', 'Engine Building', 'Narrative', 'Other']);
export const gameTypes = Object.freeze(['Economic', 'Route Building', 'Card Game', 'Tile Placement', 'Other']);
export const statuses = Object.freeze(['owned', 'wishlist']);
export const editableFields = Object.freeze(['title', 'genre', 'gameType', 'designer', 'publisher', 'minPlayers', 'maxPlayers', 'duration', 'description', 'image', 'status', 'favorite']);

export class ValidationError extends Error {
  constructor(errors) {
    super('Please correct the invalid game fields.');
    this.name = 'ValidationError';
    this.errors = errors;
  }
}
export function validateGame(game) {
  const errors = {};
  if (typeof game.title !== 'string' || !game.title.trim()) errors.title = 'Title is required.';
  if (!genres.includes(game.genre)) errors.genre = 'Choose a genre.';
  if (!gameTypes.includes(game.gameType)) errors.gameType = 'Choose a game type.';
  if (!Number.isInteger(game.minPlayers) || game.minPlayers < 1) errors.minPlayers = 'Minimum must be a positive whole number.';
  if (!Number.isInteger(game.maxPlayers) || game.maxPlayers < 1 || game.maxPlayers < game.minPlayers) errors.maxPlayers = 'Maximum must be at least the minimum.';
  if (!Number.isInteger(game.duration) || game.duration < 1) errors.duration = 'Duration must be a positive whole number of minutes.';
  if (!statuses.includes(game.status)) errors.status = 'Choose a valid status.';
  if (typeof game.favorite !== 'boolean') errors.favorite = 'Favorite must be true or false.';
  if (game.status === 'wishlist' && game.favorite) errors.favorite = 'Only owned games can be favorites.';
  for (const field of ['designer', 'publisher', 'description', 'image']) {
    if (game[field] !== undefined && typeof game[field] !== 'string') errors[field] = 'Enter text.';
  }
  return errors;
}
export function pickEditableFields(input) {
  return Object.fromEntries(editableFields.filter(key => Object.hasOwn(input, key)).map(key => [key, input[key]]));
}
export function normalizeGame(input) {
  const game = { designer: '', publisher: '', description: '', image: '', favorite: false, ...pickEditableFields(input) };
  const errors = validateGame(game);
  if (Object.keys(errors).length) throw new ValidationError(errors);
  for (const key of ['title', 'designer', 'publisher', 'description', 'image']) game[key] = (game[key] ?? '').trim();
  return game;
}
