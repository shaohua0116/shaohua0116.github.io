---
layout: null
---
// Cache only content-addressed previews. HTML and other site assets stay on the network.
const cacheName = 'profile-previews-v1';
const assets = new Set([
{% for item in site.data.previews %}  {{ item[1].webp | jsonify }},{% if item[1].mp4 %} {{ item[1].mp4 | jsonify }},{% endif %}
{% endfor %}]);

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    for (const key of await cache.keys()) {
      if (!assets.has(new URL(key.url).pathname)) await cache.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin ||
      url.search || !assets.has(url.pathname)) return;
  event.respondWith(preview(req).catch(() => fetch(req)));
});

async function preview(req) {
  const range = req.headers.get('range');
  const match = range && /^bytes=(\d+)-(\d*)$/i.exec(range);
  if (range && !match) return fetch(req);
  const cache = await caches.open(cacheName);
  let full = await cache.match(req.url);
  if (!full) {
    // Cache Storage accepts complete responses only, not HTTP 206.
    full = await fetch(req.url, { cache: 'force-cache' });
    if (full.status !== 200) return full;
    await cache.put(req.url, full.clone()).catch(() => {});
  }
  if (!match) return full;
  const blob = await full.blob();
  const start = Number(match[1]);
  const end = Math.min(match[2] ? Number(match[2]) : blob.size - 1, blob.size - 1);
  if (start > end) return new Response(null, {
    status: 416, headers: { 'Content-Range': 'bytes */' + blob.size }
  });
  return new Response(blob.slice(start, end + 1, blob.type), {
    status: 206,
    headers: {
      'Accept-Ranges': 'bytes',
      'Content-Type': blob.type,
      'Content-Length': String(end - start + 1),
      'Content-Range': 'bytes ' + start + '-' + end + '/' + blob.size
    }
  });
}
