// Kyle: use shared validation rules; add form parsing and field error rendering.
import { validateGame } from '../../core/game-model.js';
export function validateForm(game) { return validateGame(game); }
