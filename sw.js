// 앱 파일을 수정해서 다시 올릴 때는 아래 숫자를 올려야 휴대폰에 반영됩니다.
const PREFIX = "bible-reading-2027-";
const CACHE = PREFIX + "v13";
const FILES = ["./", "index.html", "bible.js", "audio-times.js", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(FILES.map(f => new Request(f, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  // 성우 음성은 저장하지 않고 인터넷에서 바로 재생
  if (!event.request.url.startsWith(self.registration.scope) || event.request.url.includes("/audio/")) return;
  event.respondWith(
    caches.open(CACHE)
      .then(cache => cache.match(event.request, { ignoreSearch: true }))
      .then(hit => hit || fetch(event.request))
  );
});
