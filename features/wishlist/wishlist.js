// Kyle: implement this feature. Keep the public initPage(root) signature.
import { store } from '../../core/services.js';
import { openAddGame } from '../game-actions/crud.js';

export function initPage(root) {
  const addButton = root.querySelector('[data-action="add-game"]');
  const onAdd = () => openAddGame('wishlist');
  addButton.addEventListener('click', onAdd);
  function render() {
    const games = store.getGames();
    // TODO: render your feature using games. Do not write to seed data.
  }
  render();
  const unsubscribe = store.subscribe(render);
  return () => {
    unsubscribe();
    addButton.removeEventListener('click', onAdd);
  };
}
