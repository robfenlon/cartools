/* global files, version */
// Keeps a copy of the whole site in the browser, so it works without a signal.
// The build adds `files`, a hash of each file by address, and `version`.
//
// Pages always come from the saved copy. A new version is downloaded in the
// background, and used from the next time the page is loaded.

const prefix = 'cartools-';
const cacheName = prefix + version;

const save = async () => {
  await caches.delete(cacheName);
  const cache = await caches.open(cacheName);

  try {
    // Checking the hashes stops files from two versions being mixed, if this
    // runs part way through a deployment. It'll be tried again another time.
    await cache.addAll(Object.entries(files).map(([url, integrity]) =>
      new Request(url, { cache: 'reload', integrity }),
    ));
  } catch (error) {
    await caches.delete(cacheName);
    throw error;
  }
};

// Pages that are already open may still need files from the previous version.
const removeOldVersions = async () => {
  const names = (await caches.keys()).filter(name => name.startsWith(prefix) && name !== cacheName);

  await Promise.all(names.slice(0, -1).map(name => caches.delete(name)));
};

const respond = async (request, url) => {
  const cache = await caches.open(cacheName);

  return await cache.match(url) ?? await caches.match(url) ?? fetch(request);
};

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(save());
});

self.addEventListener('activate', event => {
  event.waitUntil(removeOldVersions().then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const { origin, pathname } = new URL(event.request.url);

  if (event.request.method === 'GET' && origin === self.location.origin) {
    event.respondWith(respond(event.request, pathname === '/index.html' ? '/' : pathname));
  }
});
