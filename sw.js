/* 우리 가족 보드 — 서비스 워커
   · 앱 껍데기(index.html, manifest, 아이콘)는 캐시해 두고 오프라인에서도 연다.
   · 영어 미리듣기 MP3(audio/*.mp3)는 처음 받을 때 복사해 두어, 전에 들은 문장은
     오프라인에서도 재생된다. <audio> 는 Range 요청을 보내므로 Range 없는 요청으로
     받아 통짜로 캐시한다 (206 부분 응답은 Cache API 에 넣을 수 없다).
     지문 단어 발음(audio/words/<slug>.mp3)도 같은 규칙이고, 그 목록(audio/words/index.json)과
     문장 미리듣기 목록(audio/sentences.json — 새 날짜가 늘어난다)은
     네트워크를 먼저 보고(오프라인이면 캐시) 쓴다.
   · Firebase Realtime Database 요청(/rooms/... 또는 다른 오리진)은 손대지 않고
     네트워크로 그대로 통과시킨다. (실시간 구독 EventSource 포함)
*/
'use strict';

const VERSION = 'family-board-v15';
const SHELL_CACHE = VERSION + '-shell';
const RUNTIME_CACHE = VERSION + '-runtime';

const SHELL_FILES = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL_FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== SHELL_CACHE && k !== RUNTIME_CACHE).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

function isApiRequest(url) {
  if (url.origin !== self.location.origin) return true;      // Firebase 등 바깥 API
  if (url.pathname.indexOf('/rooms/') !== -1) return true;    // 같은 오리진 에뮬레이터
  return false;
}

async function networkFirst(request) {
  try {
    const res = await fetch(request);
    if (res && res.ok) {
      const cache = await caches.open(SHELL_CACHE);
      cache.put('./index.html', res.clone());
    }
    return res;
  } catch (err) {
    const cached = await caches.match('./index.html');
    if (cached) return cached;
    return new Response('오프라인 상태예요. 연결되면 다시 열어 주세요.', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  }
}

async function cacheFirst(request) {
  const hit = await caches.match(request);
  if (hit) return hit;
  try {
    const res = await fetch(request);
    if (res && res.ok) {
      const cache = await caches.open(RUNTIME_CACHE);
      cache.put(request, res.clone());
    }
    return res;
  } catch (err) {
    const shell = await caches.match(request, { ignoreSearch: true });
    if (shell) return shell;
    throw err;
  }
}

function isAudioFile(url) {
  return /\/audio\/[^?]+\.mp3$/.test(url.pathname);      /* audio/*.mp3, audio/words/*.mp3 */
}

function isWordIndex(url) {
  return /\/audio\/words\/index\.json$/.test(url.pathname);
}

function isSentenceIndex(url) {
  return /\/audio\/sentences\.json$/.test(url.pathname);
}

/* 목록 JSON(단어 발음 index.json · 문장 미리듣기 sentences.json) — 배포 때 날짜·단어가 늘어나므로
   네트워크를 먼저 본다 */
async function indexFirst(request) {
  const key = new Request(request.url, { credentials: 'same-origin' });
  try {
    const res = await fetch(key);
    if (res && res.ok) {
      const cache = await caches.open(RUNTIME_CACHE);
      cache.put(key, res.clone());
    }
    return res;
  } catch (err) {
    const hit = await caches.match(key);
    if (hit) return hit;
    throw err;
  }
}

/* 미리듣기 MP3 — 한 번 받으면 캐시에서 바로 재생 (오프라인 포함) */
async function audioFirst(request) {
  const key = new Request(request.url, { credentials: 'same-origin' });
  const hit = await caches.match(key);
  if (hit) return hit;
  try {
    const res = await fetch(key);
    if (res && res.ok && res.status === 200) {
      const cache = await caches.open(RUNTIME_CACHE);
      cache.put(key, res.clone());
    }
    return res;
  } catch (err) {
    const cached = await caches.match(key);
    if (cached) return cached;
    throw err;
  }
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;                       // 쓰기는 네트워크로

  let url;
  try {
    url = new URL(request.url);
  } catch (err) {
    return;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
  if (isApiRequest(url)) return;                              // API 는 그대로 통과

  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request));
    return;
  }
  if (isWordIndex(url) || isSentenceIndex(url)) {
    event.respondWith(indexFirst(request));
    return;
  }
  if (isAudioFile(url)) {
    event.respondWith(audioFirst(request));
    return;
  }
  event.respondWith(cacheFirst(request));
});
