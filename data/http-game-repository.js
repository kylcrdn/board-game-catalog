// Ivan: optional future API adapter. Not selected in the MVP.
// Expected API: GET/POST /api/games, PATCH/DELETE /api/games/:id.
import { ValidationError } from '../core/game-model.js';
export function createHttpGameRepository({ baseUrl = '/api/games', fetchImpl = globalThis.fetch } = {}) {
  const base = baseUrl.replace(/\/$/, '');
  const urlFor = id => `${base}/${encodeURIComponent(id)}`;
  async function request(url, method, body, allowMissing = false) {
    const response = await fetchImpl(url, {
      method,
      ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    });
    if (allowMissing && response.status === 404) return null;
    if (!response.ok) {
      const detail = await response.json().catch(() => ({}));
      if ((response.status === 400 || response.status === 422) && detail?.errors && typeof detail.errors === 'object') throw new ValidationError(detail.errors);
      throw new Error(`Catalog request failed (${response.status}).`);
    }
    if (response.status === 204) return true;
    return response.json();
  }
  return {
    list: () => request(base, 'GET'),
    create: input => request(base, 'POST', input),
    update: (id, changes) => request(urlFor(id), 'PATCH', changes, true),
    async remove(id) { return (await request(urlFor(id), 'DELETE', undefined, true)) !== null; }
  };
}
