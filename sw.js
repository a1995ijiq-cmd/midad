// مداد — يشتغل بدون إنترنت بعد أول فتح
const CACHE = 'midad-v293';
const AV = '293'; // نسخة app.js و app.css — لازم تطابق index.html
// كاش دائم ما ينمسح ويه التحديثات: الخطوط ومكتبات عرض PDF وإنشائه وملفات التطبيق الثابتة
const KEEP = 'midad-keep-1';
const CORE = ['./', './index.html', './app.css?v=' + AV, './app.js?v=' + AV, './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png', './fonts/ph.css', './daily.json', './fonts/ekalem.woff', './fonts/Phosphor.woff', './fonts/Phosphor-Bold.woff', './fonts/Phosphor-Fill.woff', './fonts/Phosphor-Duotone.woff'];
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

// لما تنزل نسخة جديدة من الصفحة بالخلفية، نجيب ملفاتها ويّاها حتى الفتحة الجاية تكون كاملة وسريعة
function prefetchAssets(html) {
  const urls = [...html.matchAll(/(?:src|href)="(app\.(?:js|css)\?v=\d+)"/g)].map(m => new URL(m[1], self.registration.scope).href);
  return caches.open(CACHE).then(c => Promise.all(urls.map(u => c.match(u).then(hit => hit || fetch(u).then(r => r.ok && c.put(u, r)).catch(() => { })))));
}
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
  // الخطوط والمكتبات الخارجية: من الكاش الدائم أولاً
  if (CDN.test(url.host)) {
    e.respondWith(fromKeep(e.request).then(r => r || fetch(e.request).then(res => putKeep(e.request, res))));
    return;
  }
  if (url.origin !== location.origin || url.pathname.startsWith('/api/') || /^\/(privacy|about)(\.html)?$/.test(url.pathname)) return;
  // الملفات الثابتة (خطوط، أيقونات، صور): من الكاش الدائم أولاً
  if (STATIC.test(url.pathname)) {
    e.respondWith(fromKeep(e.request).then(r => r || caches.match(e.request)).then(r => r || fetch(e.request).then(res => putKeep(e.request, res))));
    return;
  }
  // ملفات التطبيق المرقّمة: نفس النسخة اللي طلبتها الصفحة بالضبط حتى ما يختلط قديم ويه جديد
  if (/^\/app\.(js|css)$/.test(url.pathname)) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); } return res; }).catch(() => caches.match(e.request, { ignoreSearch: true }))));
    return;
  }
  // صفحة التطبيق: تنفتح فوراً من الكاش، وبنفس الوقت نجيب النسخة الجديدة بالخلفية للفتحة الجاية
  const net = fetch(e.request).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); if (e.request.mode === 'navigate') res.clone().text().then(h => prefetchAssets(h)).catch(() => { }); } return res; });
  e.waitUntil(net.then(() => { }, () => { }));
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./index.html') : null)).then(r => r || timed(net, 8000)).catch(() => caches.match('./index.html')));
});

// تذكير القراءة اليومي: الإشعار يوصل بدون محتوى، والنص هنا
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {} } catch (x) { }
  e.waitUntil(self.registration.showNotification(d.title || 'وقت القراءة 📖', { body: d.body || 'خمس دقايق قراءة اليوم تكفي حتى تحافظ على سلسلتك', icon: './icons/icon-192.png', badge: './icons/icon-192.png', tag: 'midad-daily', lang: 'ar', dir: 'rtl', data: { url: './' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => { for (const c of cs) { if ('focus' in c) return c.focus() } return self.clients.openWindow((e.notification.data && e.notification.data.url) || './') }));
});
