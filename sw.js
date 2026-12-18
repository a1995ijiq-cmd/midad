// مداد — يشتغل بدون إنترنت بعد أول فتح
const CACHE = 'midad-v238';
// كاش دائم ما ينمسح ويه التحديثات: الخطوط ومكتبات عرض PDF وإنشائه وملفات التطبيق الثابتة
const KEEP = 'midad-keep-1';
const CORE = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png', './fonts/ph.css', './daily.json', './fonts/ekalem.woff', './fonts/Phosphor.woff', './fonts/Phosphor-Bold.woff', './fonts/Phosphor-Fill.woff', './fonts/Phosphor-Duotone.woff'];
// قارئ PDF لازم يكون موجود حتى تنفتح الكتب المحمّلة بدون نت
const LIBS = ['https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'];
const CDN = /fonts\.googleapis\.com|fonts\.gstatic\.com|unpkg\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net/;
const STATIC = /^\/(fonts|icons|mf)\/|\.(woff2?|ttf|otf|png|jpg|jpeg|webp|svg)$|^\/nahj\.json$/;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() =>
    // المكتبات بأفضل جهد: إذا فشلت ما توقف التثبيت
    caches.open(KEEP).then(k => Promise.all(LIBS.map(u => k.match(u).then(hit => hit || fetch(u, { mode: 'cors' }).then(r => r.ok && k.put(u, r)).catch(() => {}))))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== KEEP).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const fromKeep = req => caches.open(KEEP).then(k => k.match(req, { ignoreVary: true }));
const putKeep = (req, res) => { if (res && (res.ok || res.type === 'opaque')) { const c = res.clone(); caches.open(KEEP).then(k => k.put(req, c)); } return res; };
// الشبكة بمهلة قصيرة: إذا النت ضعيف أو مقطوع نفتح من الكاش بسرعة بدل ما يعلگ
const timed = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
  // الخطوط والمكتبات الخارجية: من الكاش الدائم أولاً
  if (CDN.test(url.host)) {
    e.respondWith(fromKeep(e.request).then(r => r || fetch(e.request).then(res => putKeep(e.request, res))));
    return;
  }
  if (url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  // الملفات الثابتة (خطوط، أيقونات، صور): من الكاش الدائم أولاً
  if (STATIC.test(url.pathname)) {
    e.respondWith(fromKeep(e.request).then(r => r || caches.match(e.request)).then(r => r || fetch(e.request).then(res => putKeep(e.request, res))));
    return;
  }
  // صفحة التطبيق: تنفتح فوراً من الكاش، وبنفس الوقت نجيب النسخة الجديدة بالخلفية للفتحة الجاية
  const net = fetch(e.request).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return res; });
  e.waitUntil(net.then(() => { }, () => { }));
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./index.html') : null)).then(r => r || timed(net, 8000)).catch(() => caches.match('./index.html')));
});
