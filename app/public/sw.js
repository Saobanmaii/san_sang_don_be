const CACHE_NAME = 'pino-care-v5';
const OFFLINE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/images/logo.png',
  '/images/app/baloom/baloom-baby-check.png',
  '/images/app/baloom/baloom-hero-family.png',
  '/images/app/baloom/baloom-pregnant-mom.png',
  '/images/app/baloom/baloom-sleeping-baby.png',
  '/images/app/baloom/baby-tummy-bicycle.png',
  '/images/app/baloom/cry-check-6cards.png',
  '/images/app/baloom/emg-burn-cool.png',
  '/images/app/baloom/emg-heimlich-toddler.png',
  '/images/app/baloom/emg-nosebleed.png',
  '/images/app/baloom/food-preg-plate.png',
  '/images/app/baloom/food-preg-safety.png',
  '/images/app/baloom/item-crib-safe.png',
  '/images/app/baloom/item-diaper-nb.png',
  '/images/app/baloom/item-no-buy-pillow.png',
  '/images/app/baloom/item-swaddle-towel.png',
  '/images/app/baloom/item-thermometer.png',
  '/images/app/baloom/parent-calm-pause.png',
  '/images/app/baloom/preg-redflag-drill.png',
  '/images/app/baloom/step-choking-1-prone.png',
  '/images/app/baloom/step-choking-2-backblow.png',
  '/images/app/baloom/step-choking-3-supine.png',
  '/images/app/baloom/step-choking-4-chest.png',
  '/images/app/baloom/step-food-cut-guide.png',
  '/images/app/baloom/step-seizure-recovery.png',
  '/images/app/baloom/sym-fever.png',
  '/images/app/baloom/sym-rash.png',
  '/images/app/baloom/sym-spitup.png',
  '/images/app/baloom/sym-wheeze.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(OFFLINE_ASSETS).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Chỉ cache các API kiến thức công khai (tuyệt đối không cache /api/auth/me hoặc /api/me/* riêng tư)
  const PUBLIC_API_PREFIXES = [
    '/api/emergency-guides',
    '/api/milestones',
    '/api/poses-3d',
    '/api/crying-guide',
    '/api/normality-check',
    '/api/qa/suggestions',
  ];
  if (url.pathname.startsWith('/api/')) {
    const isPublicApi = PUBLIC_API_PREFIXES.some((p) => url.pathname.startsWith(p));
    if (!isPublicApi) return;
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(request, clone));
          }
          return res;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  // Điều hướng SPA: Network-first, mất mạng trả về index.html đã cache
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put('/index.html', clone));
          }
          return res;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  // Tài nguyên tĩnh (JS/CSS bundle, ảnh Baloom, model 3D): Cache-first + lưu dần vào cache
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((res) => {
        if (
          res.ok &&
          (url.pathname.startsWith('/assets/') ||
            url.pathname.startsWith('/images/') ||
            url.pathname.startsWith('/models/'))
        ) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(request, clone));
        }
        return res;
      });
    })
  );
});
