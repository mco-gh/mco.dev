// The Pegs game used to live at /code/ and saved itself here to work offline.
// This replaces its service worker on returning players' devices, then removes itself.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith("code-")) await caches.delete(key);
    await self.registration.unregister();
  })());
});
