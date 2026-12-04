const prefix = 'afterlight-shell-';
const version = `${prefix}v2`;
const shell = ['./', './index.html', './style.css', './board.mjs'];

function boardNavigation(url) {
  const scope = new URL(self.registration.scope);
  return url.pathname === scope.pathname ||
    url.pathname === scope.pathname.replace(/\/$/, '') ||
    url.pathname === new URL('./index.html', scope).pathname;
}

async function offlineBoard() {
  const cache = await caches.open(version);
  const document = await cache.match(new URL('./index.html', self.registration.scope).href);
  return document ?? new Response('Afterlight is unavailable offline. Connect to a network and reload.', {
    status: 503,
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
  });
}

self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache => cache.addAll(shell)));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(prefix) && key !== version).map(key => caches.delete(key)),
  )).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    if (boardNavigation(url)) event.respondWith(fetch(request).catch(offlineBoard));
    return;
  }
  const belongsToShell = shell.some(path => new URL(path, self.registration.scope).href === request.url);
  if (belongsToShell) event.respondWith(caches.match(request).then(hit => hit ?? fetch(request)));
});
