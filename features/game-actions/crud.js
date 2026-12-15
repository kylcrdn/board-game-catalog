// Kyle: replace the placeholder with reusable Add/Edit/Delete dialogs.
// Ivan and Al depend on these four public exports. Keep signatures stable.
const container = () => document.querySelector('#modal-container');
export function closeGameDialog() {
  const dialog = container()?.querySelector('dialog');
  if (dialog) { if (dialog.open) dialog.close(); dialog.remove(); }
}
function showPlaceholder(title) {
  closeGameDialog();
  const dialog = document.createElement('dialog');
  dialog.className = 'game-dialog';
  dialog.innerHTML = '<h2 id="dialog-title"></h2><p>Kyle will implement this feature.</p><form method="dialog"><button class="btn-primary">Close</button></form>';
  dialog.setAttribute('aria-labelledby', 'dialog-title');
  dialog.querySelector('h2').textContent = title;
  container().append(dialog);
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
  dialog.showModal();
}
export function openAddGame(status = 'owned') { showPlaceholder(status === 'wishlist' ? 'Add to Wishlist' : 'Add Game'); }
export function openEditGame(id) { showPlaceholder(`Edit Game (${id})`); }
export function openDeleteGame(id) { showPlaceholder(`Delete Game (${id})`); }
