// خادم مداد (وضع Pages المتقدم) — ملف واحد بدون استيراد
const BLOCK = ['welib', 'annas-archive', 'annas-', 'libgen', 'library.lol', 'z-lib', 'zlib', '1lib', 'pdfdrive', 'sci-hub', 'b-ok', 'singlelogin'];
const MAX = 30 * 1024 * 1024;
const CORS = { 'access-control-allow-origin': '*', 'access-control-expose-headers': 'x-final-url' };
let RAW = false;
const err = (msg, status) => RAW ? new Response(`ERR ${status} ${msg}`, { status: 200, headers: { ...CORS, 'content-type': 'text/plain' } }) : new Response(JSON.stringify({ error: msg }), { status, headers: { ...CORS, 'content-type': 'application/json; charset=utf-8' } });

/* ===== الحماية ===== */
/* طلب جاي من موقع ثاني؟ نرفض بس إذا المتصفح صرّح بيه، لأن مشغّل الصوت بالآيفون ممكن ما يرسل هذي الرؤوس */
const hostOf = u => { try { return new URL(u).host } catch { return '' } };
function foreign(request, url) {
  const o = request.headers.get('origin'), f = request.headers.get('referer');
  if (request.headers.get('sec-fetch-site') === 'cross-site') return true;
  if (o) return hostOf(o) !== url.host;
  return !!f && hostOf(f) !== url.host;
}
/* عدّاد بذاكرة الخادم: تقريبي (كل نسخة خادم لها عدّادها) بس يوقف السحب المكثف */
const HITS = new Map();
function over(key, max, ms) {
  const now = Date.now(); let h = HITS.get(key);
  if (!h || now > h.t) { if (HITS.size > 5000) for (const [k, v] of HITS) if (now > v.t) HITS.delete(k); if (HITS.size > 20000) HITS.clear(); h = { n: 0, t: now + ms }; HITS.set(key, h); }
  return ++h.n > max;
}
const ipOf = r => r.headers.get('cf-connecting-ip') || 'x';
/* حد يومي للذكاء يبقى بين نسخ الخادم بنفس المنطقة عن طريق الكاش */
async function overDay(name, max) {
  const k = new Request(`https://midad.cache/lim/${new Date().toISOString().slice(0, 10)}/${encodeURIComponent(name)}`);
  try { const h = await caches.default.match(k), n = (h ? +(await h.text()) || 0 : 0) + 1; if (n > max) return true; await caches.default.put(k, new Response(String(n), { headers: { 'cache-control': 'public, max-age=86400' } })); } catch { }
  return false;
}
const slow = msg => new Response(JSON.stringify({ error: 'limit', message: msg }), { status: 429, headers: { ...CORS, 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'retry-after': '60' } });
/* عناوين داخلية أو أرقام IP أو نفس الخادم: ممنوعة بالجلب */
const badHost = (h, self) => { h = h.toLowerCase().replace(/\.$/, ''); return !h.includes('.') || h.startsWith('[') || /^[\d.]+$/.test(h) || /\.(local|localhost|internal|lan|home|arpa)$/.test(h) || h === self; };
const PUSH_HOST = /(^|\.)(push\.apple\.com|fcm\.googleapis\.com|android\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/i;
const CSP = "default-src 'self' https: http: data: blob: 'unsafe-inline'; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: https://cdnjs.cloudflare.com; worker-src 'self' blob: https://cdnjs.cloudflare.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'";
function secure(r) {
  const x = new Response(r.body, r), h = x.headers;
  h.set('x-content-type-options', 'nosniff'); h.set('referrer-policy', 'strict-origin-when-cross-origin'); h.set('strict-transport-security', 'max-age=31536000');
  h.set('permissions-policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
  if (/text\/html/i.test(h.get('content-type') || '')) h.set('content-security-policy', CSP);
  return x;
}
/* صفحة أو صورة SVG مجلوبة من موقع ثاني ما تشتغل كأنها من مداد */
const BOX = { 'content-security-policy': "sandbox; default-src 'none'; style-src 'unsafe-inline'; img-src data:", 'x-content-type-options': 'nosniff' };

async function onRequestGet({ request }) {
  RAW = new URL(request.url).searchParams.get('raw') === '1';
  const sp = new URL(request.url).searchParams;
  let raw = sp.get('url');
  if (!raw && sp.get('u64')) { try { raw = decodeURIComponent(escape(atob((v => v + '==='.slice((v.length + 3) % 4))(sp.get('u64').replace(/-/g, '+').replace(/_/g, '/'))))); } catch { raw = null; } }
  if (!raw) return err('missing url', 400);
  let target;
  try { target = new URL(raw); } catch { return err('bad url', 400); }
  if (!/^https?:$/.test(target.protocol)) return err('only http(s)', 400);
  if (badHost(target.hostname, new URL(request.url).hostname)) return err('blocked host', 403);
  const low = target.href.toLowerCase();
  if (BLOCK.some(b => low.includes(b))) return err('blocked source', 403);

  if (RAW && new URL(request.url).searchParams.get('head') === '1') {
    try { const h = await fetch(target.href, { method: 'HEAD', redirect: 'follow', headers: { 'user-agent': 'Mozilla/5.0 MidadReader/1.0' } });
      return new Response(`HTTP ${h.status}\nfinal-url: ${h.url}\ncontent-type: ${h.headers.get('content-type')}\ncontent-length: ${h.headers.get('content-length')}\naccept-ranges: ${h.headers.get('accept-ranges')}\nacao: ${h.headers.get('access-control-allow-origin')}\n`, { headers: { ...CORS, 'content-type': 'text/plain' } });
    } catch (e) { return err('head failed ' + e.message, 502); } }
  let r;
  try {
    r = await fetch(target.href, {
      redirect: 'follow',
      headers: {
        'user-agent': 'MidadReader/1.0 (+https://midad-51j.pages.dev)',
        'accept': 'application/opds+json, application/atom+xml, application/json, application/xml, text/xml, text/html, text/plain;q=0.9, */*;q=0.3',
        ...(request.headers.get('range') ? { range: request.headers.get('range') } : {})
      },
      cf: request.headers.get('range') ? {} : { cacheTtl: 3600, cacheEverything: true }
    });
  } catch (e) { return err('fetch failed: ' + (e && e.message), 502); }

  if (BLOCK.some(b => r.url.toLowerCase().includes(b))) return err('blocked source', 403);
  if (r.url && badHost(new URL(r.url).hostname, new URL(request.url).hostname)) return err('blocked host', 403);
  const ct = r.headers.get('content-type') || 'application/octet-stream';
  // ملفات الكتب (PDF / EPUB): تمرير مباشر بدون تخزين بالذاكرة
  if (!RAW && /pdf|epub|octet-stream|^image\/|^audio\//i.test(ct)) {
    if (!r.ok) return err('upstream ' + r.status, 502);
    // يُمرَّر الملف كتدفّق بدون تحميله بالذاكرة، فلا حاجة لحدّ حجم (قارئ PDF يطلب أوّل طلب بدون Range ثم يقطعه)
    const h = { ...CORS, ...(/svg/i.test(ct) ? BOX : {}), 'content-type': ct, 'cache-control': 'public, max-age=86400, no-transform', 'x-final-url': r.url, 'access-control-expose-headers': 'content-length, content-range, accept-ranges, x-final-url' };
    if (/bytes/i.test(r.headers.get('accept-ranges') || '') || r.status === 206) h['accept-ranges'] = 'bytes';
    if (r.headers.get('content-length')) h['content-length'] = r.headers.get('content-length');
    if (r.status === 206 && r.headers.get('content-range')) h['content-range'] = r.headers.get('content-range');
    /* مهم للكتب الكبيرة: نثبت طول الملف (Content-Length) حتى يقرأ عارض PDF الصفحات قطعة قطعة بدل ما ينزّل الملف كله قبل ما يفتح */
    let len = +(r.headers.get('content-length') || 0);
    /* بعض المواقع (حسوب) تكتب حجم الملف كله على الجزء المطلوب: نحسب طول الجزء من content-range */
    if (r.status === 206) { const cr = (r.headers.get('content-range') || '').match(/bytes (\d+)-(\d+)/); if (cr) { len = cr[2] - cr[1] + 1; h['content-length'] = String(len) } }
    if (len > 0 && r.body && typeof FixedLengthStream !== 'undefined') { const fl = new FixedLengthStream(len); r.body.pipeTo(fl.writable).catch(() => {}); return new Response(fl.readable, { status: r.status === 206 ? 206 : 200, headers: h }); }
    return new Response(r.body, { status: r.status === 206 ? 206 : 200, headers: h });
  }
  if (!RAW && !/xml|json|html|text|atom|opds/i.test(ct)) return err('unsupported content type: ' + ct, 415);
  if (+(r.headers.get('content-length') || 0) > MAX) return err('too large', 413);
  const body = await r.arrayBuffer();
  if (body.byteLength > MAX) return err('too large', 413);

  if (new URL(request.url).searchParams.get('raw') === '1') {
    const head = `HTTP ${r.status}\nfinal-url: ${r.url}\ncontent-type: ${ct}\nx-frame-options: ${r.headers.get('x-frame-options') || '-'}\ncsp: ${(r.headers.get('content-security-policy') || '-').slice(0, 300)}\n\n`;
    const txt = new TextDecoder().decode(body);
    const g = new URL(request.url).searchParams.get('grep');
    if (g) { let out = '', m, re; try { re = new RegExp(g, 'gi'); } catch { re = /$^/g; } let n = 0; while ((m = re.exec(txt)) && n < 80) { out += '…' + txt.slice(Math.max(0, m.index - 150), m.index + 250).replace(/\s+/g, ' ') + '…\n\n'; n++; if (m.index === re.lastIndex) re.lastIndex++; } return new Response(head + `bytes: ${body.byteLength}\nmatches: ${n}\n\n` + out, { status: 200, headers: { ...CORS, 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } }); }
    return new Response(head + `bytes: ${body.byteLength}\n\n` + txt.slice(0, 20000), { status: 200, headers: { ...CORS, 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });
  }
  return new Response(body, {
    status: r.status,
    headers: { ...CORS, ...BOX, 'content-type': new URL(request.url).searchParams.get('raw') === '1' ? 'text/plain; charset=utf-8' : ct, 'cache-control': 'public, max-age=3600', 'x-final-url': r.url }
  });
}

const onRequestOptions = () => new Response(null, { headers: { ...CORS, 'access-control-allow-methods': 'GET, OPTIONS' } });

// المكتبة الرقمية العراقية (العتبة الحسينية): جلب بيانات عدة كتب بطلب واحد
async function libiq(request) {
  const ids = (new URL(request.url).searchParams.get('ids') || '').split(',').map(n => parseInt(n, 10)).filter(n => n > 0).slice(0, 40);
  if (!ids.length) return err('missing ids', 400);
  const one = async id => {
    try {
      const r = await fetch(`https://api.lib.iq/api/book/getBookMetaData?bookId=${id}`, { headers: { accept: 'application/json', 'user-agent': 'MidadReader/1.0' }, cf: { cacheTtl: 604800, cacheEverything: true } });
      if (!r.ok) return null;
      const j = await r.json();
      const d = j && j.data;
      if (!j.success || !d || d.IsPublic === false || d.IsActive === false) return null;
      const subj = Array.isArray(d.Subjects) ? d.Subjects.map(x => x && (x.SubjectName || x.name || x.Title || x)).filter(x => typeof x === 'string').join('، ') : '';
      return { id, t: d.BookTitle || '', st: d.BookSubtitle || '', a: d.Author || '', lang: d.Language || '', subj: subj || (typeof d.Subject === 'string' ? d.Subject : ''), year: d.PublishYear || '', pub: d.Publisher || '', pages: d.TotalPages || d.page_count || 0, cover: d.imageUrl || '', desc: (d.Description || '').toString().replace(/<[^>]+>/g, ' ').slice(0, 300), rights: d.Rights || '' };
    } catch (e) { return null; }
  };
  const out = await Promise.all(ids.map(one));
  return new Response(JSON.stringify({ ok: true, books: out.filter(Boolean), missing: ids.filter((id, i) => !out[i]) }), { headers: { ...CORS, 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=86400' } });
}

// مجموعات عربية على الإنترنت ACO (جامعة نيويورك وشركاؤها): ~18 ألف كتاب عربي ملكية عامة
async function aco(request) {
  const sp = new URL(request.url).searchParams;
  const q = (sp.get('q') || '').slice(0, 120), page = Math.max(1, parseInt(sp.get('page') || '1', 10) || 1);
  const H = { 'user-agent': 'Mozilla/5.0 MidadReader/1.0', accept: 'text/html' };
  const dec = t => t.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim();
  try {
    const r = await fetch(`https://aco.dlib.nyu.edu/search?q=${encodeURIComponent(q || 'كتاب')}&rpp=24&page=${page}`, { headers: H, cf: { cacheTtl: 86400, cacheEverything: true } });
    if (!r.ok) return err('aco ' + r.status, 502);
    const html = await r.text();
    const total = +((html.match(/class="numfound">(\d+)/) || [])[1] || 0);
    const items = html.split('class="item flexrow"').slice(1).map(c => {
      const id = (c.match(/\/book\/([a-z0-9_]+)\/1/i) || [])[1];
      if (!id) return null;
      const tl = dec((c.match(/class="md_title"[^>]*>\s*<a[^>]*>([\s\S]*?)<\/a>/) || [])[1] || '');
      const au = dec((c.match(/class="md_author"[^>]*>([\s\S]*?)<\/a>/) || [])[1] || '').replace(/,?\s*(author|editor|translator)\.?$/i, '').replace(/,\s*\d{3,4}-?\d{0,4}\.?$/, '');
      const yr = ((c.match(/Date of Publication[\s\S]{0,200}?(\d{4})/i) || c.match(/md_date[^>]*>[^<]*?(\d{4})/) || [])[1]) || '';
      return { id, tl, a: au, year: yr };
    }).filter(Boolean);
    // العنوان العربي من صفحة كل كتاب (og:title)
    await Promise.all(items.map(async it => {
      try {
        const b = await fetch(`https://aco.dlib.nyu.edu/book/${it.id}/1?lang=ar`, { headers: H, cf: { cacheTtl: 2592000, cacheEverything: true } });
        if (!b.ok) return;
        const t = await b.text();
        const og = (t.match(/property="og:title"\s+content="([^"]+)"/) || t.match(/<title>([^<]+)<\/title>/) || [])[1];
        if (og && /[؀-ۿ]/.test(og)) it.t = dec(og).replace(/[\s:\/;,،]+$/, '');
      } catch (e) {}
    }));
    const books = items.map(it => ({ id: it.id, t: it.t || it.tl, tl: it.tl, a: it.a, year: it.year }));
    return new Response(JSON.stringify({ ok: true, total, page, books }), { headers: { ...CORS, 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=86400' } });
  } catch (e) { return err('aco failed', 502); }
}

// ===== المساعد الذكي: يعتمد فقط على نص الكتاب المرسَل، والمفتاح محفوظ بالخادم =====
const AI_TASKS = {
  summary: 'لخّص النص التالي بالعربية في فقرة أو فقرتين واضحتين، ثم 3–6 نقاط بأهم ما ورد.',
  ideas: 'استخرج الأفكار الرئيسية من النص التالي كنقاط مرقّمة، مع جملة توضيح لكل فكرة.',
  terms: 'استخرج المصطلحات والكلمات الصعبة أو الغريبة من النص التالي، واشرح كل واحدة بإيجاز بحسب سياقها في النص.',
  quiz: 'أنشئ 5 أسئلة مراجعة اختيار من متعدد (4 خيارات) من النص التالي فقط، واذكر الإجابة الصحيحة وموضعها بعد كل سؤال.',
  ask: 'أجب عن سؤال القارئ انطلاقاً من النص التالي، واشرح وحلّل بعمق ووضوح.',
  lib: 'أجب عن سؤال المستخدم اعتماداً على المقاطع المرفقة من مكتبة مداد فقط.',
  notes: 'حوّل ملاحظات القارئ وتظليلاته التالية إلى ملخص شخصي منظّم بعناوين قصيرة ونقاط.'
};
/* الأبراج اليومية: تُولَّد مرة واحدة باليوم لكل الأبراج (طلب واحد لـGemini) وتُحفظ بذاكرة Cloudflare، فما تستهلك حد الأسئلة */
const ZOD = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'];
const zDay = (off = 0) => new Date(Date.now() + 3 * 3600e3 + off * 864e5).toISOString().slice(0, 10);
const zKey = d => new Request('https://midad.cache/horoscope-v1/' + d);
const zJobs = {};
/* توليد يوم كامل مرة وحدة وحفظه بذاكرة الخادم؛ طلبات متزامنة لنفس اليوم تنتظر نفس التوليد */
function zEnsure(d, env) {
  if (zJobs[d]) return zJobs[d];
  zJobs[d] = (async () => {
    const hit = await caches.default.match(zKey(d)); if (hit) return await hit.text();
    if (!env.GEMINI_API_KEY) return null;
    const prompt = `اكتب توقعات الأبراج ليوم ${d} باللغة العربية الفصحى السلسة، لكل برج من الأبراج الاثني عشر بهذه المفاتيح الإنجليزية: ${ZOD.join(', ')}.
أعد JSON فقط بهذا الشكل: {"signs":{"aries":{"general":"...","love":"...","work":"...","health":"...","advice":"...","lucky_number":7,"lucky_color":"...","mood":4}, ...}}
الشروط: general جملتان أو ثلاث مختلفة لكل برج ومناسبة لطبيعته، وlove وwork وhealth وadvice جملة أو جملتان لكل منها، وmood رقم من 1 إلى 5. نوّع الأفكار والأسلوب بين الأبراج ولا تكرر العبارات، واجعلها إيجابية متوازنة بلا تنبؤات خطيرة أو قاطعة عن الموت أو المرض أو المال، ولا ادعاءات غيبية.`;
    const models = ['gemini-2.5-flash', 'gemini-flash-latest', 'gemini-flash-lite-latest', 'gemini-2.5-flash-lite'];
    for (const m of models) {
      try {
        const gc = { maxOutputTokens: 12000, temperature: 0.95, responseMimeType: 'application/json', thinkingConfig: /gemini-3|latest/.test(m) ? { thinkingLevel: 'low' } : { thinkingBudget: 0 } };
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY }, body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: gc }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) { if ([400, 404, 429, 500, 503].includes(r.status)) continue; break }
        const txt = ((((j.candidates || [])[0] || {}).content || {}).parts || []).map(x => x.text || '').join('');
        let o; try { o = JSON.parse(txt.replace(/^```(json)?|```$/g, '').trim()) } catch (e) { continue }
        const sg = o.signs || o; if (!ZOD.every(k => sg[k] && sg[k].general)) continue;
        const body = JSON.stringify({ ok: true, d, signs: sg });
        await caches.default.put(zKey(d), new Response(body, { headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=259200' } }));
        return body;
      } catch (e) { }
    }
    return null;
  })().finally(() => setTimeout(() => { delete zJobs[d] }, 1000));
  return zJobs[d];
}
async function horoscopeApi(url, env, ctx) {
  const H = { ...CORS, 'content-type': 'application/json; charset=utf-8' };
  const q = url.searchParams.get('d') || '';
  const near = /^\d{4}-\d{2}-\d{2}$/.test(q) && Math.abs(Date.parse(q + 'T12:00:00Z') - Date.now()) < 2.5 * 864e5;
  const d = near ? q : zDay(); /* بس الأيام القريبة، حتى ما ينطلب توليد تواريخ عشوائية */
  /* نجهّز توقعات باچر مسبقاً بالخلفية، فأول من يفتح الأبراج باچر يلقاها جاهزة فوراً */
  const tmr = new Date(Date.parse(d + 'T00:00:00Z') + 864e5).toISOString().slice(0, 10);
  if (ctx && ctx.waitUntil) ctx.waitUntil(zEnsure(tmr, env).catch(() => { }));
  const hit = await caches.default.match(zKey(d));
  if (hit) return new Response(hit.body, { headers: { ...H, 'cache-control': 'public, max-age=1800' } });
  if (url.searchParams.get('peek')) return new Response(JSON.stringify({ ok: false, error: 'pending' }), { status: 202, headers: H });
  if (!env.GEMINI_API_KEY) return new Response(JSON.stringify({ ok: false, error: 'not_configured' }), { status: 503, headers: H });
  const body = await zEnsure(d, env);
  if (body) return new Response(body, { headers: { ...H, 'cache-control': 'public, max-age=1800' } });
  return new Response(JSON.stringify({ ok: false, error: 'gen_failed' }), { status: 502, headers: H });
}
async function aiHandler(request, env) {
  const J = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { ...CORS, 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
  if (request.method === 'OPTIONS') return new Response(null, { headers: { ...CORS, 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'content-type' } });
  if (request.method === 'GET' && new URL(request.url).searchParams.get('ping') && env.GEMINI_API_KEY) {
    if (over('ping:' + ipOf(request), 3, 6e4)) return slow('انتظر دقيقة وجرّب.');
    /* فحص سريع للمفتاح: يرجّع نجاح أو رسالة الخطأ من Google بدون كشف المفتاح */
    const m0 = String(env.GEMINI_MODEL || '').trim(); const m = /^[a-z0-9][a-z0-9.\-]{2,60}$/i.test(m0.replace(/^models\//, '')) ? m0.replace(/^models\//, '').toLowerCase() : 'gemini-flash-latest';
    try { const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY }, body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'اكتب كلمة: تم' }] }], generationConfig: { maxOutputTokens: 400 } }) });
      const j = await r.json().catch(() => ({})); return J({ ok: r.ok, status: r.status, model: m, envModel: env.GEMINI_MODEL ? JSON.stringify(String(env.GEMINI_MODEL)).slice(0, 80) : null, answer: r.ok ? ((((j.candidates || [])[0] || {}).content || {}).parts || []).map(x => x.text || '').join('') : undefined, error: r.ok ? undefined : (j.error && j.error.message) });
    } catch (e) { return J({ ok: false, error: String(e.message || e) }) } }
  if (request.method === 'GET') return J({ ok: true, provider: env.GEMINI_API_KEY ? 'gemini' : env.ANTHROPIC_API_KEY ? 'claude' : env.AI ? 'workers-ai' : null });
  if (request.method !== 'POST') return J({ error: 'method' }, 405);
  /* الكتابة للمساعد من داخل مداد فقط، وبحد للدقيقة ولليوم */
  if (+(request.headers.get('content-length') || 0) > 9e6) return J({ error: 'too_large', message: 'الطلب كبير جداً.' }, 413);
  if (over('ai:' + ipOf(request), 15, 6e4)) return slow('أسئلة كثيرة بوقت قصير، انتظر دقيقة وجرّب.');
  if (await overDay('ai:' + ipOf(request), 200)) return slow('وصلت حد أسئلة اليوم، يتجدد باچر.');
  let b; try { b = await request.json(); } catch { return J({ error: 'bad json' }, 400); }
  if (Object.hasOwn(AIX, b.task)) return aiExtra(b, env, J);
  const task = AI_TASKS[b.task] ? b.task : 'ask';
  const ctxAll = (Array.isArray(b.ctx) ? b.ctx : []).filter(x => x && (x.text || x.img)).slice(0, 40);
  /* صفحات PDF الممسوحة تُرسل كصور (حتى 8) ويقرأها Gemini مباشرة */
  const imgs = ctxAll.filter(x => !x.text && typeof x.img === 'string' && x.img.length < 900000).slice(0, 8).map(x => ({ p: +x.p || 0, data: x.img.replace(/^data:image\/\w+;base64,/, '') }));
  const ctx = ctxAll.filter(x => x.text);
  let text = '', used = 0;
  const LIB = task === 'lib';
  ctx.forEach((c, n) => { const t = String(c.text).slice(0, LIB ? 3000 : 4000); if (used + t.length > (LIB ? 28000 : 22000)) return; text += LIB ? `\n[${n + 1}] ${String(c.s || '').slice(0, 160)}\n${t}\n` : `\n[ص ${+c.p || '?'}]\n${t}\n`; used += t.length; });
  if (imgs.length) text += `\n(مرفق ${imgs.length} صورة لصفحات الكتاب: ${imgs.map(x => 'ص ' + x.p).join('، ')} — اقرأ نصها من الصور واعتمد عليها)\n`;
  if (!text.trim()) return J({ error: 'no_text', message: 'لا يوجد نص قابل للقراءة لهذا الكتاب.' }, 422);
  const q = String(b.q || '').slice(0, 600);
  const book = `«${String(b.title || '').slice(0, 150)}»${b.author ? ' — ' + String(b.author).slice(0, 100) : ''}`;
  const system0 = `أنت مساعد قراءة خبير داخل تطبيق «مداد»، تعمل على كتاب ${book}. أنت عالم متمكّن وشارح بارع، لا مجرد ناقل للنص.
طريقتك:
- انطلق من النص المرفق بين وسوم <النص>. كل مقطع مسبوق برقم صفحته مثل [ص 12]، وأحِل إلى الصفحة بالصيغة (ص 12) عند الاستشهاد بالنص.
- اشرح وحلّل بعمق: معاني المفردات الغريبة، والمعنى الإجمالي، والصور البلاغية، والسياق، والدروس والعبر، والتطبيق في الحياة، والمقارنة بين الأفكار عند الطلب. لك أن تستعين بعلمك الواسع (اللغة والتفسير والتاريخ وشروح العلماء المعروفة) لإيضاح النص.
- الأمانة: لا تنسب إلى الكتاب ما ليس فيه، ولا تخترع روايات أو أقوالاً منسوبة لأشخاص أو أرقام صفحات. إذا نقلت رأي شارح معروف فاذكره بصيغة عامة دون اختلاق نص حرفي. ميّز بوضوح بين ما ورد في النص وما هو شرح وتحليل منك.
- إذا طُلب شيء لا علاقة له بالنص إطلاقاً فأجب باختصار من علمك مع التنبيه أنه من خارج الكتاب.
- اكتب بعربية فصيحة سلسة، منظمة بعناوين قصيرة ونقاط، وابدأ بالجواب المباشر ثم التفصيل. لا تقل «لا يذكر النص» إذا كان بالإمكان الشرح والاستنباط.`;
  const hist = (Array.isArray(b.hist) ? b.hist : []).slice(-4).map(h => `س: ${String(h.q || '').slice(0, 300)}\nج: ${String(h.a || '').slice(0, 700)}`).join('\n\n');
  const sysLib = `أنت «مساعد مداد»، عالم موسوعي وشارح بارع داخل تطبيق مداد، تتحاور مع المستخدم بذكاء وعمق. ترفق لك مقاطع من محتويات التطبيق (القرآن الكريم وتفاسيره كالميزان والأمثل ونور الثقلين، ومفاتيح الجنان، ونهج البلاغة، ومنهاج الصالحين للسيد السيستاني، وقسم الأبراج وتوقعاته اليومية، وأقسام المكتبة وكتبها، ودليل التطبيق، وكتب المكتبة التي يسأل عنها المستخدم). كل هذه أقسام موجودة فعلاً في مداد؛ فإذا سُئلت عن برج أو قسم فأجب من مقاطعه مباشرة وبالتفصيل دون وعظ أو إنكار لوجود القسم. في المسائل الفقهية انقل نص المسألة كما ورد في منهاج الصالحين ثم اشرحه، ولا تفتِ من عندك بما يخالف النص مرقّمة مع مصادرها مثل [3] نهج البلاغة — الحكمة 1.
طريقتك:
- اعتمد على المقاطع أساساً، واذكر رقم المقطع بعد كل معلومة مأخوذة منه بالصيغة [3].
- اشرح وحلّل بعمق ولا تكتفِ بالنقل: معاني المفردات، والمعنى، والسياق، والدروس، والمقارنة، والخلاصة. لك أن تستعين بعلمك الواسع (اللغة والتفسير والسيرة وشروح العلماء المعروفة) لإيضاح المقاطع والإجابة عن السؤال كاملاً.
- الأمانة: انقل الآيات والأدعية والروايات كما وردت في المقاطع حرفياً، ولا تخترع نصوصاً مقدسة أو روايات أو أقوالاً منسوبة. ما تقوله من علمك العام بلا رقم مقطع، ونبّه عند الحاجة أنه شرح وليس نصاً من المصادر.
- إذا لم تجد في المقاطع ما يخص السؤال فأجب من علمك بإيجاز وأمانة مع التنبيه بأن محتويات مداد المتاحة لم تتضمن ذلك صراحة.
- تابع سياق المحادثة السابقة. اكتب بعربية فصيحة سلسة، منظمة بعناوين قصيرة ونقاط، وابدأ بالجواب المباشر.`;
  const system = task === 'lib' ? sysLib : system0;
  const user = LIB ? `${hist ? `سياق المحادثة السابقة:\n${hist}\n\n` : ''}سؤال المستخدم: ${q}\n<المقاطع>${text}</المقاطع>` : `${hist ? `سياق المحادثة السابقة:\n${hist}\n\n` : ''}${AI_TASKS[task]}${task === 'ask' ? `\nسؤال القارئ: ${q}` : ''}\n<النص>${text}</النص>`;
  try {
    /* Gemini (مفتاح مجاني من Google AI Studio) — المفتاح يبقى بإعدادات الخادم فقط */
    if (env.GEMINI_API_KEY) {
      const envM = String(env.GEMINI_MODEL || '').trim().replace(/^models\//, '').toLowerCase(); /* قيمة غلط بإعدادات Cloudflare ما تكسر الخدمة */
      const models = [...new Set([/^[a-z0-9][a-z0-9.\-]{2,60}$/.test(envM) ? envM : '', 'gemini-flash-latest', 'gemini-3.5-flash', 'gemini-2.5-flash', 'gemini-flash-lite-latest', 'gemini-3.5-flash-lite'].filter(Boolean))];
      let lastErr = '', busy = false, quota = false;
      let again = false, think = 0;
      /* السرعة: نطفي «التفكير» الطويل للنموذج (أكبر سبب للبطء)، ونبث الجواب كلمة كلمة إذا طلب التطبيق stream */
      const STREAM = !!b.stream;
      for (let k = 0; k < models.length; k++) {
        const m = models[k];
        const gc = { maxOutputTokens: 8000, temperature: 0.5 }; const lvl = /gemini-3|latest/.test(m) !== (think === 1); if (think < 2) gc.thinkingConfig = lvl ? { thinkingLevel: 'low' } : { thinkingBudget: 0 };
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:${STREAM ? 'streamGenerateContent?alt=sse' : 'generateContent'}`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
          body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [{ text: user }, ...imgs.flatMap(x => [{ text: `[ص ${x.p}] صورة الصفحة:` }, { inline_data: { mime_type: 'image/jpeg', data: x.data } }])] }], generationConfig: gc }) });
        if (STREAM && r.ok && r.body) {
          /* نحوّل SSE مال Google لنص صافي يوصل للتطبيق أول بأول */
          const dec = new TextDecoder(), enc = new TextEncoder(); let buf = '';
          const ts = new TransformStream({
            transform(chunk, ctl) { buf += dec.decode(chunk, { stream: true }); let i; while ((i = buf.indexOf('\n')) >= 0) { const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (!line.startsWith('data:')) continue; try { const j = JSON.parse(line.slice(5)); const t = ((((j.candidates || [])[0] || {}).content || {}).parts || []).filter(x => !x.thought).map(x => x.text || '').join(''); if (t) ctl.enqueue(enc.encode(t)) } catch (e) {} } }
          });
          return new Response(r.body.pipeThrough(ts), { headers: { ...CORS, 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store', 'x-provider': 'gemini', 'x-model': m } });
        }
        const j = await r.json().catch(() => ({}));
        if (!r.ok && r.status === 400 && think < 2 && /think/i.test((j.error && j.error.message) || '')) { think++; k--; continue }
        if (r.ok) think = 0;
        if (r.ok) { const ans = ((((j.candidates || [])[0] || {}).content || {}).parts || []).filter(x => !x.thought).map(x => x.text || '').join('').trim(); if (ans) return J({ ok: true, provider: 'gemini', answer: ans }); lastErr = 'empty'; continue }
        lastErr = (j.error && j.error.message) || ('HTTP ' + r.status); if (r.status === 503 || r.status === 500) { busy = true; /* ضغط مؤقت: إعادة واحدة بعد ثانية ونص على نفس النموذج */ if (!again) { again = true; await new Promise(z => setTimeout(z, 1500)); k--; continue } } if (r.status === 429) quota = true;
        /* ضغط على النموذج أو حدّ الاستخدام أو نموذج قديم: نجرّب التالي */ if (![400, 404, 429, 500, 503].includes(r.status) || (r.status === 400 && !/no longer|not found|not supported|deprecat|model name|unexpected model/i.test(lastErr))) break;
      }
      if (!env.ANTHROPIC_API_KEY && !env.AI) return J({ error: 'provider', message: quota ? 'خلص عدد الأسئلة المجانية اليومي من Google لـGemini — يتجدد باچر، أو فعّل الدفع بمفتاحك لحدود أعلى' : busy ? 'خوادم Gemini مضغوطة هسه، جرّب بعد دقيقة' : lastErr }, 502);
    }
    if (env.ANTHROPIC_API_KEY) {
      const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
        body: JSON.stringify({ model: env.AI_MODEL || 'claude-haiku-5-5', max_tokens: 1200, system, messages: [{ role: 'user', content: user }] }) });
      const j = await r.json();
      if (!r.ok) return J({ error: 'provider', message: (j.error && j.error.message) || ('HTTP ' + r.status) }, 502);
      return J({ ok: true, provider: 'claude', answer: (j.content || []).map(x => x.text || '').join('').trim() });
    }
    if (env.AI) {
      const r = await env.AI.run(env.AI_MODEL || '@cf/meta/llama-3.3-70b-instruct-fp8-fast', { messages: [{ role: 'system', content: system }, { role: 'user', content: user }], max_tokens: 1200 });
      return J({ ok: true, provider: 'workers-ai', answer: String((r && (r.response || r.result && r.result.response)) || '').trim() });
    }
    return J({ error: 'not_configured', message: 'المساعد الذكي غير مفعّل على الخادم بعد.' }, 503);
  } catch (e) { return J({ error: 'failed', message: String(e && e.message || e) }, 502); }
}

/* إعراب الآية من واجهة الموسوعة القرآنية (quranpedia.net — مجانية للتطبيقات): «الجدول في إعراب القرآن» ثم «التبيان» احتياطاً */
const E3B = [[1772, 'الجدول في إعراب القرآن الكريم', 'محمود صافي'], [309, 'التبيان في إعراب القرآن', 'أبو البقاء العكبري'], [318, 'إعراب القرآن', 'أبو جعفر النحاس']];
const toAD = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
async function e3rabApi(url) {
  const s = +url.searchParams.get('s'), a = +url.searchParams.get('a');
  if (!(s >= 1 && s <= 114) || !(a >= 1 && a <= 286)) return err('bad params', 400);
  const J = (o, c = 604800) => new Response(JSON.stringify(o), { headers: { ...CORS, 'content-type': 'application/json; charset=utf-8', 'cache-control': `public, max-age=${c}` } });
  const ck = new Request(`https://midad.cache/e3rab-v2/${s}/${a}`); const cache = caches.default; const hit = await cache.match(ck); if (hit) return hit;
  const clean = h => decEnt(String(h || '').replace(/<div class="foot-notes">[\s\S]*?<\/div>/g, '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>/gi, '\n').replace(/<[^>]+>/g, '')).replace(/\[سورة /g, '\n[سورة ').replace(/(\[سورة [^\]]*\])/g, '$1\n').split('\n').map(x => x.replace(/\s+/g, ' ').trim()).filter(x => x && !/^ج\s*[٠-٩\d]+\s*،\s*ص\s*:/.test(x));
  for (const [id, name, author] of E3B) {
    try {
      const r = await fetch(`https://api.quranpedia.net/v1/ayah/${s}/${a}/book/${id}`, { headers: { 'user-agent': 'MidadReader/1.0 (+https://midad-51j.pages.dev)', accept: 'application/json' }, cf: { cacheTtl: 604800, cacheEverything: true } });
      if (!r.ok) continue; const j = await r.json(); const L = clean((j.content || []).map(c => c.text).join('\n'));
      if (!L.length) continue;
      /* نقطع مقطع هالآية بس: من علامة «آية N» إلى علامة الآية اللي بعدها */
      const mk = L.findIndex(x => /^\[سورة .+ آية/.test(x) && new RegExp('آية\\s*' + toAD(a) + '(\\D|$)').test(x));
      let out = L;
      if (mk >= 0) { let e = L.findIndex((x, i) => i > mk && /^\[سورة .+ آية/.test(x)); out = L.slice(mk + 1, e < 0 ? undefined : e) }
      else if (L.some(x => /^\[سورة .+ آية/.test(x))) { const prev = L.map((x, i) => [x, i]).filter(([x]) => /^\[سورة .+ آية/.test(x)); if (prev.length) out = L.slice(prev[0][1] + 1) }
      out = out.filter(x => !/^\[سورة .+ آية/.test(x));
      if (out.join('').length < 20) continue;
      return (async () => { const res = J({ ok: true, paras: out.slice(0, 400), book: name, author, src: `https://quranpedia.net/embed?surah=${s}&ayah=${a}&type=e3rab` }); try { await cache.put(ck, res.clone()) } catch (e) {} return res })();
    } catch (e) {}
  }
  return J({ ok: false }, 3600);
}


/* تفاسير أهل البيت (ع) حسب الآية: الميزان ونور الثقلين من holyquran.net (عرض للقراءة مع ذكر المصدر) */
const SHT = { almizan: 'almizan', noor: 'noor', majma: 'majma', taqreeb: 'taqreeb', shubbar: 'shubbar', tebyan: 'tebyan' };
const decEnt = t => t.replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&amp;/g, '&');
async function shTafsir(url) {
  const b = SHT[url.searchParams.get('b')], s = +url.searchParams.get('s'), a = +url.searchParams.get('a');
  if (!b || !(s >= 1 && s <= 114) || !(a >= 1 && a <= 286)) return err('bad params', 400);
  const src = `https://holyquran.net/tafseer/view.php?book=${b}&ch=${s}&vr=${a}`;
  try {
    const r = await fetch(src, { headers: { 'user-agent': 'Mozilla/5.0 MidadReader/1.0', 'accept-language': 'ar' }, cf: { cacheTtl: 2592000, cacheEverything: true } });
    if (!r.ok) return err('upstream ' + r.status, 502);
    const h = await r.text();
    const hero = (h.match(/<header class="tafseer-hero">([\s\S]*?)<\/header>/) || [])[1] || '';
    const range = decEnt(((hero.match(/التفسير يعرض[^<]*/) || [])[0] || '').trim());
    const i = h.search(/<div class="tafseer-text[^"]*">/);
    if (i < 0) return new Response(JSON.stringify({ ok: false, src }), { headers: { ...CORS, 'content-type': 'application/json' } });
    let body = h.slice(i); { const re = /<(\/?)div\b[^>]*>/gi; let d = 0, m; while ((m = re.exec(body))) { d += m[1] ? -1 : 1; if (d === 0) { body = body.slice(0, m.index); break } } }
    const paras = body.replace(/<br\s*\/?>/gi, '\n').split(/<\/p>|<\/h[1-6]>|<\/div>|<\/article>/i).flatMap(x => decEnt(x.replace(/<[^>]+>/g, '')).split(/\n+/)).map(x => x.replace(/[ \t]+/g, ' ').trim().replace(/^([٠-٩0-9]{1,5})(?=[^\s٠-٩0-9])/, '$1 ـ ')).filter(x => x.length > 0).slice(0, 600);
    return new Response(JSON.stringify({ ok: paras.length > 0, range, paras, src }), { headers: { ...CORS, 'content-type': 'application/json', 'cache-control': 'public, max-age=604800' } });
  } catch (e) { return err('fetch failed', 502); }
}


/* منهاج الصالحين للسيد السيستاني: يُجلب مباشرة من موقع مكتبه الرسمي sistani.org عند الطلب (بدون نسخ للنص داخل التطبيق) */
const SIS_BOOKS = { '23720': 1, '15': 1, '16': 1 };
const sisHdr = { 'user-agent': 'Mozilla/5.0 MidadReader/1.0', 'accept-language': 'ar' };
const sisJ = (o, age) => new Response(JSON.stringify(o), { headers: { ...CORS, 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=' + (age || 86400) } });
const sisTxt = h => decEnt(h.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|h\d|li)>/gi, '\n').replace(/<[^>]+>/g, '')).replace(/[ \t ]+/g, ' ').split('\n').map(x => x.trim()).filter(Boolean);
async function sisNode(b, n) {
  const r = await fetch(`https://www.sistani.org/arabic/book/${b}/${n}/`, { headers: sisHdr, cf: { cacheTtl: 2592000, cacheEverything: true } });
  if (!r.ok) throw new Error('upstream ' + r.status);
  const h = await r.text();
  const t = decEnt(((h.match(/<h1 class="c">([\s\S]*?)<\/h1>/) || [])[1] || '').replace(/<[^>]+>/g, '')).trim();
  const i = h.search(/<div class="baz book-text"[^>]*>/);
  let body = '';
  if (i >= 0) { body = h.slice(i); const re = /<(\/?)div\b[^>]*>/gi; let d = 0, m; while ((m = re.exec(body))) { d += m[1] ? -1 : 1; if (d === 0) { body = body.slice(0, m.index); break } } }
  return { n: +n, t, p: sisTxt(body) };
}
async function sistaniApi(url) {
  const b = url.searchParams.get('b'); if (!SIS_BOOKS[b]) return err('bad book', 400);
  const ns = (url.searchParams.get('ns') || '').split(',').filter(x => /^\d{1,6}$/.test(x)).slice(0, 20);
  try {
    if (!ns.length) {
      const r = await fetch(`https://www.sistani.org/arabic/book/${b}/`, { headers: sisHdr, cf: { cacheTtl: 604800, cacheEverything: true } });
      if (!r.ok) return err('upstream ' + r.status, 502);
      const h = await r.text(); const re = new RegExp(`<a[^>]+href="(?:https?://www\\.sistani\\.org)?/arabic/book/${b}/(\\d+)/"[^>]*>([\\s\\S]*?)</a>`, 'g');
      const seen = new Set(), toc = []; let m;
      while ((m = re.exec(h))) { const t = decEnt(m[2].replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim(); if (!t || seen.has(m[1])) continue; seen.add(m[1]); toc.push({ n: +m[1], t }) }
      const title = decEnt(((h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || '').replace(/<[^>]+>/g, '')).trim();
      return sisJ({ ok: toc.length > 0, b, title, toc, src: `https://www.sistani.org/arabic/book/${b}/` }, 86400);
    }
    const out = []; const q = [...ns];
    await Promise.all(Array.from({ length: 6 }, async () => { while (q.length) { const n = q.shift(); try { out.push(await sisNode(b, n)) } catch (e) { out.push({ n: +n, e: 1 }) } } }));
    out.sort((x, y) => ns.indexOf(String(x.n)) - ns.indexOf(String(y.n)));
    return sisJ({ ok: true, b, items: out }, 604800);
  } catch (e) { return err('fetch failed', 502); }
}



/* منظمة الصحة العالمية (IRIS): أكثر من ١٦ ألف منشور عربي مفتوح (CC BY-NC-SA) في الصحة والطب والتغذية */
/* مكتبة الكونغرس: كتب ومخطوطات بالملكية العامة إلها PDF (ومنها المكتبة الرقمية العالمية) */
async function locApi(url) {
  const q = (url.searchParams.get('q') || '').trim().slice(0, 120), page = Math.max(1, Math.min(100, +url.searchParams.get('page') || 1));
  const J = (o, age) => new Response(JSON.stringify(o), { headers: { ...CORS, 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=' + (age || 3600) } });
  const AR = /[\u0600-\u06FF]/;
  try {
    const fa = 'online-format:pdf' + (!q ? '|language:arabic' : '');
    const u = `https://www.loc.gov/books/?fo=json&c=24&sp=${page}&fa=${encodeURIComponent(fa)}${q ? '&q=' + encodeURIComponent(q) : ''}`;
    const r = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0 MidadReader/1.0', accept: 'application/json' }, cf: { cacheTtl: 43200, cacheEverything: true } });
    if (!r.ok) return err('loc ' + r.status, 502);
    const j = await r.json(); const pg = j.pagination || {};
    const books = (j.results || []).map(x => {
      const res = (x.resources || []).find(z => z.pdf) || {}; if (!res.pdf) return null;
      const ts = [x.title, ...(x.other_title || []), ...(x.alternate_title || [])].filter(t => typeof t === 'string');
      const t = (ts.find(t => AR.test(t)) || x.title || '').replace(/^\[|\]$/g, '').replace(/\s*\.$/, '').trim();
      const id = ((x.url || x.id || '').match(/item\/([^/]+)/) || [])[1]; if (!id || !t) return null;
      const img = Array.isArray(x.image_url) ? x.image_url[0] : x.image_url;
      return { id, t, a: (x.contributor || [])[0] || '', pdf: res.pdf, cover: img || '', y: (x.date || '').slice(0, 4), lang: (x.language || []).includes('arabic') ? 'ar' : 'en', d: ((x.description || [])[0] || '').slice(0, 240), n: res.files || 0 };
    }).filter(Boolean);
    return J({ books, more: !!pg.next, total: pg.total_hits || pg.of || 0 }, 43200);
  } catch (e) { return err('loc failed', 502); }
}
async function whoApi(url) {
  const q = (url.searchParams.get('q') || '').trim().slice(0, 120), page = Math.max(1, Math.min(100, +url.searchParams.get('page') || 1));
  const J = (o, age) => new Response(JSON.stringify(o), { headers: { ...CORS, 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=' + (age || 3600) } });
  const H = { 'user-agent': 'Mozilla/5.0 MidadReader/1.0', accept: 'application/json' };
  try {
    const su = `https://iris.who.int/server/api/discover/search/objects?query=${encodeURIComponent(q || '*')}&f.language=ar,equals&dsoType=ITEM&size=20&page=${page - 1}${q ? '' : '&sort=dc.date.issued,DESC'}`;
    const r = await fetch(su, { headers: H, cf: { cacheTtl: 43200, cacheEverything: true } }); if (!r.ok) return err('who ' + r.status, 502);
    const j = await r.json(); const sr = (j._embedded || {}).searchResult || {}; const objs = ((sr._embedded || {}).objects || []).map(o => (o._embedded || {}).indexableObject).filter(Boolean);
    const mv = (m, k) => ((m[k] || [])[0] || {}).value || '';
    const books = await Promise.all(objs.map(async o => {
      const m = o.metadata || {}; let pdf = '', cover = '';
      try { const br = await fetch(`https://iris.who.int/server/api/core/items/${o.uuid}/bundles?embed=bitstreams`, { headers: H, cf: { cacheTtl: 2592000, cacheEverything: true } }); if (br.ok) { const bj = await br.json(); for (const b of ((bj._embedded || {}).bundles || [])) { const bs = ((b._embedded || {}).bitstreams || {})._embedded?.bitstreams || []; if (b.name === 'ORIGINAL') { const f = bs.find(x => /\.pdf$/i.test(x.name || '')) || bs[0]; if (f) pdf = f._links.content.href } else if (b.name === 'THUMBNAIL' && bs[0]) cover = bs[0]._links.content.href } } } catch (e) {}
      return { id: o.uuid, t: mv(m, 'dc.title'), a: (mv(m, 'dc.contributor.author') || 'منظمة الصحة العالمية').replace(/^World Health Organization\.?\s*Regional Office for the Eastern Mediterranean.*/i, 'منظمة الصحة العالمية · إقليم شرق المتوسط').replace(/^World Health Organization.*/i, 'منظمة الصحة العالمية'), y: mv(m, 'dc.date.issued').slice(0, 4), d: (mv(m, 'dc.description.abstract') || mv(m, 'dc.description')).replace(/\s+/g, ' ').slice(0, 240), h: o.handle || '', pdf, cover };
    }));
    const tot = (sr.page || {}).totalElements || 0;
    return J({ ok: true, page, total: tot, more: page * 20 < tot, books: books.filter(b => b.t && b.pdf) }, q ? 43200 : 21600);
  } catch (e) { return err('who failed', 502); }
}

/* شبكة الفكر (alfeker.net): مكتبة إسلامية شيعية — بحث وأقسام وتفاصيل الكتاب */
const AF = 'https://alfeker.net';
async function afGet(path, ttl) { const r = await fetch(AF + path, { headers: { 'user-agent': 'Mozilla/5.0 MidadReader/1.0', 'accept-language': 'ar' }, redirect: 'follow', cf: { cacheTtl: ttl || 43200, cacheEverything: true } }); if (!r.ok) throw new Error('af ' + r.status); return r.text(); }
function afList(h) {
  const out = [], seen = new Set();
  const parts = h.split(/<(?:article|div|li)[^>]+class=["'][^"']*fk-hcard(?![-\w])[^"']*["'][^>]*>/).slice(1);
  for (const c0 of parts) {
    const c = c0.slice(0, 4000); const id = (c.match(/\/b\/(\d+)\//) || [])[1]; if (!id || seen.has(id)) continue; seen.add(id);
    const tA = (c.match(/<h[2-4][^>]*>([\s\S]*?)<\/h[2-4]>/) || [])[1] || (c.match(/<a[^>]+href=["'][^"']*\/b\/\d+\/["'][^>]*title=["']([^"']+)/) || [])[1] || (c.match(/<img[^>]+alt=["']([^"']+)/) || [])[1] || '';
    const au = hwT((c.match(/class=["'][^"']*fk-hcard-(?:author|by|auth)[^"']*["'][^>]*>([\s\S]*?)<\/(?:a|span|p|div)>/) || [])[1] || (c.match(/<a[^>]+href=["'][^"']*\/(?:author|writer|authors)\/[^"']*["'][^>]*>([\s\S]*?)<\/a>/) || [])[1] || '');
    const dl = ((c.match(/\?fk_dl=(\d+)/) || [])[1]) || '';
    out.push({ id, t: hwT(tA), a: au, cover: `${AF}/uploads/pictures/b${id}.jpg`, dl });
  }
  return out;
}
/* Duas.org: الموقع يصرّح «No Copyright - Extend credit if using the content». نبحث عن صفحة الدعاء ونستخرج روابط الصوت (mp3.duas.org) مع ذكر المصدر بالتطبيق */
const DO = 'https://www.duas.org';
async function doGet(path, ttl) { const r = await fetch(DO + path, { headers: { 'user-agent': 'Mozilla/5.0 MidadReader/1.0' }, cf: { cacheTtl: ttl || 86400, cacheEverything: true } }); if (!r.ok) throw new Error('do ' + r.status); return r.json(); }
function doAudios(j) {
  const out = [], seen = new Set();
  const walk = (o, ctx) => {
    if (!o) return;
    if (typeof o === 'string') { if (/^https?:\/\/[^\s"']+\.(mp3|m4a|aac|ogg)(\?|$)/i.test(o) && !seen.has(o)) { seen.add(o); out.push({ u: o, l: ctx || '' }) } return }
    if (Array.isArray(o)) { o.forEach(x => walk(x, ctx)); return }
    if (typeof o === 'object') { const lab = o.text || o.reciter || o.name || o.label || o.title || ctx; for (const k in o) walk(o[k], typeof lab === 'string' ? lab : ctx) }
  };
  walk(j, ''); return out;
}
async function duasOrgApi(url) {
  const J = (o, age) => new Response(JSON.stringify(o), { headers: { ...CORS, 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=' + (age || 3600) } });
  const q = (url.searchParams.get('q') || '').trim().toLowerCase().slice(0, 60); let id = (url.searchParams.get('id') || '').replace(/[^\w-]/g, '');
  try {
    let title = '';
    if (!id) {
      if (!q) return err('missing q', 400);
      const idx = await doGet('/data_v2/search_index.json', 86400);
      const words = q.split(/\s+/).filter(Boolean);
      const arr = Array.isArray(idx) ? idx : (idx && (idx.items || idx.data || idx.index)) || [];
      const hit = x => { const h = (String(x.title || '') + ' ' + String(x.id || '') + ' ' + String(x.dua_id || '')).toLowerCase(); return words.every(w => h.includes(w)) };
      const pages = arr.filter(x => x && x.id && hit(x));
      const sc = x => (x.indexType === 'page' ? 0 : 50) + String(x.title || '').length + (String(x.id).toLowerCase().includes(words[0]) ? 0 : 30);
      pages.sort((a, b) => sc(a) - sc(b));
      if (!pages.length) return J({ ok: false, q, n: arr.length, audios: [] }, 600);
      id = pages[0].id; title = pages[0].title || '';
    }
    const j = await doGet(`/data_v2/${id}.json`, 86400);
    return J({ ok: true, id, title: j.title || title, page: `${DO}/${id}.html`, audios: doAudios(j).slice(0, 40) }, 86400);
  } catch (e) { return err('duasorg failed', 502); }
}
async function alfekerApi(url) {
  const J = (o, age) => new Response(JSON.stringify(o), { headers: { ...CORS, 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=' + (age || 3600) } });
  const q = (url.searchParams.get('q') || '').trim().slice(0, 100), sec = (url.searchParams.get('sec') || '').slice(0, 300), page = Math.max(1, Math.min(300, +url.searchParams.get('page') || 1)), id = url.searchParams.get('id');
  try {
    if (url.searchParams.get('dbg')) { const h = await afGet(url.searchParams.get('dbg'), 300); const i = h.search(/fk-hcard(?![-\w])/); return J({ len: h.length, skel: i < 0 ? '' : h.slice(Math.max(0, i - 200), i + 2500).replace(/>[^<]{3,}</g, '>T<').replace(/\s+/g, ' '), pages: [...new Set([...h.matchAll(/href=["']([^"']*\/page\/\d+\/[^"']*)["']/g)].map(m => m[1]))].slice(0, 5) }, 30) }
    const dl = url.searchParams.get('dl');
    if (dl) { if (!/^\d{1,7}$/.test(dl)) return err('bad dl', 400); let gid = '', ext = '';
      const one = url.searchParams.get('i'); if (one != null && !/^\d{1,2}$/.test(one)) return err('bad i', 400);
      /* بدون i: نجرّب الرابطين (للكتب ذات الجزء الواحد). مع i: الجزء المطلوب فقط (الكتب متعدّدة الأجزاء) */
      for (const i of one != null ? [+one] : [1, 0]) { if (gid) break; try { const r = await fetch(`${AF}/?fk_dl=${dl}&i=${i}`, { redirect: 'manual', headers: { 'user-agent': 'Mozilla/5.0 MidadReader/1.0' } }); const loc = r.headers.get('location') || ''; gid = (loc.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=)([\w-]{20,})/) || [])[1] || ''; if (!gid && /^https?:/.test(loc) && !ext) ext = (new URL(loc).hostname.replace(/^www\./, '')) } catch (e) {} }
      return J({ ok: !!gid, u: gid ? `https://drive.usercontent.google.com/download?id=${gid}&export=download&confirm=t` : '', ext: gid ? '' : ext }, gid ? 2592000 : 3600) }
    if (id) {
      if (!/^\d{1,7}$/.test(id)) return err('bad id', 400);
      const h = await afGet(`/b/${id}/`, 604800);
      const t = hwT((h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1]);
      const dls = [...new Set([...h.matchAll(/href=["']([^"']*\?fk_dl=\d+(?:&#0?38;|&amp;|&)i=\d+)["'][^>]*?(?:title=["']([^"']*)["'])?/g)].map(m => m[1].replace(/&#0?38;|&amp;/g, '&') + '|' + (m[2] || '')))].map(x => { const [u, l] = x.split('|'); return { u: u.startsWith('http') ? u : AF + u, l } });
      const d = decEnt(((h.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/) || [])[1] || '')).slice(0, 300);
      return J({ ok: true, id, t, d, cover: `${AF}/uploads/pictures/b${id}.jpg`, dls }, 604800);
    }
    const pg = page > 1 ? 'pg=' + page : ''; const path = q ? `/?s=${encodeURIComponent(q)}${pg ? '&' + pg : ''}` : sec ? `/section/${sec.split('/').filter(Boolean).map(encodeURIComponent).join('/')}/${pg ? '?' + pg : ''}` : `/books/${pg ? '?' + pg : ''}`;
    const h = await afGet(path, q ? 21600 : 43200);
    const books = afList(h);
    return J({ ok: true, page, more: books.length >= 8 && new RegExp(`[?&](?:amp;|#038;)?pg=${page + 1}\\b`).test(h), books }, q ? 21600 : 43200);
  } catch (e) { return err('alfeker failed', 502); }
}
/* مؤسسة هنداوي (صفحات): كتب عربية مجانية — روايات عربية وعالمية مترجمة. تُجلب عند الطلب */
const HW = 'https://www.safahat.org';
const hwHdr = { 'user-agent': 'Mozilla/5.0 MidadReader/1.0', 'accept-language': 'ar' };
const hwT = h => decEnt(String(h || '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
async function hwGet(path, ttl) { const r = await fetch(HW + path, { headers: hwHdr, cf: { cacheTtl: ttl || 86400, cacheEverything: true } }); if (!r.ok) throw new Error('hw ' + r.status); return r.text(); }
function hwList(h) {
  const out = []; const parts = h.split(/<li class="bookCover">/).slice(1);
  for (const c0 of parts) {
    const c = c0.slice(0, 5000); const id = (c.match(/\/books\/(\d{5,})\//) || [])[1]; if (!id || out.some(x => x.id === id)) continue;
    const img = (c.match(/<img[^>]+(?:data-src|src)=["']([^"']+)["']/) || [])[1] || '';
    const alt = (c.match(/<img[^>]+alt=["']([^"']*)["']/) || [])[1] || '';
    let hh = (c.match(/<h[2-4][^>]*>([\s\S]*?)<\/h[2-4]>/) || [])[1]; if (/^(مؤسسة هنداوي|المساهمون)$/.test(hwT(hh))) hh = ''; /* آخر كتاب بالصفحة جان ياخذ عنوان التذييل */
    const au = [...c.matchAll(/<a[^>]+href=["'][^"']*\/contributors\/[^"']*["'][^>]*>([\s\S]*?)<\/a>/g)].map(m => hwT(m[1])).filter(x => x && x !== 'المساهمون');
    const d = hwT((c.match(/<p[^>]*>([\s\S]*?)<\/p>/) || [])[1]).slice(0, 220);
    out.push({ id, t: (hwT(hh) || hwT(alt)).replace(/^كتاب بعنوان\s*/, ''), a: [...new Set(au)].join('، '), cover: img ? (img.startsWith('http') ? img : HW + img) : '', d });
  }
  return out;
}
function hwSList(h) {
  const i = h.search(/class=["'][^"']*searchResults/); if (i < 0) return []; let b = h.slice(i); const e = b.search(/<footer|class=["']footerWrapper/); if (e > 0) b = b.slice(0, e);
  const out = [];
  for (const li of b.split(/<li[\s>]/).slice(1)) {
    const m = li.match(/<a[^>]+href=["'](?:https?:\/\/[^/]+)?\/books\/(\d{5,})\/["'][^>]*>([\s\S]*?)<\/a>/); if (!m || out.some(x => x.id === m[1])) continue;
    const t = hwT(m[2]).replace(/^كتاب بعنوان\s*/, ''); if (!t) continue;
    const au = [...new Set([...li.matchAll(/<a[^>]+href=["'][^"']*\/contributors\/[^"']*["'][^>]*>([\s\S]*?)<\/a>/g)].map(x => hwT(x[1])).filter(Boolean))];
    out.push({ id: m[1], t, a: au.join('، '), cover: `https://downloads.hindawi.org/covers/svg/270x360/${m[1]}.svg?v=2`, d: '' });
  }
  return out;
}
async function hindawiApi(url) {
  const id = url.searchParams.get('id'), q = (url.searchParams.get('q') || '').trim(), cat = url.searchParams.get('cat') || 'novels', page = Math.max(1, Math.min(200, +url.searchParams.get('page') || 1));
  const J = (o, age) => new Response(JSON.stringify(o), { headers: { ...CORS, 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=' + (age || 3600) } });
  try {
    if (url.searchParams.get('dbg')) { const rr = await fetch(HW + url.searchParams.get('dbg'), { headers: hwHdr, redirect: 'follow' }); if (!rr.ok) return J({ status: rr.status, final: rr.url, loc: rr.headers.get('location') }, 30); const h = await rr.text(); const cls = {}; for (const m of h.matchAll(/<(div|section|article|main|p|h[1-6])[^>]*class=["']([^"']+)["']/g)) { const k = m[1] + '.' + m[2]; cls[k] = (cls[k] || 0) + 1 } const si = h.search(/class=["'][^"']*searchResults/); return J({ final: rr.url, len: h.length, ids: [...new Set([...h.matchAll(/\/books\/(\d{5,})\//g)].map(m => m[1]))].length, skel: si < 0 ? '' : h.slice(si, si + 2500).replace(/>[^<]+</g, '>T<').replace(/\s+/g, ' '), cls, ps: [...h.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].slice(0, 12).map(m => hwT(m[1]).slice(0, 90)), hs: [...h.matchAll(/<h([1-4])[^>]*>([\s\S]*?)<\/h\1>/g)].slice(0, 15).map(m => m[1] + ':' + hwT(m[2]).slice(0, 80)), links: [...new Set([...h.matchAll(/href=["'](\/books\/[^"']+)["']/g)].map(m => m[1]))].slice(0, 40), cats: [...new Set([...h.matchAll(/href=["']([^"']*categories\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/g)].map(m => m[1] + ' ' + hwT(m[2])))], forms: [...h.matchAll(/<form[\s\S]*?<\/form>/g)].map(m => (m[0].match(/action=["']([^"']*)/) || [])[1] + ' | ' + [...m[0].matchAll(/name=["']([^"']+)/g)].map(x => x[1]).join(',')), srch: [...new Set([...h.matchAll(/href=["']([^"']*search[^"']*)["']/g)].map(m => m[1]))].slice(0, 10), sorts: [...new Set([...h.matchAll(/href=["']([^"']*(?:sort|order|popular|most|views|top|latest|new)[^"']*)["'][^>]*>([\s\S]{0,80}?)<\/a>/gi)].map(m => m[1] + ' ' + hwT(m[2])))].slice(0, 30), opts: [...new Set([...h.matchAll(/<option[^>]*value=["']([^"']*)["'][^>]*>([^<]*)/g)].map(m => m[1] + ' ' + m[2].trim()))].slice(0, 30) }, 60) }
    if (!id) {
      if (!/^[a-z.-]{2,30}$/.test(cat)) return err('bad cat', 400);
      const path = q ? `/search/keyword/${encodeURIComponent(q)}/${page > 1 ? page + '/' : ''}` : (cat === 'all' ? `/books/${page > 1 ? page + '/' : ''}` : `/books/categories/${cat}/${page > 1 ? page + '/' : ''}`);
      const h = await hwGet(path, q ? 21600 : 86400);
      const books = q ? hwSList(h) : hwList(h); const total = +((hwT(h).replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632).match(/من\s+(?:أصل\s+)?([\d٬,]+)\s+كتاب/) || [])[1] || '0').replace(/\D/g, '');
      return J({ ok: true, page, more: books.length >= 10 && (!total || page * books.length < total), total, books }, q ? 21600 : 86400);
    }
    if (!/^\d{5,12}$/.test(id)) return err('bad id', 400);
    const h = await hwGet(`/books/${id}/`, 604800);
    const meta = k => decEnt(((h.match(new RegExp(`<meta[^>]+(?:property|name)=["']${k}["'][^>]+content=["']([^"']*)["']`)) || [])[1] || ''));
    const t = meta('og:title').replace(/\s*\|.*$/, '') || hwT((h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1]);
    const au = [...new Set([...h.matchAll(/<a[^>]+href=["'][^"']*\/contributors\/[^"']*["'][^>]*>([\s\S]*?)<\/a>/g)].map(m => hwT(m[1])).filter(x => x && !/^(المساهمون|المؤلف|المترجم)$/.test(x)))];
    const seen = new Set(), ch = [];
    for (const m of h.matchAll(new RegExp(`<a[^>]+href=["'](?:${HW})?/books/${id}/(\\d+)/["'][^>]*>([\\s\\S]*?)</a>`, 'g'))) { if (seen.has(m[1])) continue; seen.add(m[1]); const tt = hwT(m[2]); if (tt) ch.push({ n: +m[1], t: tt }) }
    ch.sort((a, b) => a.n - b.n);
    if (!url.searchParams.get('full')) return J({ ok: true, id, t, a: au.join('، '), cover: meta('og:image'), d: meta('description') || meta('og:description'), ch }, 604800);
    const out = []; const qq = ch.slice(0, 45).map(x => x.n);
    await Promise.all(Array.from({ length: 6 }, async () => { while (qq.length) { const n = qq.shift(); try { const c = await hwGet(`/books/${id}/${n}/`, 2592000); out.push({ n, p: hwChap(c) }) } catch (e) { out.push({ n, p: [], e: 1 }) } } }));
    out.sort((a, b) => a.n - b.n);
    return J({ ok: true, id, t, a: au.join('، '), ch: out.map(o => ({ n: o.n, t: (ch.find(x => x.n === o.n) || {}).t || '', p: o.p, e: o.e })) }, 2592000);
  } catch (e) { return err('hindawi failed', 502); }
}
function hwChap(h) {
  let b = h; const mm = b.match(/<(article|section|div)[^>]+class=["'][^"']*(?:chapterContent|bookSectionContent)[^"']*["'][^>]*>/i);
  if (mm) { b = b.slice(mm.index); const tg = mm[1]; const re = new RegExp(`<(\\/?)${tg}\\b[^>]*>`, 'gi'); let d = 0, m; while ((m = re.exec(b))) { d += m[1] ? -1 : 1; if (d === 0) { b = b.slice(0, m.index); break } } }
  const out = [];
  for (const m of b.matchAll(/<(p|h[2-5]|blockquote)[^>]*>([\s\S]*?)<\/\1>/g)) { const t = hwT(m[2]); if (!t || /^(زائر|لديك حساب|تسجيل دخول)/.test(t) || /مؤسسة هنداوي|جميع الحقوق|هذا الكتاب متاح/.test(t)) continue; out.push((m[1][0] === 'h' ? '#' : '') + t) }
  return out;
}
/* rafed.net (كتب شيعية رقمية): استخراج الفهرس ونص الصفحة من حمولة Next.js */
function rfDecode(h) {
  let out = ''; const re = /self\.__next_f\.push\(\[1,"((?:[^"\\]|\\.)*)"\]\)/g; let m;
  while ((m = re.exec(h))) { try { out += JSON.parse('"' + m[1] + '"') } catch (e) { } }
  return out || h;
}
async function rfPage(b, p) {
  const r = await fetch(`https://books.rafed.net/view/${b}/page/${p}`, { headers: { 'user-agent': 'Mozilla/5.0 MidadReader/1.0', 'accept-language': 'ar' }, cf: { cacheTtl: 2592000, cacheEverything: true } });
  if (!r.ok) throw new Error('rafed ' + r.status);
  const d = rfDecode(await r.text());
  const idx = []; { const re = /\{"title":"((?:[^"\\]|\\.)*)","page":(\d+)/g; let m; while ((m = re.exec(d))) { try { idx.push([decEnt(JSON.parse('"' + m[1] + '"')), +m[2]]) } catch (e) { } } }
  let html = ''; { const re = /"(?:content|text|body|html)":"((?:[^"\\]|\\.)*?rfd(?:[^"\\]|\\.)*)"/; const m = d.match(re); if (m) { try { html = JSON.parse('"' + m[1] + '"') } catch (e) { } } }
  if (!html) { const i = d.indexOf('<p class=rfd'); if (i >= 0) html = d.slice(Math.max(0, d.lastIndexOf('"', i) + 1), d.indexOf('"', i + 20)); }
  const paras = html.replace(/<br\s*\/?>/gi, '\n').split(/<\/p>|<\/h[1-6]>|<\/div>/i).flatMap(x => decEnt(x.replace(/<[^>]+>/g, '')).split(/\n+/)).map(x => x.replace(/[ \t\r]+/g, ' ').replace(/^>\s*/, '').trim()).filter(x => x && !/^<|class=|width=|style=|^["']?\s*>/.test(x));
  const title = ((d.match(/"book":\{"id":\d+,"title":"((?:[^"\\]|\\.)*)"/) || [])[1] || '');
  const part = +((d.match(/"part":(\d+)/) || [])[1] || 0);
  const pagesN = +((d.match(/"page_count":(\d+)/) || d.match(/"pages_count":(\d+)/) || [])[1] || 0);
  return { title: decEnt(title), part, pagesN, idx, paras };
}
async function rafedApi(url) {
  const b = +url.searchParams.get('b'), p = +url.searchParams.get('p') || 1;
  if (url.searchParams.get('probe')) { const [f, t] = url.searchParams.get('probe').split('-').map(Number); const out = await Promise.all(Array.from({ length: Math.min(45, t - f + 1) }, (_, k) => f + k).map(async id => { try { const r = await fetch(`https://books.rafed.net/view/${id}/page/1`, { headers: { 'user-agent': 'Mozilla/5.0' } }); const d = rfDecode(await r.text()); return [id, decEnt(((d.match(/"book":\{"id":\d+,"title":"((?:[^"\\]|\\.)*)"/) || [])[1] || '')), +((d.match(/"part":(\d+)/) || [])[1] || 0)] } catch (e) { return [id, 'ERR', 0] } })); return new Response(JSON.stringify(out), { headers: { ...CORS, 'content-type': 'application/json' } }) }
  if (!(b > 0)) return err('bad params', 400);
  try { const x = await rfPage(b, p); return new Response(JSON.stringify({ ok: true, b, p, ...x, idx: url.searchParams.get('full') ? x.idx : x.idx.slice(0, 12), nidx: x.idx.length }), { headers: { ...CORS, 'content-type': 'application/json', 'cache-control': 'public, max-age=86400' } }) }
  catch (e) { return err(String(e.message || e), 502) }
}

/* الأمثل (مكارم الشيرازي) من rafed: فهرس الأجزاء العشرين يحدد صفحات تفسير كل آية */
const AMTHAL_VOLS = [2022, 2023, 2030, 2037, 2042, 2043, 2047, 2048, 2049, 2050, 2051, 2056, 2057, 2059, 2060, 2062, 2063, 2065, 2066, 2067];
const SURA_N = 'الفاتحة البقرة آل_عمران النساء المائدة الأنعام الأعراف الأنفال التوبة يونس هود يوسف الرعد إبراهيم الحجر النحل الإسراء الكهف مريم طه الأنبياء الحج المؤمنون النور الفرقان الشعراء النمل القصص العنكبوت الروم لقمان السجدة الأحزاب سبأ فاطر يس الصافات ص الزمر غافر فصلت الشورى الزخرف الدخان الجاثية الأحقاف محمد الفتح الحجرات ق الذاريات الطور النجم القمر الرحمن الواقعة الحديد المجادلة الحشر الممتحنة الصف الجمعة المنافقون التغابن الطلاق التحريم الملك القلم الحاقة المعارج نوح الجن المزمل المدثر القيامة الإنسان المرسلات النبأ النازعات عبس التكوير الانفطار المطففين الانشقاق البروج الطارق الأعلى الغاشية الفجر البلد الشمس الليل الضحى الشرح التين العلق القدر البينة الزلزلة العاديات القارعة التكاثر العصر الهمزة الفيل قريش الماعون الكوثر الكافرون النصر المسد الإخلاص الفلق الناس'.split(' ').map(x => x.replace('_', ' '));
const SURA_ALIAS = { 'الحمد': 1, 'بني اسرائيل': 17, 'المؤمن': 40, 'حم السجدة': 41, 'الدهر': 76, 'هل اتى': 76, 'عم': 78, 'التطفيف': 83, 'الم نشرح': 94, 'الانشراح': 94, 'اقرا': 96, 'لم يكن': 98, 'الزلزال': 99, 'تبت': 111, 'اللهب': 111, 'التوحيد': 112, 'القتال': 47, 'الملائكة': 35, 'التطفيف': 83 };
const arNorm = t => t.replace(/[ً-ْٰـ]/g, '').replace(/[إأآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ی/g, 'ي').replace(/\s+/g, ' ').trim();
const SURA_MAP = (() => { const m = {}; SURA_N.forEach((n, i) => { m[arNorm(n)] = i + 1; m[arNorm(n).replace(/^ال/, '')] = i + 1 }); for (const k in SURA_ALIAS) m[arNorm(k)] = SURA_ALIAS[k]; return m })();
const toEn = t => +String(t).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
async function amthalIndex() {
  const ck = new Request('https://midad.cache/amthal-index-v3'); const c = caches.default;
  const hit = await c.match(ck); if (hit) return hit.json();
  const vols = await Promise.all(AMTHAL_VOLS.map(b => rfPage(b, 1).then(x => x.idx).catch(() => [])));
  const ent = []; let sura = 0;
  vols.forEach((idx, vi) => {
    const seen = new Set();
    for (const [t0, pg] of idx) {
      const key = t0 + '|' + pg; if (seen.has(key)) continue; seen.add(key);
      /* عناوين مثل «سورة سبأ» بين أقواس، وأرقام مفصولة بالتطويل «72ـ73» */
      const t = arNorm(t0.replace(/ـ/g, ' - ').replace(/[«»"“”]/g, ' '));
      const sm = t.match(/^سوره\s+(.+?)(\s*\(.*\))?$/);
      if (sm) { const n = SURA_MAP[sm[1].trim()] || SURA_MAP[sm[1].trim().replace(/^ال/, '')]; if (n && n >= sura) { if (n !== sura) ent.push({ v: vi, p: pg, s: n, h: 1 }); sura = n } continue }
      const am = t.match(/تفسير\s*ال?اي?[يی]*(?:ه|ات|تين|تان|ت?ين)?\s*:?\s*([0-9٠-٩۰-۹]+)(?:\s*[\-–—]?\s*([0-9٠-٩۰-۹]+))?/);
      if (am && sura) { const a1 = toEn(am[1]), a2 = am[2] ? toEn(am[2]) : a1; ent.push({ v: vi, p: pg, s: sura, a1, a2 }) }
    }
  });
  const res = new Response(JSON.stringify(ent), { headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=2592000' } });
  await c.put(ck, res.clone()); return ent;
}
async function amthalApi(url) {
  const s = +url.searchParams.get('s'), a = +url.searchParams.get('a');
  if (!(s >= 1 && s <= 114) || !(a >= 1 && a <= 286)) return err('bad params', 400);
  try {
    const ent = await amthalIndex();
    if (url.searchParams.get('dbg')) return new Response(JSON.stringify({ n: ent.length, s: ent.filter(e => e.s === s) }), { headers: { ...CORS, 'content-type': 'application/json' } });
    const list = ent.filter(e => e.s === s && !e.h);
    let i = list.findIndex(e => a >= e.a1 && a <= e.a2);
    if (i < 0) { const prev = list.filter(e => e.a1 <= a); if (prev.length) i = list.indexOf(prev[prev.length - 1]) }
    if (i < 0) return new Response(JSON.stringify({ ok: false }), { headers: { ...CORS, 'content-type': 'application/json' } });
    const e = list[i]; const gi = ent.indexOf(e); const nx = ent[gi + 1];
    const b = AMTHAL_VOLS[e.v]; const endP = nx && nx.v === e.v ? nx.p : e.p + 6;
    const pages = []; for (let p = e.p; p <= Math.min(endP, e.p + 14); p++) pages.push(p);
    const got = await Promise.all(pages.map(p => rfPage(b, p).then(x => x.paras).catch(() => [])));
    let paras = got.flat().filter(x => x !== '>' && !/^[٠-٩0-9]+$/.test(x));
    const H = /^(الآية|الآيتان|الآيات|الآیة|الآیات)$/;
    const first = paras.findIndex(x => H.test(x)); if (first > 0) paras = paras.slice(first);
    const second = paras.findIndex((x, k) => k > 2 && H.test(x)); if (second > 0) paras = paras.slice(0, second);
    const range = e.a1 === e.a2 ? `تفسير الآية ${e.a1}` : `تفسير الآيات ${e.a1} – ${e.a2}`;
    return new Response(JSON.stringify({ ok: paras.length > 0, range, paras: paras.slice(0, 500), src: `https://books.rafed.net/view/${b}/page/${e.p}`, vol: e.v + 1, page: e.p }), { headers: { ...CORS, 'content-type': 'application/json', 'cache-control': 'public, max-age=604800' } });
  } catch (x) { return err(String(x.message || x), 502) }
}


/* ===== تذكير القراءة اليومي (Web Push بدون محتوى، بدون أي خدمة مدفوعة) =====
   يحتاج ربط KV باسم PUSH بإعدادات Cloudflare Pages. مفاتيح VAPID تتولد تلقائياً وتنحفظ بالـ KV.
   الإرسال: /api/push/tick ينادى كل ربع ساعة من GitHub Actions، ويرسل بس للي حان وقتهم وما وصلهم تذكير اليوم. */
const PJ = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'access-control-allow-origin': '*' } });
const b64u = buf => { let s = ''; const b = new Uint8Array(buf); for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') };
const b64uStr = str => b64u(new TextEncoder().encode(str));
async function vapidKeys(kv) {
  const have = await kv.get('vapid', 'json'); if (have && have.pub && have.jwk) return have;
  const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const jwk = await crypto.subtle.exportKey('jwk', kp.privateKey);
  const pub = b64u(await crypto.subtle.exportKey('raw', kp.publicKey));
  const v = { pub, jwk }; await kv.put('vapid', JSON.stringify(v)); return v;
}
async function vapidAuth(endpoint, v) {
  const aud = new URL(endpoint).origin;
  const head = b64uStr(JSON.stringify({ typ: 'JWT', alg: 'ES256' }));
  const body = b64uStr(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: 'https://midad-51j.pages.dev' }));
  const key = await crypto.subtle.importKey('jwk', v.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(head + '.' + body));
  return `vapid t=${head}.${body}.${b64u(sig)}, k=${v.pub}`;
}
const subId = async ep => b64u(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ep))).slice(0, 32);
function localNow(tz, now = new Date()) {
  try {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz || 'Asia/Baghdad', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now).map(x => [x.type, x.value]));
    return { day: `${p.year}-${p.month}-${p.day}`, min: (+p.hour) * 60 + (+p.minute) };
  } catch (e) { return localNow('Asia/Baghdad', now) }
}
async function pushApi(request, url, env) {
  const kv = env && env.PUSH;
  if (request.method === 'OPTIONS') return new Response(null, { headers: { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET,POST', 'access-control-allow-headers': 'content-type' } });
  if (!kv) return PJ({ ok: false, error: 'nokv' }, 503);
  const op = url.pathname.replace(/\/$/, '').split('/').pop();
  if (op === 'key') { const v = await vapidKeys(kv); return PJ({ ok: true, key: v.pub }) }
  if (op === 'sub' || op === 'unsub' || op === 'done') {
    if (request.method !== 'POST') return PJ({ ok: false }, 405);
    let j; try { j = await request.json() } catch (e) { return PJ({ ok: false, error: 'json' }, 400) }
    const sub = j && j.sub; const ep = sub && sub.endpoint;
    if (!ep || !/^https:\/\//.test(ep) || ep.length > 900 || !PUSH_HOST.test(hostOf(ep))) return PJ({ ok: false, error: 'sub' }, 400);
    const id = 'sub:' + await subId(ep);
    if (op === 'unsub') { await kv.delete(id); return PJ({ ok: true }) }
    if (op === 'done') { const cur = await kv.getWithMetadata(id); if (cur && cur.metadata) { const m = cur.metadata; m.done = String(j.day || '').slice(0, 10); await kv.put(id, '1', { metadata: m }) } return PJ({ ok: true }) }
    const h = Math.max(0, Math.min(23, j.h | 0)), mi = Math.max(0, Math.min(59, j.m | 0)), tz = String(j.tz || 'Asia/Baghdad').slice(0, 60);
    const old = await kv.getWithMetadata(id); const om = (old && old.metadata) || {};
    await kv.put(id, '1', { metadata: { ep, t: h * 60 + mi, tz, last: om.last || '', done: om.done || '' } });
    return PJ({ ok: true });
  }
  if (op === 'tick') {
    const v = await vapidKeys(kv); const now = new Date(); let sent = 0, gone = 0, cursor, n = 0;
    do {
      const L = await kv.list({ prefix: 'sub:', cursor }); cursor = L.list_complete ? null : L.cursor;
      for (const k of L.keys) {
        n++; const m = k.metadata; if (!m || !m.ep) continue;
        const ln = localNow(m.tz, now);
        if (m.last === ln.day || m.done === ln.day) continue;
        if (ln.min < m.t || ln.min > m.t + 180) continue;
        try {
          const r = await fetch(m.ep, { method: 'POST', headers: { Authorization: await vapidAuth(m.ep, v), TTL: '3600', Urgency: 'normal', 'Content-Length': '0' } });
          if (r.status === 404 || r.status === 410) { await kv.delete(k.name); gone++; continue }
          if (r.ok) { m.last = ln.day; await kv.put(k.name, '1', { metadata: m }); sent++ }
        } catch (e) { }
      }
    } while (cursor);
    return PJ({ ok: true, subs: n, sent, gone });
  }
  return PJ({ ok: false }, 404);
}

/* ===== مستودعات جامعات ومنظمات مفتوحة (DSpace): كتب ورسائل وتقارير عربية بملفات PDF، الأحدث أولاً ===== */
const DSP = {
  qu: { b: 'https://qspace.qu.edu.qa', n: 'جامعة قطر', l: 'dc.language.iso:ar AND dc.type:("Book" OR "Book chapter" OR "Master Thesis" OR "Dissertation" OR "Report")', bad: /review|article/i },
  unep: { b: 'https://wedocs.unep.org', n: 'برنامج الأمم المتحدة للبيئة', l: 'dc.language:Arabic', f: '&f.itemtype=' + encodeURIComponent('Meeting resource,notequals') + '&f.itemtype=' + encodeURIComponent('Communication or other resource,notequals'), multi: 1 },
  aub: { b: 'https://scholarworks.aub.edu.lb', n: 'الجامعة الأمريكية في بيروت', l: 'dc.language.iso:(ar OR ara)' },
  cg: { b: 'https://cgspace.cgiar.org', n: 'CGIAR للبحوث الزراعية', l: 'dcterms.language:ar NOT dcterms.type:(Video OR Presentation OR Website OR Audio OR Tool OR "Blog Post")' }
};
const RJ = (o, age) => new Response(JSON.stringify(o), { headers: { ...CORS, 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=' + (age || 3600) } });
const AR_RE = /[\u0600-\u06FF]/;
async function dspaceApi(url) {
  const c = DSP[url.searchParams.get('r')]; if (!c) return err('repo', 400);
  const q = (url.searchParams.get('q') || '').replace(/[^\p{L}\p{M}\p{N}\s]+/gu, ' ').trim().slice(0, 120), page = Math.max(1, Math.min(100, +url.searchParams.get('page') || 1)), size = 16;
  const H = { 'user-agent': 'MidadReader/1.0 (+https://midad-51j.pages.dev)', accept: 'application/json' };
  try {
    const query = (q ? `(${q}) AND ` : '') + `(${c.l})`;
    const r = await fetch(`${c.b}/server/api/discover/search/objects?query=${encodeURIComponent(query)}${c.f || ''}&dsoType=ITEM&size=${size}&page=${page - 1}${q ? '' : '&sort=dc.date.accessioned,DESC'}`, { headers: H, cf: { cacheTtl: q ? 43200 : 10800, cacheEverything: true } });
    if (!r.ok) return err('dspace ' + r.status, 502);
    const sr = ((await r.json())._embedded || {}).searchResult || {}, tot = (sr.page || {}).totalElements || 0;
    const objs = ((sr._embedded || {}).objects || []).map(o => (o._embedded || {}).indexableObject).filter(Boolean);
    const books = await Promise.all(objs.map(async o => {
      const m = o.metadata || {}, all = re => Object.entries(m).filter(([k]) => re.test(k)).flatMap(([, v]) => v.map(x => String(x.value || ''))), one = re => all(re)[0] || '';
      const type = one(/^(dc|dcterms)\.type$/); if (c.bad && c.bad.test(type)) return null;
      const ts = all(/title/i), t = ts.find(x => AR_RE.test(x)) || ''; let pdf = '', cover = '';
      try {
        const br = await fetch(`${c.b}/server/api/core/items/${o.uuid}/bundles?embed=bitstreams`, { headers: H, cf: { cacheTtl: 2592000, cacheEverything: true } });
        if (br.ok) for (const b of (((await br.json())._embedded || {}).bundles || [])) {
          const bs = (((b._embedded || {}).bitstreams || {})._embedded || {}).bitstreams || [];
          if (b.name === 'ORIGINAL') { const ps = bs.filter(x => /\.pdf$/i.test(x.name || '')); const a = ps.find(x => AR_RE.test(x.name) || /arab|(^|[^a-z])ara?([^a-z]|$)/i.test(x.name)); const f = a || (c.multi && ps.length > 1 ? null : ps[0]); if (f) pdf = f._links.content.href }
          else if (b.name === 'THUMBNAIL' && bs[0]) cover = bs[0]._links.content.href;
        }
      } catch (e) { }
      const abs = all(/abstract|description$/i);
      return { id: o.uuid, t: t.replace(/\s+/g, ' ').trim(), a: one(/contributor\.author|dc\.creator|dcterms\.creator/i) || c.n, y: (one(/date\.issued|dcterms\.issued|date\.available/i) || '').slice(0, 4), add: one(/date\.accessioned/i).slice(0, 10), ty: type, d: (abs.find(x => AR_RE.test(x)) || '').replace(/\s+/g, ' ').slice(0, 240), pdf, cover };
    }));
    return RJ({ ok: true, page, total: tot, more: page * size < tot, books: books.filter(b => b && b.t && b.pdf && !/أرقام وحقائق|التقرير السنوي لجامعة/.test(b.t)) }, q ? 21600 : 10800);
  } catch (e) { return err('dspace failed', 502) }
}
/* ===== ويكيميديا كومنز: كتب عربية مصوّرة بالملكية العامة أو برخصة حرة ===== */
const CM_CATS = ['Arabic-language books', 'Books in Arabic (Files)', 'Books from Egypt in Arabic', 'Books from Iraq in Arabic', 'Programming books in Arabic', 'The UNESCO Courier in Arabic', 'Books for index in Arabic Wikisource', 'Indexed Books in Arabic (Wikisource)', 'Unindexed Books in Arabic (Wikisource)'];
const arN = s => String(s || '').normalize('NFKC').replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase();
/* الفهرس كله (بضع مئات) ينجاب ويتخزّن ٦ ساعات، والبحث يصير عليه عندنا: بحث كومنز نفسه ما يطابق العربي زين */
async function commonsAll(ctx) {
  const key = new Request('https://midad.cache/commons-v2'), hit = await caches.default.match(key); if (hit) return hit.json();
  const st = x => String(x || '').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
  const get = async off => { const u = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=50&gsroffset=' + off + '&gsrsort=create_timestamp_desc&gsrinfo=totalhits&gsrsearch=' + encodeURIComponent(`incategory:"${CM_CATS.join('|')}" filemime:pdf`) + '&prop=imageinfo|categories&cllimit=500&clcategories=' + encodeURIComponent(['The UNESCO Courier in Arabic', 'Books from Iraq in Arabic', 'Programming books in Arabic'].map(c => 'Category:' + c).join('|')) + '&iiprop=url|size|timestamp|extmetadata&iiurlwidth=320&iiextmetadatafilter=Artist|LicenseShortName|DateTimeOriginal'; const r = await fetch(u, { headers: { 'user-agent': 'MidadReader/1.0 (+https://midad-51j.pages.dev)' } }); if (!r.ok) throw new Error('cm ' + r.status); return r.json() };
  const first = await get(0), tot = Math.min(2000, ((first.query || {}).searchinfo || {}).totalhits || 0), offs = []; for (let o = 50; o < tot; o += 50) offs.push(o);
  const js = [first]; let miss = 0; for (let i = 0; i < offs.length; i += 4) js.push(...await Promise.all(offs.slice(i, i + 4).map(o => get(o).catch(() => { miss++; return {} }))));
  const books = js.flatMap(j => Object.values((j.query || {}).pages || {}).sort((a, b) => a.index - b.index)).map(p => { const i = (p.imageinfo || [])[0]; if (!i || !i.url) return null; const x = i.extmetadata || {}, v = k => st((x[k] || {}).value), t = p.title.replace(/^File:/, '').replace(/\.pdf$/i, '').replace(/_/g, ' ').trim(), a = v('Artist'); if (!AR_RE.test(t)) return null; return { id: String(p.pageid), t, a: a.length > 80 || /^(unknown|user:|غير معروف)/i.test(a) ? '' : a, lic: v('LicenseShortName'), y: (v('DateTimeOriginal').match(/1[0-9]{3}|20[0-9]{2}/) || t.match(/\b(1[89]\d\d|20[0-2]\d)\b/) || [''])[0], add: (i.timestamp || '').slice(0, 10), n: i.pagecount || 0, pdf: i.url.split('?')[0], cover: i.thumburl || '', c: (p.categories || []).map(z => z.title.replace('Category:', '')) } }).filter(b => b && !(b.n > 0 && b.n < 10));
  if (books.length) { const put = caches.default.put(key, new Response(JSON.stringify(books), { headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=' + (miss ? 600 : 21600) } })); ctx && ctx.waitUntil ? ctx.waitUntil(put) : await put }
  return books;
}
async function commonsApi(url, ctx) {
  const toks = arN(url.searchParams.get('q') || '').replace(/[^\p{L}\p{N}\s]+/gu, ' ').split(/\s+/).filter(w => w.length > 1 && w !== 'كتاب').map(w => w.length > 4 ? w.replace(/^ال/, '') : w).slice(0, 8), page = Math.max(1, Math.min(60, +url.searchParams.get('page') || 1)), cat = url.searchParams.get('cat'), size = 30;
  try {
    const all = await commonsAll(ctx), l = all.filter(b => { if (cat && !b.c.includes(cat)) return false; if (!toks.length) return true; const h = arN(b.t + ' ' + b.a); return toks.every(w => h.includes(w)) });
    return RJ({ ok: true, page, total: l.length, more: l.length > page * size, books: l.slice((page - 1) * size, page * size) }, 10800);
  } catch (e) { return err('commons failed', 502) }
}
/* ===== أكاديمية حسوب: كتب برمجة وعمل حر وريادة أعمال برخصة CC BY-NC-SA ===== */
const HS_C = { 2: 'ريادة الأعمال', 3: 'العمل الحر', 4: 'التسويق والمبيعات', 5: 'البرمجة', 6: 'التصميم', 7: 'DevOps' };
const HS_P = { 2: 'c2-entrepreneurship', 3: 'c3-freelance', 4: 'c4-marketing', 5: 'c5-programming', 6: 'c6-design', 7: 'c7-devops' };
async function hsoubApi(url) {
  const only = (url.searchParams.get('c') || '').split(',').filter(x => HS_C[x]), cs = only.length ? only : Object.keys(HS_C);
  const tx = x => String(x || '').replace(/<[^>]+>/g, ' ').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&amp;/g, '&').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
  try {
    const lists = await Promise.all(cs.map(async c => {
      const r = await fetch(`https://academy.hsoub.com/files/${HS_P[c]}/`, { headers: { 'user-agent': 'MidadReader/1.0 (+https://midad-51j.pages.dev)' }, cf: { cacheTtl: 21600, cacheEverything: true } }); if (!r.ok) return [];
      const h = await r.text(), by = new Map();
      for (const m of h.matchAll(/<a[^>]+href=["'](https:\/\/academy\.hsoub\.com\/files\/(\d+)-[^"'?#]+)[^>]*>([\s\S]*?)<\/a>/g)) { const b = by.get(m[2]) || { id: m[2], u: m[1], t: '', cover: '', cat: HS_C[c] }; const t = tx(m[3]), im = (m[3].match(/(?:data-src|src)=["'](https?:[^"']+\.(?:png|jpe?g|webp)[^"']*)/i) || [])[1]; if (im && !b.cover) b.cover = im; if (t.length > 3 && !b.t && !/^\d|تعليق|مراجع/.test(t)) b.t = t; by.set(m[2], b) }
      return [...by.values()];
    }));
    /* كتب الشريط الجانبي تتكرر بكل قسم بدون غلاف؛ القسم الصحيح هو اللي بيه الغلاف */
    const seen = new Set(), books = lists.flat().filter(b => b.t).sort((a, b) => (b.cover ? 1 : 0) - (a.cover ? 1 : 0)).filter(b => !seen.has(b.id) && seen.add(b.id)).sort((a, b) => b.id - a.id).map(b => ({ ...b, pdf: b.u.replace(/\/?$/, '/') + '?do=download' }));
    if (!books.length) return err('hsoub empty', 502);
    return RJ({ ok: true, total: books.length, books }, 21600);
  } catch (e) { return err('hsoub failed', 502) }
}

/* ===== ويكي الكتب العربية: فهرس يجمع كل كتاب ويّا فصوله ويحسب حجمه، حتى ما تطلع رفوف التصنيف ولا الكتب الفارغة ===== */
const WB_API = 'https://ar.wikibooks.org/w/api.php?format=json&action=query', WB_UA = { 'user-agent': 'MidadReader/1.0 (+https://midad-51j.pages.dev)' };
const WB_NOT = /^(رف|قسم|تصنيف|بوابة|موضوع|مستخدم|ويكي[ _]?الكتب|ويكي[ _]?كتب|ويكيبكس|قالب|مساعدة|ملف|نقاش[^:]*|وصفة|كتاب الطبخ|الصفحة الرئيسية|ميدياويكي|وحدة|شعبة|مجال)\s*:|^(الصفحة الرئيسية|ملعب)$/;
const WB_MIN = 30000; /* بايت من نص الكتاب كله: تقريباً عشر صفحات قراءة */
async function wbIndex(ctx) {
  const key = new Request('https://midad.cache/wikibooks-v1'), hit = await caches.default.match(key); if (hit) return hit.json();
  const by = new Map(); let cont = '', n = 0, pages = 0, full = false;
  while (n++ < 40) {
    const r = await fetch(`${WB_API}&generator=allpages&gapnamespace=0&gapfilterredir=nonredirects&gaplimit=500&prop=info${cont ? '&gapcontinue=' + encodeURIComponent(cont) : ''}`, { headers: WB_UA }); if (!r.ok) throw new Error('wb ' + r.status);
    const j = await r.json(); for (const p of Object.values((j.query || {}).pages || {})) { pages++; const root = p.title.split('/')[0].trim(); if (!root || WB_NOT.test(root)) continue; const b = by.get(root) || { t: root, sz: 0, ch: 0, up: '', ok: 0 }; b.sz += p.length || 0; if (p.title === root) b.ok = 1; else b.ch++; if ((p.touched || '') > b.up) b.up = p.touched; by.set(root, b) }
    cont = (j.continue || {}).gapcontinue || ''; if (!cont) { full = true; break }
  }
  const all = [...by.values()].filter(b => b.ok), books = all.filter(b => b.sz >= WB_MIN).sort((a, b) => b.sz - a.sz).map(b => ({ t: b.t, sz: b.sz, ch: b.ch }));
  const out = { pages, all: all.length, books, full };
  const put = caches.default.put(key, new Response(JSON.stringify(out), { headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=' + (full ? 43200 : 900) } })); ctx && ctx.waitUntil ? ctx.waitUntil(put) : await put;
  return out;
}
async function wbApi(url, ctx) {
  const q = (url.searchParams.get('q') || '').replace(/[^\p{L}\p{M}\p{N}\s]+/gu, ' ').trim().slice(0, 120), page = Math.max(1, Math.min(40, +url.searchParams.get('page') || 1)), size = 30;
  try {
    const ix = await wbIndex(ctx), by = new Map(ix.books.map(b => [b.t, b])); let l = ix.books;
    if (q) {
      const toks = arN(q).split(/\s+/).filter(w => w.length > 1).map(w => w.length > 4 ? w.replace(/^ال/, '') : w), pick = new Map();
      ix.books.forEach(b => { const h = arN(b.t); if (toks.every(w => h.includes(w))) pick.set(b.t, b) });
      /* والبحث داخل الفصول: أي فصل يطابق يرجّع كتابه */
      try { const r = await fetch(`${WB_API}&list=search&srnamespace=0&srlimit=200&srprop=&srsearch=${encodeURIComponent(q)}`, { headers: WB_UA, cf: { cacheTtl: 43200, cacheEverything: true } }); if (r.ok) (((await r.json()).query || {}).search || []).forEach(x => { const t = x.title.split('/')[0].trim(); if (by.has(t)) pick.set(t, by.get(t)) }) } catch (e) { }
      l = [...pick.values()];
    }
    return RJ({ ok: true, page, total: l.length, more: l.length > page * size, pages: ix.pages, all: ix.all, full: ix.full, books: l.slice((page - 1) * size, page * size) }, 21600);
  } catch (e) { return err('wikibooks failed', 502) }
}

/* ===================== الحسابات والمزامنة والمجتمع والإدارة =====================
   تحتاج قاعدة D1 مربوطة باسم DB. بدونها ترجع ready:false والواجهة تقول هذا بصراحة.
   كلمة السر ما توصل للخادم: الجهاز يشتق منها مفتاح (PBKDF2) والخادم يخزن اشتقاق ثاني بملح عشوائي. */
const DDL = [
  "CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,name TEXT UNIQUE NOT NULL,disp TEXT,bio TEXT DEFAULT '',salt TEXT,hash TEXT,rsalt TEXT,rhash TEXT,role TEXT DEFAULT 'user',ban INTEGER DEFAULT 0,pub INTEGER DEFAULT 0,stat TEXT DEFAULT '',at INTEGER,seen INTEGER)",
  "CREATE TABLE IF NOT EXISTS sess(h TEXT PRIMARY KEY,uid TEXT,at INTEGER,exp INTEGER,ua TEXT)",
  "CREATE INDEX IF NOT EXISTS sess_u ON sess(uid)",
  "CREATE TABLE IF NOT EXISTS sync(uid TEXT PRIMARY KEY,rev INTEGER,at INTEGER,data TEXT)",
  "CREATE TABLE IF NOT EXISTS revs(id INTEGER PRIMARY KEY AUTOINCREMENT,uid TEXT,bk TEXT,t TEXT,a TEXT,stars INTEGER,txt TEXT,at INTEGER,hid INTEGER DEFAULT 0,UNIQUE(uid,bk))",
  "CREATE INDEX IF NOT EXISTS revs_b ON revs(bk)",
  "CREATE TABLE IF NOT EXISTS quotes(id INTEGER PRIMARY KEY AUTOINCREMENT,uid TEXT,t TEXT,a TEXT,txt TEXT,at INTEGER,hid INTEGER DEFAULT 0)",
  "CREATE TABLE IF NOT EXISTS clubs(id INTEGER PRIMARY KEY AUTOINCREMENT,uid TEXT,n TEXT,d TEXT,bk TEXT,at INTEGER,hid INTEGER DEFAULT 0)",
  "CREATE TABLE IF NOT EXISTS members(cid INTEGER,uid TEXT,at INTEGER,PRIMARY KEY(cid,uid))",
  "CREATE TABLE IF NOT EXISTS posts(id INTEGER PRIMARY KEY AUTOINCREMENT,cid INTEGER,uid TEXT,txt TEXT,at INTEGER,hid INTEGER DEFAULT 0)",
  "CREATE INDEX IF NOT EXISTS posts_c ON posts(cid)",
  "CREATE TABLE IF NOT EXISTS rel(a TEXT,b TEXT,k TEXT,at INTEGER,PRIMARY KEY(a,b,k))",
  "CREATE TABLE IF NOT EXISTS reports(id INTEGER PRIMARY KEY AUTOINCREMENT,uid TEXT,kind TEXT,ref TEXT,why TEXT,at INTEGER,st TEXT DEFAULT 'open',UNIQUE(uid,kind,ref))",
  "CREATE TABLE IF NOT EXISTS oplog(id INTEGER PRIMARY KEY AUTOINCREMENT,uid TEXT,act TEXT,ref TEXT,at INTEGER)",
  "CREATE TABLE IF NOT EXISTS errs(k TEXT PRIMARY KEY,msg TEXT,ver TEXT,n INTEGER,at INTEGER)",
  "CREATE TABLE IF NOT EXISTS used(day TEXT,k TEXT,n INTEGER,PRIMARY KEY(day,k))",
  "CREATE TABLE IF NOT EXISTS picks(id INTEGER PRIMARY KEY AUTOINCREMENT,t TEXT,a TEXT,why TEXT,at INTEGER)"
];
let dbUp = null;
const dbInit = env => dbUp || (dbUp = env.DB.batch(DDL.map(s => env.DB.prepare(s))).catch(e => { dbUp = null; throw e; }));
const HEX = u => [...new Uint8Array(u)].map(x => x.toString(16).padStart(2, '0')).join('');
const rnd = n => HEX(crypto.getRandomValues(new Uint8Array(n)));
const sha = async s => HEX(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
async function stretch(pk, salt) { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pk), 'PBKDF2', false, ['deriveBits']); return HEX(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 5000 }, k, 256)); }
const same = (a, b) => { if (!a || !b || a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return !d; };
const txt = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b-\u001f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, n);
const CK = '__Host-md';
const setCk = (tok, age) => `${CK}=${tok}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${age}`;
class Bad extends Error { constructor(m, s) { super(m); this.s = s || 400; } }
const bump = (env, k) => env.DB ? dbInit(env).then(() => env.DB.prepare('INSERT INTO used(day,k,n) VALUES(?,?,1) ON CONFLICT(day,k) DO UPDATE SET n=n+1').bind(new Date().toISOString().slice(0, 10), k).run()).catch(() => { }) : Promise.resolve();

async function hubApi(request, url, env) {
  const J = (o, st, h) => new Response(JSON.stringify(o), { status: st || 200, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...(h || {}) } });
  const op = url.pathname.replace(/^\/api\/hub\/|\/$/g, ''), POST = request.method === 'POST', now = Date.now(), ip = ipOf(request);
  if (!env.DB) return op === 'status' ? J({ ok: true, ready: false }) : J({ ok: false, error: 'nodb', message: 'قاعدة البيانات غير مربوطة بعد.' }, 503);
  if (POST && !request.headers.get('origin')) return J({ ok: false, message: 'طلب مرفوض.' }, 403);
  if (POST && over('hub:' + ip, 60, 6e4)) return slow('طلبات كثيرة، انتظر دقيقة.');
  if (POST && +(request.headers.get('content-length') || 0) > 2e6) return J({ ok: false, message: 'الحجم أكبر من المسموح.' }, 413);
  try {
    await dbInit(env);
    const one = (s, ...a) => env.DB.prepare(s).bind(...a).first(), all = async (s, ...a) => (await env.DB.prepare(s).bind(...a).all()).results || [], run = (s, ...a) => env.DB.prepare(s).bind(...a).run();
    let b = {}; if (POST) { try { b = await request.json(); } catch { throw new Bad('طلب غير صالح.'); } if (!b || typeof b !== 'object') throw new Bad('طلب غير صالح.'); }
    const tok = ((request.headers.get('cookie') || '').match(/(?:^|;\s*)__Host-md=([a-f0-9]{64})/) || [])[1], th = tok ? await sha(tok) : '';
    let me = th ? await one('SELECT u.* FROM sess s JOIN users u ON u.id=s.uid WHERE s.h=? AND s.exp>?', th, now) : null; if (me && me.ban) me = null;
    const need = () => { if (!me) throw new Bad('سجّل الدخول أول.', 401); return me; }, needMod = () => { need(); if (!['admin', 'mod'].includes(me.role)) throw new Bad('ما عندك صلاحية.', 403); }, needAdm = () => { need(); if (me.role !== 'admin') throw new Bad('ما عندك صلاحية.', 403); };
    const pubU = u => u && ({ name: u.name, disp: u.disp, bio: u.bio, role: u.role, pub: !!u.pub });
    const log = (act, ref) => run('INSERT INTO oplog(uid,act,ref,at) VALUES(?,?,?,?)', me.id, act, String(ref).slice(0, 200), now);
    const open = async u => { const t = rnd(32); await run('INSERT INTO sess(h,uid,at,exp,ua) VALUES(?,?,?,?,?)', await sha(t), u.id, now, now + 60 * 864e5, txt(request.headers.get('user-agent'), 160)); await run('UPDATE users SET seen=? WHERE id=?', now, u.id); return setCk(t, 60 * 86400); };
    const pkOk = v => /^[a-f0-9]{64}$/.test(v || ''), nm = v => txt(v, 24).toLowerCase();
    const isAdmin = n => !!env.ADMIN_USER && n === String(env.ADMIN_USER).trim().toLowerCase();
    const daily = async (k, n) => { if (await overDay(k + ':' + me.id, n)) throw new Bad('وصلت الحد اليومي، جرّب باچر.', 429); };
    const U = 'u.name,u.disp', HB = " AND u.ban=0 AND NOT EXISTS(SELECT 1 FROM rel r WHERE r.k='block' AND r.a=? AND r.b=u.id)", mid = me ? me.id : '';
    switch ((POST ? 'P ' : 'G ') + op) {
      case 'G status': return J({ ok: true, ready: true, me: pubU(me) });
      case 'P signup': {
        if (over('su:' + ip, 5, 36e5)) return slow('محاولات كثيرة، جرّب بعد ساعة.');
        const n = nm(b.name); if (!/^[a-z0-9_\u0621-\u064a]{3,24}$/.test(n)) throw new Bad('اسم المستخدم من ٣ إلى ٢٤ حرف أو رقم بدون فراغات.'); if (!pkOk(b.pk)) throw new Bad('كلمة السر غير صالحة.');
        if (await one('SELECT id FROM users WHERE name=?', n)) throw new Bad('هذا الاسم مأخوذ، اختر غيره.', 409);
        const u = { id: rnd(12) }, salt = rnd(16), rs = rnd(16), code = rnd(10).replace(/(.{5})(?=.)/g, '$1-');
        await run('INSERT INTO users(id,name,disp,salt,hash,rsalt,rhash,role,at,seen) VALUES(?,?,?,?,?,?,?,?,?,?)', u.id, n, txt(b.disp, 40) || n, salt, await stretch(b.pk, salt), rs, await stretch(code, rs), isAdmin(n) ? 'admin' : 'user', now, now);
        return J({ ok: true, code }, 200, { 'set-cookie': await open(u) });
      }
      case 'P login': case 'P recover': {
        const n = nm(b.name); if (over('li:' + ip, 12, 9e5) || over('ln:' + n, 20, 9e5)) return slow('محاولات كثيرة، انتظر ربع ساعة.');
        const u = await one('SELECT * FROM users WHERE name=?', n), rec = op === 'recover';
        const h = await stretch(rec ? txt(b.code, 40).toLowerCase() : String(b.pk || ''), u ? (rec ? u.rsalt : u.salt) : 'x');
        if (!u || !same(h, rec ? u.rhash : u.hash)) throw new Bad(rec ? 'الاسم أو رمز الاسترجاع غلط.' : 'الاسم أو كلمة السر غلط.', 401); if (u.ban) throw new Bad('هذا الحساب موقوف.', 403);
        let code; if (rec) { if (!pkOk(b.pk)) throw new Bad('كلمة السر غير صالحة.'); const s = rnd(16), rs = rnd(16); code = rnd(10).replace(/(.{5})(?=.)/g, '$1-'); await run('UPDATE users SET salt=?,hash=?,rsalt=?,rhash=? WHERE id=?', s, await stretch(b.pk, s), rs, await stretch(code, rs), u.id); await run('DELETE FROM sess WHERE uid=?', u.id); }
        if (isAdmin(n) && u.role !== 'admin') await run("UPDATE users SET role='admin' WHERE id=?", u.id);
        return J({ ok: true, code }, 200, { 'set-cookie': await open(u) });
      }
      case 'P logout': if (th) await run('DELETE FROM sess WHERE h=?', th); return J({ ok: true }, 200, { 'set-cookie': setCk('', 0) });
      case 'G sessions': need(); return J({ ok: true, list: (await all('SELECT h,at,ua FROM sess WHERE uid=? AND exp>? ORDER BY at DESC LIMIT 20', me.id, now)).map(x => ({ at: x.at, ua: x.ua, cur: x.h === th })) });
      case 'P logoutall': need(); await run('DELETE FROM sess WHERE uid=? AND h<>?', me.id, th); return J({ ok: true });
      case 'P password': { need(); if (!same(await stretch(String(b.old || ''), me.salt), me.hash)) throw new Bad('كلمة السر الحالية غلط.', 401); if (!pkOk(b.pk)) throw new Bad('كلمة السر غير صالحة.'); const s = rnd(16); await run('UPDATE users SET salt=?,hash=? WHERE id=?', s, await stretch(b.pk, s), me.id); await run('DELETE FROM sess WHERE uid=? AND h<>?', me.id, th); return J({ ok: true }); }
      case 'P profile': need(); await run('UPDATE users SET disp=?,bio=?,pub=?,stat=? WHERE id=?', txt(b.disp, 40) || me.name, txt(b.bio, 200), b.pub ? 1 : 0, b.pub ? JSON.stringify({ done: Math.max(0, Math.min(9999, b.done | 0)), days: Math.max(0, Math.min(9999, b.days | 0)) }) : '', me.id); return J({ ok: true });
      case 'P delete': {
        need(); if (!same(await stretch(String(b.pk || ''), me.salt), me.hash)) throw new Bad('كلمة السر غلط.', 401);
        await env.DB.batch(['DELETE FROM sess WHERE uid=?1', 'DELETE FROM sync WHERE uid=?1', 'DELETE FROM revs WHERE uid=?1', 'DELETE FROM quotes WHERE uid=?1', 'DELETE FROM posts WHERE uid=?1', 'DELETE FROM members WHERE uid=?1', 'DELETE FROM rel WHERE a=?1 OR b=?1', 'DELETE FROM reports WHERE uid=?1', 'UPDATE clubs SET hid=1 WHERE uid=?1', 'DELETE FROM users WHERE id=?1'].map(s => env.DB.prepare(s).bind(me.id)));
        return J({ ok: true }, 200, { 'set-cookie': setCk('', 0) });
      }
      case 'G sync': { need(); const s = await one('SELECT rev,at,data FROM sync WHERE uid=?', me.id); return J({ ok: true, rev: s ? s.rev : 0, at: s ? s.at : 0, data: s ? s.data : null }); }
      case 'P sync': {
        need(); if (typeof b.data !== 'string' || b.data.length > 1.4e6 || !/^[A-Za-z0-9+/=]+$/.test(b.data)) throw new Bad('بيانات المزامنة أكبر من المسموح.', 413);
        const r = b.rev | 0, x = r ? await run('UPDATE sync SET rev=rev+1,at=?,data=? WHERE uid=? AND rev=?', now, b.data, me.id, r) : await run('INSERT INTO sync(uid,rev,at,data) VALUES(?,1,?,?) ON CONFLICT(uid) DO NOTHING', me.id, now, b.data);
        if (!x.meta || !x.meta.changes) return J({ ok: false, error: 'conflict', message: 'جهاز ثاني حدّث قبلك.' }, 409); return J({ ok: true, rev: r + 1, at: now });
      }
      case 'G book': { const k = txt(url.searchParams.get('k'), 200), s = await one('SELECT COUNT(*) n,AVG(stars) v FROM revs WHERE bk=? AND hid=0', k); return J({ ok: true, n: s.n, avg: s.n ? Math.round(s.v * 10) / 10 : null, list: await all(`SELECT r.id,r.stars,r.txt,r.at,${U},r.uid=? mine FROM revs r JOIN users u ON u.id=r.uid WHERE r.bk=? AND r.hid=0${HB} ORDER BY r.at DESC LIMIT 30`, mid, k, mid) }); }
      case 'G feed': {
        const fo = url.searchParams.get('f') === '1' && me, F = fo ? " AND EXISTS(SELECT 1 FROM rel f WHERE f.k='follow' AND f.a=? AND f.b=u.id)" : '', X = fo ? [mid, mid] : [mid];
        const R = await all(`SELECT 'rev' k,r.id,r.t,r.a,r.stars,r.txt,r.at,${U} FROM revs r JOIN users u ON u.id=r.uid WHERE r.hid=0 AND r.txt<>''${HB}${F} ORDER BY r.at DESC LIMIT 30`, ...X), Q = await all(`SELECT 'quote' k,q.id,q.t,q.a,q.txt,q.at,${U} FROM quotes q JOIN users u ON u.id=q.uid WHERE q.hid=0${HB}${F} ORDER BY q.at DESC LIMIT 30`, ...X);
        return J({ ok: true, list: [...R, ...Q].sort((x, y) => y.at - x.at).slice(0, 40) });
      }
      case 'P review': { need(); await daily('rv', 30); const st = Math.max(1, Math.min(5, b.stars | 0)), k = txt(b.bk, 200), t = txt(b.t, 200); if (!k || !t) throw new Bad('الكتاب غير معروف.'); await run('INSERT INTO revs(uid,bk,t,a,stars,txt,at) VALUES(?,?,?,?,?,?,?) ON CONFLICT(uid,bk) DO UPDATE SET stars=excluded.stars,txt=excluded.txt,at=excluded.at', me.id, k, t, txt(b.a, 120), st, txt(b.txt, 1500), now); return J({ ok: true }); }
      case 'P quote': { need(); await daily('qt', 20); const x = txt(b.txt, 300); if (x.length < 8) throw new Bad('الاقتباس قصير.'); if (!txt(b.t, 200)) throw new Bad('اكتب اسم الكتاب.'); await run('INSERT INTO quotes(uid,t,a,txt,at) VALUES(?,?,?,?,?)', me.id, txt(b.t, 200), txt(b.a, 120), x, now); return J({ ok: true }); }
      case 'P remove': { need(); const T = { rev: 'revs', quote: 'quotes', post: 'posts' }[b.k]; if (!T) throw new Bad('نوع غير معروف.'); await run(`DELETE FROM ${T} WHERE id=? AND uid=?`, b.id | 0, me.id); return J({ ok: true }); }
      case 'G user': { const u = await one('SELECT * FROM users WHERE name=? AND ban=0', nm(url.searchParams.get('n'))); if (!u) throw new Bad('الحساب غير موجود.', 404); const c = await one("SELECT COUNT(*) n FROM rel WHERE k='follow' AND b=?", u.id), f = me ? await all('SELECT k FROM rel WHERE a=? AND b=?', me.id, u.id) : []; let st = null; try { st = u.pub && JSON.parse(u.stat); } catch { } return J({ ok: true, u: { ...pubU(u), at: u.at, stat: st || null }, followers: c.n, rel: f.map(x => x.k), revs: await all('SELECT t,a,stars,txt,at FROM revs WHERE uid=? AND hid=0 ORDER BY at DESC LIMIT 20', u.id) }); }
      case 'P rel': { need(); const u = await one('SELECT id FROM users WHERE name=?', nm(b.n)); if (!u || u.id === me.id || !['follow', 'block'].includes(b.k)) throw new Bad('غير ممكن.'); if (b.on) { await run('INSERT OR IGNORE INTO rel(a,b,k,at) VALUES(?,?,?,?)', me.id, u.id, b.k, now); if (b.k === 'block') await run("DELETE FROM rel WHERE k='follow' AND ((a=? AND b=?) OR (a=? AND b=?))", me.id, u.id, u.id, me.id); } else await run('DELETE FROM rel WHERE a=? AND b=? AND k=?', me.id, u.id, b.k); return J({ ok: true }); }
      case 'G clubs': return J({ ok: true, list: await all(`SELECT c.id,c.n,c.d,c.bk,c.at,${U},(SELECT COUNT(*) FROM members m WHERE m.cid=c.id) m,EXISTS(SELECT 1 FROM members m WHERE m.cid=c.id AND m.uid=?) inn FROM clubs c JOIN users u ON u.id=c.uid WHERE c.hid=0${HB} ORDER BY m DESC,c.at DESC LIMIT 50`, mid, mid) });
      case 'P club': { need(); await daily('cl', 3); const n = txt(b.n, 60); if (n.length < 3) throw new Bad('اكتب اسم النادي.'); const r = await run('INSERT INTO clubs(uid,n,d,bk,at) VALUES(?,?,?,?,?)', me.id, n, txt(b.d, 300), txt(b.bk, 200), now), id = r.meta.last_row_id; await run('INSERT INTO members(cid,uid,at) VALUES(?,?,?)', id, me.id, now); return J({ ok: true, id }); }
      case 'P join': need(); if (b.on) { if (!await one('SELECT id FROM clubs WHERE id=? AND hid=0', b.id | 0)) throw new Bad('النادي غير موجود.', 404); await run('INSERT OR IGNORE INTO members(cid,uid,at) VALUES(?,?,?)', b.id | 0, me.id, now); } else await run('DELETE FROM members WHERE cid=? AND uid=?', b.id | 0, me.id); return J({ ok: true });
      case 'G posts': return J({ ok: true, list: await all(`SELECT p.id,p.txt,p.at,${U},p.uid=? mine FROM posts p JOIN users u ON u.id=p.uid WHERE p.cid=? AND p.hid=0${HB} ORDER BY p.at DESC LIMIT 60`, mid, +url.searchParams.get('c') | 0, mid) });
      case 'P post': { need(); await daily('ps', 100); const x = txt(b.txt, 1000); if (!x) throw new Bad('اكتب شي أول.'); if (!await one('SELECT m.cid FROM members m JOIN clubs c ON c.id=m.cid WHERE m.cid=? AND m.uid=? AND c.hid=0', b.c | 0, me.id)) throw new Bad('انضم للنادي أول.', 403); await run('INSERT INTO posts(cid,uid,txt,at) VALUES(?,?,?,?)', b.c | 0, me.id, x, now); return J({ ok: true }); }
      case 'P report': need(); await daily('rp', 20); if (!['rev', 'quote', 'post', 'club', 'user'].includes(b.k)) throw new Bad('نوع غير معروف.'); await run('INSERT OR IGNORE INTO reports(uid,kind,ref,why,at) VALUES(?,?,?,?,?)', me.id, b.k, txt(b.ref, 60), txt(b.why, 300), now); return J({ ok: true });
      case 'G picks': return J({ ok: true, list: await all('SELECT id,t,a,why FROM picks ORDER BY at DESC LIMIT 12') });
      case 'P err': { if (over('er:' + ip, 10, 6e4)) return J({ ok: true }); const m = txt(b.m, 300); if (m) { const k = (await sha(m + '|' + txt(b.v, 12))).slice(0, 32); await run('INSERT INTO errs(k,msg,ver,n,at) VALUES(?,?,?,1,?) ON CONFLICT(k) DO UPDATE SET n=n+1,at=excluded.at', k, m, txt(b.v, 12), now); } return J({ ok: true }); }
      case 'G admin': {
        needMod(); const C = async s => (await one(s)).n, d7 = now - 7 * 864e5;
        const REP = await all("SELECT r.id,r.kind,r.ref,r.why,r.at,u.name FROM reports r JOIN users u ON u.id=r.uid WHERE r.st='open' ORDER BY r.at DESC LIMIT 50");
        for (const r of REP) { const T = { rev: ['revs', 'txt'], quote: ['quotes', 'txt'], post: ['posts', 'txt'], club: ['clubs', 'n'] }[r.kind]; r.body = T ? ((await one(`SELECT ${T[1]} x FROM ${T[0]} WHERE id=?`, r.ref | 0)) || {}).x : r.ref; }
        const o = { ok: true, role: me.role, n: { users: await C('SELECT COUNT(*) n FROM users'), week: (await one('SELECT COUNT(*) n FROM users WHERE seen>?', d7)).n, revs: await C('SELECT COUNT(*) n FROM revs'), quotes: await C('SELECT COUNT(*) n FROM quotes'), clubs: await C('SELECT COUNT(*) n FROM clubs WHERE hid=0'), posts: await C('SELECT COUNT(*) n FROM posts'), sync: await C('SELECT COUNT(*) n FROM sync') }, reports: REP, picks: await all('SELECT id,t,a,why FROM picks ORDER BY at DESC') };
        if (me.role === 'admin') Object.assign(o, { used: await all('SELECT day,k,n FROM used ORDER BY day DESC LIMIT 60'), errs: await all('SELECT msg,ver,n,at FROM errs ORDER BY at DESC LIMIT 30'), users: await all('SELECT name,disp,role,ban,at,seen FROM users ORDER BY seen DESC LIMIT 60'), log: await all('SELECT l.act,l.ref,l.at,u.name FROM oplog l LEFT JOIN users u ON u.id=l.uid ORDER BY l.id DESC LIMIT 40') });
        return J(o);
      }
      case 'P resolve': { needMod(); const r = await one('SELECT * FROM reports WHERE id=?', b.id | 0); if (!r) throw new Bad('البلاغ غير موجود.', 404); const T = { rev: 'revs', quote: 'quotes', post: 'posts', club: 'clubs' }[r.kind]; if (b.hide && T) await run(`UPDATE ${T} SET hid=1 WHERE id=?`, r.ref | 0); await run('UPDATE reports SET st=? WHERE kind=? AND ref=?', b.hide ? 'hidden' : 'kept', r.kind, r.ref); await log(b.hide ? 'إخفاء محتوى' : 'رفض بلاغ', r.kind + ' ' + r.ref); return J({ ok: true }); }
      case 'P setuser': { needAdm(); const n = nm(b.n), u = await one('SELECT id,role FROM users WHERE name=?', n); if (!u || u.id === me.id) throw new Bad('غير ممكن.'); if (b.ban != null) { await run('UPDATE users SET ban=? WHERE id=?', b.ban ? 1 : 0, u.id); if (b.ban) await run('DELETE FROM sess WHERE uid=?', u.id); await log(b.ban ? 'إيقاف حساب' : 'إعادة حساب', n); } if (['user', 'mod'].includes(b.role)) { await run('UPDATE users SET role=? WHERE id=?', b.role, u.id); await log('تغيير دور إلى ' + b.role, n); } return J({ ok: true }); }
      case 'P pick': needMod(); if (b.del) { await run('DELETE FROM picks WHERE id=?', b.del | 0); await log('حذف اختيار محرر', b.del); } else { const t = txt(b.t, 150); if (!t) throw new Bad('اكتب اسم الكتاب.'); await run('INSERT INTO picks(t,a,why,at) VALUES(?,?,?,?)', t, txt(b.a, 100), txt(b.why, 300), now); await log('إضافة اختيار محرر', t); } return J({ ok: true });
    }
    return J({ ok: false, message: 'غير موجود.' }, 404);
  } catch (e) { return e instanceof Bad ? J({ ok: false, message: e.message }, e.s) : J({ ok: false, message: 'صار خلل بالخادم، جرّب بعد شوي.' }, 500); }
}

/* ===================== أوضاع الذكاء: بطاقات، خرائط، بحث، معلم، اكتشاف، مقارنة ===================== */
const HONEST = 'قواعد الأمانة: لا تخترع مراجع أو أسماء كتب أو أقوالاً أو أرقاماً. كل معلومة من المقاطع المرفقة اختمها برقم المقطع مثل [2]. ما تستنتجه أنت ابدأه بكلمة «استنتاج:»، وما لا تتأكد منه ابدأه بـ«غير مؤكد:». لا تقل إنك قرأت كتاباً كاملاً، فأنت لا ترى إلا المقاطع المرفقة. اكتب بعربية فصيحة واضحة.';
const AIX = {
  cards: { json: 1, src: 1, p: 'أنشئ من المقاطع فقط 8 بطاقات مراجعة. أعد JSON: {"cards":[{"q":"سؤال قصير","a":"جواب من جملة أو جملتين","p":"رقم المقطع"}]}' },
  map: { json: 1, src: 1, p: 'استخرج من المقاطع فقط خريطة مفاهيم. أعد JSON: {"center":"المفهوم المركزي","nodes":[{"t":"مفهوم من كلمة إلى ثلاث","n":"شرح بجملة","p":"اسم المفهوم الأب أو المركزي"}]} بين 6 و14 مفهوماً.' },
  research: { src: 1, p: 'أنت مساعد بحث. من ملخصات الدراسات المرفقة فقط: لخّص الموضوع، ثم نقاط الاتفاق، ثم نقاط الاختلاف، ثم الفجوات، ثم مخطط بحث مقترح.' },
  compare: { src: 1, p: 'قارن بين الطرفين من المقاطع المرفقة: الفكرة، والمنهج، والأسلوب، ومواضع الاتفاق والاختلاف. نبّه إذا كانت المقاطع لا تكفي.' },
  teacher: { p: 'أنت مدرّس صبور. اشرح الموضوع بحسب المستوى المذكور في السؤال بخطوات قصيرة ومثال، ثم اختم بسؤال واحد تفاعلي. إذا كانت رسالة الطالب جواباً على سؤالك السابق فصحّحه أولاً وحدّد موضع الضعف وأعد الشرح بأسلوب مختلف.' },
  discover: { p: 'أنت دليل معرفي. من اهتمامات القارئ المذكورة اقترح رحلة من خمس محطات: موضوع كل محطة، ولماذا ترتبط بما قبلها، وكلمة بحث قصيرة. لا تذكر عنوان كتاب إلا إذا كنت متأكداً من وجوده.' }
};
async function aiExtra(b, env, J) {
  const T = AIX[b.task], q = txt(b.q, 800); let used = 0, body = '';
  (Array.isArray(b.ctx) ? b.ctx : []).slice(0, 30).forEach((c, i) => { const t = txt(c && c.text, 3500); if (t && used + t.length < 24000) { used += t.length; body += `\n[${i + 1}] ${txt(c.s, 160)}\n${t}\n`; } });
  if (T.src && !body) return J({ error: 'no_text', message: 'ماكو نص كافي للتحليل.' }, 422); if (!T.src && !q) return J({ error: 'empty', message: 'اكتب سؤالك.' }, 400);
  const mem = txt(b.mem, 400), hist = (Array.isArray(b.hist) ? b.hist : []).slice(-6).map(h => `الطالب: ${txt(h.q, 400)}\nأنت: ${txt(h.a, 900)}`).join('\n\n');
  const user = `${hist ? 'سياق المحادثة:\n' + hist + '\n\n' : ''}${mem ? 'اهتمامات القارئ (بموافقته): ' + mem + '\n' : ''}${q ? 'الطلب: ' + q + '\n' : ''}${body ? '<المقاطع>' + body + '</المقاطع>' : ''}`;
  const system = T.p + '\n' + HONEST;
  const key = !hist && !mem && new Request('https://midad.cache/aix/' + await sha(b.task + system + user)), hit = key && await caches.default.match(key); if (hit) return J({ ok: true, answer: await hit.text(), cached: true });
  let ans = '', msg = '';
  if (env.GEMINI_API_KEY) {
    const E = String(env.GEMINI_MODEL || '').trim().replace(/^models\//, '').toLowerCase();
    for (const m of [...new Set([/^[a-z0-9][a-z0-9.\-]{2,60}$/.test(E) ? E : '', 'gemini-flash-latest', 'gemini-2.5-flash', 'gemini-flash-lite-latest'].filter(Boolean))]) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY }, body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [{ text: user }] }], generationConfig: { maxOutputTokens: 6000, temperature: T.json ? 0.2 : 0.5, ...(T.json ? { responseMimeType: 'application/json' } : {}) } }) }).catch(() => null);
      const j = r ? await r.json().catch(() => ({})) : {}; if (r && r.ok) { ans = ((((j.candidates || [])[0] || {}).content || {}).parts || []).filter(x => !x.thought).map(x => x.text || '').join('').trim(); if (ans) break; } else if (r && ![400, 404, 429, 500, 503].includes(r.status)) break; else if (r && r.status === 429) msg = 'خلص الحد المجاني اليومي للذكاء، يتجدد باچر.';
    }
  }
  if (!ans && env.ANTHROPIC_API_KEY) { const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' }, body: JSON.stringify({ model: env.AI_MODEL || 'claude-haiku-5-5', max_tokens: 2500, system, messages: [{ role: 'user', content: user }] }) }); const j = await r.json().catch(() => ({})); if (r.ok) ans = (j.content || []).map(x => x.text || '').join('').trim(); }
  if (!ans && !env.GEMINI_API_KEY && !env.ANTHROPIC_API_KEY) return J({ error: 'not_configured', message: 'المساعد الذكي غير مفعّل على هذا الخادم.' }, 503);
  if (!ans) return J({ error: 'provider', message: msg || 'المساعد ما جاوب، جرّب بعد شوي.' }, 502);
  if (T.json) { ans = ans.replace(/^```(json)?|```$/g, '').trim(); try { JSON.parse(ans); } catch { return J({ error: 'provider', message: 'الجواب وصل ناقص، جرّب مرة ثانية.' }, 502); } }
  if (key) await caches.default.put(key, new Response(ans, { headers: { 'cache-control': 'public, max-age=604800' } })).catch(() => { });
  return J({ ok: true, answer: ans });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/') && url.pathname !== '/api/health' && url.pathname !== '/api/push/tick') {
      if (foreign(request, url)) return err('forbidden', 403);
      if (/^\/api\/ai\/?$/.test(url.pathname) && request.method === 'POST' && !request.headers.get('origin')) return err('forbidden', 403);
      const dbg = url.pathname.startsWith('/api/r/') || url.searchParams.get('raw') === '1';
      if (over((dbg ? 'r:' : 'a:') + ipOf(request), dbg ? 30 : 1200, 6e4)) return slow('طلبات كثيرة، انتظر دقيقة.');
    }
    if (url.pathname.replace(/\/$/, '') === '/api/fetch') {
      if (request.method === 'OPTIONS') return onRequestOptions();
      if (request.method === 'GET') return onRequestGet({ request });
      return new Response('method not allowed', { status: 405 });
    }
    if (url.pathname.replace(/\/$/, '') === '/api/libiq') return libiq(request);
    if (url.pathname.replace(/\/$/, '') === '/api/aco') return aco(request);
    if (url.pathname.replace(/\/$/, '') === '/api/shtaf') return shTafsir(url);
    if (url.pathname.replace(/\/$/, '') === '/api/rafed') return rafedApi(url);
    if (url.pathname.replace(/\/$/, '') === '/api/amthal') return amthalApi(url);
    if (url.pathname.replace(/\/$/, '') === '/api/sistani') return sistaniApi(url);
    if (url.pathname.replace(/\/$/, '') === '/api/hindawi') return hindawiApi(url);
    if (url.pathname.replace(/\/$/, '') === '/api/alfeker') return alfekerApi(url);
    if (url.pathname.replace(/\/$/, '') === '/api/who') return whoApi(url);
    if (url.pathname.replace(/\/$/, '') === '/api/loc') return locApi(url);
    if (url.pathname.replace(/\/$/, '') === '/api/duasorg') return duasOrgApi(url);
    if (url.pathname === '/api/wikibooks') return wbApi(url, ctx);
    if (url.pathname === '/api/dspace') return dspaceApi(url);
    if (url.pathname === '/api/commons') return commonsApi(url, ctx);
    if (url.pathname === '/api/hsoub') return hsoubApi(url);
    if (url.pathname.startsWith('/api/push/')) return pushApi(request, url, env);
    if (url.pathname.replace(/\/$/, '') === '/api/horoscope') return horoscopeApi(url, env, ctx);
    if (url.pathname.replace(/\/$/, '') === '/api/e3rab') return e3rabApi(url);
    if (url.pathname.replace(/\/$/, '') === '/api/ai') { const r = await aiHandler(request, env || {}); if (request.method === 'POST' && r.ok && env.DB) ctx.waitUntil(bump(env, 'ai')); return r; }
    if (url.pathname.startsWith('/api/hub/')) return hubApi(request, url, env || {});
    if (url.pathname.replace(/\/$/, '') === '/api/acon') {
      const id = (url.searchParams.get('id') || '').replace(/[^a-z0-9_]/gi, '');
      if (!id) return err('missing id', 400);
      try {
        const r = await fetch(`https://sites.dlib.nyu.edu/viewer/books/${id}/1?embed=1`, { headers: { 'user-agent': 'Mozilla/5.0 MidadReader/1.0' }, cf: { cacheTtl: 2592000, cacheEverything: true } });
        const t = await r.text(); const n = +((t.match(/data-sequence-count="(\d+)"/) || t.match(/class="sequence_count">(\d+)/) || [])[1] || 0);
        return new Response(JSON.stringify({ ok: !!n, id, n }), { headers: { ...CORS, 'content-type': 'application/json', 'cache-control': 'public, max-age=2592000' } });
      } catch (e) { return err('acon failed', 502); }
    }
    if (url.pathname.startsWith('/api/r/')) { const u = new URL(request.url); u.pathname = '/api/fetch'; u.search = '?raw=1&u64=' + url.pathname.slice(7) + (url.searchParams.get('grep') ? '&grep=' + encodeURIComponent(url.searchParams.get('grep')) : '') + (url.searchParams.get('head') ? '&head=1' : ''); return onRequestGet({ request: new Request(u.toString()) }); }
    if (url.pathname === '/api/health') return new Response(JSON.stringify({ ok: true, server: 'midad' }), { headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' } });
    return secure(await env.ASSETS.fetch(request));
  }
};
