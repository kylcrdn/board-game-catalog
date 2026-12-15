// Ivan: application shell. Feature modules receive their own DOM root.
import { store } from './services.js';
import { closeGameDialog } from '../features/game-actions/crud.js';

const main = document.querySelector('#main-content');
const routes = {
  dashboard: () => import('../features/dashboard/dashboard.js'),
  collection: () => import('../features/collection/collection.js'),
  wishlist: () => import('../features/wishlist/wishlist.js')
};
let cleanup = null;
let navigationId = 0;

async function navigate() {
  const requested = location.hash.slice(1);
  const page = Object.hasOwn(routes, requested) ? requested : 'dashboard';
  const currentId = ++navigationId;
  try {
    cleanup?.(); cleanup = null;
    closeGameDialog();
    main.setAttribute('aria-busy', 'true');
    main.textContent = 'Loading page…';
    for (const link of document.querySelectorAll('[data-page]')) {
      if (link.dataset.page === page) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    const [response, module] = await Promise.all([
      fetch(`features/${page}/${page}.html`), routes[page]()
    ]);
    if (!response.ok) throw new Error(`Could not load ${page}`);
    const html = await response.text();
    if (currentId !== navigationId) return;
    main.innerHTML = html; // Trusted project-owned HTML fragment, never user data.
    cleanup = module.initPage(main) || null;
    document.title = `${main.querySelector('h1')?.textContent || 'Catalog'} | Board Game Catalog`;
  } catch (error) {
    if (currentId !== navigationId) return;
    main.textContent = 'Unable to load this page. See the console.';
    console.error(error);
  } finally {
    if (currentId === navigationId) main.setAttribute('aria-busy', 'false');
  }
}

async function start() {
  try {
    await store.initialize();
    window.addEventListener('hashchange', navigate);
    await navigate();
  } catch (error) {
    main.textContent = 'Unable to load the catalog. Refresh to retry.';
    main.setAttribute('aria-busy', 'false');
    console.error(error);
  }
}
start();
