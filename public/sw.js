const dbPromise = indexedDB.open('imageCacheDB', 1);

dbPromise.onupgradeneeded = (event) => {
  const db = event.target.result;
  if (!db.objectStoreNames.contains('timestamps')) {
    db.createObjectStore('timestamps');
  }
};

function getTimestamp(url) {
  return dbPromise.then(db => {
    return new Promise((resolve) => {
      const tx = db.transaction('timestamps', 'readonly');
      const store = tx.objectStore('timestamps');
      const request = store.get(url);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    });
  });
}

function setTimestamp(url, timestamp) {
  return dbPromise.then(db => {
    return new Promise((resolve) => {
      const tx = db.transaction('timestamps', 'readwrite');
      const store = tx.objectStore('timestamps');
      store.put(timestamp, url);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  });
}

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim());
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  const isImage = /\.(jpg|jpeg|png|webp|gif|svg)$/i.test(url.pathname);

  if (isImage) {
    event.respondWith(
      caches.open('image-cache-v1').then(async (cache) => {
        const cached = await cache.match(event.request);
        if (cached) {
          const timestamp = await getTimestamp(event.request.url);
          if (timestamp && Date.now() - timestamp > 7 * 24 * 60 * 60 * 1000) {
            // Expired, fetch new
            try {
              const response = await fetch(event.request);
              // Only cache if the response is not opaque
              if (response.type !== 'opaque') {
                cache.put(event.request, response.clone());
                await setTimestamp(event.request.url, Date.now());
              }
              return response;
            } catch (e) {
              // If fetch fails, return cached even if expired
              return cached;
            }
          } else {
            return cached;
          }
        } else {
          // Not cached, fetch
          try {
            const response = await fetch(event.request);
            // Only cache if the response is not opaque (i.e., CORS allows it)
            if (response.type !== 'opaque') {
              cache.put(event.request, response.clone());
              await setTimestamp(event.request.url, Date.now());
            }
            return response;
          } catch (e) {
            // Fallback to no-cors for cross-origin, but don't cache opaque responses
            try {
              const response = await fetch(event.request, { mode: 'no-cors' });
              // Don't cache opaque responses as they can't be used by the page
              return response;
            } catch (e2) {
              throw e2;
            }
          }
        }
      })
    );
  }
});