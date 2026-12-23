// 단평GO Service Worker — 공개 화면 네트워크 우선 캐시
// v2: 교사·관리자 화면을 저장하던 v1 캐시는 activate 때 통째로 지워진다
const CACHE = "danpyeong-v2";
const SHELL = ["/play", "/icons/icon-192.png", "/icons/icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// 로그인이 필요하거나 개인 정보가 보일 수 있는 화면은 기기에 남기지 않는다 (여럿이 쓰는 태블릿 대비)
const PRIVATE = /^\/(api|teacher|admin|sign-in|sign-up)(\/|$)|^\/play\/./;

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;

  const url = new URL(e.request.url);

  // 다른 사이트(로그인 서버 등)와 비공개 화면은 브라우저에 그대로 맡긴다 (저장하지 않음)
  if (url.origin !== self.location.origin || PRIVATE.test(url.pathname)) return;

  // 그 외: 네트워크 우선, 실패 시 캐시 폴백
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        // 오류 화면이나 로그인 화면으로 넘어간 응답은 저장하지 않는다
        if (res.ok && !res.redirected) {
          const clone = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
