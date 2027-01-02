
{
/* ---------- أدوات ---------- */
const $=s=>document.querySelector(s);
const ar=n=>Number(n).toLocaleString('ar-EG');
const ary=n=>Number(n).toLocaleString('ar-EG',{useGrouping:false});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const enc=encodeURIComponent;
const norm=s=>String(s).toLowerCase().replace(/[ً-ْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه');
const isAr=s=>/[؀-ۿ]/.test(s||'');
const strip=h=>{try{return new DOMParser().parseFromString(String(h||''),'text/html').body.textContent.trim()}catch(e){return ''}};
const first=v=>Array.isArray(v)?v[0]:v;
/* مفتاح اليوم بتوقيت جهاز المستخدم: اليوم الجديد يبدي ١٢ بالليل عنده مو بتوقيت غرينتش */
const lDay=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dayKey=o=>{const d=new Date();d.setDate(d.getDate()-o);return lDay(d)};
const today=()=>dayKey(0);
const ago=t=>{if(!t)return 'لم تتم المزامنة';const m=Math.round((Date.now()-t)/6e4);return m<1?'الآن':m<60?`منذ ${ar(m)} د`:m<1440?`منذ ${ar(Math.round(m/60))} س`:`منذ ${ar(Math.round(m/1440))} يوم`};
const toast=(m,ms)=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),ms||2000)};
const getRaw=(u,ms=14000)=>{const c=new AbortController();const t=setTimeout(()=>c.abort(),ms);return fetch(u,{signal:c.signal}).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r}).finally(()=>clearTimeout(t))};
const getJSON=(u,ms)=>getRaw(u,ms).then(r=>r.json());
const PROXY='/api/fetch?url=';
/* يجرب الاتصال المباشر، وإذا المنع من الموقع يمر عبر خادم مداد */
const getVia=async(u,ms=15000)=>{try{const r=await getRaw(u,ms);return {r,via:'direct'}}catch(e){const r=await getRaw(PROXY+enc(u),ms+5000);const ct=r.headers.get('content-type')||'';if(/json/.test(ct)&&!/opds/.test(ct)){const c=r.clone();try{const j=await c.json();if(j&&j.error&&Object.keys(j).length===1)throw new Error(j.error)}catch(x){if(x.message&&!/JSON|Unexpected/.test(x.message))throw x}}return {r,via:'proxy',final:r.headers.get('x-final-url')||u}}};
const PAL=[['#1f4e6b','#0e2536'],['#8a5a12','#4a2e06'],['#3b2157','#1a0d2b'],['#7a2e4f','#3a0f22'],['#22566b','#0b2530'],['#6b3d22','#2b160a'],['#2e5a3a','#0e2414'],['#3d3d5c','#16162a'],['#9a3b1b','#3d1306'],['#5a2a6b','#220e2e']];
const pal=s=>{let h=0;for(const ch of String(s))h=(h*31+ch.charCodeAt(0))>>>0;return PAL[h%PAL.length]};

/* ---------- المصادر المدمجة (روابط حقيقية تسمح للمتصفح بالاتصال) ---------- */
const BUILTIN={
 wiki:{n:'ويكي مصدر العربية',u:'ar.wikisource.org',type:'MediaWiki API',c:'#22566b',lic:'ملكية عامة',hosts:['wikisource.org']},
 ia:{n:'أرشيف الإنترنت',u:'archive.org',type:'Advanced Search API',c:'#1f4e6b',lic:'متاح للقراءة العامة',hosts:['archive.org']},
 ol:{n:'Open Library',u:'openlibrary.org',type:'Search API',c:'#7a2e4f',lic:'نسخ عامة فقط',hosts:['openlibrary.org']},
 gut:{n:'Project Gutenberg',u:'gutendex.com',type:'Gutendex API',c:'#3d3d5c',lic:'ملكية عامة',hosts:['gutenberg.org','gutendex.com']},
 libiq:{n:'المكتبة الرقمية العراقية',u:'dl.lib.iq',type:'lib.iq API',c:'#1f6b8a',lic:'منشورة للعامة من المكتبة (العتبة الحسينية المقدسة)',hosts:['lib.iq']},
 gb:{n:'كتب Google المجانية',u:'books.google.com',type:'Books API',c:'#2f6fb0',lic:'كتب مجانية وملكية عامة فقط',hosts:['books.google.com','googleapis.com']},
 sw:{n:'StoryWeaver للأطفال',u:'storyweaver.org.in',type:'StoryWeaver API',c:'#d0662a',lic:'قصص أطفال بترخيص مفتوح',hosts:['storyweaver.org.in']},
 tr:{n:'تراث (المكتبة الشاملة)',u:'turath.io',type:'Turath API',c:'#5a3a1a',lic:'كتب التراث الإسلامي والعربي المنشورة مجاناً',hosts:['turath.io','shamela.ws']},
 aco:{n:'المجموعات العربية ACO',u:'aco.dlib.nyu.edu',type:'ACO (NYU)',c:'#57068c',lic:'كتب عربية ملكية عامة من جامعات نيويورك والقاهرة والأمريكية ببيروت',hosts:['dlib.nyu.edu']},
 hw:{n:'مؤسسة هنداوي',u:'hindawi.org',type:'Hindawi',c:'#b4442b',lic:'كتب عربية مجانية (روايات عربية وعالمية مترجمة) تتيحها مؤسسة هنداوي للقراءة',hosts:['hindawi.org','safahat.org']},
 pc:{n:'Pepper&Carrot (مانجا مفتوحة)',u:'peppercarrot.com',type:'Webcomic CC-BY',c:'#d4702a',lic:'قصة مصوّرة بأسلوب الأنمي بترخيص مفتوح (Creative Commons) مترجمة للعربية',hosts:['peppercarrot.com']},
 who:{n:'منظمة الصحة العالمية',u:'iris.who.int',type:'WHO IRIS',c:'#0a7bbd',lic:'أكثر من ١٦ ألف منشور عربي مفتوح (CC BY-NC-SA) في الصحة والطب والتغذية والصحة النفسية',hosts:['iris.who.int']},
 ab:{n:'مكتبة أهل البيت (ع)',u:'ablibrary.net',type:'نص كامل',c:'#0f4c50',lic:'مكتبة أهل البيت الإلكترونية، الإصدار الرابع. النص ينفتح صفحة صفحة من موقعها',hosts:['ablibrary.net']},
 af:{n:'شبكة الفكر',u:'alfeker.net',type:'Alfeker',c:'#5b6b2e',lic:'مكتبة إسلامية شيعية بأكثر من ٥٧٠٠ كتاب: قرآن وعقائد وفقه وحديث وتاريخ وأخلاق وأدب',hosts:['alfeker.net']},
 kt:{n:'كتوباتي',u:'ktobati.com',type:'فهرس وقراءة بموقعه',c:'#6d2140',lic:'مكتبة عربية بأكثر من ٨٠ ألف كتاب ورواية. القراءة تنفتح بموقعها',hosts:['ktobati.com']},
 nr:{n:'مكتبة نور',u:'noor-book.com',type:'فهرس وقراءة بموقعها',c:'#0e4f57',lic:'فهرس عناوين مكتبة نور. القراءة تنفتح بموقعها',hosts:[]},
 loc:{n:'مكتبة الكونغرس',u:'loc.gov',type:'LOC API',c:'#7a5a1f',lic:'كتب ومخطوطات عربية وإسلامية بالملكية العامة (ومنها مجموعة المكتبة الرقمية العالمية) بصيغة PDF: تاريخ وأدب وعلوم وفقه وجغرافيا',hosts:['loc.gov']},
 wb:{n:'ويكي الكتب العربية',u:'ar.wikibooks.org',type:'MediaWiki API',c:'#2f6b3a',lic:'كتب تعليمية حرة (CC BY-SA) يكتبها متطوعون: برمجة وحاسوب، رياضيات، علوم، لغات، طبخ ومهارات',hosts:['wikibooks.org']},
 cm:{n:'ويكيميديا كومنز',u:'commons.wikimedia.org',type:'MediaWiki API',c:'#0b5e8a',lic:'مئات الكتب العربية المصوّرة بالملكية العامة أو برخصة حرة: أدب وتاريخ وعلوم ومعاجم',hosts:['wikimedia.org']},
 qu:{n:'جامعة قطر',u:'qspace.qu.edu.qa',type:'DSpace API',c:'#8a1538',lic:'كتب وفصول ورسائل ماجستير ودكتوراه عربية تتيحها الجامعة للقراءة',hosts:['qspace.qu.edu.qa']},
 aub:{n:'الجامعة الأمريكية في بيروت',u:'scholarworks.aub.edu.lb',type:'DSpace API',c:'#6d1f3a',lic:'رسائل وبحوث عربية متاحة للعامة: أدب ولغة وتربية ومجتمع وصحة',hosts:['scholarworks.aub.edu.lb']},
 hs:{n:'أكاديمية حسوب',u:'academy.hsoub.com',type:'Hsoub',c:'#2a6fb5',lic:'كتب عربية في البرمجة والعمل الحر وريادة الأعمال والتصميم برخصة CC BY-NC-SA',hosts:['academy.hsoub.com']},
 unep:{n:'الأمم المتحدة للبيئة',u:'wedocs.unep.org',type:'DSpace API',c:'#1a8a6a',lic:'تقارير وأدلة عربية مفتوحة في البيئة والمناخ',hosts:['wedocs.unep.org']},
 wl:{n:'موقع الشيخ أحمد الوائلي',u:'al-waeli.com',type:'كتب PDF ومحاضرات',c:'#6b3f22',lic:'منشورة للتحميل بموقع الشيخ وأرشيف الإنترنت',hosts:['al-waeli.com','archive.org']},
 cg:{n:'CGIAR للبحوث الزراعية',u:'cgspace.cgiar.org',type:'DSpace API',c:'#4f7a1f',lic:'أدلة وكتيبات عربية مفتوحة في الزراعة والمياه والمناخ',hosts:['cgspace.cgiar.org']},
 lv:{n:'LibriVox كتب صوتية',u:'librivox.org',type:'LibriVox API',c:'#6b4fa0',lic:'تسجيلات صوتية ملكية عامة',hosts:['librivox.org']}};
const BLOCK=['welib','annas-archive','annas-','libgen','library.lol','z-lib','zlib','1lib','pdfdrive','sci-hub','b-ok','singlelogin'];
const SUGG=[['https://standardebooks.org/feeds/opds','Standard Ebooks (OPDS)'],['https://m.gutenberg.org/ebooks.opds/','Gutenberg OPDS'],['https://bookserver.archive.org/catalog/','أرشيف الإنترنت OPDS']];

const MEM={};
const mkB=o=>{o.id=o.src+':'+o.key;if(o.t&&o.t.indexOf('_')>=0)o.t=o.t.replace(/_+/g,' ').replace(/\s+/g,' ').trim();if(!o.lang)o.lang=isAr(o.t)?'ar':'en';o.c=pal(o.t);MEM[o.id]=o;return o};
const getB=id=>MEM[id]||S.books[id];
const A={
 wiki:{async search(q,o){const pg=o.page||1;
   const j=await getJSON(`https://ar.wikisource.org/w/api.php?action=query&list=search&srsearch=${enc(q)}&srnamespace=0&srlimit=40&sroffset=${(pg-1)*40}&srprop=wordcount|snippet&format=json&origin=*`);
   const all=(j.query&&j.query.search||[]).filter(r=>!r.title.includes('/')&&!S.empty[`wiki:${r.title}`]);
   /* نبقي بس الكتب اللي بيها نص فعلي: صفحات طويلة، أو صفحات فهرس إلها أجزاء */
   const big=all.filter(r=>(r.wordcount||0)>=2000),small=all.filter(r=>(r.wordcount||0)<2000);
   let withParts=new Set();
   if(small.length){try{const lj=await getJSON(`https://ar.wikisource.org/w/api.php?action=query&prop=links&plnamespace=0&pllimit=max&titles=${small.map(r=>enc(r.title)).join('|')}&format=json&origin=*&redirects=1`);
     Object.values(lj.query&&lj.query.pages||{}).forEach(pg=>{const n=(pg.links||[]).filter(l=>l.title.startsWith(pg.title+'/')).length;if(n>=2)withParts.add(pg.title)});
     (lj.query&&lj.query.redirects||[]).forEach(r=>{if(withParts.has(r.to))withParts.add(r.from)})}catch(e){}}
   const keep=new Set([...big.map(r=>r.title),...withParts]);
   const l=all.filter(r=>keep.has(r.title)).map(r=>mkB({src:'wiki',key:r.title,t:r.title,a:'',lang:'ar',kind:'wiki',d:strip(r.snippet).slice(0,240)}));l.more=!!j.continue;l.total=((j.query||{}).searchinfo||{}).totalhits||0;return l}},
 ia:{async search(q,o){const pg=o.page||1;
   const qq=`${o.ts&&q?`(title:(${q}) OR creator:(${q}) OR subject:(${q}))`:`(${q||'*'})`} AND mediatype:(${o.media||'texts'}) AND NOT collection:(inlibrary OR printdisabled OR lendinglibrary OR americana_restricted)`+(o.ar?' AND language:(ara OR arabic OR Arabic)':'')+(o.fresh?' AND licenseurl:(*creativecommons* OR *publicdomain*)':'');
   const j=await getJSON(`https://archive.org/advancedsearch.php?q=${enc(qq)}&fl%5B%5D=identifier&fl%5B%5D=title&fl%5B%5D=creator&fl%5B%5D=year&fl%5B%5D=language&fl%5B%5D=description&fl%5B%5D=downloads${o.fresh?'&fl%5B%5D=addeddate':''}&rows=30&page=${pg}&sort%5B%5D=${o.fresh?'addeddate':'downloads'}+desc&output=json`);
   const R=j.response||{};const l=(R.docs||[]).filter(d=>d.title&&!/^[a-z_\-]*\d+[a-z0-9_\-]*$/i.test(String(first(d.title)).trim())).map(d=>{const L=[].concat(d.language||[]).join(' ').toLowerCase();return mkB({src:'ia',media:o.media||'texts',key:d.identifier,t:first(d.title),a:first(d.creator)||'',year:d.year,lang:/ara|arab/.test(L)||isAr(first(d.title))?'ar':'en',kind:'ia',ref:d.identifier,cover:`https://archive.org/services/img/${enc(d.identifier)}`,pop:+d.downloads||0,add:String(d.addeddate||'').slice(0,10),d:strip(first(d.description)).slice(0,300)})});l.more=(R.numFound||0)>pg*30;l.total=R.numFound||0;return l}},
 ol:{async search(q,o){const pg=o.page||1;
   if(o.subj){const j=await getJSON(`https://openlibrary.org/subjects/${enc(o.subj)}.json?ebooks=true&limit=30&offset=${(pg-1)*30}`);
    const l=(j.works||[]).filter(w=>w.availability&&w.availability.status==='open'&&(w.ia||w.availability.identifier)).map(w=>{const ia=w.availability.identifier||w.ia;return mkB({src:'ol',key:w.key.replace('/works/',''),t:w.title,a:((w.authors||[])[0]||{}).name||'',year:w.first_publish_year,kind:'ia',ref:ia,cover:w.cover_id?`https://covers.openlibrary.org/b/id/${w.cover_id}-M.jpg`:`https://archive.org/services/img/${enc(ia)}`,d:''})});l.more=(j.work_count||0)>pg*30;l.total=j.work_count||0;return l}
   const j=await getJSON(`https://openlibrary.org/search.json?q=${enc((q||'classic')+(o.ar?' language:ara':''))}&fields=key,title,author_name,first_publish_year,cover_i,language,ia,ebook_access&limit=60&page=${pg}`);
   const docs=j.docs||[];const OLT=j.numFound||0;const l=docs.filter(d=>d.ebook_access==='public'&&d.ia&&d.ia.length).map(d=>mkB({src:'ol',key:d.key.replace('/works/',''),t:d.title,a:(d.author_name||[])[0]||'',year:d.first_publish_year,lang:(d.language||[]).includes('ara')||isAr(d.title)?'ar':'en',kind:'ia',ref:d.ia[0],cover:d.cover_i?`https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg`:`https://archive.org/services/img/${enc(d.ia[0])}`,d:''}));l.more=docs.length===60;l.total=OLT;return l}},
 gut:{async search(q,o){const pg=o.page||1;
   const p=['page='+pg];if(q)p.push('search='+enc(q));if(o.ar)p.push('languages=ar');if(o.topic)p.push('topic='+enc(o.topic));
   const j=await getJSON(`https://gutendex.com/books/?${p.join('&')}`);
   const l=(j.results||[]).map(r=>{const f=r.formats||{};return mkB({src:'gut',key:String(r.id),t:r.title,a:(r.authors[0]||{}).name||'',lang:(r.languages||[]).includes('ar')?'ar':(isAr(r.title)?'ar':'en'),kind:'gut',ref:r.id,cover:f['image/jpeg']||'',txt:f['text/plain; charset=utf-8']||f['text/plain; charset=us-ascii']||f['text/plain']||'',html:f['text/html']||f['text/html; charset=utf-8']||`https://www.gutenberg.org/ebooks/${r.id}`,d:(r.subjects||[]).slice(0,3).join(' · ')})});l.more=!!j.next;l.total=j.count||0;return l}}
};
/* كتب Google المجانية: كتب ملكية عامة أو مجانية بقرار ناشرها */
A.gb={async search(q,o){const pg=o.page||1;
 const j=await getJSON(`https://www.googleapis.com/books/v1/volumes?q=${enc(q||'subject:literature')}&filter=free-ebooks&printType=books&maxResults=30&startIndex=${(pg-1)*30}${o.ar?'&langRestrict=ar':''}`);
 const l=(j.items||[]).map(it=>{const v=it.volumeInfo||{},ac=it.accessInfo||{};return mkB({src:'gb',key:it.id,t:v.title+(v.subtitle?': '+v.subtitle:''),a:(v.authors||[])[0]||'',year:(v.publishedDate||'').slice(0,4),lang:v.language==='ar'||isAr(v.title)?'ar':'en',kind:'gb',ref:it.id,cover:((v.imageLinks||{}).thumbnail||'').replace('http:','https:'),pdf:(ac.pdf||{}).downloadLink||'',d:strip(v.description||'').slice(0,300)})});
 l.more=(j.totalItems||0)>pg*30&&l.length>0;l.total=j.totalItems||0;return l}};
/* ACO: آلاف الكتب العربية المطبوعة القديمة (ملكية عامة) مع ملفات PDF */
A.aco={async search(q,o){const pg=o.page||1;
 const j=await getJSON(`/api/aco?q=${enc(q||'كتاب')}&page=${pg}`,30000);
 const l=(j.books||[]).map(x=>mkB({src:'aco',key:x.id,t:x.t,a:x.a||'',year:x.year,lang:'ar',kind:'aco',ref:x.id,pdf:`http://mc.dlib.nyu.edu/files/books/${x.id}/${x.id}_lo.pdf`,d:x.tl&&x.tl!==x.t?x.tl:''}));
 l.more=(j.total||0)>pg*24&&l.length>0;l.total=j.total||0;return l}};
/* StoryWeaver: قصص أطفال مصوّرة بترخيص مفتوح، عربي وإنجليزي */
A.sw={async search(q,o){const pg=o.page||1;
 const g=await getVia(`https://storyweaver.org.in/api/v1/books-search?page=${pg}&per_page=24${q?'&query='+enc(q):''}&languages[]=${enc(o.lang||'Arabic')}`,20000);const j=await g.r.json();
 const l=(j.data||[]).map(x=>{const js=JSON.stringify(x.coverImage||x.cover_image||x);const cov=(js.match(/https:[^"]+illustration_crops[^"]+size3[^"]+/)||js.match(/https:[^"]+illustration_crops[^"]+/)||[''])[0];
  return mkB({src:'sw',key:String(x.id),t:x.title,a:((x.authors||[])[0]||{}).name||'',lang:(o.lang||'Arabic')==='Arabic'?'ar':'en',kind:'sw',ref:x.slug||x.id,cover:cov,d:strip(x.description||x.synopsis||'').slice(0,240)})});
 const md=j.metadata||{};l.more=(md.hits||0)>pg*24||(md.total_pages||0)>pg;l.total=md.hits||0;return l}};
/* تراث: مكتبة الشاملة (آلاف كتب التراث الإسلامي لكل المذاهب) — البحث بالنص ثم نجمع النتائج حسب الكتاب */
const TRB='https://api.turath.io';
A.tr={async search(q,o){const pg=o.page||1;
 const g=await getVia(`${TRB}/search?q=${enc(q||'الحمد لله')}&page=${pg}`,20000);const j=await g.r.json();const seen=new Set(),out=[];
 (j.data||[]).forEach(x=>{let m={};try{m=typeof x.meta==='string'?JSON.parse(x.meta):(x.meta||{})}catch(e){}if(!x.book_id||seen.has(x.book_id)||!m.book_name)return;seen.add(x.book_id);
  out.push(mkB({src:'tr',key:String(x.book_id),t:m.book_name,a:m.author_name||'',lang:'ar',kind:'tr',ref:x.book_id,d:strip(x.snip||'').slice(0,200)}))});
 out.more=(j.data||[]).length>0&&(j.count||0)>pg*(j.data||[]).length;return out}};
/* مكتبة أهل البيت: ref = "رقم:صفحات" لكل جزء، والأجزاء تنقرأ ككتاب واحد متواصل */
const abV=b=>String(b.ref).split(',').map(x=>{const [id,n]=x.split(':');return {id,n:Math.max(1,+n||300)}}),abN=b=>abV(b).reduce((a,v)=>a+v.n,0);
const abAt=(b,p)=>{const V=abV(b);let i=0,q=p;while(i<V.length-1&&q>V[i].n){q-=V[i].n;i++}return {i,v:V[i],q,c:V.length}};
const abBl=t=>{const o=[];String(t||'').split('\n').forEach(x=>{x=x.trim();if(!x)return;if(/^(?:———|_{4,}|-{5,}|\*{5,})$/.test(x)){o.push({k:'h',t:'الهوامش'});return}o.push({k:'p',t:x})});return o.length?o:[{k:'p',t:'—'}]};
const abFl={};let jbKick=0;
/* انتظار يوقف إذا انلغت المهمة، أو يقصر إذا رجع النت */
const nap=async(ms,job,kick)=>{const t=Date.now()+ms,k=jbKick;for(;;){if(job&&job.stop)throw new Error('stop');const l=t-Date.now();if(l<=0||(kick&&jbKick!==k))return;await new Promise(z=>setTimeout(z,Math.min(250,l)))}};
/* نجيب كم صفحة سوية ونحفظهن، حتى التقليب يصير فوري */
/* المصدر يسمح بعدد محدود من الصفحات كل نص دقيقة: إذا كال انتظر ننتظر المدة الي يحددها ونكمل من وين وقفنا */
let abGate=0;
function abFetch(id,p,n,job){const key=id+':'+p+':'+n;return abFl[key]=abFl[key]||(async()=>{const got=new Map(),nf=new Set();let bad=0;
 await Promise.all(Array.from({length:n},(_,i)=>IDB.get(`ab:${id}:${p+i}`).then(x=>{if(x)got.set(p+i,x)}).catch(()=>{})));
 for(;;){const ms=Array.from({length:n},(_,i)=>p+i).filter(x=>!got.has(x)&&!nf.has(x));if(!ms.length)break;
  let e=ms[0];while(ms.includes(e+1))e++;
  if(abGate>Date.now())await nap(abGate-Date.now(),job);
  let j=null;try{j=await getJSON(`/api/ablib?b=${id}&p=${ms[0]}&n=${e-ms[0]+1}&r=1`,45000)}catch(x){}
  if(job&&job.stop)throw new Error('stop');
  if(!j||!j.ok){if(++bad>3)throw new Error('net');await nap(700+bad*1200,job);continue}
  const L=j.pages.map(x=>[x[0],abBl(x[1])]);L.forEach(x=>got.set(x[0],x[1]));(j.nf||[]).forEach(x=>nf.add(x));
  const sv=await Promise.all(L.map(x=>IDB.set(`ab:${id}:${x[0]}`,x[1]).then(()=>1,()=>0)));if(job&&sv.includes(0))throw new Error('quota');
  if(j.wait)abGate=Math.max(abGate,Date.now()+j.wait*1000);
  if(L.length||(j.nf||[]).length)bad=0;else if(++bad>3)throw new Error('net')}
 return [...got].sort((a,b)=>a[0]-b[0])})().finally(()=>{delete abFl[key]})}
async function abPage(b,p){const {v,q,i,c}=abAt(b,p),k=await IDB.get(`ab:${v.id}:${q}`).catch(()=>null);if(k)return k;const f=q-((q-1)%4),L=await abFetch(v.id,f,4),x=L.find(z=>z[0]===q);if(x)return x[1];if(i<c-1)return [{k:'p',t:'—'}];throw Object.assign(new Error('end'),{end:1})}
const pgOf=(b,p)=>b.kind==='ab'?abPage(b,p):trPage(b.ref,p);
const abLb=(b,p)=>{const x=abAt(b,p);return x.c>1?`الجزء ${ar(x.i+1)}، صفحة ${ar(x.q)} من ${ar(x.v.n)}`:`صفحة ${ar(p)} من ${ar(x.v.n)}`};
async function trPage(id,p){const k=`tr:${id}:${p}`;const c=await IDB.get(k).catch(()=>null);if(c)return c;
 let j=null;/* تراث يحدد عدد الطلبات: ننتظر ونعيد حتى ما تضيع ولا صفحة */const u=`${TRB}/page?book_id=${id}&pg=${p}&ver=3`;for(let n=0;;n++){let e=null;try{const c=new AbortController(),t=setTimeout(()=>c.abort(),20000),r=await fetch(n%3===2?PROXY+enc(u):u,{signal:c.signal}).finally(()=>clearTimeout(t));if(r.status===404)throw Object.assign(new Error('end'),{end:1});j=await r.json().catch(()=>null);if(r.status===429||(j&&/rate/i.test(String(j.error||'')))||r.status>=500)e=new Error('rate');else if(!j||typeof j.text!=='string')throw Object.assign(new Error('end'),{end:1})}catch(x){if(x.end)throw x;e=x}if(!e)break;if(n>=9)throw e;await new Promise(z=>setTimeout(z,900+n*900+Math.random()*700))}
 const blocks=[];j.text.split('\n').forEach(line=>{const isH=/data-type="title"/.test(line);const t=strip(line).trim();if(!t)return;if(/^_{5,}$/.test(t)){blocks.push({k:'h',t:'الهوامش'});return}blocks.push({k:isH?'h':'p',t})});
 const out=blocks.length?blocks:[{k:'p',t:'—'}];IDB.set(k,out).catch(()=>{});return out}
/* مؤسسة هنداوي: كتب عربية مجانية، روايات عربية وعالمية مترجمة، نص كامل داخل مداد */
A.hw={async search(q,o){const pg=o.page||1,cat=o.cat||(!q?'novels':'');const r=await fetch(`/api/hindawi?${cat?'cat='+cat:'q='+enc(q)}&page=${pg}`);if(!r.ok)throw new Error('hw');const j=await r.json();
 const out=(j.books||[]).filter(x=>x.id&&x.t).map(x=>mkB({src:'hw',key:x.id,t:x.t,a:x.a||'',lang:'ar',kind:'hw',ref:x.id,cover:x.cover||'',d:x.d||''}));out.more=!!j.more&&out.length>0;if(j.total)out.total=j.total;return out}};
async function hwBook(b){let d=await IDB.get('hw:'+b.ref).catch(()=>null);if(!d){const r=await fetch(`/api/hindawi?id=${b.ref}&full=1`);if(!r.ok)throw new Error('net');d=await r.json();if(!d.ok||!(d.ch||[]).some(c=>c.p&&c.p.length))throw new Error('empty');IDB.set('hw:'+b.ref,d).catch(()=>{})}
 if(!b.a&&d.a){b.a=d.a.slice(0,80);remember(b)}const blocks=[];(d.ch||[]).forEach(c=>{if(d.ch.length>1&&c.t)blocks.push({k:'h',t:c.t,ch:1});(c.p||[]).forEach(x=>blocks.push(x[0]==='#'?{k:'h',t:x.slice(1)}:{k:'p',t:x}))});return blocks}
/* LibriVox: كتب صوتية ملكية عامة */
A.lv={async search(q,o){const pg=o.page||1;
 const g=await getVia(`https://librivox.org/api/feed/audiobooks?format=json&extended=1&limit=20&offset=${(pg-1)*20}${q?'&title='+enc('^'+q):''}`,25000);const j=await g.r.json();
 const l=(j.books||[]).filter(x=>x.title).map(x=>{const iaid=((x.url_zip_file||'').match(/download\/([^/]+)\//)||[])[1]||'';
  return mkB({src:'lv',key:String(x.id),t:x.title,a:((x.authors||[])[0]?((x.authors[0].first_name||'')+' '+(x.authors[0].last_name||'')).trim():''),lang:/arab/i.test(x.language||'')?'ar':'en',kind:'audio',ref:x.id,cover:iaid?`https://archive.org/services/img/${enc(iaid)}`:'',lvurl:x.url_librivox,secs:(x.sections||[]).map(s=>({t:s.title,u:s.listen_url,d:+s.playtime||0})).filter(s=>s.u),d:strip(x.description||'').slice(0,300)+(x.totaltime?' · المدة '+x.totaltime:'')})});
 l.more=l.length===20;return l}};
/* المكتبة الرقمية العراقية: ما عندها بحث عام، فنجمع فهرسها تدريجياً ونحفظه بالجهاز */
/* فهرس المكتبة العراقية يكبر مع الاستخدام (آلاف الكتب)، فصار يُخزن بـIndexedDB بدل حالة التطبيق حتى ما يثقّل الحفظ والفتح */
let LQC=null,lqT=0;const LQ=()=>LQC||S.libiq||{cur:0,end:false,dead:0,b:{}};
const lqSave=()=>{clearTimeout(lqT);lqT=setTimeout(()=>{if(LQC)IDB.set('lq:v1',LQC).catch(()=>{})},1500)};
async function lqLoad(){if(LQC)return LQC;const d=await IDB.get('lq:v1').catch(()=>null);if(LQC)return LQC;
 LQC=d||S.libiq||{cur:0,end:false,dead:0,b:{}};if(S.libiq){if(d&&S.libiq.cur>d.cur)LQC=S.libiq;delete S.libiq;save();lqSave()}return LQC}
const lqBook=x=>mkB({src:'libiq',key:String(x.id),t:x.t,a:x.a,lang:isAr(x.t)?'ar':'en',kind:'libiq',ref:x.id,cover:x.cover,year:x.year,d:[x.subj,x.pub].filter(Boolean).join(' · ')});
async function lqBlock(){const c=await lqLoad();if(c.end)return [];const ids=[];for(let i=1;i<=40;i++)ids.push(c.cur+i);
 const j=await getJSON('/api/libiq?ids='+ids.join(','),25000);c.cur+=40;
 (j.books||[]).forEach(x=>{c.b[x.id]={id:x.id,t:x.t,a:x.a,cover:x.cover,year:x.year,subj:(x.subj||'').slice(0,60),pub:(x.pub||'').slice(0,50)}});
 c.dead=(j.books||[]).length?0:c.dead+1;if(c.dead>=3)c.end=true;lqSave();return j.books||[]}
/* Pepper&Carrot: مانجا/قصة مصوّرة بأسلوب الأنمي بترخيص مفتوح، الحلقات المترجمة للعربية، تُقرأ صوراً داخل مداد */
const PC_EP=[['ep01_Potion-of-Flight','جرعة الطيران'],['ep02_Rainbow-potions','جرعات قوس قزح'],['ep03_The-secret-ingredients','المكونات السرية'],['ep04_Stroke-of-genius','ضربة عبقرية'],['ep05_Special-holiday-episode','حلقة العطلة الخاصة'],['ep06_The-Potion-Contest','مسابقة الجرعات'],['ep07_The-Wish','الأمنية'],['ep08_Pepper-s-Birthday-Party','حفلة عيد ميلاد بيبر']];
const pcImg=(slug,n,p)=>`https://www.peppercarrot.com/0_sources/${slug}/low-res/ar_Pepper-and-Carrot_by-David-Revoy_E${String(n).padStart(2,'0')}P${String(p).padStart(2,'0')}.jpg`;
A.pc={async search(q,o){if((o.page||1)>1){const l=[];l.more=false;return l}const l=PC_EP.map(([slug,t],i)=>mkB({src:'pc',key:slug,t:`بيبر وكاروت ${ar(i+1)}: ${t}`,a:'ديفيد ريفوي',lang:'ar',kind:'comic',ref:slug,n:i+1,cover:pcImg(slug,i+1,1),d:'قصة مصوّرة بأسلوب الأنمي عن الساحرة الصغيرة بيبر وقطّها كاروت · ترخيص مفتوح CC-BY'}));
 const out=q?l.filter(b=>AN(b.t+' '+b.a+' مانجا انمي قصص مصوره كوميك بيبر كاروت').includes(AN(q).split(' ')[0])):l;out.more=false;return out}};
/* مستودعات مفتوحة (جامعات ومنظمات): بدون كلمة بحث ترجع الأحدث إضافةً، فالجديد بالمصدر يطلع هنا وحده */
/* مؤلفات الشيخ أحمد الوائلي من موقعه: [المفتاح، العنوان، المجموعة، الوصف] */
const WL_BK=[['Haweyeh','هوية التشيع','own','نشأة التشيع وجذوره العربية، والرد على من ينسبه لغير العرب'],['Menbar','تجاربي مع المنبر','own','خلاصة عمره بالخطابة: إعداد المحاضرة، أدب الخطيب، ومواقف من المنبر'],['Feqeh','من فقه الجنس في قنواته المذهبية','own','أحكام الزواج والأسرة مقارنة بين المذاهب الإسلامية'],['Scientific_Explanation_Of_Quran','نحو تفسير علمي للقرآن','own','منهج قراءة الآيات بأدوات العلم واللغة'],['Haqeqah','دفاع عن الحقيقة','own','ردود مختصرة على شبهات قيلت عن التشيع'],
 ['Dewan1','ديوان الشيخ أحمد الوائلي','dw','قصائده بالإمام علي والحسين عليهما السلام، والوطن والاجتماع والرثاء'],['Dewan2','ديوان الشعر الواله','dw','ما كتبه بالنبي وآله عليهم السلام'],
 ['Alwaely_Lectures_3','الموسوعة المنبرية في المجالس الرمضانية','lec','مجالس شهر رمضان مكتوبة'],['Alwaely_Lectures_1','المجالس الحسينية','lec','مجالس محرم وعاشوراء مكتوبة'],['Alwaely_Lectures_2','روائع محاضرات الوائلي','lec','مختارات من أشهر محاضراته'],
 ...['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر','الثالث عشر','الرابع عشر','الخامس عشر'].map((x,i)=>['Alwaely_Lectures_'+(i+4),'محاضرات الوائلي، الجزء '+x,'vol',''])];
const wlB=x=>mkB({src:'wl',key:x[0],t:x[1],a:'الشيخ أحمد الوائلي',lang:'ar',kind:'link',link:`https://al-waeli.com/books/${x[0]}.pdf`,ltype:'pdf',d:x[3]||'محاضراته المنبرية مكتوبة'});
A.wl={async search(q){const n=norm(q||'').trim(),l=WL_BK.filter(x=>!n||norm(x[1]+' '+x[3]+' الشيخ احمد الوائلي').includes(n)||titleQ(norm(x[1]),n)).map(wlB);l.more=false;return l}};
['qu','aub','unep','cg'].forEach(k=>{A[k]={async search(q,o){const j=await getJSON(`/api/dspace?r=${k}&q=${enc(q||'')}&page=${o.page||1}`,30000);const l=(j.books||[]).map(x=>mkB({src:k,key:x.id,t:x.t,a:x.a,lang:'ar',kind:'link',link:x.pdf,ltype:'pdf',cover:x.cover||'',year:x.y||'',add:x.add||'',d:x.d||''}));l.more=!!j.more;/* الصفحة ممكن تفضى بعد التصفية وبعدها صفحات */if(!l.length&&j.more&&(o.hop||0)<2)return A[k].search(q,{...o,page:(o.page||1)+1,hop:(o.hop||0)+1});if(j.total)l.total=j.total;return l}}});
/* ويكيميديا كومنز: كتب عربية مصوّرة، الأحدث رفعاً أولاً */
A.cm={async search(q,o){const j=await getJSON(`/api/commons?q=${enc(q||'')}&page=${o.page||1}${o.cat?'&cat='+enc(o.cat):''}`,30000);const l=(j.books||[]).map(x=>mkB({src:'cm',key:x.id,t:x.t,a:x.a||'',lang:'ar',kind:'link',link:x.pdf,ltype:'pdf',cover:x.cover||'',year:x.y||'',add:x.add||'',d:[x.lic,x.d].filter(Boolean).join(' · ')}));l.more=!!j.more;if(j.total)l.total=j.total;return l}};
/* أكاديمية حسوب: كتب PDF برخصة مفتوحة */
let hsAll=null;
A.hs={async search(q,o){if((o.page||1)>1){const e=[];e.more=false;return e}if(!hsAll)hsAll=getJSON('/api/hsoub',30000).catch(e=>{hsAll=null;throw e});const j=await hsAll;const toks=AN(q||'').split(' ').filter(w=>w.length>2&&w!=='كتاب').map(w=>w.replace(/^ال/,''));
 const l=(j.books||[]).filter(x=>(!o.cats||o.cats.includes(x.cat))&&toks.every(w=>AN(x.t+' '+x.cat).includes(w))).map(x=>mkB({src:'hs',key:x.id,t:x.t,a:'أكاديمية حسوب',lang:'ar',kind:'link',link:x.pdf,ltype:'pdf',cover:x.cover||'',d:x.cat+' · ترخيص مفتوح CC BY-NC-SA'}));l.more=false;l.total=l.length;return l}};
/* مكتبة الكونغرس: نتائج من الخادم، والقراءة PDF داخل مداد */
A.loc={async search(q,o){const j=await getJSON(`/api/loc?q=${enc(q||'')}&page=${o.page||1}`,30000);const l=(j.books||[]).map(x=>mkB({src:'loc',key:x.id,t:x.t,a:x.a,lang:x.lang||'ar',kind:'link',link:x.pdf,ltype:'pdf',cover:x.cover||'',year:x.y||'',d:x.d||''}));l.more=!!j.more;if(j.total)l.total=j.total;return l}};
/* ويكي الكتب العربية: كتب تعليمية حرة، تُقرأ نصّاً داخل مداد مثل ويكي مصدر */
A.wb={async search(q,o){const j=await getJSON(`/api/wikibooks?q=${enc(q||'')}&page=${o.page||1}`,30000);
 const l=(j.books||[]).filter(r=>!S.empty[`wb:wb:${r.t}`]).map(r=>mkB({src:'wb',key:'wb:'+r.t,t:r.t,a:'ويكي الكتب',lang:'ar',kind:'wiki',d:r.ch?`${ar(r.ch)} فصل · ترخيص CC BY-SA`:'ترخيص CC BY-SA'}));l.more=!!j.more;l.total=j.total||0;return l}};
/* منظمة الصحة العالمية: منشورات عربية مفتوحة، ملفات PDF تُقرأ داخل مداد */
A.who={async search(q,o){const j=await getJSON(`/api/who?q=${enc(q||'')}&page=${o.page||1}`,30000);const l=(j.books||[]).map(x=>mkB({src:'who',key:x.id,t:x.t,a:x.a,lang:'ar',kind:'link',link:x.pdf,ltype:'pdf',cover:x.cover||'',year:x.y||'',d:x.d||'',hdl:x.h||''}));l.more=!!j.more;if(j.total)l.total=j.total;return l}};
A.nr={async search(){const l=[];l.more=false;return l}};
/* الغلاف والمؤلف لنتائج كتوباتي بالبحث العام: يوصلون بعد العناوين ويتبدلون بمكانهم */
async function ktFill(l,tk){const L=l.filter(b=>!(b.cover&&b.a)).map(b=>b.key);for(let i=0;i<L.length;i+=3){if(tk!==stoken)return;try{const j=await getJSON('/api/ktobati?bs='+enc(L.slice(i,i+3).join('|')),30000);if(tk!==stoken)return;(j.rows||[]).forEach(x=>{const n=ktRow(x),o=results.find(b=>b.id===n.id);if(o&&o!==n){o.a=n.a;o.cover=n.cover;o._sk=''}document.querySelectorAll('#res [data-open]').forEach(e=>{if(e.dataset.open===n.id)e.outerHTML=card(n,null)})})}catch(e){}}}
const rkey=b=>(b.src==='kt'?'kt|':'')+dkey(b);
A.kt={async search(q,o){const pg=o.page||1;if(q){/* البحث العام ينتظر فهرس العناوين حتى لو القارئ ما دخل القسم قبل */if(!KX){if(!o.full)return [];await ktLoadX();if(!KX)throw new Error('net')}
 const R=ktFind(q),L=R.main,l=L.slice((pg-1)*24,pg*24).map(x=>ktBook(x.r[0]));l.more=L.length>pg*24;l.total=L.length;
 if(o.full&&R.au.length&&L.length<6){/* البحث اسم مؤلف: نجيب كتبه */try{const j=await getJSON('/api/ktobati?k=au&v='+enc(R.au[0].k)+'&page='+pg,30000),h=new Set(l.map(b=>b.id));(j.rows||[]).map(x=>ktBook(x[0],x[1],x[2]||R.au[0].n,x[3])).forEach(b=>{if(!h.has(b.id))l.push(b)});l.more=l.more||!!j.more}catch(e){}}
 if(o.full&&pg===1)ktFill(l.slice(0,18),stoken);return l}const j=await getJSON('/api/ktobati?k=best&page='+pg,30000);const l=(j.rows||[]).map(ktRow);l.more=!!j.more;return l}};
/* شبكة الفكر: نتائج البحث والأقسام من الموقع، والقراءة PDF داخل مداد عبر رابط Google Drive المرفق بكل كتاب */
A.ab={async search(q,o){const pg=o.page||1,X=await ahReady();if(!X){ahLoad();const l=[];l.more=false;return l}const L=ahFind(q||''),l=L.slice((pg-1)*24,pg*24).map(ahBook);l.more=L.length>pg*24;l.total=L.length;return l}};
A.af={async search(q,o){if(q&&!o.sec){const X=await fcReady();if(X&&X.done){const R=fcFind(q),pg=o.page||1,L=[...R.main,...R.near],l=L.slice((pg-1)*24,pg*24).map(x=>fcBook(x.r)).map(afCv);l.more=L.length>pg*24;l.total=L.length;return l}}const j=await getJSON(`/api/alfeker?${o.sec?'sec='+enc(o.sec):'q='+enc(q||'')}&page=${o.page||1}&v=2`,30000);const l=(j.books||[]).filter(x=>x.t).map(x=>mkB({src:'af',key:x.id,t:x.t,a:x.a||'',lang:'ar',kind:'link',link:`https://alfeker.net/b/${x.id}/`,ltype:'pdf',afdl:x.dl||'',cover:x.cover||''})).map(afCv);l.more=!!j.more;return l}};
/* أجزاء كتاب شبكة الفكر: كل رابط تنزيل (i) جزء. الملفات على Google Drive تُقرأ داخل التطبيق؛ غيرها (مثل MediaFire) يحجب الخوادم فتُفتح بالمتصفح */
async function afParts(b){if(b._afp)return b._afp;const d=await getJSON(`/api/alfeker?id=${b.key}&v=2`,20000);
 const dls=(d.dls||[]).map(x=>({dl:((x.u||'').match(/fk_dl=(\d+)/)||[])[1],i:+(((x.u||'').match(/[?&]i=(\d+)/)||[])[1]||0),src:x.u})).filter(x=>x.dl).slice(0,30);if(!dls.length)throw new Error('nodl');
 const one=dls.length===1;const rs=await Promise.all(dls.map(x=>getJSON(`/api/alfeker?v=3&dl=${x.dl}${one?'':'&i='+x.i}`,25000).catch(()=>({}))));
 const parts=dls.map((x,k)=>({l:one?'الكتاب':`الجزء ${ar(k+1)}`,u:rs[k].u||'',ext:rs[k].ext||'',src:x.src}));if(!parts.some(p=>p.u||p.ext))throw new Error('nodl');
 if(one&&parts[0].u)b._afu=parts[0].u;return b._afp={parts,rd:d.rd||''}}
function afExtCard(id,b,P){closeSheet();R={id,b,pdf:true,parts:[],pages:null};ensureEntry(b);const rd=$('#reader');rd.classList.add('fr','on');applyR();rStart=Date.now();$('#rtitle').textContent=b.t;$('#rext').href=extUrl(b);
 const host=(P.parts.find(p=>p.ext)||{}).ext||'موقع خارجي';
 $('#frame').innerHTML=`<div class="swcard">${cover(b)}<h3>${esc(b.t)}</h3><p class="mut">ملفات هذا الكتاب مرفوعة على <bdi dir="ltr">${esc(host)}</bdi>، وهذا الموقع يمنع فتحها داخل التطبيق. نزّل الملف من المتصفح، بعدين ارفعه هنا من زر «رفع PDF» وتقرأه بمداد حتى بدون نت.</p>${P.parts.map((p,k)=>p.u?`<button class="btn full" data-afrd="${k}"><i class="ph-fill ph-book-open"></i> اقرأ ${p.l} داخل التطبيق</button>`:`<a class="btn full" href="${esc(p.src)}" target="_blank" rel="noopener"><i class="ph-bold ph-download-simple"></i> تنزيل ${p.l} ↗</a>`).join('')}<button class="btn full" id="afup" style="background:none;border:1px solid currentColor"><i class="ph-bold ph-file-arrow-up"></i> رفع PDF من جهازي</button></div>`;
 $('#frame').querySelectorAll('[data-afrd]').forEach(x=>x.onclick=()=>openPDF(id,null,P.parts[+x.dataset.afrd].u));const up=$('#afup');if(up)up.onclick=()=>pickPdf()}
/* تحميل كتب شبكة الفكر من Google Drive: الملف ينزل قطع كبيرة وكل قطعة تنحفظ بالجهاز. إذا Google وقف الملف نأجله ونكمل من وين وصلنا أول ما يسمح */
const DCH=8388608,drvId=u=>(u.match(/[?&]id=([\w-]{15,})/)||u.match(/\/d\/([\w-]{15,})/)||[])[1]||'',drvPg=u=>{const k=(u.match(/#rk=([\w-]+)/)||[])[1];return `https://drive.google.com/file/d/${drvId(u)}/view${k?'?resourcekey='+k:''}`};
const shOn=id=>!!document.querySelector('#sheet.on')&&[...document.querySelectorAll('#sheet [data-fav]')].some(x=>x.dataset.fav===id);
async function drvWipe(ps){for(const p of ps||[]){const k=`dk:${drvId(p.u)}:`,z=await IDB.get(k+'m').catch(()=>0);for(let a=0;a<(z||1);a+=DCH)IDB.del(k+a).catch(()=>{});IDB.del(k+'m').catch(()=>{})}}
async function drvFile(u,job,onp){const K=`dk:${drvId(u)}:`;let z=await IDB.get(K+'m').catch(()=>0)||0,whole=null;const live={},tell=()=>{job.f=0;onp(Object.values(live).reduce((a,x)=>a+x,0),z)};
 const pull=async a=>{const c=await IDB.get(K+a).catch(()=>null);if(c){live[a]=c.size;tell();return c}
  const ac=new AbortController();(job.acs=job.acs||new Set()).add(ac);let tm=setTimeout(()=>ac.abort(),60000);live[a]=0;
  try{const r=await fetch(PROXY+encodeURIComponent(u),{headers:{Range:`bytes=${a}-${a+DCH-1}`},signal:ac.signal});
   if(!r.ok){const j=await r.json().catch(()=>({}));throw new Error(j.error==='drive'?'drive':'net')}
   if(r.status===206)z=+((r.headers.get('content-range')||'').split('/')[1])||z;else if(a)throw new Error('net');
   const L=[];if(r.body&&r.body.getReader){const rd=r.body.getReader();for(;;){const {done,value}=await rd.read();if(done)break;L.push(value);live[a]+=value.length;clearTimeout(tm);tm=setTimeout(()=>ac.abort(),60000);tell()}}else{L.push(await r.arrayBuffer());live[a]=L[0].byteLength;tell()}
   const bl=new Blob(L,{type:'application/pdf'});if(r.status===200){whole=bl;z=bl.size;return bl}
   if(!z||bl.size!==Math.min(DCH,z-a))throw new Error('net');
   try{await IDB.set(K+a,bl);await IDB.set(K+'m',z)}catch(e){throw new Error('quota')}return bl}
  catch(e){live[a]=0;throw e}finally{clearTimeout(tm);job.acs.delete(ac)}};
 const get=a=>jbTill(job,()=>pull(a)),out=[await get(0)];if(whole)return whole;
 const Q=[];for(let a=DCH;a<z;a+=DCH)Q.push(a);let bad=null;
 await Promise.all([0,1].map(async()=>{while(Q.length&&!bad){const a=Q.shift();try{out[a/DCH]=await get(a)}catch(e){bad=bad||e}}}));if(bad)throw bad;
 return new Blob(out,{type:'application/pdf'})}
async function afDl(id,b,ps,auto){if(busy[id])return;remember(b);busy[id]=1;const old=jbLs()[id]||{},job=jbNew(id,'drv'),n=ps.length,rec={k:'drv',b:getB(id),ps,at:old.at||Date.now(),w:old.w||0,v:old.v||{},g:old.g||0,z:old.z||0};job.get=0;jbPut(id,rec);
 let show=!auto,moved=0;const sp=(p,l)=>{if(show)showProg(id,p,l)};if(show){$('#toast').classList.remove('on');if(shOn(id))openBook(id,1);sp(1,'جارٍ التحضير…')}
 try{for(let k=0;k<n;k++){if(rec.v[k])continue;let bl=null;
   for(let t=0;;t++){try{bl=await drvFile(ps[k].u,job,(g,z)=>{if(!show&&g>(rec.g||0)+1e5){show=true}if(g>rec.g)moved=1;rec.g=g;rec.z=z;sp(Math.max(1,Math.min(99,(k+(z?g/z:0))/n*100)),(n>1?ps[k].l+'، ':'')+(z?`${fmtSize(g)} من ${fmtSize(z)}`:fmtSize(g)))});break}
    catch(e){if(e.message!=='drive'||auto||t>1)throw e;const w=[12,35][t];for(let q=w;q>0;q--){sp(job.pct,`Google رافض هسة، يعيد بعد ${ar(q)} ث`);await nap(1000,job)}}}
   if(bl.size<1000)throw new Error('net');try{await IDB.set(k?`pdf:${id}:${k}`:'pdf:'+id,bl)}catch(e){throw new Error('quota')}
   await drvWipe([ps[k]]);rec.v[k]=bl.size;rec.g=rec.z=0;jbPut(id,rec)}
  const V=ps.map((p,k)=>({l:p.l,size:rec.v[k]}));jbEnd(job,1);S.dl[id]={kind:'pdf',at:Date.now(),size:V.reduce((a,v)=>a+v.size,0),vols:n>1?V:undefined};save();showProg(id,100,'اكتمل ✓');setTimeout(()=>hideProg(id),900);sbAll().forEach(x=>{const m=x.g&&x.g.m[id];if(m&&m.dr)m.q=0});setTimeout(gDrR,1500);toast(n>1?`حُمّلت ${ar(n)} أجزاء إلى مكتبتك ✓`:`حُمّل «${String(b.t).slice(0,30)}» إلى مكتبتك ✓`)}
 catch(e){hideProg(id);jbEnd(job,1);if(e.message==='stop'){drvWipe(ps)}else if(e.message==='quota'){drvWipe(ps);toast('ما بقت مساحة كافية بالجهاز',3500)}
  else{const dr=e.message==='drive';rec.w=moved?0:rec.w;rec.why=dr?'drive':'net';rec.q=Date.now()+(dr?[10,20,40,60,120][Math.min(4,rec.w)]*6e4:45000);rec.w++;jbPut(id,rec);if(!auto)toast(dr?'Google موقف هذا الملف مؤقتاً، يتحمل وحده أول ما يسمح':'انقطع الاتصال، يكمل وحده',3500);
   if(dr&&b.src==='af')t2Find(b,true).then(t=>{if(t&&!busy[id]&&shOn(id))openBook(id,1)}).catch(()=>{})}}
 delete busy[id];if(shOn(id))openBook(id,1);if(tab==='library'&&!auto)render()}
/* بطاقة التحميل المؤجل */
function dqH(id,b){const x=jbLs()[id];if(!x||x.k!=='drv')return '';const t=b.t2&&getB(b.t2),pr=x.z?`وصل ${fmtSize(x.g)} من ${fmtSize(x.z)} و`:'';
 return `<div class="dwq" role="status"><p><i class="ph-bold ph-clock-clockwise"></i><span>${x.why==='net'?'انقطع الاتصال':'Google موقف تنزيل هذا الملف مؤقتاً'}. ${pr}يكمل وحده من تفتح التطبيق.</span></p><div class="kt2">${t?`<button class="btn" data-dl="${esc(t.id)}"><i class="ph-bold ph-download-simple"></i> حمّل النسخة الثانية</button>`:''}<button class="btn ${t?'alt':''}" data-dl="${esc(id)}"><i class="ph-bold ph-arrow-clockwise"></i> جرّب هسة</button>${x.why==='net'?'':`<a class="btn alt" href="${esc(drvPg((x.ps.find((p,k)=>!(x.v||{})[k])||x.ps[0]).u))}" target="_blank" rel="noopener"><i class="ph-bold ph-arrow-square-out"></i> نزّله من Drive</a>`}<button class="btn alt" data-jbq="${esc(id)}"><i class="ph-bold ph-x"></i> إلغاء</button></div></div>`}
async function afResolve(b){if(b._afu)return b._afu;let dl=b.afdl;if(!dl){const d=await getJSON(`/api/alfeker?id=${b.key}`,20000);dl=((d.dls||[])[0]||{}).u?.match(/fk_dl=(\d+)/)?.[1]||''}if(!dl)throw new Error('nodl');const r=await getJSON(`/api/alfeker?v=3&dl=${dl}`,20000);if(!r.u)throw new Error('nodl');b._afu=r.u;return r.u}
A.libiq={async search(q,o){const pg=o.page||1,c=await lqLoad();
 if(!q){while(c.cur<pg*40&&!c.end)await lqBlock();const l=Object.values(c.b).filter(x=>x.id>(pg-1)*40&&x.id<=pg*40).map(lqBook);l.more=!c.end;return l}
 const nq=norm(q),hit=x=>norm(x.t+' '+x.a+' '+x.subj).includes(nq);let out=[];
 if(pg===1)out=Object.values(c.b).filter(hit);
 for(let k=0;k<3&&!c.end;k++){const got=await lqBlock();got.forEach(x=>{if(hit(x))out.push(c.b[x.id])})}
 const l=out.map(lqBook);l.more=!c.end;return l}};
const extUrl=b=>b.kind==='upload'?'#':b.kind==='scribd'?b.link:b.kind==='nahj'?'https://github.com/OpenITI/0425AH/tree/master/data/0406SharifRadi/0406SharifRadi.NahjBalagha':b.kind==='aco'?`https://aco.dlib.nyu.edu/book/${b.ref}/1?lang=ar`:b.kind==='tr'?`https://app.turath.io/book/${b.ref}`:b.kind==='ab'?`https://ablibrary.net/books/${b.key}`:b.kind==='gb'?`https://books.google.com/books?id=${enc(b.ref)}`:b.kind==='sw'?`https://storyweaver.org.in/stories/${b.ref}`:b.kind==='audio'?(b.lvurl||'https://librivox.org'):b.kind==='libiq'?`https://reader.lib.iq/?bookId=${b.ref}&page=1&volume=1&section=1&lang=ar`:b.kind==='wiki'?(String(b.key).startsWith('wb:')?`https://ar.wikibooks.org/wiki/${enc(b.key.slice(3))}`:`https://ar.wikisource.org/wiki/${enc(b.key)}`):b.kind==='ia'?`https://archive.org/details/${enc(b.ref)}`:b.kind==='gut'?`https://www.gutenberg.org/ebooks/${b.ref}`:b.kind==='hw'?`https://www.hindawi.org/books/${b.ref}/`:(b.link||b.html||'#');

/* ---------- الحالة ---------- */
const seed=()=>({lib:{},books:{},hl:[],recent:[],cust:{},stat:{pages:0},
 src:Object.keys(BUILTIN).map(k=>({id:k,on:!BUILTIN[k].off,sync:0})),
 set:{fs:20,lh:2,font:'eKalem',theme:'sepia',arFirst:true,goal:20,yearGoal:24},days:{}});
let S;try{S=JSON.parse(localStorage.getItem('midad4'))||seed()}catch(e){S=seed()}
if(!S.empty)S.empty={};if(!S.fontMig3){if(!S.fontMig2||S.set.font==='Amiri')S.set.font='eKalem';S.fontMig=S.fontMig2=S.fontMig3=1}if(!S.fav)S.fav={};if(!S.lists)S.lists=[];if(!S.hist)S.hist=[];if(!S.secHit)S.secHit={};
if(!S.src.some(s=>s.id==='libiq'))S.src.splice(0,0,{id:'libiq',on:true,sync:0});
Object.values(S.books||{}).forEach(b=>{if(b&&b.t&&b.t.indexOf('_')>=0)b.t=b.t.replace(/_+/g,' ').replace(/\s+/g,' ').trim()});
/* مكتبة نور موقوفة لحد ما توصل موافقة إدارتها. إذا وصلت: NR_ON=true هنا وبملف _worker.js */
const NR_ON=false;
S.src=S.src.filter(x=>x.id!=='oapen'&&(NR_ON||x.id!=='nr'));
if(!NR_ON){delete S.nrh;setTimeout(async()=>{try{if(localStorage.getItem('nrOff'))return;for(let i=1;i<=19;i++)await IDB.del('nrx:'+i);localStorage.setItem('nrOff','1')}catch(e){}},6000)}
if(S.src.some(x=>x.id==='ih')){S.src=S.src.filter(x=>x.id!=='ih');try{IDB.del('ih:v1').catch(()=>{})}catch(e){}}
['gb','sw','lv','tr','aco','hw','pc','who','af','loc','wb','cm','qu','aub','hs','unep','cg','wl','ab','kt',...(NR_ON?['nr']:[])].forEach(k=>{if(!S.src.some(s=>s.id===k))S.src.push({id:k,on:!(BUILTIN[k]&&BUILTIN[k].off),sync:0})});
/* تنظيف مرة وحدة: صفحات «رف:» مو كتب، نشيلها من المكتبة والسجل */
if(!S.wbFix){S.wbFix=1;Object.keys(S.books||{}).filter(k=>/^wb:wb:(رف|قسم|تصنيف|بوابة)\s*:/.test(k)).forEach(k=>{delete S.books[k];delete S.lib[k];delete S.fav[k];if(S.dl)delete S.dl[k];S.hist=S.hist.filter(h=>h.id!==k);if(S.lastOpen&&S.lastOpen.id===k)delete S.lastOpen;S.lists.forEach(L=>{['ids','b','books','items'].forEach(f=>{if(Array.isArray(L[f]))L[f]=L[f].filter(x=>x!==k)})})})}
const saveNow=()=>{clearTimeout(saveT);saveT=0;try{localStorage.setItem('midad4',JSON.stringify(S))}catch(e){try{S.cust={};localStorage.setItem('midad4',JSON.stringify(S))}catch(_){}}};
let saveT=0;const save=()=>{if(!saveT)saveT=setTimeout(saveNow,600)};
addEventListener('pagehide',()=>{if(saveT)saveNow()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&saveT)saveNow()});
const srcMeta=s=>BUILTIN[s.id]?{...BUILTIN[s.id],...s}:s;
const srcOf=id=>{const s=S.src.find(x=>x.id===id);return s?srcMeta(s):id==='nr'?srcMeta({id}):s};
const remember=b=>{const {txtCache,...m}=b;S.books[b.id]=m};

let fSort='rel';
let tab='home',q='',fLang='all',fSrc='all',libTab='reading',hlMode=false,add=null,R=null,rStart=0;
let results=[],rstat={},stoken=0,shelfCache={};

/* ---------- عرض الأغلفة ---------- */
const cover=b=>{const c=b.c||pal(b.t);return `<div class="cv ${b.cover?'img':''} ${b.lang==='en'?'en':''}" style="--c1:${c[0]};--c2:${c[1]}"><b>${esc(String(b.t).slice(0,60))}</b><i>${esc(b.a)}</i>${b.cover?`<img src="${esc(b.cover)}" alt="" loading="lazy" decoding="async" onload="this.classList.add('ok')" onerror="cvErr(this)">`:''}</div>`};
/* إذا الصورة الكاملة ما موجودة نجرّب المصغّرة، وبعدها يبقى الغلاف المرسوم */
window.cvErr=i=>{if(!i.dataset.r&&/alfeker\.net\/uploads\/pictures\/(?!\.thumb)/.test(i.src)){i.dataset.r=1;i.src=i.src.replace('/pictures/','/pictures/.thumb/')}else i.remove()};
/* الكتب المحفوظة قبل بغلاف غلط من شبكة الفكر: نصلّح غلافها أول ما يوصل الصحيح */
const afCv=b=>{const o=(S.books||{})[b.id];if(o&&b.cover&&o.cover!==b.cover){o.cover=b.cover;save()}return b};
const sbadge=b=>{const s=srcOf(b.src);return s?`<span class="sb" style="background:${s.c}">${esc(s.n)}</span>`:''};
const isNew=b=>{const t=Date.parse(b.add||'');return t>0&&Date.now()-t<60*864e5};
const card=(b,i)=>`<button class="bk${isNew(b)?' isnew':''}${i!=null?' pop':''}" ${i!=null?`style="--d:${Math.min(i,11)*45}ms"`:''} data-open="${esc(b.id)}">${cover(b)}<p>${esc(b.t)}</p>${b.a?`<span>${esc(b.a)}</span>`:''}${sbadge(b)}</button>`;
/* البحث الذكي: تحليل الاستعلام (عبارة، مؤلف، نوع)، تطبيع عربي كامل، تجذيع خفيف، مطابقة تقريبية للأخطاء الإملائية، ووزن حسب الحقل والترتيب والتغطية */
const AN=s=>norm(s||'').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/ء/g,'').replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace(/[ٰ‌‏ٱ]/g,m=>m==='ٱ'?'ا':'').replace(/[^\p{L}\p{N}\s]+/gu,' ').replace(/\s+/g,' ').trim();
const QSTOP=new Set(['في','من','على','علي','عن','الى','الي','و','او','ما','مع','هو','هي','ذلك','هذا','the','of','and','a','an','to','in','by']);
const QSOFT=new Set(['كتاب','كتب','الكتاب','روايه','روايات','الروايه','قصه','قصص','ديوان','مؤلفات','اعمال','الاعمال','مجموعه','كامل','كامله','الكامله','pdf','تحميل','قراءه','اقرا','نسخه','book','books','novel','ebook']);
const qStem=w=>{let x=w.replace(/^(وال|بال|فال|كال|لل|ال)(?=...)/,'');if(x.length>5)x=x.replace(/(ات|ون|ين|يه|ها|هم|كم)$/,'');else if(x.length>4)x=x.replace(/[هي]$/,'');return x};
const qWords=s=>AN(s).split(' ').filter(w=>w&&!QSTOP.has(w));
function lev(a,b,mx){if(Math.abs(a.length-b.length)>mx)return mx+1;let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const c=[i];let lo=i;for(let j=1;j<=b.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));if(c[j]<lo)lo=c[j]}if(lo>mx)return mx+1;p=c}return p[b.length]}
function qToks(q){const raw=String(q||'').trim();const exact=/^["«].+["»]$/.test(raw);let tq=raw.replace(/^["«]|["»]$/g,''),aq='';
 const m=tq.match(/^(.*?)\s+(?:تاليف|تأليف|للكاتب|للمؤلف|للاديب|للأديب|بقلم|by)\s+(.+)$/i);if(m){tq=m[1];aq=m[2]}
 const n=AN(tq),ws=qWords(tq),hard=ws.filter(w=>!QSOFT.has(w)),t=(hard.length?hard:ws).map(qStem);
 return {raw:raw,n,t,soft:ws.length-hard.length,exact,au:qWords(aq).map(qStem),novel:/روايه|روايات|قصه|قصص|novel/.test(n)}}
const IXC=new WeakMap();
function bIx(b){let x=IXC.get(b);if(x&&x.k===b.t+'|'+b.a)return x;const T=AN(b.t),A=AN(b.a),D=AN((b.d||'').slice(0,300));x={k:b.t+'|'+b.a,T,A,D,tw:T.split(' ').filter(Boolean).map(qStem),aw:A.split(' ').filter(Boolean).map(qStem),dw:new Set(D.split(' ').filter(Boolean).map(qStem))};IXC.set(b,x);return x}
function wMatch(w,ws){let best=0,pos=-1;for(let i=0;i<ws.length;i++){const v=ws[i];let m=0;if(v===w)m=1;else if(w.length>=3&&v.startsWith(w))m=.85;else if(v.length>=4&&w.startsWith(v))m=.75;else if(w.length===3&&v.length===4&&v[0]===w[0]&&lev(w,v,1)<=1)m=.55;else if(w.length>=4&&v.length>=3){const d=lev(w,v,w.length>=7?2:1);if(d<=(w.length>=7?2:1))m=d===1?.7:.55;else if(w.length>=5&&v.includes(w))m=.5}if(m>best){best=m;pos=i;if(m===1)break}}return [best,pos]}
function relScore(b,Q){if(!Q.n&&!Q.au.length)return 0;if(b._sq===Q.raw&&b._sk===b.t)return b._sc;const X=bIx(b);let s=0;
 if(Q.n){if(X.T===Q.n)s+=160;else if(X.T.startsWith(Q.n+' ')||X.T.startsWith(Q.n))s+=115;else if((' '+X.T+' ').includes(' '+Q.n+' '))s+=95;else if(X.T.includes(Q.n))s+=70;if(Q.n.length>3&&X.A===Q.n)s+=120;else if(Q.n.length>3&&X.A.includes(Q.n))s+=70}
 const n=Q.t.length;let cov=0,tHit=0,last=-1,inOrd=0;
 Q.t.forEach(w=>{const [mt,pt]=wMatch(w,X.tw),[ma]=wMatch(w,X.aw),md=X.dw.has(w)?.6:0;const best=Math.max(mt,ma*.95,md*.6);cov+=best;
  s+=45*mt/n+32*ma/n+8*md/n;if(mt>=.7){tHit++;if(pt>last)inOrd++;last=pt}});
 cov=n?cov/n:1;if(n>1&&inOrd===n)s+=18;if(cov>=.99)s+=25;else if(cov>=.8)s+=10;
 let auBad=false;if(Q.au.length){let ac=0;Q.au.forEach(w=>{ac+=wMatch(w,X.aw)[0]});ac/=Q.au.length;s+=ac*90;if(ac<.5){s-=60;auBad=true}}
 if(Q.exact&&!X.T.includes(Q.n))s-=80;
 if(Q.novel&&b.src==='hw')s+=6;if(b.lang==='ar')s+=S.set.arFirst?10:3;if(b.cover)s+=2;if(['tr','ab','wiki','hw','nahj'].includes(b.kind)||(b.kind==='gut'&&b.txt))s+=4;
 s-=Math.min(14,Math.max(0,X.tw.length-Math.max(4,n*2))*1.4);
 b._sq=Q.raw;b._sk=b.t;b._cov=cov;b._sc=s;b._weak=auBad||((n>=2?cov<.6:cov<.5)&&s<90&&!(Q.au.length&&s>40));return s}
function rankRes(l,query){const Q=qToks(query);const sc=new Map(l.map(b=>[b,relScore(b,Q)]));const ix=new Map(l.map((b,i)=>[b,i]));return l.sort((x,y)=>(sc.get(y)-sc.get(x))||(ix.get(x)-ix.get(y))).map(b=>{b._sc=sc.get(b);return b})}
const ordered=l=>S.set.arFirst?[...l].sort((a,b)=>(a.lang==='ar'?0:1)-(b.lang==='ar'?0:1)):l;
const skel=n=>`<div class="skel">${'<i></i>'.repeat(n)}</div>`;
const streak=()=>{let n=0;for(let i=0;i<365;i++){if((S.days[dayKey(i)]||0)>0)n++;else if(i>0)break}return n};
const enabled=()=>S.src.filter(s=>s.on);

/* ---------- البحث في كل المصادر (مع تحميل المزيد) ---------- */
let curJobs=null,curTitle='';
const runJob=(j,page)=>BUILTIN[j.src]?A[j.src].search(j.q,{...j.o,page}):Promise.resolve((()=>{const all=(S.cust[j.src]||[]).filter(b=>!j.q||norm(b.t+' '+b.a).includes(norm(j.q)));const l=all.slice((page-1)*30,page*30).map(b=>{MEM[b.id]=b;return b});l.more=all.length>page*30;return l})());
let seenCards=new Set();
let showWeak=false;
function searchAll(query,opt={}){secCat=null;clearInterval(sxT);seenCards=new Set();showWeak=false;roundN=-1;autoMore=true;autoRounds=0;resList=null;
 const ar=opt.ar||fLang==='ar';
 const jobs=opt.jobs||enabled().map(s=>({src:s.id,q:query,o:{ar,ts:s.id==='ia',...(s.id==='kt'?{full:1}:{})}}));
 curJobs=jobs.filter(j=>S.src.some(s=>s.id===j.src&&s.on)).map(j=>({...j,page:0,more:true}));
 curTitle=opt.title||'';curSec=opt.sec||null;
 const tk=++stoken;results=opt.sec&&opt.sec.k==='nahj'?njPins():[];rstat={};
 loadMore(tk);
}
let scount={},sfail={};
let roundN=-1,autoMore=true,autoRounds=0;
function loadMore(tk=stoken,manual){
 if(!curJobs)return;if(curJobs.some(j=>j.busy))return;roundN=resList?resList.length:0;if(manual){autoMore=true;autoRounds=0}autoRounds++;
 if(curJobs.every(j=>j.page===0)){scount={};sfail={}}
 const upd=src=>{rstat[src]=curJobs.some(x=>x.src===src&&x.busy)?'…':(scount[src]||(sfail[src]?'x':0))};
 curJobs.filter(j=>j.more&&!j.busy).forEach(j=>{
  j.busy=true;j.page++;scount[j.src]=scount[j.src]||0;upd(j.src);
  runJob(j,j.page).then(list=>{if(tk!==stoken)return;j.busy=false;j.more=!!list.more&&list.length>0;
    const seen=new Set(results.map(rkey));if(list.total&&j.page===1)j.total=list.total;list.forEach(b=>{const k=rkey(b);if(!seen.has(k)&&fits(curSec,b,j)){seen.add(k);b._bk=Math.ceil(j.page/1);results.push(b);scount[j.src]++}});upd(j.src);drawResults()})
   .catch(()=>{if(tk!==stoken)return;j.busy=false;j.more=false;sfail[j.src]=1;upd(j.src);drawResults()});
 });
 drawResults();
}
let moreIO=null,drT=0,resN=36,resTk=-1,chunkIO=null,resList=null;
/* رسم النتائج على دفعات: ٣٦ كتاباً أولاً ثم دفعة كلما اقتربت من الأسفل، وتجميع التحديثات المتتالية من المصادر في رسمة واحدة */
function drawResults(){if(drT)return;const f=()=>{const nv=$('#nav');if(nv&&nv.classList.contains('scr')){drT=setTimeout(f,220);return}drT=0;drawResultsNow()};drT=setTimeout(f,80)}
let resShown=[],resFKey='';
/* العدد الحقيقي: كل كتاب وصلنا من المصادر وطابق القسم ينعد مرة وحدة. إجمالي نتائج البحث بالمصادر ما ينفع، لأنه يكرر الكتاب بكل عبارة ويحسب لغات وكتب ما تنفتح */
let CNT=null,cntT=0,cntN=0;const cntH=t=>{let h=5381;for(let i=0;i<t.length;i++)h=(h*33^t.charCodeAt(i))|0;return h};
const cntReady=IDB_CNT();function IDB_CNT(){return Promise.resolve().then(()=>IDB.get('cnt:v1')).catch(()=>null).then(d=>{CNT={};Object.keys(d||{}).forEach(k=>CNT[k]=new Set(d[k]))}).catch(()=>{CNT={}})}
function cntAdd(k,l){if(!CNT)return 0;const S0=CNT[k]||(CNT[k]=new Set()),n=S0.size;l.forEach(b=>{if(!S.empty[b.id])S0.add(cntH(dkey(b)))});if(S0.size!==n){clearTimeout(cntT);cntT=setTimeout(()=>{const o={};Object.keys(CNT).forEach(x=>o[x]=Int32Array.from(CNT[x]));IDB.set('cnt:v1',o).catch(()=>{})},1500)}return S0.size}
const cntAll=()=>{const U=new Set();Object.values(CNT||{}).forEach(x=>x.forEach(h=>U.add(h)));return U.size};
const bookN=n=>n===1?'كتاب واحد':n===2?'كتابان':`<b>${ar(n)}</b> ${n>2&&n<11?'كتب':'كتاب'}`;
function secCount(r){const J=curJobs||[];/* مصدر واحد يعطي فهرسه كامل: عدده هو العدد الدقيق */if(J.length===1&&J[0].src==='hw'&&J[0].o.cat==='all'&&J[0].total)return {n:J[0].total,more:false};
 const more=J.some(j=>j.more||j.busy);if(curSec&&!curSec.au&&!q)return {n:Math.max(cntAdd(curSec.k,results),r.length),more};return {n:r.length,more}}
function drawResultsNow(){
 const el=$('#res');if(!el)return;if(resTk!==stoken){resTk=stoken;resN=36}
 const pending=Object.values(rstat).some(v=>v==='…')||!!(secCat&&secCat.busy);
 setTimeout(()=>{const gm=$('#gmore');if(chunkIO)chunkIO.disconnect();if(gm&&'IntersectionObserver' in window){chunkIO=new IntersectionObserver(en=>{if(!en[0].isIntersecting)return;const g=el.querySelector('.grid');if(!g||!resList){chunkIO.disconnect();return}const nx=resList.slice(resShown.length,resShown.length+36);nx.forEach(b=>seenCards.add(b.id));g.insertAdjacentHTML('beforeend',nx.map(b=>card(b,null)).join(''));resShown.push(...nx.map(b=>b.id));resN=Math.max(resN,resShown.length);if(resShown.length>=resList.length){chunkIO.disconnect();const v=$('#view'),y=v.scrollTop;drawResultsNow();v.scrollTop=y}},{root:$('#view'),rootMargin:'900px'});chunkIO.observe(gm)}},60);
 setTimeout(()=>{const mb=el.querySelector('[data-act=more]');if(moreIO)moreIO.disconnect();if(mb&&autoMore&&'IntersectionObserver' in window){moreIO=new IntersectionObserver(en=>{if(en[0].isIntersecting){moreIO.disconnect();loadMore()}},{root:$('#view'),rootMargin:'500px'});moreIO.observe(mb)}},50);
 let r=results.filter(b=>!S.empty[b.id]&&(fLang==='all'||b.lang===fLang)&&(fSrc==='all'||b.src===fSrc));
 r=q&&!curSec&&!curTitle?rankRes(r,q):ordered(r);
 if(curSec&&!q&&SX[curSec.k]){const sb=$('#sxbody');if(sb&&!sb.firstChild){sxStart(curSec);if(secCat){catUi(secCat);document.querySelectorAll('#seccat button').forEach(b=>{const on=b.dataset.l===secCat.l;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})}}sxUp(r);shelvesDraw(r,pending);if(secCat)r=r.filter(b=>catHit(b,secCat))}
 if(fSort!=='rel'){const yr=b=>{const m=String(b.year||'').match(/\d{3,4}/);return m?+m[0]:null};r=[...r].sort((x,y)=>{if(fSort==='title')return String(x.t||'').localeCompare(String(y.t||''),'ar');const a=yr(x),c=yr(y);if(a==null&&c==null)return 0;if(a==null)return 1;if(c==null)return -1;return fSort==='new'?c-a:a-c})}
 const more=curJobs&&curJobs.some(j=>j.more);
 const sc=secCount(r),nsrc=new Set(results.map(b=>b.src)).size;
 const sm=$('#secmeta');if(sm)sm.innerHTML=`<span><i class="ph-fill ph-books"></i> ${sc.n?(sc.more?'أكثر من ':'')+bookN(sc.n):pending?'نعدّ الكتب':'ماكو كتب'}</span>${nsrc?`<span><i class="ph-fill ph-stack"></i> ${nsrc===1?'مصدر واحد':nsrc===2?'مصدران':ar(nsrc)+(nsrc<11?' مصادر':' مصدر')}</span>`:''}${pending?'<span class="spn"><i class="ph-bold ph-circle-notch"></i> يُحمَّل</span>':''}`;
 let weakN=0;const isQ=q&&!curSec&&!curTitle&&fSort==='rel';if(isQ){const st0=r.filter(b=>!b._weak);weakN=r.length-st0.length;if(st0.length&&!showWeak)r=st0;else if(!st0.length&&r.length)weakN=-1;else weakN=0}
 let secNote='';if(curSec&&!q&&secTab!=='all'&&secTab!=='auth'){if(secTab==='pop'){r=r.filter(b=>b.pop>0).sort((a,b)=>b.pop-a.pop);secNote=`<div class="snote"><i class="ph-duotone ph-fire"></i><span>مرتبة حسب عدد مرات القراءة والتحميل الفعلية بالمصادر اللي توفّر هالرقم (أرشيف الإنترنت)${r.length?'':' — ماكو أرقام قراءة لكتب هذا القسم بعد'}</span></div>`}else if(secTab==='new'){{const nk=b=>b.add?Date.parse(b.add)||0:(Date.parse((String(b.year||'').match(/\d{4}/)||[''])[0]+'-01-01')||-1e15);r=r.filter(b=>nk(b)>-1e15).sort((a,b)=>nk(b)-nk(a))}secNote=`<div class="snote"><i class="ph-duotone ph-sparkle"></i><span>الأحدث إضافةً بالمصدر أولاً، وبعدها حسب سنة النشر</span></div>`}}
 if(!pending&&roundN>=0){const gain=r.length-roundN;autoMore=gain>=6&&autoRounds<(q&&!curSec&&!curTitle?3:8);roundN=-1}
 const wtail=weakN>0&&!pending?`<button class="btn alt full wkb" data-act="weak"><i class="ph-bold ph-sliders-horizontal"></i> عرض ${ar(weakN)} نتيجة أقل صلة</button>`:'',wnote=weakN===-1&&!pending?`<div class="wnote"><i class="ph-duotone ph-magnifying-glass"></i><span>ما لگينا تطابق دقيق لـ «${esc(q)}» — هاي أقرب النتائج. جرّب كلمات أدق أو اكتب اسم المؤلف بعد كلمة «تأليف».</span></div>`:'';
 const gc=(()=>{const g=document.querySelector('#res .grid');if(!g)return 3;const n=getComputedStyle(g).gridTemplateColumns.split(' ').filter(Boolean).length;return Math.max(1,n||3)})();
 if(more&&r.length>gc)r=r.slice(0,r.length-r.length%gc);
 const ent=Object.entries(rstat),bad=ent.filter(([,v])=>v==='x'||v===0).length;
 const st=`<div class="sstat">${ent.filter(([,v])=>v!=='x'&&v!==0).map(([id,v])=>{const s=srcOf(id);return s?`<span class="${v==='…'?'':'ok'}"><bdi>${esc(s.n)}</bdi>: ${v==='…'?'<span class="spin">◌</span>':ar(v)}</span>`:''}).join('')}${bad?`<span>${bad===1?'مصدر واحد':ar(bad)+(bad<11?' مصادر':' مصدراً')} بدون نتائج</span>`:''}</div>`;
 /* تحديث ثابت: إذا المستخدم نازل بالنتائج ووصلت كتب جديدة من مصدر، نضيفها بالأسفل بدون إعادة رسم أو إعادة ترتيب اللي يشوفه */
 const fk=[fLang,fSrc,fSort,fOpen,q,curTitle,curSec&&curSec.k,curSec&&!q?secTab:'',secCat?secCat.l:''].join('|');const gridEl=el.querySelector('.grid'),rtail=$('#rtail');
 if(fk===resFKey&&gridEl&&rtail&&resShown.length&&$('#view').scrollTop>120){const ids=new Set(r.map(b=>b.id));
  if(resShown.every(id=>ids.has(id))){const byId=new Map(r.map(b=>[b.id,b])),ss=new Set(resShown);r=[...resShown.map(id=>byId.get(id)),...r.filter(b=>!ss.has(b.id))];resList=r;
   const add=r.slice(resShown.length,Math.max(resShown.length,Math.min(resN,r.length)));if(add.length){add.forEach(b=>seenCards.add(b.id));gridEl.insertAdjacentHTML('beforeend',add.map(b=>card(b,null)).join(''));resShown.push(...add.map(b=>b.id))}
   const hc=r.length>resShown.length;const rh=el.querySelector('.rhead b');if(rh)rh.textContent=ar(r.length);
   const rtH=hc?`<div class="grid skg" id="gmore">${'<div class="skel-c"></div>'.repeat(3)}</div>`:pending?`<div class="grid skg">${'<div class="skel-c"></div>'.repeat(3)}</div>`:more?wtail+`<button class="btn alt full" style="margin-top:18px" data-act="more"><i class="ph-bold ph-plus-circle"></i> تحميل المزيد</button>`:wtail+`<p class="mut" style="text-align:center;margin-top:18px">وصلت لنهاية النتائج</p>`;if(rtail._h!==rtH){rtail._h=rtH;rtail.innerHTML=rtH}
   const fst2=$('#fstat');if(fst2)fst2.innerHTML=ent.length?`<div class="fsec"><span class="flab"><i class="ph-duotone ph-chart-bar"></i> النتائج حسب المصدر</span>${st}</div>`:'';
   return}}
 if(curSec&&!q&&secTab==='auth'&&SEC_AU[curSec.k]){featDraw(r,pending);if(!el.querySelector('.augrid.cur')){resFKey='';el.innerHTML=SEC_AU[curSec.k].map(([g,L])=>`<div class="rhead"><span><b>${esc(g)}</b></span><span class="rsort"><i class="ph-bold ph-users-three"></i>${ar(L.length)}</span></div><div class="augrid cur">${L.map(auCard).join('')}</div>`).join('')}return}
 if(curSec&&!q&&secTab==='auth'){featDraw(r,pending);const A=authorsOf(r),sig=A.map(a=>a.n+a.c).join('|');if(el._asig!==sig||!el.querySelector('.augrid')){el._asig=sig;resFKey='';el.innerHTML=A.length?`<div class="rhead"><span><b>${ar(A.length)}</b> مؤلف بهذا القسم</span>${pending?'<span class="rsort"><i class="ph-bold ph-circle-notch spinI"></i>يتحدّث</span>':''}</div><div class="augrid">${A.map(authCard).join('')}</div>`:(pending?`<div class="grid skg">${'<div class="skel-c"></div>'.repeat(6)}</div>`:`<div class="snote"><i class="ph-duotone ph-users-three"></i><span>ما لگينا مؤلفين بأكثر من كتاب بهذا القسم لحد الآن.</span></div>`)}return}
 el._asig='';
 resList=r;const shown=r.length>resN?r.slice(0,resN):r,hasChunk=r.length>resN;resShown=shown.map(b=>b.id);resFKey=fk;
 let ni=0;const rc=shown.map(b=>{const fresh=!seenCards.has(b.id);seenCards.add(b.id);return card(b,fresh?ni++:null)}).join('');
 const rcB=isQ&&weakN>=0&&shown[0]&&shown[0]._sc>=110?rc.replace('class="bk','class="bk best'):rc;

 const fst=$('#fstat');if(fst)fst.innerHTML=ent.length?`<div class="fsec"><span class="flab"><i class="ph-duotone ph-chart-bar"></i> النتائج حسب المصدر</span>${st}</div>`:'';
 featDraw(r,pending);
 el.innerHTML=(fst?'':st)+secNote+(r.length?wnote+`<div class="rhead"><span><b>${ar(r.length)}</b> ${isQ&&weakN>=0?'نتيجة مطابقة':'كتاب معروض'}</span>${isQ&&weakN>=0?'<span class="rsort"><i class="ph-bold ph-target"></i>الأدق أولاً</span>':''}${fSort!=='rel'?`<span class="rsort"><i class="ph-bold ph-sort-ascending"></i>${{title:'العنوان',new:'الأحدث',old:'الأقدم'}[fSort]}</span>`:''}</div><div class="grid${curSec&&!q&&secTab==='pop'?' rank':''}">${rcB}</div><div id="rtail">${hasChunk?`<div class="grid skg" id="gmore">${'<div class="skel-c"></div>'.repeat(3)}</div>`:pending?`<div class="grid skg">${'<div class="skel-c"></div>'.repeat(3)}</div>`:more?wtail+`<button class="btn alt full" style="margin-top:18px" data-act="more"><i class="ph-bold ph-plus-circle"></i> تحميل المزيد</button>`:wtail+`<p class="mut" style="text-align:center;margin-top:18px">وصلت لنهاية النتائج</p>`}</div>`:pending?`<div class="grid skg">${'<div class="skel-c"></div>'.repeat(6)}</div>`:`<div class="empty"><i class="ph-duotone ph-binoculars"></i><b>ما لگينا نتائج</b>جرّب كلمة ثانية، أو فعّل مصادر أكثر، أو جرّب بالإنجليزي</div>`);
}

/* ---------- الشاشات ---------- */
const QUO=[['أَعَزُّ مَكانٍ في الدُنى سَرجُ سابِحٍ','وَخَيرُ جَليسٍ في الزَمانِ كِتابُ','المتنبي'],['عَلى قَدرِ أَهلِ العَزمِ تَأتي العَزائِمُ','وَتَأتي عَلى قَدرِ الكِرامِ المَكارِمُ','المتنبي'],['قُم لِلمُعَلِّمِ وَفِّهِ التَبجيلا','كادَ المُعَلِّمُ أَن يَكونَ رَسولا','أحمد شوقي'],['شَكَوتُ إِلى وَكيعٍ سوءَ حِفظي','فَأَرشَدَني إِلى تَركِ المَعاصي','الإمام الشافعي']];
let qi=0;
/* بيت اليوم وحكمة اليوم: تتغيّر كل يوم تلقائياً وتمرّ على كل المجموعة قبل ما تتكرر */
let DAILY=null,dqMode='p',dqOff=0,njOff=0;
const dayN=()=>{const d=new Date();return Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5)};
const pick=(L,off)=>L[((dayN()+off)%L.length+L.length)%L.length];
fetch('/daily.json').then(r=>r.ok?r.json():null).then(d=>{if(!d)return;DAILY=d;dqPaint(false);njPaint(false)}).catch(()=>{});
function wisList(){if(!DAILY)return [['قيمةُ كلِّ امرئٍ ما يُحسِنُه','الإمام علي — نهج البلاغة']];const a=DAILY.wisdom,b=DAILY.nahj,o=[];for(let i=0;i<Math.max(a.length,b.length);i++){if(b[i])o.push([b[i][0],`الإمام علي (ع) — نهج البلاغة، الحكمة ${ar(b[i][1])}`,b[i][1]]);if(a[i])o.push(a[i])}return o}
function dqItem(){if(dqMode==='w')return pick(wisList(),dqOff);const L=DAILY?DAILY.poetry:QUO;return pick(L,dqOff)}
function dqHTML(){const x=dqItem();return dqMode==='w'?`<p class="dqw">${esc(x[0])}</p><span class="dqa">— ${esc(x[1])}</span>`:`<p class="dqp"><span>${esc(x[0])}</span><span>${esc(x[1])}</span></p><span class="dqa">— ${esc(x[2])}</span>`}
function dailyCard(){const d=new Date();return `<section class="dq" id="dq"><div class="dqh"><div class="dqt" role="tablist"><button role="tab" class="${dqMode==='p'?'on':''}" data-dq="p"><i class="ph-duotone ph-feather"></i>بيت اليوم</button><button role="tab" class="${dqMode==='w'?'on':''}" data-dq="w"><i class="ph-duotone ph-lightbulb"></i>حكمة اليوم</button></div><div class="qact"><button data-act="nextq" aria-label="غيرها"><i class="ph-bold ph-arrows-clockwise"></i></button><button data-act="copyq" aria-label="نسخ"><i class="ph-bold ph-copy"></i></button><button data-act="shareq" aria-label="مشاركة"><i class="ph-bold ph-share-network"></i></button>${dqOff?`<button data-act="todayq" class="dqtd" aria-label="رجوع لليوم"><i class="ph-bold ph-calendar-check"></i></button>`:''}</div></div><div class="dqb" id="dqb">${dqHTML()}</div></section>`}
function dqPaint(anim=true){const b=$('#dqb');if(!b)return;const go=()=>{const c=$('#dq');if(c)c.outerHTML=dailyCard();const nb=$('#dqb');if(nb&&anim){nb.style.opacity=0;requestAnimationFrame(()=>{nb.style.opacity=1})}};go()}
function dqText(){const x=dqItem();return dqMode==='w'?`${x[0]}\n— ${x[1]}`:`${x[0]} ... ${x[1]}\n— ${x[2]}`}
function njItem(){return DAILY?pick(DAILY.nahj,njOff):[NJ_HIKAM[0][0],81]}
function njPaint(anim=true){const p=$('#njh');if(!p)return;const x=njItem(),set=()=>{p.textContent=x[0];const r=$('#njhr');if(r)r.textContent=`الحكمة ${ar(x[1])}`;const t=$('#njhtd');if(t)t.hidden=!njOff;p.style.opacity=1};if(anim){p.style.opacity=0;setTimeout(set,200)}else set()}
/* الأقسام: كل قسم يجمع كتب مرخّصة أو ملكية عامة من أكثر من مصدر */
const L=(q)=>({src:'libiq',q,o:{},tr:1}),W=(q)=>({src:'wiki',q,o:{}}),I=(q)=>({src:'ia',q,o:{ar:true,ts:true}}),IE=(q)=>({src:'ia',q,o:{}}),G=(q,topic)=>({src:'gut',q,o:topic?{topic}:{},tr:topic?1:0}),O=(q)=>({src:'ol',q,o:{}}),OS=(subj)=>({src:'ol',q:subj,o:{subj},tr:1}),GB=(q,ar)=>({src:'gb',q:/:/.test(q)?q:(ar?'intitle:'+q:'subject:'+q),o:{ar:!!ar}}),AC=(q)=>({src:'aco',q,o:{}}),SW=(q,lang)=>({src:'sw',q,o:{lang},tr:1}),LV=(q)=>({src:'lv',q,o:{},tr:1});
const HWC=(cat)=>({src:'hw',q:'',o:{cat},tr:1}),HWQ=(q)=>({src:'hw',q,o:{},tr:1});
const T=(q)=>({src:'tr',q,o:{},tr:1}),IA_A=(q)=>({src:'ia',q,o:{media:'audio',ts:true},tr:1});
const SECTIONS=[
 {k:'fresh',g:'عام',t:'وصل حديثاً',ic:'sparkle',c:'#b8860b',d:'آخر ما أضافته المصادر، يتحدّث وحده',arOnly:1,jobs:[{src:'cm',q:'',o:{},tr:1},{src:'qu',q:'',o:{},tr:1},{src:'who',q:'',o:{},tr:1},{src:'ia',q:'',o:{ar:true,fresh:1},tr:1},{src:'aub',q:'',o:{},tr:1},{src:'hs',q:'',o:{},tr:1},{src:'unep',q:'',o:{},tr:1},{src:'cg',q:'',o:{},tr:1}]},
 {k:'iraq',g:'عام',t:'من العراق',ic:'tree-palm',c:'#1f6b4f',d:'المكتبة الرقمية العراقية، والمتنبي، والجاحظ، والرصافي، والزهاوي…',jobs:[L(''),W('الرصافي'),W('الزهاوي'),W('أبو نواس'),W('ديوان المتنبي'),W('الجاحظ'),I('العراق'),I('بغداد'),I('الموصل'),I('البصرة'),T('تاريخ بغداد'),GB('العراق',1),AC('بغداد'),AC('العراق'),AC('الموصل'),L('العراق'),I('النجف'),I('كربلاء'),I('الشعر العراقي'),T('تاريخ واسط')]},
 {k:'comics',g:'عام',t:'مانجا وقصص مصوّرة',ic:'magic-wand',c:'#c2410c',d:'قصص مصوّرة بأسلوب الأنمي وكتب مصوّرة بالعربي، بتراخيص مفتوحة',arOnly:1,jobs:[{src:'pc',q:'',o:{},tr:1},{src:'sw',q:'',o:{},tr:1},{src:'sw',q:'مغامرة',o:{},tr:1},{src:'sw',q:'خيال',o:{},tr:1},W('قصة مصورة')]},
 {k:'kids',g:'عام',t:'للأطفال',ic:'balloon',c:'#d0662a',d:'قصص مصوّرة عربية وإنجليزية، وحكايات للصغار',jobs:[HWC('children.stories'),SW('','Arabic'),SW('','English'),I('قصص الأطفال'),I('حكايات'),OS('children'),OS('fairy_tales'),OS('picture_books'),G('','children'),GB('قصص أطفال',1),SW('حيوانات','Arabic'),SW('مغامرة','Arabic'),SW('علوم','Arabic'),SW('أصدقاء','Arabic'),I('قصص مصورة للأطفال'),I('حكايات للأطفال'),I('قصص الأنبياء للأطفال'),I('كليلة ودمنة'),I('أناشيد الأطفال'),I('تعليم الحروف'),I('كتاب تلوين'),I('قصص قبل النوم'),W('حكاية'),OS('juvenile_fiction'),OS('fables'),OS('nursery_rhymes'),OS('picture_books_for_children'),G('','fairy tales'),G('','fables'),GB('حكايات',1),GB('subject:juvenile fiction'),AC('الأطفال'),AC('حكايات')]},
 {k:'audio',g:'عام',t:'كتب صوتية',ic:'headphones',c:'#6b4fa0',d:'استمع لروائع الأدب بأصوات القرّاء',jobs:[LV(''),IA_A('كتاب مسموع'),IA_A('كتب صوتية'),LV('poetry'),LV('history'),IA_A('أدعية'),IA_A('زيارة'),IA_A('محاضرات'),IA_A('قصص صوتية'),IA_A('دعاء كميل'),IA_A('زيارة عاشوراء'),IA_A('رواية مسموعة'),IA_A('قصص الأطفال')]},
 {k:'hindawi',g:'الأدب واللغة',t:'مكتبة هنداوي',ic:'books',c:'#b4442b',d:'أكثر من ٣٣٠٠ كتاب عربي مجاني ومرخّص: أدب حديث وكلاسيكي، فكر، تاريخ، علوم، وترجمات عالمية',arOnly:1,jobs:[HWC('all')]},
 ...(NR_ON?[{k:'noor',g:'الأدب واللغة',t:'مكتبة نور',ic:'sun',c:'#0e4f57',d:'مئات آلاف العناوين العربية بـ ٨ مجالات، والنسخ المفتوحة تنقرئ داخل مداد',jobs:[{src:'nr',q:'',o:{},tr:1}]}]:[]),
 {k:'shgf',g:'الأدب واللغة',t:'مكتبة شغف',ic:'fire',c:'#9a3412',d:'أقسام مكتبة شغف وبحثها، والقراءة بموقعها، وكتب من نفس القسم داخل مداد',nohome:1,jobs:[]},
 {k:'ktb',g:'الأدب واللغة',t:'كتوباتي',ic:'books',c:'#6d2140',d:'أكثر من ٨٠ ألف كتاب ورواية بكل المجالات، بالأقسام والموضوعات والمؤلفين',jobs:[{src:'kt',q:'',o:{},tr:1}]},
 {k:'poetry',g:'الأدب واللغة',t:'الشعر',ic:'feather',c:'#3b2157',d:'دواوين ومعلقات وقصائد من الجاهلية حتى العصر الحديث',jobs:[HWC('poetry'),W('intitle:ديوان'),W('معلقة'),W('قصيدة'),T('ديوان'),T('شرح المعلقات'),I('ديوان'),I('شعر'),I('الشعر العربي'),GB('ديوان',1),OS('arabic_poetry'),OS('poetry'),G('','poetry'),AC('ديوان'),AC('شعر'),AC('قصيدة'),T('شرح ديوان'),I('الشعر الشعبي'),I('الشعر الحر'),OS('arabic_poetry_collections'),{src:'loc',q:'ديوان',o:{}}]},
 {k:'heritage',g:'الأدب واللغة',t:'الأدب',ic:'scroll',c:'#8a5a12',d:'أمهات كتب الأدب العربي والنثر والمقامات',jobs:[HWC('literature'),HWC('literary.criticism'),W('intitle:كتاب'),W('أدب'),T('الأدب'),T('المقامات'),T('الأغاني'),I('الأدب العربي'),I('أدب'),I('مقامات'),GB('أدب عربي',1),OS('arabic_literature'),O('classic literature'),AC('أدب'),AC('المقامات'),AC('رسائل'),T('العقد الفريد'),T('البيان والتبيين'),I('النقد الأدبي'),OS('literary_criticism'),{src:'loc',q:'أدب',o:{}}]},
 {k:'novels',g:'الأدب واللغة',t:'روايات وقصص',ic:'book-open-text',c:'#7a2e4f',d:'روايات وقصص بالعربية: عربية وعالمية مترجمة، بوليسية وخيال علمي ومسرحيات',arOnly:1,jobs:[HWC('novels'),I('رواية'),HWC('detective.fiction'),W('رواية'),HWC('science.fiction'),I('روايات عربية'),I('روايات مترجمة'),AC('رواية'),HWC('plays'),I('القصة القصيرة'),W('قصة'),AC('قصة'),GB('رواية',1),L('رواية'),I('قصص'),HWC('children.stories')]},
 {k:'anovels',g:'الأدب واللغة',t:'روايات عربية',ic:'book-bookmark',c:'#8c3b1f',d:'جرجي زيدان، طه حسين، توفيق الحكيم، المنفلوطي، محمود تيمور، المازني…',arOnly:1,jobs:[HWQ('جرجي زيدان'),HWQ('طه حسين'),HWQ('توفيق الحكيم'),HWQ('مصطفى لطفي المنفلوطي'),HWQ('محمود تيمور'),HWQ('إبراهيم عبد القادر المازني'),HWQ('محمد حسين هيكل'),HWQ('يحيى حقي'),HWQ('عباس محمود العقاد'),HWQ('نجيب الكيلاني'),I('رواية عربية'),I('جرجي زيدان'),W('جرجي زيدان'),I('المنفلوطي'),AC('جرجي زيدان'),W('زينب')]},
 {k:'wnovels',g:'الأدب واللغة',t:'روايات عالمية مترجمة',ic:'globe-hemisphere-east',c:'#2b4a7a',d:'تولستوي، دوستويفسكي، هوجو، ديكنز، جول فيرن، شكسبير، كونان دويل… بالعربية',arOnly:1,jobs:[HWQ('تولستوي'),HWQ('دوستويفسكي'),HWQ('فيكتور هوجو'),HWQ('تشارلز ديكنز'),HWQ('جول فيرن'),HWQ('أجاثا كريستي'),HWQ('شكسبير'),HWQ('آرثر كونان دويل'),HWQ('أنطون تشيخوف'),HWQ('ألكسندر دوما'),HWQ('مارك توين'),HWQ('جين أوستن'),HWQ('إتش جي ويلز'),HWQ('فرانز كافكا'),HWQ('ألبير كامو'),HWQ('إرنست همنجواي'),HWQ('أوسكار وايلد'),HWQ('إدجار آلان بو'),I('روايات مترجمة'),I('رواية مترجمة'),I('روايات عالمية')]},
 {k:'lang',g:'الأدب واللغة',t:'اللغة وإعرابها وشرحها',ic:'translate',c:'#5a3a8a',d:'النحو والصرف والإعراب والبلاغة والمعاجم وتعلّم اللغات',jobs:[HWC('linguistics'),T('إعراب القرآن'),T('شرح ابن عقيل'),T('النحو'),T('الصرف'),T('البلاغة'),T('لسان العرب'),I('قواعد اللغة العربية'),I('إعراب'),I('النحو'),I('البلاغة'),W('نحو'),OS('arabic_language'),OS('english_language'),I('تعلم اللغة الإنجليزية'),AC('النحو'),AC('الصرف'),AC('البلاغة'),AC('معجم'),T('الكتاب لسيبويه'),T('مغني اللبيب'),T('الأجرومية'),T('ألفية ابن مالك'),T('شذور الذهب'),I('الإملاء'),I('العروض'),OS('arabic_language_grammar'),{src:'loc',q:'نحو',o:{}}]},
 {k:'callig',g:'الأدب واللغة',t:'الخط العربي',ic:'pen-nib',c:'#a0522d',d:'كراسات الخط، أنواعه (النسخ، الثلث، الرقعة، الديواني) وتاريخه',jobs:[I('الخط العربي'),I('كراسة خط'),I('خط الرقعة'),I('خط النسخ'),I('خط الثلث'),T('الخط'),OS('calligraphy'),OS('arabic_calligraphy'),GB('الخط العربي',1),AC('الخط العربي'),AC('خط'),I('خط الديواني'),I('خط الكوفي'),I('تعليم الخط'),I('أمشق'),I('الزخرفة'),T('صبح الأعشى'),OS('calligraphy_arabic'),OS('lettering')]},
 {k:'history',g:'المعرفة والمجتمع',t:'التاريخ',ic:'globe-hemisphere-east',c:'#1f4e6b',d:'تاريخ العرب والإسلام والعالم، والحضارات والرحلات',jobs:[HWC('history'),W('تاريخ'),W('رحلة'),T('تاريخ'),T('البداية والنهاية'),T('الكامل في التاريخ'),I('تاريخ'),I('تاريخ الإسلام'),I('الحضارة'),I('رحلة'),GB('تاريخ',1),OS('history'),OS('world_history'),G('','history'),AC('تاريخ'),AC('رحلة'),AC('الدولة العثمانية'),T('تاريخ الطبري'),T('مروج الذهب'),T('المقدمة'),I('تاريخ العراق'),I('الحروب الصليبية'),I('الأندلس'),OS('middle_east_history'),OS('archaeology'),{src:'loc',q:'تاريخ',o:{}}]},
 {k:'politics',g:'المعرفة والمجتمع',t:'السياسة',ic:'bank',c:'#3a3a5a',d:'الفكر السياسي، الأنظمة والدساتير، العلاقات الدولية',jobs:[HWC('politics'),I('السياسة'),I('الفكر السياسي'),I('العلاقات الدولية'),T('السياسة الشرعية'),T('الأحكام السلطانية'),W('السياسة'),GB('سياسة',1),OS('political_science'),OS('politics_and_government'),G('','politics'),AC('السياسة'),AC('الحكومة'),AC('الدستور'),I('الديمقراطية'),I('الاستعمار'),I('القضية الفلسطينية'),OS('international_relations'),OS('political_ethics')]},
 {k:'philo',g:'المعرفة والمجتمع',t:'الفلسفة',ic:'lightbulb',c:'#3d3d5c',d:'فلاسفة العرب والعالم، المنطق والحكمة',jobs:[HWC('philosophy'),W('فلسفة'),T('الفلسفة'),T('المنطق'),I('فلسفة'),I('المنطق'),GB('فلسفة',1),OS('philosophy'),G('','philosophy'),AC('فلسفة'),AC('المنطق'),T('تهافت الفلاسفة'),T('الإشارات والتنبيهات'),T('الأسفار الأربعة'),I('ابن رشد'),I('الفارابي'),I('ابن سينا'),OS('ethics'),OS('logic')]},
 {k:'social',g:'المعرفة والمجتمع',t:'اجتماع وفكر',ic:'users-three',c:'#6b3d22',d:'علم الاجتماع والفكر والنهضة',jobs:[HWC('social.sciences'),W('ابن خلدون'),I('علم الاجتماع'),I('الفكر العربي'),G('','sociology'),OS('sociology'),AC('الاجتماع'),AC('المرأة'),T('المقدمة'),I('الأسرة'),I('الأنثروبولوجيا'),OS('social_sciences'),OS('anthropology')]},
 {k:'psych',g:'المعرفة والمجتمع',t:'علم النفس',ic:'brain',c:'#5a2a6b',d:'النفس والسلوك والأخلاق',jobs:[{src:'who',q:'الصحة النفسية',o:{},tr:1},HWC('psychology'),I('علم النفس'),W('الأخلاق'),G('','psychology'),OS('psychology'),GB('علم النفس',1),AC('النفس'),I('الصحة النفسية'),I('علم النفس التربوي'),I('التحليل النفسي'),OS('child_psychology'),OS('mental_health')]},
 {k:'self',g:'المعرفة والمجتمع',t:'تطوير الذات',ic:'plant',c:'#4f7a3a',d:'العادات والنجاح والتفكير',jobs:[I('تطوير الذات'),I('التنمية البشرية'),OS('self-help'),OS('success'),GB('تنمية بشرية',1),I('النجاح'),I('إدارة الوقت'),I('فن التعامل'),I('القيادة'),OS('leadership'),OS('time_management'),GB('subject:self-help')]},
 {k:'biog',g:'المعرفة والمجتمع',t:'سير وتراجم',ic:'user-focus',c:'#7a5a2e',d:'حياة العلماء والقادة والأدباء',jobs:[HWC('biographies'),I('سيرة'),W('ترجمة'),T('سير أعلام النبلاء'),T('وفيات الأعيان'),OS('biography'),GB('سيرة',1),AC('ترجمة'),AC('سيرة'),T('الأعلام'),T('طبقات'),I('مذكرات'),OS('autobiography'),OS('memoirs')]},
 {k:'law',g:'المعرفة والمجتمع',t:'القانون والحقوق',ic:'gavel',c:'#4a3a2a',d:'القوانين والدساتير وشروحها وحقوق الإنسان',jobs:[I('القانون'),I('الدستور'),I('القانون المدني'),I('حقوق الإنسان'),OS('law'),GB('قانون',1),AC('القانون'),AC('الحقوق'),AC('المجلة'),T('مجلة الأحكام العدلية'),I('القانون الجنائي'),I('القانون الدولي'),OS('constitutional_law'),OS('international_law')]},
 {k:'edu',g:'المعرفة والمجتمع',t:'التربية والتعليم',ic:'chalkboard-teacher',c:'#2e6b6b',d:'طرق التدريس، تربية الأطفال، المناهج',jobs:[I('التربية'),I('طرق التدريس'),I('تربية الأطفال'),OS('education'),OS('teaching'),GB('تربية',1),AC('التربية'),AC('التعليم'),AC('المدارس'),I('مناهج'),I('التعليم الابتدائي'),OS('teaching_methods'),OS('educational_psychology')]},
 {k:'uni',g:'المعرفة والمجتمع',t:'بحوث ورسائل جامعية',ic:'graduation-cap',c:'#8a1538',d:'رسائل ماجستير ودكتوراه وكتب أكاديمية عربية',arOnly:1,jobs:[{src:'qu',q:'',o:{},tr:1},{src:'aub',q:'',o:{},tr:1},I('رسالة ماجستير'),I('رسالة دكتوراه'),I('أطروحة')]},
 {k:'mag',g:'المعرفة والمجتمع',t:'مجلات ودوريات',ic:'article',c:'#4a5a7a',d:'مجلات عربية قديمة وحديثة، ومنها رسالة اليونسكو',arOnly:1,jobs:[{src:'cm',q:'',o:{cat:'The UNESCO Courier in Arabic'},tr:1},I('مجلة'),AC('مجلة'),I('مجلة المقتطف'),I('مجلة الهلال'),I('مجلة الرسالة'),I('جريدة'),{src:'loc',q:'مجلة',o:{}}]},
 {k:'women',g:'المعرفة والمجتمع',t:'المرأة والأسرة',ic:'users-four',c:'#9a4a6a',d:'قضايا المرأة والأسرة والتربية بأقلام قديمة ومعاصرة',arOnly:1,jobs:[{src:'aub',q:'المرأة',o:{}},{src:'qu',q:'الأسرة',o:{}},{src:'qu',q:'المرأة',o:{}},HWQ('المرأة'),I('المرأة'),I('الأسرة'),AC('المرأة'),W('المرأة'),{src:'cm',q:'المرأة',o:{}}]},
 {k:'encyc',g:'المعرفة والمجتمع',t:'معاجم وموسوعات',ic:'books',c:'#5a4a3a',d:'المعاجم اللغوية والموسوعات العامة',jobs:[T('معجم'),T('القاموس المحيط'),I('موسوعة'),I('معجم'),W('معجم'),OS('encyclopedias_and_dictionaries'),AC('معجم'),AC('قاموس'),AC('دائرة المعارف'),T('تاج العروس'),T('الصحاح'),T('مقاييس اللغة'),I('دائرة المعارف'),OS('encyclopedias'),{src:'loc',q:'معجم',o:{}}]},
 {k:'world',g:'المعرفة والمجتمع',t:'الأدب العالمي',ic:'globe',c:'#4a4f6b',d:'روائع الأدب المترجم والعالمي',jobs:[HWQ('هوميروس'),HWQ('شكسبير'),HWQ('غوته'),HWQ('تولستوي'),HWQ('دوستويفسكي'),HWQ('فيكتور هوجو'),HWQ('موليير'),HWQ('أوسكار وايلد'),HWQ('تشارلز ديكنز'),HWQ('ألكسندر دوما'),I('الأدب العالمي'),I('الأدب الروسي'),I('طاغور'),I('رباعيات الخيام'),G(''),O('classic literature'),GB('classic novel'),G('','adventure'),G('','science fiction'),G('','drama'),OS('classic_literature'),OS('english_literature'),OS('french_literature'),OS('russian_literature')]},
 {k:'abraj',g:'عام',t:'الأبراج',ic:'moon-stars',c:'#4b2a7b',d:'توقعات يومية متجددة، صفات البروج والتوافق، وكتب الأبراج والفلك',jobs:[T('الأبراج'),I('الأبراج'),I('علم الفلك'),T('علم الهيئة'),L('فلك'),W('علم الفلك'),I('النجوم والفلك'),IE('astrology zodiac')]},
 {k:'nahj',strict:1,g:'المكتبة الإسلامية',t:'نهج البلاغة وشروحه',ic:'scroll',c:'#0f5257',d:'المتن وشروحه التراثية والمعاصرة، والأسانيد والمستدركات',jobs:[T('نهج البلاغة'),T('شرح نهج البلاغة'),T('منهاج البراعة'),T('بهج الصباغة'),T('مصباح السالكين'),W('نهج البلاغة'),I('نهج البلاغة'),I('شرح نهج البلاغة'),I('في ظلال نهج البلاغة'),L('نهج البلاغة'),AC('نهج البلاغة'),GB('نهج البلاغة',1),IE('Nahj al-Balagha'),T('شرح نهج البلاغة لابن أبي الحديد'),T('شرح نهج البلاغة لابن ميثم'),T('منهاج البراعة في شرح نهج البلاغة'),T('نهج السعادة في مستدرك نهج البلاغة'),T('معارج نهج البلاغة'),T('الخطبة الشقشقية'),I('منهاج البراعة'),I('مصادر نهج البلاغة'),I('عهد مالك الأشتر'),I('خطب الإمام علي'),L('شرح نهج البلاغة'),AC('خطب الإمام علي'),IE('Peak of Eloquence'),O('Nahj al-Balagha')]},
 {k:'ahl',g:'المكتبة الإسلامية',t:'مكتبة أهل البيت (ع)',ic:'book-open-text',c:'#0f4c50',d:'آلاف الكتب نصها كامل: تفسير وحديث وفقه وعقائد وتاريخ ورجال ولغة',jobs:[{src:'ab',q:'',o:{},tr:1}]},
 {k:'fikr',g:'المكتبة الإسلامية',t:'شبكة الفكر',ic:'books',c:'#2f4a3c',d:'مكتبة كاملة بأكثر من ٥٧٠٠ كتاب، بالأقسام والموضوعات والمؤلفين',jobs:[{src:'af',q:'',o:{},tr:1}]},
 {k:'waeli',g:'المكتبة الإسلامية',t:'الشيخ أحمد الوائلي',ic:'microphone-stage',c:'#6b3f22',d:'محاضراته المسموعة، كتبه، دواوينه، وسيرته',jobs:[{src:'wl',q:'',o:{},tr:1}]},
 {k:'religion',g:'المكتبة الإسلامية',t:'الدين والفقه',ic:'mosque',c:'#2e5a3a',d:'الفقه والعقيدة والحديث والتفسير لكل المذاهب',jobs:[{src:'af',q:'',o:{sec:'الفقه-والأصول'},tr:1},L('عقائد'),T('الفقه'),T('العقيدة'),W('تفسير'),W('صحيح'),I('تفسير القرآن'),I('فقه'),I('السيرة النبوية'),GB('تفسير',1),OS('islam'),AC('الإسلام'),AC('فقه'),AC('القرآن'),T('الحديث'),I('أهل البيت'),I('الأخلاق الإسلامية'),{src:'loc',q:'فقه',o:{}}]},
 {k:'quran',g:'المكتبة الإسلامية',t:'القرآن: المصاحف والتلاوات والتعليم',ic:'book-open',c:'#1f5a3a',d:'مصاحف بكل الروايات، تلاوات مرتلة ومجودة وتعليمية، والتجويد',jobs:[I('مصحف'),I('المصحف الشريف'),I('مصحف التجويد'),I('رواية ورش'),I('تفسير القرآن'),I('أحكام التجويد'),T('علوم القرآن'),T('التجويد'),T('القراءات'),W('القرآن'),OS('koran'),AC('القرآن'),AC('تجويد'),AC('مصحف'),T('النشر في القراءات العشر'),T('الإتقان في علوم القرآن'),T('البرهان في علوم القرآن'),I('القراءات العشر'),I('رسم المصحف'),I('حفظ القرآن')]},
 {k:'tafsir',g:'المكتبة الإسلامية',t:'التفسير',ic:'book-bookmark',c:'#2a4a3a',d:'تفاسير قديمة وحديثة لكل المذاهب',jobs:[{src:'af',q:'',o:{sec:'القرآن-الكريم-ومتعلقاته'},tr:1},T('تفسير القرآن'),L('تفسير'),W('تفسير'),I('تفسير'),T('الميزان في تفسير القرآن'),T('مجمع البيان'),T('تفسير الطبري'),T('تفسير ابن كثير'),AC('تفسير'),T('تفسير القرطبي'),T('تفسير الرازي'),T('الكشاف'),T('التبيان في تفسير القرآن'),T('تفسير العياشي'),T('تفسير القمي'),T('روح المعاني'),I('تفسير الميزان'),I('في ظلال القرآن'),{src:'loc',q:'تفسير',o:{}}]},
 {k:'hadith',g:'المكتبة الإسلامية',t:'الحديث وشروحه',ic:'scroll',c:'#5a4a1a',d:'الصحاح والسنن والكتب الأربعة وشروحها',jobs:[{src:'af',q:'',o:{sec:'الحديث-والرواية'},tr:1},T('صحيح البخاري'),T('صحيح مسلم'),T('سنن'),T('الكافي للكليني'),T('من لا يحضره الفقيه'),T('بحار الأنوار'),W('صحيح'),I('الحديث الشريف'),OS('hadith'),AC('حديث'),T('سنن أبي داود'),T('سنن الترمذي'),T('مسند أحمد'),T('تهذيب الأحكام'),T('الاستبصار'),T('وسائل الشيعة'),T('نهج البلاغة'),T('رياض الصالحين'),I('نهج البلاغة'),I('الأربعين النووية'),{src:'loc',q:'حديث',o:{}}]},
 {k:'fiqh_shia',g:'المكتبة الإسلامية',t:'الفقه الشيعي (الجعفري)',ic:'scales',c:'#1f4e5a',d:'فقه الإمامية، الرسائل العملية، الاستدلال',jobs:[L('فقه'),T('فقه الإمامية'),T('جواهر الكلام'),T('العروة الوثقى'),T('شرائع الإسلام'),I('رسالة عملية'),I('الفقه الجعفري'),I('منهاج الصالحين'),OS('shiah'),L('أحكام'),T('المكاسب'),T('الروضة البهية'),T('مستمسك العروة'),T('تحرير الوسيلة'),T('الحدائق الناضرة'),I('فتاوى السيستاني'),I('الأحكام الشرعية'),I('العروة الوثقى')]},
 {k:'fiqh_sunni',g:'المكتبة الإسلامية',t:'الفقه على المذاهب الأربعة',ic:'scales',c:'#3a4a1f',d:'الحنفي، المالكي، الشافعي، الحنبلي',jobs:[T('الفقه الحنفي'),T('الفقه المالكي'),T('الفقه الشافعي'),T('الفقه الحنبلي'),T('الفقه على المذاهب الأربعة'),T('المغني'),I('الفقه الحنفي'),I('الفقه الشافعي'),OS('islamic_law'),AC('فقه'),T('بداية المجتهد'),T('المدونة'),T('الأم للشافعي'),T('رد المحتار'),T('المجموع شرح المهذب'),T('زاد المستقنع'),I('الفقه المالكي'),I('الفقه الحنبلي'),I('فقه السنة')]},
 {k:'fiqh_other',g:'المكتبة الإسلامية',t:'الزيدية والإباضية والمذاهب الأخرى',ic:'users-four',c:'#4a3a5a',d:'فقه وعقائد المذاهب الإسلامية الأخرى',jobs:[T('الزيدية'),T('الإباضية'),I('الزيدية'),I('الإباضية'),I('الظاهرية'),T('المحلى'),T('شرح الأزهار'),T('البحر الزخار'),T('شرح النيل'),T('الإيضاح للشماخي'),I('الفقه الزيدي'),I('الفقه الإباضي'),I('الإسماعيلية')]},
 {k:'usul',g:'المكتبة الإسلامية',t:'أصول الفقه',ic:'tree-structure',c:'#2e3a5a',d:'أصول الفقه وقواعده عند المذاهب',jobs:[T('أصول الفقه'),L('أصول'),I('أصول الفقه'),T('كفاية الأصول'),T('الرسالة للشافعي'),T('الرسائل للأنصاري'),T('المستصفى'),T('الموافقات'),T('معالم الأصول'),T('الحلقات'),I('دروس في علم الأصول'),I('قواعد فقهية')]},
 {k:'aqida',g:'المكتبة الإسلامية',t:'العقيدة وعلم الكلام',ic:'sun',c:'#5a3a1f',d:'التوحيد، الإمامة، علم الكلام والفرق',jobs:[{src:'af',q:'',o:{sec:'العقائد'},tr:1},L('عقائد'),T('العقيدة'),T('علم الكلام'),I('علم الكلام'),I('العقائد'),W('عقيدة'),AC('العقائد'),T('تجريد الاعتقاد'),T('شرح المواقف'),T('العقيدة الطحاوية'),T('كشف المراد'),T('أصول الكافي'),I('عقائد الإمامية'),I('التوحيد'),I('الإمامة')]},
 {k:'sira',g:'المكتبة الإسلامية',t:'السيرة والتاريخ الإسلامي',ic:'mosque',c:'#2e5a3a',d:'سيرة النبي وأهل البيت والصحابة والتاريخ',jobs:[{src:'af',q:'',o:{sec:'أهل-البيت-عليهم-السلام'},tr:1},T('السيرة النبوية'),T('تاريخ الطبري'),I('السيرة النبوية'),I('أهل البيت'),W('سيرة'),OS('islamic_history'),AC('السيرة'),T('سيرة ابن هشام'),T('الإرشاد للمفيد'),T('زاد المعاد'),T('مقاتل الطالبيين'),I('سيرة الإمام علي'),I('واقعة الطف'),I('مقتل الحسين'),I('سيرة الأئمة'),{src:'loc',q:'سيرة',o:{}}]},
 {k:'ziyarat',g:'المكتبة الإسلامية',t:'الزيارات والأدعية الشيعية',ic:'hands-praying',c:'#1f4e6b',d:'مفاتيح الجنان، الصحيفة السجادية، زيارة عاشوراء، دعاء كميل، الزيارة الجامعة',jobs:[{src:'af',q:'',o:{sec:'الدعاء-والزيارة'},tr:1},L('زيارة'),L('دعاء'),I('مفاتيح الجنان'),I('الصحيفة السجادية'),I('زيارة عاشوراء'),I('دعاء كميل'),I('ضياء الصالحين'),I('الزيارة الجامعة'),I('أدعية'),T('مصباح المتهجد'),T('إقبال الأعمال'),T('مفاتيح الجنان'),T('المزار'),T('كامل الزيارات'),T('مصباح الكفعمي'),T('الصحيفة السجادية'),T('مهج الدعوات'),I('أعمال شهر رمضان'),I('دعاء الندبة'),I('زيارة الأربعين'),I('أدعية الصحيفة'),L('مفاتيح')]},
 {k:'dua',g:'المكتبة الإسلامية',t:'الأذكار والأدعية',ic:'hands-praying',c:'#3a5a7a',d:'الأذكار وكتب الدعاء العامة',jobs:[T('الأذكار'),T('حصن المسلم'),I('الأذكار'),W('دعاء'),T('الأذكار للنووي'),T('الكلم الطيب'),T('عمل اليوم والليلة'),I('أذكار الصباح والمساء'),I('حصن المسلم'),I('الأدعية المأثورة')]},
 {k:'akhlaq',g:'المكتبة الإسلامية',t:'الأخلاق والتزكية والعرفان',ic:'heart',c:'#7a2e4f',d:'تهذيب النفس، التصوف، العرفان',jobs:[{src:'af',q:'',o:{sec:'الأخلاق-والعرفان'},tr:1},T('الأخلاق'),T('تزكية النفس'),T('التصوف'),L('أخلاق'),I('العرفان'),I('جامع السعادات'),T('إحياء علوم الدين'),T('المحجة البيضاء'),T('معراج السعادة'),T('الرسالة القشيرية'),I('الأربعون حديثاً'),I('جهاد النفس'),I('تهذيب الأخلاق')]},
 {k:'marja',g:'المكتبة الإسلامية',t:'مراجع وعلماء معاصرون',ic:'graduation-cap',c:'#4a4f6b',d:'مؤلفات المراجع والعلماء المعاصرين من مختلف المذاهب',jobs:[I('السيستاني'),I('الخوئي'),I('محمد باقر الصدر'),I('محمد حسين فضل الله'),I('ابن باز'),I('ابن عثيمين'),I('محمد الغزالي'),I('الشيرازي'),I('الخميني'),I('مطهري'),I('محمد متولي الشعراوي'),I('يوسف القرضاوي'),I('الألباني'),I('مغنية')]},
 {k:'religions',g:'المكتبة الإسلامية',t:'الأديان والمقارنة',ic:'globe-stand',c:'#5a5a3a',d:'مقارنة الأديان والمذاهب والتاريخ الديني',jobs:[HWC('religions'),I('مقارنة الأديان'),OS('religions'),OS('christianity'),OS('judaism'),G('','religion'),AC('النصرانية'),AC('الأديان'),I('اليهودية'),I('المسيحية'),I('البوذية'),T('الملل والنحل'),T('الفصل في الملل'),OS('comparative_religion')]},
 {k:'sports',g:'الرياضة',t:'الرياضة',ic:'trophy',c:'#c79a2e',d:'تاريخ الرياضة وتدريبها وقوانينها',jobs:[I('الرياضة'),I('التربية الرياضية'),I('التدريب الرياضي'),OS('sports'),G('','sports'),GB('رياضة',1),GB('subject:sports'),I('الألعاب الأولمبية'),I('علم التدريب'),I('فسيولوجيا الرياضة'),I('الإصابات الرياضية'),OS('olympics'),OS('sports_medicine'),OS('coaching')]},
 {k:'football',g:'الرياضة',t:'كرة القدم',ic:'soccer-ball',c:'#2e7a3a',d:'تكتيك وتدريب وتاريخ اللعبة',jobs:[I('كرة القدم'),OS('soccer'),GB('كرة القدم',1),GB('subject:soccer'),I('تدريب كرة القدم'),I('قانون كرة القدم'),I('تاريخ كرة القدم'),OS('soccer_coaching'),OS('world_cup_(soccer)')]},
 {k:'gym',g:'الرياضة',t:'كمال الأجسام واللياقة',ic:'barbell',c:'#8a2e2e',d:'تمارين، تغذية رياضية، وتشريح القوة',jobs:[I('كمال الأجسام'),I('اللياقة البدنية'),OS('bodybuilding'),OS('physical_fitness'),OS('weight_training'),GB('subject:physical fitness'),I('بناء الأجسام'),I('رفع الأثقال'),I('تمارين رياضية'),I('تمارين القوة'),I('التغذية الرياضية'),OS('exercise'),OS('yoga'),OS('aerobics'),GB('subject:exercise')]},
 {k:'martial',g:'الرياضة',t:'الفنون القتالية والملاكمة',ic:'hand-fist',c:'#5a2a2a',d:'كاراتيه، جودو، ملاكمة، مصارعة',jobs:[I('الفنون القتالية'),I('الكاراتيه'),OS('martial_arts'),OS('boxing'),OS('wrestling'),I('الملاكمة'),I('الجودو'),I('التايكواندو'),I('المصارعة'),OS('judo'),OS('karate'),OS('self-defense')]},
 {k:'basket',g:'الرياضة',t:'كرة السلة والطائرة',ic:'basketball',c:'#c0602a',d:'مهارات وخطط اللعب',jobs:[I('كرة السلة'),I('الكرة الطائرة'),OS('basketball'),OS('volleyball'),I('كرة اليد'),OS('handball'),OS('baseball'),OS('hockey')]},
 {k:'running',g:'الرياضة',t:'الجري وألعاب القوى',ic:'person-simple-run',c:'#2e6b8a',d:'الجري، الماراثون، والعدو',jobs:[I('ألعاب القوى'),OS('running'),OS('track_and_field'),OS('marathon_running'),I('الجري'),I('الماراثون'),OS('athletics'),OS('walking')]},
 {k:'swim',g:'الرياضة',t:'السباحة والرياضات المائية',ic:'swimming-pool',c:'#1f6b9a',d:'تعلّم السباحة والغوص',jobs:[I('السباحة'),OS('swimming'),OS('diving'),I('الغوص'),OS('surfing'),OS('rowing'),OS('sailing')]},
 {k:'chess',g:'الرياضة',t:'الشطرنج',ic:'crown-simple',c:'#3a3a3a',d:'افتتاحيات وخطط ومباريات',jobs:[I('الشطرنج'),OS('chess'),G('chess'),I('الدومينو'),I('ألعاب ذهنية'),OS('chess_problems'),OS('board_games'),G('','games')]},
 {k:'tennis',g:'الرياضة',t:'التنس والريشة',ic:'tennis-ball',c:'#7a8a2e',d:'تنس الطاولة والأرضي والريشة',jobs:[OS('tennis'),OS('table_tennis'),OS('badminton'),I('التنس'),I('تنس الطاولة'),OS('golf'),OS('squash')]},
 {k:'horse',g:'الرياضة',t:'الفروسية والرماية',ic:'horse',c:'#6b4a2e',d:'الخيل والفروسية والرماية',jobs:[I('الفروسية'),I('الخيل'),OS('horsemanship'),OS('archery'),I('الرماية'),I('الصيد'),T('الخيل'),OS('horses'),OS('hunting'),OS('falconry')]},
 {k:'science',g:'العلوم والمهارات',t:'العلوم',ic:'flask',c:'#22566b',d:'الأحياء والكيمياء والطب وتاريخ العلوم عند العرب',jobs:[HWC('science'),W('طب'),T('الطب'),I('العلوم'),I('الكيمياء'),I('الأحياء'),I('الطب'),G('','science'),OS('science'),OS('medicine'),GB('علوم',1),AC('الطب'),AC('الكيمياء'),AC('العلوم'),T('القانون في الطب'),I('علم الأحياء'),I('الوراثة'),OS('chemistry'),OS('biology'),G('','chemistry'),{src:'wb',q:'علوم',o:{}}]},
 {k:'health',g:'العلوم والمهارات',t:'الصحة والتغذية',ic:'heartbeat',c:'#a03a4a',d:'تغذية، أمراض، وطب وقائي',jobs:[{src:'who',q:'',o:{},tr:1},{src:'who',q:'التغذية',o:{},tr:1},{src:'who',q:'الأمراض',o:{},tr:1},HWC('health'),I('التغذية'),I('الصحة'),I('الطب البديل'),OS('nutrition'),OS('health'),GB('تغذية',1),GB('subject:health'),AC('الصحة'),AC('الطب'),I('الإسعافات الأولية'),I('صحة المرأة'),I('صحة الطفل'),I('الطب النبوي'),T('الطب النبوي'),OS('diet'),OS('first_aid'),OS('hygiene')]},
 {k:'space',g:'العلوم والمهارات',t:'الفلك',ic:'planet',c:'#2a2a5a',d:'النجوم والكواكب وعلم الفلك والهيئة',jobs:[I('علم الفلك'),I('الفلك'),W('فلك'),T('الهيئة'),T('الفلك'),OS('astronomy'),G('','astronomy'),GB('فلك',1),AC('الفلك'),AC('الهيئة'),T('الزيج'),I('النجوم'),I('الكون'),I('المجموعة الشمسية'),OS('cosmology'),OS('solar_system'),OS('stars')]},
 {k:'math',g:'العلوم والمهارات',t:'الرياضيات والفيزياء',ic:'math-operations',c:'#3a5a8a',d:'جبر، هندسة، فيزياء',jobs:[I('الرياضيات'),I('الفيزياء'),W('الجبر'),OS('mathematics'),OS('physics'),AC('الحساب'),AC('الهندسة'),AC('الجبر'),I('الجبر'),I('الهندسة التحليلية'),I('الكيمياء الفيزيائية'),OS('algebra'),OS('geometry'),{src:'wb',q:'رياضيات',o:{}}]},
 {k:'tech',g:'العلوم والمهارات',t:'حاسوب وبرمجة',ic:'code',c:'#2a3a5a',d:'برمجة، شبكات، وذكاء اصطناعي',jobs:[HWC('technology'),I('البرمجة'),I('الحاسوب'),OS('computers'),OS('programming_languages'),GB('programming'),I('الشبكات'),I('الذكاء الاصطناعي'),I('بايثون'),I('تصميم المواقع'),OS('computer_science'),OS('internet'),OS('artificial_intelligence'),{src:'wb',q:'برمجة',o:{}}]},
 {k:'eng',g:'العلوم والمهارات',t:'الهندسة والصناعة',ic:'gear',c:'#4a4a4a',d:'هندسة مدنية وكهربائية وميكانيكية',jobs:[I('الهندسة'),I('الكهرباء'),OS('engineering'),GB('subject:engineering'),AC('الهندسة'),AC('الصناعة'),I('الميكانيك'),I('الهندسة المدنية'),I('الإلكترونيات'),OS('electrical_engineering'),OS('mechanical_engineering'),OS('civil_engineering')]},
 {k:'nature',g:'العلوم والمهارات',t:'الطبيعة والزراعة والحيوان',ic:'leaf',c:'#3a6b2e',d:'النبات والحيوان والزراعة والبيئة',jobs:[HWC('environmental.sciences'),W('كتاب الحيوان'),I('الزراعة'),I('الحيوان'),I('النبات'),OS('agriculture'),OS('animals'),OS('plants'),AC('الزراعة'),AC('الحيوان'),AC('النبات'),T('حياة الحيوان الكبرى'),I('الطيور'),I('البيئة'),OS('birds'),OS('ecology'),OS('gardening')]},
 {k:'env',g:'العلوم والمهارات',t:'البيئة والمناخ',ic:'wind',c:'#1a8a6a',d:'المناخ والمياه والتلوث والاستدامة',arOnly:1,jobs:[{src:'unep',q:'',o:{},tr:1},{src:'cg',q:'',o:{},tr:1},{src:'who',q:'البيئة',o:{}},{src:'qu',q:'البيئة',o:{}},HWC('environmental.sciences'),I('البيئة'),I('التلوث'),I('المناخ'),I('الطاقة المتجددة')]},
 {k:'biz',g:'العلوم والمهارات',t:'العمل الحر وريادة الأعمال',ic:'target',c:'#2a6fb5',d:'المشاريع الصغيرة والعمل عن بعد والتسويق',arOnly:1,jobs:[{src:'hs',q:'',o:{cats:['ريادة الأعمال','العمل الحر','التسويق والمبيعات']},tr:1},HWC('business'),I('ريادة الأعمال'),I('العمل الحر'),I('المشاريع الصغيرة'),I('التسويق')]},
 {k:'econ',g:'العلوم والمهارات',t:'اقتصاد وإدارة',ic:'chart-line-up',c:'#2e6b4f',d:'مال، أعمال، تسويق، ومحاسبة',jobs:[HWC('economics'),HWC('business'),I('الاقتصاد'),I('الإدارة'),I('التسويق'),I('المحاسبة'),T('الخراج'),T('الأموال'),OS('economics'),OS('business'),OS('management'),G('','economics'),GB('اقتصاد',1),AC('الاقتصاد'),AC('التجارة'),AC('المال'),I('الاقتصاد الإسلامي'),I('ريادة الأعمال'),I('البنوك'),OS('finance'),OS('accounting'),OS('marketing')]},
 {k:'art',g:'العلوم والمهارات',t:'فنون وعمارة',ic:'palette',c:'#a0522d',d:'رسم، عمارة، زخرفة',jobs:[HWC('arts'),I('الفن'),I('العمارة'),I('الزخرفة الإسلامية'),OS('art'),OS('architecture'),AC('الفن'),AC('الموسيقى'),AC('العمارة'),I('الرسم'),I('التصوير'),I('الموسيقى'),OS('painting'),OS('music'),OS('photography')]},
 {k:'cook',g:'العلوم والمهارات',t:'الطبخ',ic:'cooking-pot',c:'#b5651d',d:'أكلات عربية وعالمية',jobs:[I('الطبخ'),I('أكلات'),OS('cooking'),GB('طبخ',1),AC('الطبخ'),T('كتاب الطبيخ'),I('الحلويات'),I('المطبخ العراقي'),I('المطبخ العربي'),OS('baking'),OS('recipes')]},
 {k:'travel',g:'العلوم والمهارات',t:'سفر وجغرافيا',ic:'airplane-tilt',c:'#2a7a8a',d:'بلدان، خرائط، ورحلات',jobs:[HWC('travel.literature'),HWC('geography'),I('جغرافيا'),W('رحلة'),T('معجم البلدان'),OS('travel'),OS('geography'),AC('رحلة'),AC('جغرافيا'),T('رحلة ابن بطوطة'),T('المسالك والممالك'),I('أطلس'),I('الرحلات'),OS('voyages_and_travels'),OS('maps'),{src:'loc',q:'رحلة',o:{}}]}];
/* كلمات كل قسم: الكتاب لازم يحتوي وحدة منها بالعنوان أو الوصف حتى ينحط بالقسم */
const KW={mag:'مجله|جريده|صحيفه|دوريه|رساله اليونسكو|المقتطف|الهلال',women:'المراه|نساء|النسويه|النسائيه|اسره|زواج|طلاق|الام|بنات',env:'بيئه|بيئي|مناخ|تلوث|مياه|طاقه|استدام|تصحر|انبعاث|نفايات|طبيع',biz:'اعمال|عمل حر|العمل الحر|تسويق|مشروع|مشاريع|رياده|تجاره|اداره|شركات|توظيف',uni:'رساله|اطروحه|ماجستير|دكتوراه|دراسه|بحث',nahj:'نهج البلاغه|نهج السعاده|منهاج البراعه|بهج الصباغه|مصباح السالكين|معارج نهج|حدائق الحقائق في شرح|نفحات الولايه|الخطبه الشقشقيه|عهد الامام علي|عهد امير المؤمنين|عهد الاشتر|مالك الاشتر|خطب الامام علي|خطب امير المؤمنين|nahj|peak of eloquence',kids:'طفل|اطفال|قصص|قصه|حكايه|حكايات|صغار|child|kid|fairy|stories|tale|picture book',
 poetry:'ديوان|شعر|قصيد|معلق|ارجوز|poem|poetry|verse',
 religion:'تفسير|قران|حديث|فقه|السيره النبويه|صحيح البخاري|صحيح مسلم|عقيد|عقائد|اسلام|نبي|دين|سنن|شريعه|توحيد|quran|islam|hadith|religio|bible|prophet',
 novels:'روايه|قصه|قصص|حكايه|novel|fiction|stories|tale|romance',
 heritage:'ادب|الادب|تراث|الاغاني|البيان والتبيين|مقامات|literatur|classic',
 history:'تاريخ|رحله|حضار|دوله|دول|خلافه|ملوك|history|historic|civiliz|empire|travel',
 social:'علم الاجتماع|اجتماع|مجتمع|الفكر|فكري|نهضه|خلدون|سياس|sociolog|societ|social|politic',
 psych:'نفس|سلوك|اخلاق|شخصيه|عقل|psycholog|mind|behavio|ethic|personality',
 self:'تطوير الذات|تنميه الذات|الذات|النجاح|نجاح|التنميه البشريه|عادات|التفكير|السعاده|self|success|habit|motivat|happiness',
 philo:'فلسف|منطق|حكمه|philosoph|logic|wisdom|stoic',
 biog:'سيره|السيره الذاتيه|تراجم|ترجمه حياه|مذكرات|الاعلام|biograph|life of|memoir|lives',
 sports:'رياضه|الرياضه|رياضي|الرياضي|التربيه البدنيه|بدنيه|الالعاب الرياضيه|الالعاب الاولمبيه|التدريب الرياضي|بطوله|اولمب|sport|athlet|olymp|coach',
 football:'كره القدم|كرة القدم|القدم|فيفا|كاس العالم|football|soccer|fifa|world cup',
 gym:'كمال الاجسام|بناء الاجسام|بناء الجسم|لياقه|تمارين رياضيه|تمارين بدنيه|تمارين القوه|تمارين المقاومه|تمارين الاثقال|تمارين الاحماء|تمارين الاطاله|تمارين اللياقه|تمارين العضلات|تمارين عضلات|عضلات|العضلات|رفع الاثقال|الاثقال|حديد|التدريب الرياضي|التدريب البدني|تغذيه الرياضي|الرياضيين|كارديو|يوغا|ايروبكس|bodybuild|fitness|muscle|exercise|weight train|weightlift|strength train|gym|workout|yoga|aerobic|calisthenic',
 martial:'فنون القتال|القتال الفردي|كاراتيه|جودو|ملاكم|مصارع|تايكوندو|دفاع عن النفس|martial|karate|judo|boxing|wrestl|kung fu|taekwondo|self-defense|jujitsu',
 basket:'سله|طائره|basket|volley',
 running:'الجري|جري|العدو الريفي|ماراثون|العاب القوي|running|marathon|track and field|jogging',
 swim:'سباح|غوص|swim|diving',
 chess:'شطرنج|chess',
 tennis:'تنس|ريشه|tennis|badminton|ping pong',
 horse:'خيل|فروسيه|فرس|رمايه|horse|equestr|archery|riding',
 science:'علوم|العلوم|علم الاحياء|علم الوراثه|طب|كيمياء|احياء|فيزياء|science|medic|biolog|chemi',
 health:'صحه|تغذيه|غذاء|طب|مرض|علاج|health|nutrition|diet|disease|medic',
 tech:'برمج|حاسوب|الحاسب|كمبيوتر|شبكات الحاسوب|الشبكات|ذكاء اصطناعي|الذكاء الاصطناعي|بايثون|جافا|انترنت|programming|computer|software|coding|python|java|networking|internet',
 math:'رياضيات|الجبر|جبر|الهندسه التحليليه|هندسه اقليدس|حساب|التفاضل|فيزياء|تفاضل|math|algebra|geometr|physics|calculus',
 space:'فلك|الفلك|نجوم|النجوم|كواكب|الفضاء|فضاء|astronom|space|planet|stars',
 econ:'اقتصاد|اداره|مال|تسويق|تجاره|محاسب|econom|business|financ|market|manag|account',
 lang:'لغه|اللغه|نحو|النحو|علم الصرف|الصرف|قواعد اللغه|قواعد النحو|قواعد العربيه|انجليزي|قاموس|معجم|بلاغه|البلاغه|language|grammar|english|dictionar|vocabular',
 art:'فن|الفن|فنون|الفنون|رسم|الرسم|الخط العربي|عماره|زخرف|موسيقي|art|arts|paint|music|drawing|calligraph|architect',
 cook:'طبخ|الطبخ|اكلات|وصفات|مطبخ|المطبخ|حلويات|cook|recipe|food|kitchen|baking',
 travel:'سفر|رحله|جغرافي|بلدان|خرائط|travel|geograph|journey|map|atlas'};
KW.sports+='|'+['football','gym','martial','basket','running','swim','chess','tennis','horse'].map(k=>KW[k]).join('|');
Object.assign(KW,{politics:'سياس|نظام الحكم|الحكومه|الدوله الحديثه|دستور|ديمقراط|انتخاب|حزب|الاحزاب|علاقات دوليه|العلاقات الدوليه|politic|government|democra|international relations',callig:'الخط العربي|خط|الخطوط|الخطاط|خط الرقعه|خط النسخ|خط الثلث|الديواني|الكوفي|calligraph|lettering',law:'قانون|دستور|حقوق|تشريع|قضاء|محاكم|law|legal|constitution|rights',edu:'التربيه|تربيه|تعليم|التعليم|تدريس|مناهج|مدرس|طفل|educat|teach|school|pedagog',encyc:'معجم|قاموس|موسوعه|لسان|dictionar|encyclop|lexicon',eng:'هندس|كهرباء|ميكانيك|صناع|انشاء|engineer|electric|mechanic|industr',nature:'زراع|حيوان|نبات|بيئه|طيور|اشجار|agricult|animal|plant|nature|bird|garden'});
KW.science+='|فيزياء|كيمياء|احياء|فلك';KW.space+='|هيئه';KW.lang+='|اعراب|الفيه|شرح ابن عقيل|لسان العرب';KW.history+='|البدايه|الكامل|مروج';KW.econ+='|خراج|اموال';
const NX_SCH='محلوله|محلول|الصف|للصفوف|صفوف|سلاسل|سلسله تمارين|الوحده|وحده|العلوم الطبيعيه|علوم|رياضيات|فيزياء|كيمياء|امتحان|اختبار|بكالوريا|باكالوريا|البروفه|ابتدائي|متوسط|اعدادي|ثانوي|السادس|الخامس|الرابع|الثالث|مقياس|مخزونات|محاسبه|المحاسبه|نحو|املاء|اعراب|دروس|درس|حلول|حل |مذكره|منهاج|مناهج|كراسه|فرض|فروض|تسويه|maths|grade|exam|worksheet';
const NX={sports:'رياضيات|رياضيه البحته|mathemat|'+NX_SCH,gym:NX_SCH,football:NX_SCH,martial:NX_SCH,basket:NX_SCH,running:NX_SCH,swim:NX_SCH,tennis:NX_SCH,horse:NX_SCH,health:'رياضيات',math:'',science:'',psych:'نفسه'};
/* مطابقة بحدود الكلمة: الكلمة القصيرة لازم تكون كلمة مستقلة (مع ال/و/ب/ل/ف) حتى لا تطابق جزءاً من كلمة أخرى (طب≠طبعة، خط≠خطبة) */
function kwRe(src){const P='(?:^|[^\\p{L}\\p{N}])(?:[وف])?(?:[بل])?(?:ال|ل)?';
 const alts=norm(src).split('|').map(w=>w.trim()).filter(Boolean).map(w=>{
  if(/^[a-z0-9 \-']+$/i.test(w))return w.length<6?`\\b${w}s?\\b`:`\\b${w}`;
  const ar=w.replace(/[^؀-ۿ]/g,'');if(!/[()\[\]]/.test(w)&&!w.includes(' ')&&ar.length<=3)return P+w+'(?:ي|يه|ه|ات|ون|ين|يات|يين|ا|ها|هم|يه)?(?=$|[^\\p{L}\\p{N}])';
  return P+w});
 return new RegExp(alts.join('|'),'iu')}
SECTIONS.forEach(s=>{const lz=(f,src)=>{let v;Object.defineProperty(s,f,{configurable:true,get(){return v||(v=kwRe(src))}})};if(KW[s.k])lz('re',KW[s.k]);if(NX[s.k])lz('nx',NX[s.k])});
const fits=(sec,b,j)=>{if(sec&&sec.au){if(!auHit(sec,b))return false}if(sec&&sec.arOnly&&(b.lang!=='ar'||!/[\u0600-\u06FF]/.test(b.t||'')))return false;const isAud=b.kind==='audio'||b.media==='audio';if(sec&&sec.k==='audio')return isAud;if(isAud)return false;if(sec&&sec.strict&&sec.re){const tt=norm(b.t||'');if(sec.k==='nahj'&&b.src==='aco'&&/^"?نهج البلاغه"?\s*(:|v\.|للامام|للإمام|$)/.test(tt))return false;return sec.re.test(tt)&&!(sec.nx&&sec.nx.test(tt))}if(!sec)return true;
 /* تراث والمكتبة العراقية يبحثان داخل نص الكتاب: نقبل الكتاب فقط إذا عنوانه/مؤلفه يحتوي عبارة البحث أو كلمات القسم */
 if(j&&(j.src==='tr'||(j.src==='libiq'&&sec.k!=='iraq'))){const tt=norm((b.t||'')+' '+(b.a||''));if(sec.nx&&sec.nx.test(tt))return false;if(titleQ(tt,j.q))return true;return !!(sec.re&&sec.re.test(tt))}
 if(!sec.re||(j&&j.tr))return true;const t=norm([b.t,b.a,b.src==='tr'||b.src==='libiq'?'':b.d].join(' '));return sec.re.test(t)&&!(sec.nx&&sec.nx.test(t))};
const titleQ=(tt,q)=>{const toks=norm(q||'').replace(/[^\p{L}\p{N}\s]+/gu,' ').split(/\s+/).filter(Boolean).map(w=>w.replace(/^(وال|بال|فال|كال|لل|ال)(?=...)/,'')).filter(w=>w.length>=3&&!/^(كتاب|شرح|في|من|علي|الي)$/.test(w));if(!toks.length)return false;const hit=toks.filter(w=>tt.includes(w)).length;return hit>=Math.ceil(toks.length/2)};
let curSec=null;
/* المصادر الجديدة موزّعة على الأقسام الموجودة، وكل قسم إله طلب «أحدث الإضافات» من أرشيف الإنترنت للكتب المرخّصة بس */
{const X={poetry:{cm:'ديوان',aub:'الشعر'},heritage:{cm:'أدب',aub:'الأدب العربي',qu:'الأدب'},novels:{cm:'رواية',aub:'الرواية'},lang:{cm:'اللغة',aub:'اللغة العربية',qu:'اللغة العربية'},history:{cm:'تاريخ',qu:'تاريخ',aub:'تاريخ'},politics:{qu:'السياسة',cm:'السياسة',aub:'السياسة'},philo:{cm:'فلسفة',qu:'الفلسفة'},social:{qu:'المجتمع',aub:'المجتمع',cm:'المجتمع'},psych:{qu:'النفسية',aub:'النفسية'},biog:{cm:'سيرة'},law:{qu:'القانون',cm:'القانون'},edu:{aub:'التربية',qu:'التعليم'},encyc:{cm:'القاموس'},religion:{qu:'الشريعة',cm:'الإسلام'},quran:{qu:'القرآن'},tafsir:{qu:'التفسير',cm:'تفسير'},hadith:{qu:'الحديث',cm:'الحديث'},fiqh_sunni:{qu:'الفقه',cm:'الفقه'},usul:{qu:'أصول الفقه'},aqida:{qu:'العقيدة'},sira:{cm:'السيرة',qu:'السيرة النبوية'},akhlaq:{aub:'التصوف'},religions:{cm:'الأديان'},sports:{qu:'الرياضة'},football:{qu:'كأس العالم'},science:{cm:'علم'},health:{aub:'الصحة',cm:'الطب'},space:{cm:'الشمس والقمر'},math:{cm:'الحساب'},nature:{cg:'',cm:'الزراعة'},econ:{qu:'الاقتصاد',cm:'الاقتصاد',aub:'الاقتصاد'},art:{cm:'الفن'},travel:{cm:'جغرافية'}};
 const cp=(sec,j)=>{const s=SECTIONS.find(x=>x.k===sec);if(s)s.jobs.push(j)};
 Object.entries(X).forEach(([k,m])=>Object.entries(m).forEach(([src,q])=>cp(k,{src,q,o:{},...(q?{}:{tr:1})})));
 cp('iraq',{src:'cm',q:'',o:{cat:'Books from Iraq in Arabic'},tr:1});cp('tech',{src:'hs',q:'',o:{cats:['البرمجة','DevOps']},tr:1});cp('tech',{src:'cm',q:'',o:{cat:'Programming books in Arabic'},tr:1});cp('art',{src:'hs',q:'',o:{cats:['التصميم']},tr:1});
 SECTIONS.forEach(s=>{if(['fresh','comics','audio','abraj','hindawi','nahj'].includes(s.k))return;const f=s.jobs.find(j=>j.src==='ia'&&j.o&&j.o.ar&&j.q&&!j.o.media);if(f)s.jobs.push({src:'ia',q:f.q,o:{...f.o,fresh:1}})})}
/* مفتاح عدم التكرار: نفس العنوان من مصادر مختلفة = كتاب واحد */
const dkey=b=>{const t=norm(b.t||'').replace(/[^\p{L}\p{N}]+/gu,'');return t.length>10?t:t+'|'+norm(b.a||'').replace(/[^\p{L}\p{N}]+/gu,'').slice(0,8)};
/* للرفوف: عيّنة متنوعة من المصادر (حتى ٨ طلبات) بدل كل الطلبات */
const shelfJobs=js=>{const by={};js.forEach(j=>(by[j.src]=by[j.src]||[]).push(j));const out=[],ks=Object.keys(by);for(let i=0;out.length<8&&i<12;i++)ks.forEach(k=>{if(by[k][i]&&out.length<8)out.push(by[k][i])});return out};
const secJobs=sec=>sec.jobs.filter(j=>S.src.some(s=>s.id===j.src&&s.on));
function loadShelf(sec){
 const el=$('#sh-'+sec.k);if(!el)return;
 if(shelfCache[sec.k]){fillShelf(sec);return}
 const jobs=shelfJobs(secJobs(sec));if(!jobs.length){el.closest('section').remove();return}
 Promise.allSettled(jobs.map(j=>runJob(j,1))).then(rs=>{
  const seen=new Set(),out=[];const lists=rs.map((r,k)=>r.status==='fulfilled'?r.value.filter(b=>fits(sec,b,jobs[k])):[]);
  for(let i=0;i<30;i++)lists.forEach(l=>{const b=l[i];if(b&&!seen.has(dkey(b))){seen.add(dkey(b));out.push(b)}});
  if(sec.k==='nahj'){const P=njPins(),pk=new Set(P.map(dkey));out.splice(0,0,...P.filter(()=>true));for(let i=out.length-1;i>=P.length;i--)if(pk.has(dkey(out[i])))out.splice(i,1)}
  shelfCache[sec.k]=out;fillShelf(sec)});
}
function fillShelf(sec){const el=$('#sh-'+sec.k);if(!el)return;const l=shelfCache[sec.k].filter(b=>!S.empty[b.id]);l.forEach(b=>MEM[b.id]=b);el.className='rail';el.innerHTML=l.length?ordered(l).slice(0,16).map((b,i)=>card(b,i)).join(''):'<span class="mut">تعذّر التحميل — تأكد من الإنترنت</span>'}
let shelfIO=null,shelfAt=Date.now();
/* التطبيق يبقى مفتوح أيام أحياناً: كل ٣ ساعات نفرّغ الرفوف المحفوظة حتى ترجع تنجاب من المصادر ويطلع الجديد */
document.addEventListener('visibilitychange',()=>{if(document.hidden||Date.now()-shelfAt<3*36e5||!navigator.onLine)return;shelfAt=Date.now();shelfCache={};hsAll=null;try{delete tabStore.home}catch(e){}if(tab==='home'&&$('#view').scrollTop<200)render()});
function observeShelves(){
 if(shelfIO)shelfIO.disconnect();
 const els=document.querySelectorAll('[data-shelf-k]');
 if(!('IntersectionObserver' in window)){els.forEach(e=>loadShelf(SECTIONS.find(s=>s.k===e.dataset.shelfK)));return}
 shelfIO=new IntersectionObserver(en=>en.forEach(x=>{if(x.isIntersecting){shelfIO.unobserve(x.target);loadShelf(SECTIONS.find(s=>s.k===x.target.dataset.shelfK))}}),{root:$('#view'),rootMargin:'400px'});
 els.forEach(e=>shelfIO.observe(e));
}
let secFrom=null,secScroll=0,fOpen=false;
function openSection(k,force){if(k==='abraj'&&!force){openAbraj();return}const sec=SECTIONS.find(s=>s.k===k);if(!sec)return;if(tab!=='explore'||!curTitle){secFrom=tab;secScroll=$('#view').scrollTop}q='';fSrc='all';fOpen=false;tab='explore';curTitle=sec.t;curSec=sec;secTab='all';authFrom=null;results=[];rstat={};render();searchAll('',{jobs:secJobs(sec),title:sec.t,sec});$('#view').scrollTop=0}
const pctOf=id=>Math.round((S.lib[id]||{}).pct||0);

/* ---------- نهج البلاغة: دليل منسّق للمتن وشروحه ودراساته ---------- */
const NJ_TYPES=[['all','الكل','squares-four'],['matn','المتن وتحقيقاته','scroll'],['old','الشروح التراثية','books'],['new','الشروح المعاصرة','book-open-text'],['src','الأسانيد والمستدركات','tree-structure'],['idx','الفهارس والدراسات','magnifying-glass']];
const NJ=[
 {id:'matn',ty:'matn',t:'نهج البلاغة (المتن الأصلي)',a:'جمع الشريف الرضي',era:'ت ٤٠٦هـ',v:'نص إلكتروني كامل',ic:'scroll',q:'نهج البلاغة',eds:1,star:1,
  w:'المتن نفسه: مختارات من كلام أمير المؤمنين علي بن أبي طالب (ع) جمعها الشريف الرضي وأتمّها سنة ٤٠٠هـ، واختارها لبلاغتها، فسمّاها «نهج البلاغة».',
  c:['باب الخطب والأوامر: خطب التوحيد وخلق الكون، والشقشقية، والجهاد، وذم الدنيا','باب الكتب والرسائل: ومنها عهده لمالك الأشتر في الحكم والإدارة، ووصيته لابنه الحسن','باب الحِكَم والكلمات القصار: مئات الحكم الموجزة في الأخلاق والمعرفة','مقدمة الشريف الرضي يشرح فيها سبب الجمع وطريقته']},
 {id:'salih',ty:'matn',t:'نهج البلاغة — ضبط وفهرسة صبحي الصالح',a:'د. صبحي الصالح',era:'معاصر',v:'مجلد واحد',ic:'list-numbers',q:'نهج البلاغة صبحي الصالح',
  w:'أشهر طبعة محققة ومرقّمة للمتن؛ ضبط فيها النص بالشكل، ورقّم الخطب والرسائل والحكم، وعلى ترقيمها تحيل أكثر الدراسات الحديثة.',
  c:['متن مضبوط بالشكل مع شرح موجز للغريب','ترقيم موحّد: ٢٤١ خطبة و٧٩ كتاباً و٤٨٠ حكمة','فهارس فنية للأعلام والأماكن والموضوعات والقوافي']},
 {id:'abduh',ty:'matn',t:'نهج البلاغة بشرح الشيخ محمد عبده',a:'الشيخ محمد عبده',era:'ت ١٣٢٣هـ',v:'مجلد واحد (أو أجزاء صغيرة)',ic:'feather',q:'نهج البلاغة محمد عبده',
  w:'تعليقات مختصرة تشرح الألفاظ الغريبة والمعاني الغامضة دون إطالة، وهي التي نشرت الكتاب على نطاق واسع في مصر والعالم العربي.',
  c:['مقدمة أدبية مشهورة لمحمد عبده عن بلاغة الكتاب','حواشٍ لغوية قصيرة تحت النص','مناسبة للقارئ المبتدئ ولمن يريد فهم المعنى بسرعة']},
 {id:'bayhaqi',ty:'old',t:'معارج نهج البلاغة',a:'ظهير الدين أبو الحسن البيهقي (فريد خراسان)',era:'ت ٥٦٥هـ',v:'مجلد واحد',ic:'stairs',q:'معارج نهج البلاغة',
  w:'من أقدم الشروح الواصلة إلينا؛ شرح موجز يهتم بحلّ الألفاظ وبيان المعنى العام، ويُعدّ وثيقة مهمة لتاريخ تلقّي الكتاب.',
  c:['شرح لغوي مختصر لكل خطبة ورسالة','إشارات إلى النسخ القديمة واختلاف الروايات','قيمة تاريخية لقربه من عصر الشريف الرضي']},
 {id:'rawandi',ty:'old',t:'منهاج البراعة في شرح نهج البلاغة',a:'قطب الدين الراوندي',era:'ت ٥٧٣هـ',v:'٣ مجلدات',ic:'compass',q:'منهاج البراعة الراوندي',
  w:'من أوائل الشروح الكاملة؛ يجمع بين التفسير اللغوي وبيان المسائل الكلامية والفقهية التي تشير إليها النصوص.',
  c:['شرح الألفاظ والتراكيب','مسائل العقيدة والإمامة الواردة في الخطب','ردّ عليه بعض الشرّاح اللاحقين ومنهم ابن أبي الحديد']},
 {id:'kaydari',ty:'old',t:'حدائق الحقائق في شرح نهج البلاغة',a:'قطب الدين الكيدري البيهقي',era:'ق ٦هـ',v:'مجلدان',ic:'plant',q:'حدائق الحقائق نهج البلاغة',
  w:'شرح متوسط يستفيد من الشرحين السابقين (البيهقي والراوندي) ويضيف إليهما بياناً أدبياً وكلامياً.',
  c:['تلخيص ومناقشة الشروح السابقة','بيان البلاغة والصور الأدبية','مسائل عقدية مختصرة']},
 {id:'hadid',ty:'old',t:'شرح نهج البلاغة',a:'ابن أبي الحديد المعتزلي',era:'ت ٦٥٦هـ',v:'٢٠ جزءاً',ic:'books',q:'شرح نهج البلاغة ابن أبي الحديد',star:1,
  w:'أشهر الشروح وأوسعها، كتبه عالم معتزلي في نحو خمس سنوات، فجاء موسوعة في التاريخ والأدب والكلام انطلاقاً من نص النهج.',
  c:['أخبار مفصّلة عن السقيفة وصفين والجمل والنهروان','مختارات شعرية وأدبية ولغوية واسعة','مناقشات كلامية على مذهب المعتزلة','تراجم الصحابة والأعلام المذكورين في النص']},
 {id:'maytham',ty:'old',t:'مصباح السالكين (الشرح الكبير)',a:'كمال الدين ابن ميثم البحراني',era:'ق ٧هـ',v:'٥ مجلدات',ic:'lamp',q:'شرح نهج البلاغة ابن ميثم البحراني',star:1,
  w:'شرح فلسفي عرفاني دقيق، يحلّل الخطب بمنهج المنطق والحكمة ويهتم بالبلاغة وأسرار التعبير؛ وله أيضاً شرح متوسط وآخر صغير.',
  c:['مقدمة طويلة في علم البلاغة وأصول الفصاحة','تحليل فلسفي للتوحيد وصفات الله وخلق العالم','شرح أخلاقي وسلوكي للمواعظ','منهج عقلي يقابل منهج ابن أبي الحديد التاريخي']},
 {id:'khoei',ty:'old',t:'منهاج البراعة في شرح نهج البلاغة',a:'الميرزا حبيب الله الهاشمي الخوئي',era:'ت ١٣٢٤هـ',v:'٢١ مجلداً',ic:'stack',q:'منهاج البراعة الخوئي',
  w:'شرح موسوعي يجمع أقوال الشرّاح قبله ويضيف التحقيق اللغوي والروائي والكلامي؛ توفي المؤلف قبل إتمامه فأكمله غيره من العلماء.',
  c:['شرح الألفاظ ثم المعنى ثم الإعراب في كثير من المواضع','روايات مؤيدة من كتب الحديث','مناقشة آراء ابن أبي الحديد وغيره','تكملة الشرح لعلماء لاحقين']},
 {id:'tustari',ty:'old',t:'بهج الصباغة في شرح نهج البلاغة',a:'الشيخ محمد تقي التستري',era:'ت ١٤١٥هـ',v:'١٤ مجلداً',ic:'shapes',q:'بهج الصباغة التستري',
  w:'يتميّز بإعادة ترتيب نصوص النهج حسب الموضوعات (التوحيد، النبوة، الإمامة، الأخلاق…) بدل ترتيب الشريف الرضي، مع تحقيق تاريخي ورجالي دقيق.',
  c:['ترتيب موضوعي يسهّل دراسة كل قضية كاملة','تحقيق في صحة الأخبار والأسانيد','نقد ومراجعة لأقوال الشرّاح السابقين']},
 {id:'mughniyya',ty:'new',t:'في ظلال نهج البلاغة',a:'الشيخ محمد جواد مغنية',era:'ت ١٤٠٠هـ',v:'٤ مجلدات',ic:'sun',q:'في ظلال نهج البلاغة مغنية',star:1,
  w:'شرح معاصر بلغة سهلة يربط كلام الإمام بقضايا العصر: العدالة الاجتماعية والحكم والحرية والأخلاق، مع بيان المفردات.',
  c:['شرح الكلمات الصعبة باختصار','قراءة اجتماعية وفكرية حديثة للنصوص','أسلوب أدبي واضح مناسب لعامة القرّاء']},
 {id:'shirazi',ty:'new',t:'نفحات الولاية',a:'الشيخ ناصر مكارم الشيرازي ومجموعة من الباحثين',era:'معاصر',v:'عدة مجلدات',ic:'wind',q:'نفحات الولاية شرح نهج البلاغة',
  w:'شرح معاصر مفصّل يجمع بين التفسير اللغوي والبحث العقائدي والاجتماعي، ويهتم بإيضاح الدروس العملية من كل خطبة.',
  c:['سند كل خطبة ومصادرها','شرح مقطعي مع عناوين فرعية','بحوث موضوعية ملحقة بالخطب المهمة']},
 {id:'musawi',ty:'new',t:'شرح نهج البلاغة',a:'السيد عباس علي الموسوي',era:'معاصر',v:'٥ مجلدات',ic:'notebook',q:'شرح نهج البلاغة عباس علي الموسوي',
  w:'شرح متوسط الحجم واضح العبارة، يشرح النص مقطعاً مقطعاً ويبيّن المعنى والفائدة دون إطالة.',
  c:['شرح الألفاظ ثم المعنى الإجمالي','ملاحظات تربوية وأخلاقية','مناسب للدراسة المنهجية والحلقات']},
 {id:'tawdih',ty:'new',t:'توضيح نهج البلاغة',a:'السيد محمد الحسيني الشيرازي',era:'ت ١٤٢٢هـ',v:'٤ مجلدات',ic:'lightbulb',q:'توضيح نهج البلاغة',
  w:'شرح تبسيطي يوضّح المعنى بعبارة قريبة، يمزج الشرح بالنص ليقرأه القارئ كأنه نص واحد متصل.',
  c:['شرح ممزوج بالمتن','عبارة سهلة للقارئ العام','تعليقات قصيرة على المسائل المهمة']},
 {id:'mutahhari',ty:'new',t:'في رحاب نهج البلاغة',a:'الشهيد مرتضى مطهري',era:'ت ١٣٩٩هـ',v:'مجلد واحد',ic:'path',q:'في رحاب نهج البلاغة مطهري',
  w:'ليس شرحاً مقطعياً بل دراسة موضوعية تعرّف بالكتاب وأبرز محاوره، كتبها المؤلف بالفارسية وتُرجمت إلى العربية.',
  c:['جاذبية نهج البلاغة وأسباب خلوده','الإلهيات وما وراء الطبيعة في النهج','الزهد والعبادة والدنيا في كلام الإمام','الحكومة والعدالة']},
 {id:'masadir',ty:'src',t:'مصادر نهج البلاغة وأسانيده',a:'السيد عبد الزهراء الحسيني الخطيب',era:'معاصر',v:'٤ مجلدات',ic:'tree-structure',q:'مصادر نهج البلاغة وأسانيده',star:1,
  w:'يتتبّع كل خطبة ورسالة وحكمة إلى الكتب التي روتها قبل الشريف الرضي أو بعده من غير طريقه، ليثبت أصالة نسبتها إلى الإمام علي (ع).',
  c:['مصادر كل نص بأرقامه','الرد على الشبهات حول نسبة النهج','تراجم المؤلفين الذين رووا النصوص']},
 {id:'sa3ada',ty:'src',t:'نهج السعادة في مستدرك نهج البلاغة',a:'الشيخ محمد باقر المحمودي',era:'ت ١٤٢٧هـ',v:'عدة مجلدات',ic:'plus-circle',q:'نهج السعادة في مستدرك نهج البلاغة',
  w:'يجمع خطب الإمام ورسائله وكلماته التي لم يذكرها الشريف الرضي، مع ذكر مصادرها، فهو تكملة لنهج البلاغة.',
  c:['خطب ورسائل غير موجودة في النهج','الأسانيد والمصادر لكل نص','ترتيب على أبواب النهج نفسها']},
 {id:'tamam',ty:'src',t:'تمام نهج البلاغة',a:'السيد صادق الموسوي',era:'معاصر',v:'مجلد واحد',ic:'puzzle-piece',q:'تمام نهج البلاغة',
  w:'محاولة لإعادة الخطب إلى صورتها الكاملة كما وردت في المصادر، لأن الشريف الرضي اختار مقاطع منها فقط.',
  c:['النصوص الكاملة للخطب المقتطعة','الإشارة إلى مواضع الاقتطاع','المصادر المعتمدة لكل إكمال']},
 {id:'mujam',ty:'idx',t:'المعجم المفهرس لألفاظ نهج البلاغة',a:'كاظم محمدي ومحمد دشتي',era:'معاصر',v:'مجلد واحد',ic:'magnifying-glass',q:'المعجم المفهرس لألفاظ نهج البلاغة',
  w:'أداة بحث تعرض كل كلمة وردت في النهج ومواضعها، مفيدة للباحث الذي يريد جمع النصوص حول لفظ أو موضوع.',
  c:['ترتيب ألفبائي حسب الجذر','الإحالة إلى رقم الخطبة أو الرسالة أو الحكمة','سياق قصير لكل موضع']},
 {id:'shahrastani',ty:'idx',t:'ما هو نهج البلاغة',a:'السيد هبة الدين الشهرستاني',era:'ت ١٣٨٦هـ',v:'رسالة صغيرة',ic:'question',q:'ما هو نهج البلاغة الشهرستاني',
  w:'رسالة تعريفية موجزة بالكتاب وجامعه وقيمته الأدبية والعلمية، والرد على من شكّك في نسبته.',
  c:['التعريف بالشريف الرضي','أدلة نسبة النصوص إلى الإمام','مكانة النهج عند الأدباء والعلماء']}];
const NJ_HIKAM=[['قيمةُ كلِّ امرئٍ ما يُحسِنُه'],['النّاسُ أعداءُ ما جَهِلوا'],['إذا تمَّ العقلُ نقصَ الكلام'],['المرءُ مخبوءٌ تحتَ لسانه'],['لا غِنى كالعقلِ، ولا فقرَ كالجهل'],['الفرصةُ تمرُّ مرَّ السَّحاب، فانتهزوا فُرصَ الخير'],['مَن لانَ عُودُه كثُفَت أغصانُه'],['قلوبُ الرجالِ وحشيّة، فمَن تألّفها أقبلت عليه']];
function openNahj(){tab='nahj';njA=false;$('#view').scrollTop=0;render()}
const acoB=(id,t,a,y)=>mkB({src:'aco',key:id,t,a:a||'',year:y||'',lang:'ar',kind:'aco',ref:id,pdf:`http://mc.dlib.nyu.edu/files/books/${id}/${id}_lo.pdf`});
/* نهج البلاغة: نص إلكتروني كامل مرتّب (نص الشريف الرضي من OpenITI) */
const NJB=()=>mkB({src:'nahj',key:'radi',t:'نهج البلاغة',a:'الشريف الرضي — كلام أمير المؤمنين علي (ع)',lang:'ar',kind:'nahj',ref:'radi',d:'النص الكامل مرتّباً: المقدمة، الخطب، الكتب والرسائل، الحِكَم'});
const njPins=()=>[NJB()];
let NJD=null,njJump=null;
async function nahjData(){if(NJD)return NJD;let d=await IDB.get('nj:v2').catch(()=>null);if(!d){const r=await fetch('/nahj.json');if(!r.ok)throw new Error('net');d=await r.json();IDB.set('nj:v2',d).catch(()=>{})}return NJD=d}
const NJ_LBL={khutab:'الخطبة',kutub:'الكتاب',hikam:'الحكمة'};
function nahjBlocks(d){const blocks=[],marks=[];
 d.secs.forEach(sc=>{const H={k:'H',t:sc.t,sub:sc.k==='intro'?'':sc.full};blocks.push(H);marks.push({b:H,title:sc.t,level:1,sec:sc.k});
  sc.items.forEach((it,n)=>{const num=n+1;let ttl=(it.t||'').replace(/^\(|\)$/g,'').replace(/\s{2,}/g,' ').trim();
   let nb=null;if(sc.k!=='intro'){nb={k:'n',t:sc.k==='hikam'?'':ttl,num,lbl:NJ_LBL[sc.k],sec:sc.k};blocks.push(nb);
    const first=(it.b.find(x=>typeof x==='string')||'');marks.push({b:nb,key:sc.k+':'+num,title:`${NJ_LBL[sc.k]} ${ar(num)}${sc.k==='hikam'?' · '+first.slice(0,38)+'…':(x=>x?' · '+x.slice(0,46):'')(ttl.replace(/^\(?(و?من (خطبة|كلام|كتاب|وصية|عهد|دعاء) له)( عليه السلام)?:?/,'').replace(/[()]/g,'').trim())}`,level:2})}
   it.b.forEach(x=>{if(typeof x==='string')blocks.push({k:'p',t:x,own:nb});else blocks.push({k:'s',t:x.h,own:nb})})})});
 return {blocks,marks}}
/* نهج البلاغة: صفحات أملى (الحكم القصيرة تتجمع بنفس الصفحة) بدل صفحة لكل خطبة */
const njLim=()=>{const a=Math.max(1,(innerWidth*innerHeight)/(390*844));return Math.round(2600*Math.min(3,Math.pow(a,.85))/100)*100};
function njPaginate(blocks,lim){lim=lim||2600;const pages=[];let cur=[],n=0;
 blocks.forEach(b=>{const L=b.t.length,last=cur[cur.length-1];const glued=last&&last.k==='n';/* ما نفصل عنوان الخطبة عن أول فقرة منها */
  if(cur.length&&!glued&&(b.k==='H'||n+L>lim||(b.k==='n'&&n>lim*.6))){pages.push(cur);cur=[];n=0}cur.push(b);n+=L});
 if(cur.length)pages.push(cur);return pages}
/* نحوّل مكان القراءة والعلامات والتظليل من الترقيم القديم للجديد حتى ما يضيع شي */
function njMigrate(e,id,oldP,newP){try{const where=new Map();newP.forEach((pg,i)=>pg.forEach((b,j)=>where.set(b,[i+1,j])));
 const mapPI=(p,i)=>{const pg=oldP[p-1];if(!pg)return null;const b=pg[i!=null?i:0];return b?where.get(b):null};
 if(e.p){const w=mapPI(e.p,0);if(w)e.p=w[0]}e.sy=0;
 if(e.marks)e.marks=e.marks.map(m=>{const o=mkOf(m),k=o.k.split(':');const w=mapPI(+k[1],0);return w?{...o,k:`0:${w[0]}`}:o});
 const am=ANN()[id];if(am){const nm={};Object.keys(am).forEach(k=>{const q=k.split(':');const w=mapPI(+q[1],+q[2]);nm[w?`0:${w[0]}:${w[1]}`:k]=am[k]});ANN()[id]=nm}save()}catch(err){}}
async function njGo(sec){njJump=sec||null;const b=NJB();remember(b);openReader(b.id)}
/* ---------- نهج البلاغة بالصوت: كل خطبة ورسالة وحكمة بملفها، ومطابقة لترقيم النص عندنا ---------- */
let NJX=null,NJU=null,njA=false,njS='khutab',njQ='',njTx=false,njC=null,njEr=0,njDrag=false;
const NJ_AU={k:['https://nahjalbalaghah.com/dwn/kh/',3],n:['https://media.rasekhoon.net/001/na',0],h:['https://media.rasekhoon.net/001/Hekmat_',0],g:['https://media.rasekhoon.net/001/gh',0]},njUrl=f=>NJ_AU[f[0]][0]+f.slice(1).padStart(NJ_AU[f[0]][1],'0')+'.mp3';
const NJ_SG={khutab:['الخطب','megaphone','الخطبة'],kutub:['الرسائل','envelope-simple-open','الرسالة'],hikam:['الحكم','sparkle','الحكمة']},NJ_RD={khutab:'موقع نهج البلاغة',kutub:'علي رضا جنتيان',hikam:'علي رضا جنتيان'};
async function njX(){if(NJX)return NJX;const d=await nahjData();let j=await IDB.get('nja:v1').catch(()=>null);if(!j){const r=await fetch('/nahj-audio.json');if(!r.ok)throw new Error('net');j=await r.json();IDB.set('nja:v1',j).catch(()=>{})}const X={};
 for(const k in NJ_SG){const it=d.secs.find(x=>x.k===k).items;X[k]=j[k].map(([n,f,s,c])=>{const a=it[n-1],st=a.b.filter(x=>typeof x==='string'),tt=(a.t||'').replace(/[()]/g,' ').replace(/^\s*و?من (خطبة|كلام|كتاب|وصية|عهد|دعاء|خطبه|حلف|كلمات)\s+(له|كتبها|كتبه|لأصحابه)?\s*(عليه السلام)?\s*:?/,'').replace(/^\s*قال عليه السلام\s*/,'').replace(/\s+/g,' ').trim();
  return {k,n,f,s,c:c||[],t:k!=='hikam'&&tt.length>5?tt:st[0].replace(/\s+/g,' ').slice(0,k==='hikam'?90:60)+(st[0].length>60?'…':'')}})}
 return NJX=X}
const njItx=(k,n)=>NJX&&NJX[k].find(x=>x.n===n||x.c.includes(n)),njLb=x=>NJ_SG[x.k][2]+' '+ar(x.n),njSt=()=>S.nja||(S.nja={k:'khutab',n:1,p:0,t:0,r:1});
function njEl(){if(NJU)return NJU;const a=NJU=document.createElement('audio');a.id='njau';a.preload='none';a.setAttribute('playsinline','');let h=$('#audhold');if(!h){h=document.createElement('div');h.id='audhold';h.hidden=true;document.body.appendChild(h)}h.appendChild(a);let last=0;
 a.addEventListener('play',()=>{if(R&&R.audio&&!R.audio.paused)R.audio.pause();if(MFDA&&MFDA!==a&&!MFDA.paused)MFDA.pause();const q=$('#qaudio');if(q&&!q.paused){qWantPlay=false;q.pause()}MFDA=a;njMS();qMini();njPt()});
 a.addEventListener('pause',()=>{if(!a.ended){njKeep();qMini()}njPt()});a.addEventListener('playing',()=>{njEr=0;njPt()});a.addEventListener('waiting',njPt);
 a.addEventListener('timeupdate',()=>{if(MSA===a&&kaNeed())kaOn();njTk();if(!!$('#qmini')===(tab==='nahj'&&njA&&!$('#reader.on')))qMini();if(Date.now()-last>4000){last=Date.now();njKeep()}});
 a.addEventListener('ended',()=>{const o=njSt();if(njC&&o.p+1<njC.f.length)njLoad(njC,o.p+1,0,true);else njStep(1,true)});
 a.addEventListener('error',()=>{if(!a.getAttribute('src')||a._up||!njC)return;if(njEr++<4)setTimeout(()=>{const o=njSt();if(njC)njLoad(njC,o.p,o.t,true)},[800,2500,6000,12000][njEr-1]);else{toast('تعذّر تشغيل المقطع. تأكد من النت وجرّب مرة ثانية');njPt()}});return a}
const njKeep=()=>{const o=njSt();if(njC&&NJU&&NJU.readyState){o.t=NJU.currentTime;save()}};
function njMS(){const x=njC;if(!x)return;MFDT={t:njLb(x)+(x.k==='hikam'?'':'، '+x.t),n:'',al:'نهج البلاغة',ic:'scroll',go:()=>njOpenA(x.k)};msOn(NJU,{title:njLb(x)+'، '+x.t.slice(0,60),artist:'نهج البلاغة',album:'مداد',art:'/icons/art/nahj.jpg',prev:()=>{if(NJU.currentTime>6)msSeek(NJU,0);else njStep(-1,true)},next:()=>njStep(1,true)})}
function njLoad(x,p,t,go){const a=njEl(),o=njSt(),ch=njC!==x;njC=x;Object.assign(o,{k:x.k,n:x.n,p:p||0,t:t||0});save();a._up=0;a.src=njUrl(x.f[o.p]);a.playbackRate=a.defaultPlaybackRate=o.r||1;a.onloadedmetadata=()=>{a.playbackRate=o.r||1;if(o.t>1&&o.t<a.duration-1)a.currentTime=o.t};a._more=true;if(MFDA===a)njMS();if(go){kaOn();a.play().catch(()=>{})}if(ch)njPaint();else njPt()}
function njStep(d,go){if(!njC)return;const O=['khutab','kutub','hikam'];let k=njC.k,L=NJX[k],i=L.indexOf(njC)+d;if(i<0||i>=L.length){const z=O[O.indexOf(k)+d];if(!z)return;L=NJX[z];i=d>0?0:L.length-1;if(njS===k)njS=z}njLoad(L[i],0,0,go)}
async function njPlay(k,n){try{await njX()}catch(e){toast('تأكد من النت وجرّب مرة ثانية');return}const x=njItx(k,n);if(!x){toast('هذا النص ما إله تسجيل بالمصدر');return}const a=njEl();if(njC===x&&a.getAttribute('src')){if(a.paused){a._up=0;kaOn();a.play().catch(()=>{})}else{a._up=1;a.pause()}return}const o=njSt(),same=o.k===x.k&&o.n===x.n;njLoad(x,same?o.p:0,same?o.t:0,true)}
/* الوقت الكلي للخطبة إذا تسجيلها أكثر من ملف */
const njSec=()=>{const a=NJU,o=njSt();return a&&a.duration>0&&isFinite(a.duration)?a.duration:njC&&njC.f.length===1?njC.s:0};
function njTk(){const p=$('#njnp');if(!p||!njC||njDrag)return;const D=njSec(),t=NJU&&NJU.readyState?NJU.currentTime:njSt().t||0,k=$('#njsk');k.value=D?t/D*1000:0;k.style.setProperty('--fill',(D?t/D*100:0)+'%');$('#njt0').textContent=auFmt(t);$('#njt1').textContent=D?auFmt(D):''}
function njPt(){const p=$('#njnp');const on=NJU&&!NJU.paused;if(p){const b=p.querySelector('.njgo');b.innerHTML=`<i class="ph-fill ph-${on?'pause':'play'}"></i>`;b.setAttribute('aria-label',on?'إيقاف':'تشغيل');p.classList.toggle('ld',!!on&&NJU.readyState<3)}
 document.querySelectorAll('.njal [data-nja]').forEach(b=>{const c=!!njC&&b.dataset.nja===njC.k+':'+njC.n;b.classList.toggle('cur',c);b.classList.toggle('pl',c&&!!on);if(c)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});
 document.querySelectorAll('.njls').forEach(b=>{const [k,n]=b.dataset.nja.split(':'),c=!!njC&&!!on&&njC===njItx(k,+n);b.classList.toggle('on',c);b.innerHTML=`<i class="ph-fill ph-${c?'pause':'headphones'}"></i>`});njTk()}
const njNow=()=>{const x=njC,o=njSt();if(!x)return '';const L=NJX[x.k],i=L.indexOf(x);return `<div class="njh1"><small>${njLb(x)}${x.f.length>1?`، الجزء ${ar(o.p+1)} من ${ar(x.f.length)}`:''}</small><h2>${esc(x.t)}</h2></div>
 <input type="range" id="njsk" min="0" max="1000" value="0" aria-label="موضع التشغيل"><div class="audtm"><span id="njt0"></span><span id="njt1"></span></div>
 <div class="njbt"><button data-njr="1" aria-label="سرعة الصوت">${ar(o.r||1)}×</button><button data-njs="-1" aria-label="السابقة" ${x.k==='khutab'&&!i?'disabled':''}><i class="ph-bold ph-caret-right"></i></button><button class="njgo" data-njp="1" aria-label="تشغيل"><i class="ph-fill ph-play"></i></button><button data-njs="1" aria-label="التالية"><i class="ph-bold ph-caret-left"></i></button><button data-njtx="1" aria-pressed="${njTx}" aria-label="النص"><i class="ph-bold ph-article"></i></button></div>`};
const njTxt=()=>{const x=njC;if(!x||!njTx||!NJD)return '';const it=NJD.secs.find(q=>q.k===x.k).items;return [x.n,...x.c].map(n=>it[n-1].b.map(b=>typeof b==='string'?`<p>${esc(b)}</p>`:`<h4>${esc(b.h)}</h4>`).join('')).join('')+`<button class="njrd" data-njgo="${x.k}:${x.n}"><i class="ph-duotone ph-book-open-text"></i> افتحها بالكتاب</button>`};
function njRows(){const L=NJX[njS],w=norm(njQ.trim()),W=toLat(njQ.trim()),it=NJD.secs.find(q=>q.k===njS).items,H=w?L.filter(x=>/^\d+$/.test(W)?String(x.n).startsWith(W):norm(x.t+' '+(it[x.n-1].t||'')+' '+it[x.n-1].b.filter(b=>typeof b==='string').join(' ')).includes(w)):L;
 return H.length?H.map(x=>`<button data-nja="${x.k}:${x.n}"><span class="n">${ar(x.n)}</span><span class="t">${esc(x.t)}</span><span class="d">${auFmt(x.s)}</span></button>`).join(''):'<p class="mut njno">ماكو نتيجة. جرّب كلمة ثانية من النص، أو رقمها.</p>'}
const toLat=t=>String(t).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
function njAudio(){const tot=k=>NJX[k].reduce((a,x)=>a+x.s,0),hr=s=>s>3600?ar(Math.round(s/3600))+(s/3600>=10.5?' ساعة':' ساعات'):ar(Math.round(s/60))+' دقيقة';
 return mgTop('نهج البلاغة','data-njx="1"')+`<header class="njah"><h1>اسمع نهج البلاغة</h1><p>النص العربي كامل، ${hr(tot('khutab')+tot('kutub')+tot('hikam'))} من الاستماع</p></header>
 <div id="njnp" ${njC?'':'hidden'}>${njNow()}</div><article id="njtxt" ${njTx&&njC?'':'hidden'}>${njTxt()}</article>
 <div class="njseg" role="tablist">${Object.entries(NJ_SG).map(([k,v])=>`<button role="tab" aria-selected="${njS===k}" data-njsg="${k}"><i class="ph-duotone ph-${v[1]}"></i><b>${v[0]}</b><small>${ar(NJX[k].length)} ${k==='khutab'?'خطبة':k==='kutub'?'رسالة':'حكمة'}</small></button>`).join('')}</div>
 <label class="njsr"><i class="ph-bold ph-magnifying-glass"></i><input id="njsr" type="search" value="${esc(njQ)}" placeholder="رقمها أو كلمة من نصها" enterkeyhint="search" autocomplete="off"></label>
 <div class="njal">${njRows()}</div><p class="mut njcr">${njS==='khutab'?'تسجيل الخطب من <a href="https://nahjalbalaghah.com/" target="_blank" rel="noopener">موقع نهج البلاغة</a>.':'التسجيل بصوت علي رضا جنتيان، من موقع <a href="https://rasekhoon.net/media/3436/" target="_blank" rel="noopener">راسخون</a>.'} الترقيم حسب نص الكتاب داخل مداد.</p>`}
function njPaint(){if(!(tab==='nahj'&&njA&&NJX)){njPt();return}const p=$('#njnp');if(!p)return;p.hidden=!njC;p.innerHTML=njNow();const t=$('#njtxt');t.hidden=!(njTx&&njC);t.innerHTML=njTxt();const g=document.querySelector('.njseg [aria-selected=true]');if(g&&g.dataset.njsg!==njS){const y=$('#view').scrollTop;render();$('#view').scrollTop=y}njBind();njPt()}
function njBind(){const k=$('#njsk');if(k){k.oninput=()=>{njDrag=true;k.style.setProperty('--fill',k.value/10+'%');$('#njt0').textContent=auFmt(njSec()*k.value/1000)};k.onchange=()=>{njDrag=false;const t=njSec()*k.value/1000;njSt().t=t;if(NJU&&NJU.readyState)msSeek(NJU,t);njTk()}}
 const i=$('#njsr');if(i)i.oninput=()=>{njQ=i.value;document.querySelector('.njal').innerHTML=njRows();njPt()}}
async function njOpenA(k){if($('#reader').classList.contains('on'))closeReader();const y0=tab==='nahj'&&!njA?$('#view').scrollTop:0;if(k)njS=k;njA=true;njQ='';tab='nahj';render();$('#view').scrollTop=0;njOpenA.y=y0||njOpenA.y||0;try{await njX()}catch(e){njA=false;render();toast('تأكد من النت وجرّب مرة ثانية');return}if(!njC){const o=njSt(),x=njItx(o.k,o.n);if(x){njC=x;if(!k)njS=x.k}}if(tab==='nahj'&&njA){render();qMini();if(k&&njC&&njC.k===k){const c=document.querySelector('.njal .cur');if(c&&NJX[k].indexOf(njC)>3){const v=$('#view');v.scrollTop+=c.getBoundingClientRect().top-v.getBoundingClientRect().top-v.clientHeight*.55}}}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-nja],[data-njx],[data-njs],[data-njp],[data-njr],[data-njtx],[data-njsg],[data-njoa]');if(!b||b.disabled)return;const d=b.dataset;
 if(d.nja){const [k,n]=d.nja.split(':');buzz();njPlay(k,+n)}else if(d.njx){njA=false;render();$('#view').scrollTop=njOpenA.y||0;qMini()}else if(d.njs)njStep(+d.njs,true);
 else if(d.njp&&njC){const a=njEl();if(!a.getAttribute('src')){const o=njSt();njLoad(njC,o.p,o.t,true)}else if(a.paused){a._up=0;kaOn();a.play().catch(()=>{})}else{a._up=1;a.pause()}}
 else if(d.njr){const o=njSt(),R0=[1,1.25,1.5,.85];o.r=R0[(R0.indexOf(o.r||1)+1)%4];save();if(NJU){NJU.playbackRate=NJU.defaultPlaybackRate=o.r}b.textContent=ar(o.r)+'×'}
 else if(d.njtx){njTx=!njTx;njPaint()}else if(d.njsg){njS=d.njsg;njQ='';const y=$('#view').scrollTop;render();$('#view').scrollTop=y}else if(d.njoa)njOpenA(d.njoa==='1'?'':d.njoa)});
let njF='all',njH=Math.floor(Math.random()*8),njOpen='';
function nahj(){
 if(njA)return NJX?(setTimeout(()=>{njBind();njPt();if($('#qmini'))qMini()},0),njAudio()):mgTop('نهج البلاغة','data-njx="1"')+'<div class="lstate"><span class="spin">◌</span><b>يجهّز التسجيلات</b></div>';
 const list=NJ.filter(x=>njF==='all'||x.ty===njF);const T=Object.fromEntries(NJ_TYPES.map(x=>[x[0],x]));
 return `<div class="njtop"><button class="ib" data-act="nhome" aria-label="رجوع"><i class="ph-bold ph-arrow-right"></i></button><span>المكتبة الإسلامية</span></div>
 <section class="njhero"><div class="njorn"></div><small>كلام أمير المؤمنين علي بن أبي طالب (ع)</small><h1>نهج البلاغة</h1><p>جمعه الشريف الرضي سنة ٤٠٠هـ، وشرحه عشرات العلماء من كل المذاهب على مدى ألف عام.</p>
  <div class="njstats"><button data-njgo="khutab"><b data-count="241">٠</b><span>خطبة</span></button><button data-njgo="kutub"><b data-count="79">٠</b><span>كتاباً ورسالة</span></button><button data-njgo="hikam"><b data-count="480">٠</b><span>حكمة</span></button></div>
  <div class="njacts"><button class="btn" data-njread="1"><i class="ph-fill ph-book-open-text"></i> اقرأ المتن</button><button class="btn" data-njoa="1"><i class="ph-fill ph-headphones"></i> اسمعه كامل</button><button class="btn alt" data-act="njall"><i class="ph-bold ph-books"></i> كل الكتب</button></div></section>
 <div class="njhikma"><i class="ph-fill ph-quotes"></i><div class="njhh"><span><i class="ph-duotone ph-sun-horizon"></i>حكمة اليوم</span><small id="njhr">الحكمة ${ar(njItem()[1])}</small></div><p id="njh">${esc(njItem()[0])}</p><div class="njha"><button data-act="njnext" aria-label="حكمة أخرى"><i class="ph-bold ph-arrows-clockwise"></i></button><button data-act="njcopy" aria-label="نسخ"><i class="ph-bold ph-copy"></i></button><button data-act="njtoday" id="njhtd" ${njOff?'':'hidden'} aria-label="حكمة اليوم"><i class="ph-bold ph-calendar-check"></i></button><button class="njread" data-act="njhread"><i class="ph-fill ph-book-open-text"></i>اقرأها في الكتاب</button></div></div>
 <h2 style="margin-top:22px">دليل الكتب <small class="mut" style="font-weight:500;font-size:13px">${ar(list.length)} كتاباً</small></h2>
 <div class="chips njchips">${NJ_TYPES.map(([k,l,ic])=>`<button class="chip ${njF===k?'on':''}" data-njf="${k}"><i class="ph${njF===k?'-fill':''} ph-${ic}"></i>${l}</button>`).join('')}</div>
 <div class="njlist">${list.map((x,i)=>`<article class="njc ${njOpen===x.id?'open':''} njt-${x.ty}" style="--d:${i*40}ms">
  <button class="njh" data-njo="${x.id}" aria-expanded="${njOpen===x.id}"><em><i class="ph-duotone ph-${x.ic}"></i></em><span><b>${esc(x.t)}${x.star?' <i class="ph-fill ph-star njstar"></i>':''}</b><small>${esc(x.a)}</small><span class="njtags"><i>${T[x.ty][1]}</i><i>${esc(x.era)}</i><i>${esc(x.v)}</i></span></span><i class="ph-bold ph-caret-down njcar"></i></button>
  <div class="njb"><div><h4><i class="ph-duotone ph-info"></i> ماذا يشرح؟</h4><p>${esc(x.w)}</p><h4><i class="ph-duotone ph-list-checks"></i> أبرز المحتويات</h4><ul>${x.c.map(c=>`<li><i class="ph-fill ph-check-circle"></i>${esc(c)}</li>`).join('')}</ul>
  ${x.eds?`<h4><i class="ph-duotone ph-books"></i> اقرأ النص الكامل</h4><div class="njeds">${[['intro','مقدمة الشريف الرضي','feather'],['khutab','الخطب والأوامر','megaphone'],['kutub','الكتب والرسائل','envelope-simple-open'],['hikam','الحِكَم والمواعظ','sparkle']].map(([k,t,ic])=>`<button data-njgo="${k}"><em><i class="ph-fill ph-${ic}"></i></em><span><b>${t}</b><small>نص إلكتروني مرتّب · يعمل بدون نت بعد أول فتح</small></span><i class="ph-bold ph-caret-left"></i></button>`).join('')}</div>`:''}<div class="njbtn"><button class="btn ${x.eds?'alt':''}" data-njq="${esc(x.q)}"><i class="ph-bold ph-magnifying-glass"></i> ابحث عنه في المكتبات</button></div></div></div></article>`).join('')}</div>
 <section><h2 style="margin-top:26px"><span><i class="ph-duotone ph-cloud-arrow-down" style="color:var(--gold)"></i> من المكتبات المتاحة</span><button data-act="njall">عرض الكل<i class="ph-bold ph-caret-left"></i></button></h2>
 <div id="sh-nahj">${'<div class="skel-c"></div>'.repeat(3)}</div></section>`;
}

/* ---------- مفاتيح الجنان (نص الشيخ عباس القمي، مقسّم حسب أبوابه) ---------- */
let MFI=null,mfG='m',mfPart=0,mfQ='',mfFamAll=false,mfQT=0,mfSeq=0,mfDl=0;const MFP={};
const MFK={dua:['دعاء','hands-praying'],mun:['مناجاة','moon-stars'],ziy:['زيارة','mosque'],sal:['صلاة','sparkle'],sura:['سورة','book-open'],taq:['تعقيب','repeat'],amal:['أعمال','calendar-check'],txt:['فصل','article']};
const MF_DAYS=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const MF_ZIY=['أمير المؤمنين والزهراء (ع)','الحسن والحسين (ع)','السجاد والباقر والصادق (ع)','الكاظم والرضا والجواد والهادي (ع)','الإمام العسكري (ع)','صاحب الزمان (عج)','النبي الأكرم (ص)'];
const mfN=s=>norm(s).replace(/[ٰ‌‏]/g,'').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/\s+/g,' ');
const mfS=()=>{if(!S.mf)S.mf={fav:[],fs:23,font:'Amiri',last:null,pos:{}};return S.mf};
const mfSplit=t=>{const m=String(t).split(/\s+—\s+|:\s+/);return m.length>1?[m[0].trim(),m.slice(1).join(' — ').replace(/^(في|من)\s/,'').trim()]:['',t]};
const mfClean=t=>String(t).replace(/^\(\((.*)\)\)$/,'$1').replace(/^\((.*)\)$/,'$1').replace(/\s+—\s+/g,' — ');
const mfLabel=x=>{const t=mfClean(x.t);if(t.replace(/\s/g,'').length>=12||!MFI)return t;const p=MFI.parts.find(q=>q.id===x.p),c=p&&p.ch[x.ci];return c?`${mfSplit(c.t)[1].replace(/\s+—.*$/,'').slice(0,36)} · ${t}`:t};
async function mfIndex(){if(MFI)return MFI;let d=await IDB.get('mf:v1:i').catch(()=>null);
 if(!d){const r=await fetch('/mf/index.json');if(!r.ok)throw new Error('net');d=await r.json();IDB.set('mf:v1:i',d).catch(()=>{})}
 d.it={};d.seq=[];d.parts.forEach(p=>p.ch.forEach((c,ci)=>c.it.forEach(x=>{d.it[x.i]={...x,p:p.id,ci};d.seq.push(x.i)})));return MFI=d}
async function mfPartData(pid){if(MFP[pid])return MFP[pid];let d=await IDB.get('mf:v1:p'+pid).catch(()=>null);
 if(!d){const r=await fetch(`/mf/p${pid}.json`);if(!r.ok)throw new Error('net');d=await r.json();IDB.set('mf:v1:p'+pid,d).catch(()=>{})}return MFP[pid]=d}
async function mfLoadAll(cb){const I=await mfIndex();let n=0;for(const p of I.parts){await mfPartData(p.id);cb&&cb(++n,I.parts.length)}}
function openMf(pid){tab='mafatih';mfPart=pid||0;mfSec=pid?'book':'';$('#view').scrollTop=0;render()}
const mfMins=n=>Math.max(1,Math.round(n/900));
/* أيقونات مفاتيح الجنان: مرسومة خصيصاً حتى كل باب تعبر أيقونته عن اسمه. f = تعبئة خفيفة، s = نقطة ممتلئة */
const MGI={
/* كفّان مرفوعتان ونور فوقهما */
dua:'<g><path class="f" d="M22 43v-7c.8-1.6 1-3.4 1-5V15a2 2 0 0 0-4 0v-3a2 2 0 0 0-4 0v3a2 2 0 0 0-4 0v13l-3.2-4.6c-1.7-2.2-4.8-.4-3.6 2.1L9 35.5c.9 1.8 2 2.5 2 4.5v3"/><path d="M22 43v-7c.8-1.6 1-3.4 1-5V15a2 2 0 0 0-4 0v-3a2 2 0 0 0-4 0v3a2 2 0 0 0-4 0v13l-3.2-4.6c-1.7-2.2-4.8-.4-3.6 2.1L9 35.5c.9 1.8 2 2.5 2 4.5v3M19 15v10M15 15v10"/></g><g transform="matrix(-1 0 0 1 48 0)"><path class="f" d="M22 43v-7c.8-1.6 1-3.4 1-5V15a2 2 0 0 0-4 0v-3a2 2 0 0 0-4 0v3a2 2 0 0 0-4 0v13l-3.2-4.6c-1.7-2.2-4.8-.4-3.6 2.1L9 35.5c.9 1.8 2 2.5 2 4.5v3"/><path d="M22 43v-7c.8-1.6 1-3.4 1-5V15a2 2 0 0 0-4 0v-3a2 2 0 0 0-4 0v3a2 2 0 0 0-4 0v13l-3.2-4.6c-1.7-2.2-4.8-.4-3.6 2.1L9 35.5c.9 1.8 2 2.5 2 4.5v3M19 15v10M15 15v10"/></g><path d="M24 3v3M15.5 4.5l1 2.5M32.5 4.5l-1 2.5"/>',
/* قبة ومنارتان وباب المرقد */
ziy:'<path class="f" d="M14 25c0-7 5-10.5 10-14 5 3.5 10 7 10 14z"/><path d="M24 11V5M24 5.5c3-.6 4 1.200 6 .5v3c-2 .7-3-1.1-6-.5M14 25c0-7 5-10.5 10-14 5 3.5 10 7 10 14M11 25h26v17H11zM20 42v-7c0-2.5 2-4 4-5.5 2 1.5 4 3 4 5.5v7M6 42V17l-1.5-2L6 11l1.5 4L6 17M42 42V17l-1.5-2L42 11l1.5 4L42 17M4 42h40"/>',
/* ورقة تقويم بداخلها هلال */
month:'<rect class="f" x="7" y="10" width="34" height="8" rx="3"/><path d="M11 9h26a4 4 0 0 1 4 4v24a4 4 0 0 1-4 4H11a4 4 0 0 1-4-4V13a4 4 0 0 1 4-4zM7 18h34M16 5v7M32 5v7"/><path class="f2" d="M27.5 23a7.5 7.5 0 1 0 2.5 11.5A7 7 0 0 1 27.5 23z"/>',
/* سبعة أيام: ورقة عليها الرقم ٧ */
week:'<rect class="f" x="7" y="10" width="34" height="8" rx="3"/><path d="M11 9h26a4 4 0 0 1 4 4v24a4 4 0 0 1-4 4H11a4 4 0 0 1-4-4V13a4 4 0 0 1 4-4zM7 18h34M16 5v7M32 5v7"/><path class="w" d="M18 23.5l6 12.5 6-12.5"/>',
/* جالس يناجي ربه بالليل */
mun:'<circle class="f" cx="19" cy="17" r="4.5"/><path class="f" d="M14 41h20c2.5 0 3-4 0-4.5L25 35l-1-7c-.6-3.5-8-4.5-10 0-1.600 3.700-2.5 8-2.5 10.5 0 1.5 1 2.5 2.5 2.5z"/><path d="M19 12.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9M14 41h20c2.5 0 3-4 0-4.5L25 35l-1-7c-.6-3.5-8-4.5-10 0-1.600 3.700-2.5 8-2.5 10.5 0 1.5 1 2.5 2.5 2.5zM24 29l5.5-1.5 3-5"/><path class="f2" d="M38.5 6a6.5 6.5 0 1 0 4 9.5A6 6 0 0 1 38.5 6z"/>',
/* سجادة بمحراب ومسبحة */
taq:'<path class="f" d="M12 36V22c0-5 4.5-7.5 8-10 3.5 2.5 8 5 8 10v14z"/><path d="M6 6h28v36H6zM10 42v3M15 42v3M20 42v3M25 42v3M30 42v3M10 6V3M15 6V3M20 6V3M25 6V3M30 6V3M12 36V22c0-5 4.5-7.5 8-10 3.5 2.5 8 5 8 10v14z"/><path class="dt" d="M40 13c5 0 5 9 2.5 14-1 2-1.800 3-2.5 4-.7-1-1.5-2-2.5-4C35 22 35 13 40 13z"/><path d="M40 32v7M38 42l2-3 2 3"/>',
/* ساجد على سجادته */
sal:'<circle class="f" cx="10.5" cy="32.5" r="4.5"/><path class="f" d="M17 27C22 18 29 13 35 14c6 1 8 8 7 14-.6 4-4 6-8 5l-3-7-9 4z"/><path d="M10.5 28a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9M15.5 37.5H23l-3-7.5M16.5 28C22 18 29 13 35 14c6 1 8.5 9 6.5 15-.8 2.5-2.5 4-4.5 4H42c3 0 3 4.5 0 4.5H31.5c-1.5 0-2-1.5-1.5-3l2-7.5c-3 2.5-7 4-12 3M4 43h40"/>',
/* قلب محمول بالكف */
need:'<path class="f" d="M24 25C17 20 13.5 16.5 13.5 12c0-5.5 7.5-7.5 10.5-2 3-5.5 10.5-3.5 10.5 2 0 4.5-3.5 8-10.5 13z"/><path d="M24 25C17 20 13.5 16.5 13.5 12c0-5.5 7.5-7.5 10.5-2 3-5.5 10.5-3.5 10.5 2 0 4.5-3.5 8-10.5 13zM4 31h5v11H4zM9 32c4-2.5 7-2 10 .5h7c3 0 3 4 0 4h-6M28 35.5l11-5.5c3-1.300 5 2 2.5 4L31 41c-1.5 1-3 1-4.5 1H9"/>',
/* نصفها شمس ونصفها قمر */
day:'<path class="f" d="M24 13a11 11 0 0 0 0 22z"/><path d="M24 13a11 11 0 1 0 0 22 11 11 0 0 0 0-22M24 4v40M9.5 9.5l3 3M4 24h4.5M9.5 38.5l3-3M17 5l1 3.5M17 43l1-3.5"/><path class="s" d="M24 13a11 11 0 0 1 0 22c4-3 5-7 5-11s-1-8-5-11z"/><path class="s" d="M39 8l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1zM42 33l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
/* مصحف مفتوح على الرحل */
sura:'<path class="f" d="M24 12c-5-4-11-4.5-18-3v17c7-1.5 13-1 18 3 5-4 11-4.5 18-3V9c-7-1.5-13-1-18 3z"/><path d="M24 12c-5-4-11-4.5-18-3v17c7-1.5 13-1 18 3 5-4 11-4.5 18-3V9c-7-1.5-13-1-18 3zM24 12v17M12 30l22 13M36 30L14 43M11.5 14.5c3-.3 5.5.2 7.5 1.200M11.5 20c3-.3 5.5.2 7.5 1.200M36.5 14.5c-3-.3-5.5.2-7.5 1.200M36.5 20c-3-.3-5.5.2-7.5 1.200"/>',
/* شاهد قبر وغصن */
end:'<path class="f" d="M10 41V20c0-6 5-9.5 9-13 4 3.5 9 7 9 13v21z"/><path d="M10 41V20c0-6 5-9.5 9-13 4 3.5 9 7 9 13v21M4 41h40M15 23h8M15 28.5h8M37 41V25"/><path class="f2" d="M37 30c-4 0-5.5-2.5-5.5-6 4 0 5.5 2.5 5.5 6zM37 26c0-4 2-6 6-6.5 0 4-2 6.5-6 6.5zM37 37c0-3.5 2-5.5 5.5-5.5 0 3.5-2 5.5-5.5 5.5z"/>',
/* كتاب عليه مفتاح */
book:'<path class="f" d="M9 8h30v33H13a4 4 0 0 1-4-4z"/><path d="M39 35V6H14a5 5 0 0 0-5 5v26a5 5 0 0 1 5-5h25M9 37a5 5 0 0 0 5 5h25v-7"/><path d="M24 11.5a4 4 0 1 0 0 8 4 4 0 0 0 0-8M24 19.5V28M24 24h4M24 28h4"/>',
/* قائمة أعمال تتأشر */
amal:'<path class="f" d="M12 9h24a3 3 0 0 1 3 3v28a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3V12a3 3 0 0 1 3-3z"/><path d="M18 9h-6a3 3 0 0 0-3 3v28a3 3 0 0 0 3 3h24a3 3 0 0 0 3-3V12a3 3 0 0 0-3-3h-6M18 5.5h12v7H18zM29 21l3 3 4-5M13 22h11M29 32l3 3 4-5M13 33h11"/>',
tsb:'<path class="dt" style="stroke-width:5.5;stroke-dasharray:.1 7.1" d="M24 4a14 14 0 0 1 0 28 14 14 0 0 1 0-28z"/><path d="M24 33v5M20 45l4-7 4 7M24 38v7"/>',
txt:'<path class="f" d="M10 6h20l8 8v28H10z"/><path d="M10 6h20l8 8v28H10zM30 6v8h8M17 22h14M17 28h14M17 34h9"/>'};
const mgI=k=>`<svg class="mgi" viewBox="0 0 48 48" aria-hidden="true">${MGI[k]||MGI.txt}</svg>`;
const mfRow=x=>{const k=MFK[x.k]||MFK.txt;return `<button class="mfrow" data-mfopen="${x.i}"><em class="mfk-${x.k}">${mgI(x.k)}</em><span><b>${esc(mfClean(x.t))}</b><small>${k[0]} · ${ar(mfMins(x.n))} د قراءة</small></span>${mfS().fav.some(f=>f.i===x.i)?'<i class="ph-fill ph-bookmark-simple mfbm"></i>':''}<i class="ph-bold ph-caret-left"></i></button>`};
function mfHijri(){const h=hij(0);return h?`${ar(h.d)} ${HM[h.m-1]} ${ary(h.y)}`:''}
/* ===== مفاتيح الجنان: الأبواب والتقويم والبرنامج اليومي. النصوص من الكتاب نفسه، وmf/guide.json يحدد وين يبدي ووين يخلص كل دعاء =====
   المادة: [عنوان، نوع، من بند، من فقرة، إلى بند، إلى فقرة، طول، متى] */
let MFG=null,mfSec='',mfSub=-1,mfDay=-1,mfMo=0,mfMd=0;const MGE={},MGN={};
const mgK=e=>e[2]+'.'+e[3]+'.'+e[4]+'.'+e[5];
async function mfGuide(){if(MFG)return MFG;let d=await IDB.get('mf:g3').catch(()=>null);if(!d){const r=await fetch('/mf/guide.json');if(!r.ok)throw new Error('net');d=await r.json();IDB.set('mf:g3',d).catch(()=>{})}
 const reg=(L,c)=>{L.forEach((e,i)=>{const k=mgK(e);if(!MGE[k]){MGE[k]=e;MGN[k]={p:L[i-1]&&mgK(L[i-1]),n:L[i+1]&&mgK(L[i+1]),c}}})};
 d.secs.forEach(s=>s.s.forEach(u=>reg(u.i,s.t+(u.t?'، '+u.t:''))));d.wk.forEach((L,i)=>reg(L,'يوم '+MF_DAYS[i]));d.cal.forEach(x=>{const k=mgK(x.e);x.e[0]=x.t=x.t.replace(/\d+/,n=>ar(+n));if(!MGE[k]){MGE[k]=x.e;MGN[k]={c:'أعمال '+HM[x.m-1]}}});Object.keys(d.gen).forEach(m=>reg(d.gen[m],'أعمال '+HM[m-1]));reg(d.first,'عامة الشهور');return MFG=d}
const HM=['محرم','صفر','ربيع الأول','ربيع الآخر','جمادى الأولى','جمادى الآخرة','رجب','شعبان','رمضان','شوال','ذو القعدة','ذو الحجة'];
/* التاريخ الهجري مثل حقيبة المؤمن: يوم بداية الشهر ينقرا من شبكة الكفيل (ناشرة التطبيق). الشهور الجاية المتوقعة من مواقيت الأهلة لمكتب السيد السيستاني لحد ما تثبت، وبعدها حساب أم القرى */
const HJB={'1448.7':[2026,12,11],'1448.8':[2027,1,10],'1448.9':[2027,2,9],'1448.10':[2027,3,10],'1448.11':[2027,4,9],'1448.12':[2027,5,8]};
const dN=(y,m,d)=>Math.round(Date.UTC(y,m-1,d)/864e5),dNow=()=>{const d=new Date();return dN(d.getFullYear(),d.getMonth()+1,d.getDate())};
let hjF=null,hjC=null,hjK='';
function hjUq(n){try{hjF=hjF||new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'numeric',year:'numeric',timeZone:'UTC'});const p={};hjF.formatToParts(new Date(n*864e5+432e5)).forEach(x=>p[x.type]=parseInt(x.value));return p.month>0?{d:p.day,m:p.month,y:p.year}:null}catch(e){return null}}
const hjA=()=>{const a=mfS().hs;return a&&a.s?a:{y:1448,m:7,s:dN(2026,12,11)}};
function hjList(){const A=hjA(),t=dNow(),k=[A.y,A.m,A.s,t].join('.');if(hjK===k)return hjC;const L=[{y:A.y,m:A.m,s:A.s}];for(let i=0;i<600&&L[L.length-1].s<t+400;i++){const c=L[L.length-1],m=c.m%12+1,y=c.y+(m===1?1:0),b=HJB[y+'.'+m];let s=b?dN(...b):0;if(!s){for(let g=c.s+27;g<=c.s+32;g++){const u=hjUq(g);if(u&&u.d===1){s=g;break}}}L.push({y,m,s:Math.min(c.s+30,Math.max(c.s+29,s||c.s+30))})}hjK=k;return hjC=L}
function hij(add){const n=dNow()+(add||0)+(mfS().off||0),L=hjList();if(n<L[0].s)return hjUq(n);let lo=0,hi=L.length-1;while(lo<hi){const c=(lo+hi+1)>>1;if(L[c].s<=n)lo=c;else hi=c-1}return {d:n-L[lo].s+1,m:L[lo].m,y:L[lo].y}}
/* مزامنة: من ٣ الفجر للعصر القراءة أكيدة. بالمسا ممكن الموقع يعبر لليوم الجديد بعد الغروب، فما نقبل قراءة تقدّم الشهر يوم */
let hjB=0;async function hjSync(){const M=mfS();if(hjB||!navigator.onLine||Date.now()-(M.hsT||0)<108e5)return;hjB=1;try{const r=await fetch('/api/hijri'),j=await r.json();if(!j.ok)throw 0;const s=dN(...j.g)-j.d+1,u=hjUq(s+14);if(!u||u.m!==j.m||u.y!==j.y||Math.abs(s+14-u.d+1-s)>3)throw 0;const cur=hjList().find(x=>x.y===j.y&&x.m===j.m);if(!(j.h>=3&&j.h<15)&&cur&&s<cur.s)throw 0;
  if(M.hs===undefined)M.off=0;const ch=!M.hs||M.hs.s!==s||M.off===0&&(!cur||cur.s!==s);M.hs={y:j.y,m:j.m,s};M.hsT=Date.now();save();if(ch){mfMo=0;if(tab==='mafatih'&&!R&&!mfQ&&!mfPart&&MFG){const V=$('#view'),y=V.scrollTop;render();V.scrollTop=y}}}catch(e){M.hsT=Date.now()-9e6}hjB=0}
setTimeout(hjSync,2500);
const calOf=(m,d,n)=>MFG.cal.filter(x=>x.m===m&&x.d.includes(d)&&(!n||x.n===n)).sort((a,b)=>(b.b||0)-(a.b||0));
/* المناسبات اليوم؛ والليلة الهجرية تبدي من الغروب فأعمال ليلة باچر تطلع من العصر */
const zyOf=(m,d,n)=>(MFG.zy||[]).filter(x=>x.m===m&&x.d.includes(d)&&(!n||x.n===n)).map(x=>MGE[mgK(x.e)]||x.e);
const mfEve=()=>new Date().getHours()>=16;
function mfNow(){const h=hij(0),o=[];if(!h||!MFG)return o;const add=(m,d,n,w)=>{calOf(m,d,n).forEach(x=>o.push([x.e,w]));zyOf(m,d,n).forEach(e=>o.push([e,w]))};add(h.m,h.d,'y','اليوم');if(mfEve()){const t=hij(1);if(t)add(t.m,t.d,'l','الليلة')}return o}
/* السنة الجاية كلها: كل يوم هجري وشنو يقابله بالميلادي. تنحسب مرة باليوم */
let mfYr=null,mfYrK='';const GMON=['كانون الثاني','شباط','آذار','نيسان','أيار','حزيران','تموز','آب','أيلول','تشرين الأول','تشرين الثاني','كانون الأول'];
function mfYear(){const k=today()+'|'+(mfS().off||0)+'|'+hjA().s;if(mfYr&&mfYrK===k)return mfYr;mfYrK=k;mfYr=new Map();for(let i=0;i<356;i++){const h=hij(i);if(!h)break;const q=h.m+'.'+h.d;if(!mfYr.has(q))mfYr.set(q,i)}return mfYr}
const mfGr=n=>{const d=new Date();d.setDate(d.getDate()+n);return MF_DAYS[d.getDay()]+' '+ar(d.getDate())+' '+GMON[d.getMonth()]};
const mfIn=n=>n===0?'اليوم':n===1?'باچر':n===2?'بعد يومين':n<11?'بعد '+ar(n)+' أيام':'بعد '+ar(n)+' يوم';
function mfNext(){const o=[];for(const [q,n] of mfYear()){if(!n)continue;const [m,d]=q.split('.').map(Number),B=calOf(m,d).filter(x=>x.b),x=B.find(x=>x.n==='y')||B[0];if(x&&!(d===30&&x.d.includes(29)))o.push({m,d,n,x});if(o.length===3)break}return o}
/* يتحدث وحده: يوم جديد، دخول الليل، أو رجوع للتطبيق بعد فترة */
const mfStamp=()=>today()+mfSky()+mfEve();let mfSt='';
function mfTick(){if(document.hidden)return;hjSync();const k=mfStamp();if(!mfSt||mfSt===k){mfSt=k;return}const nd=mfSt.slice(0,10)!==k.slice(0,10);if(tab!=='mafatih'){mfSt=k;if(nd){mfDay=-1;mfMo=0}return}if(R||mfQ||mfPart)return;mfSt=k;if(nd){mfDay=-1;mfMo=0}const V=$('#view'),y=V.scrollTop;render();V.scrollTop=y}
setInterval(mfTick,30000);['visibilitychange','pageshow','focus'].forEach(e=>(e==='visibilitychange'?document:window).addEventListener(e,()=>setTimeout(mfTick,60)));
const mfPl=()=>{const M=mfS();if(!Array.isArray(M.plan))M.plan=[];return M.plan.filter(k=>MGE[k])};
const mfDn=()=>{const M=mfS(),t=today();if(!M.dn||M.dn.d!==t)M.dn={d:t,k:[]};return M.dn.k};
function mfMark(k,on){const M=mfS(),D=mfDn(),i=D.indexOf(k);if(on===undefined)on=i<0;if(on&&i<0)D.push(k);if(!on&&i>=0)D.splice(i,1);const P=mfPl();if(P.length&&P.every(x=>D.includes(x))){M.full=M.full||{};if(!M.full[today()]){M.full[today()]=1;toast('أتممت برنامج اليوم، تقبّل الله')}}save();return on}
/* كم يوم متتالي اكتمل البرنامج */
function mfRun(){const F=mfS().full||{},d=new Date();let n=0;const k=lDay;if(!F[today()])d.setDate(d.getDate()-1);while(F[k(d)]){n++;d.setDate(d.getDate()-1)}return n}
const mgRow=(e,x)=>{const k=mgK(e),P=mfPl().includes(k),dn=mfDn().includes(k);return `<div class="mgr ${dn?'dn':''}"><button class="mgo" data-mge="${k}">${mgI(e[1])}<span><b>${esc(e[0])}</b><small>${e[7]?`<em>${esc(e[7])}</em>`:''}${mfMins(e[6])<2?'دقيقة':ar(mfMins(e[6]))+' د'}${dn?'، قرأته اليوم':''}</small></span></button><button class="mgp ${P?'on':''}" data-mgp="${k}" aria-label="${P?'شيله من برنامجي':'أضفه لبرنامجي'}" aria-pressed="${P}"><i class="ph-bold ph-${P?'check':'plus'}"></i></button></div>`};
/* ---------- المشهد: قبة وسماء تتغير حسب الوقت، والقمر بشكله الحقيقي لهذي الليلة ---------- */
const mfSky=()=>{const h=new Date().getHours();return h<4||h>=20?'night':h<7?'dawn':h<16?'day':h<18?'noon':'dusk'};
function moonP(d){/* إضاءة القمر من يوم الشهر الهجري */const p=((d-1+.5)%29.53)/29.53,a=Math.cos(2*Math.PI*p),R=22,w=Math.abs(a)*R,big=a<0;const wax=p<.5;/* الجزء المضيء يمين القرص بأول الشهر */return `M0 ${-R}A${R} ${R} 0 0 ${wax?1:0} 0 ${R}A${w.toFixed(1)} ${R} 0 0 ${big===wax?1:0} 0 ${-R}Z`}
function mfScene(h){const s=mfSky(),nt=s==='night'||s==='dusk'||s==='dawn';const st=[[30,40],[70,22],[118,58],[150,28],[205,18],[250,50],[96,92],[186,70],[270,88],[44,118],[-40,60],[-96,30],[-150,84],[446,44],[500,90],[548,28]];
 return `<svg class="mgsky" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${nt?st.map(([x,y],i)=>`<path d="M${x} ${y-3}l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" fill="#fff" opacity="${.35+(i%4)*.17}"/>`).join(''):''}
 <g transform="translate(92 74)">${s==='day'||s==='noon'?'<circle r="21" fill="#fff3cf"/><circle r="34" fill="#fff3cf" opacity=".22"/>':`<circle r="22" fill="#fff" opacity=".1"/><path d="${moonP(h?h.d:10)}" fill="#fdf1cf"/>`}</g>
 <g class="far"><path d="M-500 214q60 26 150 10t170 14 180-6q40-16 84-10t92-8 88 6 136-12q90-20 190 6t310-8v104H-500z"/></g>
 <g class="shr"><path d="M200 78c0 0 2-9 0-14 6 2 9 6 9 10s-4 8-9 8"/><path d="M199 82h2v14h-2z"/><path d="M200 94c30 17 54 38 54 72 0 14-5 24-9 32h-90c-4-8-9-18-9-32 0-34 24-55 54-72z"/><path d="M148 196h104v12H148z"/><path d="M96 208h208v92H96z"/><path d="M58 112h16v188H58zM54 126h24v8H54zM54 168h24v7H54zM66 88c7 8 10 14 10 24H56c0-10 3-16 10-24zM65 78h2v12h-2z"/><path d="M326 112h16v188h-16zM322 126h24v8h-24zM322 168h24v7h-24zM334 88c7 8 10 14 10 24h-20c0-10 3-16 10-24zM333 78h2v12h-2z"/><path d="M-500 256H96v44H-500zM304 256h596v44H304z"/></g>
 <g class="lit"><path d="M200 226c14 8 22 18 22 34v40h-44v-40c0-16 8-26 22-34z"/><path d="M128 238c8 5 13 11 13 21v41h-26v-41c0-10 5-16 13-21zM272 238c8 5 13 11 13 21v41h-26v-41c0-10 5-16 13-21z"/><path d="M22 270c5 3 8 7 8 13v17H14v-17c0-6 3-10 8-13zM56 270c5 3 8 7 8 13v17H48v-17c0-6 3-10 8-13zM344 270c5 3 8 7 8 13v17h-16v-17c0-6 3-10 8-13zM378 270c5 3 8 7 8 13v17h-16v-17c0-6 3-10 8-13z"/></g>
 <g class="dl" fill="none"><path d="M200 94c-14 20-20 44-20 72 0 12 2 22 4 32M200 94c14 20 20 44 20 72 0 12-2 22-4 32M200 94v104M148 178q52 14 104 0"/></g></svg>`}
/* ---------- الأبواب ---------- */
const mgDoor=s=>{const n=s.k==='month'?MFG.cal.length:s.k==='week'?7:s.k==='book'?MFI.parts.length:s.s.reduce((a,u)=>a+u.i.length,0);return `<button class="mgd" data-mgs="${s.k}" style="--dc:${s.c}"><span class="mga"><span class="mgl"></span><span class="mgl r"></span><em>${mgI(s.k)}</em></span><b>${s.t}</b><small>${s.k==='week'?'سبعة أيام':s.k==='book'?ar(n)+' باباً':s.k==='month'?ar(n)+' موعداً':ar(n)+' مادة'}</small></button>`};
const mgWeek=dw=>`<div class="mgw" role="tablist" aria-label="أيام الأسبوع">${MF_DAYS.map((d,i)=>`<button role="tab" aria-selected="${dw===i}" class="${dw===i?'on':''} ${i===new Date().getDay()?'td':''}" data-mgw="${i}">${d}</button>`).join('')}</div><div id="mgwb">${MFG.wk[dw].map(e=>mgRow(e)).join('')}</div>`;
function mgPlan(){const P=mfPl(),D=mfDn(),n=P.filter(k=>D.includes(k)).length,run=mfRun();
 if(!P.length)return `<div class="mgpl"><p>اختر أدعية تقرأها كل يوم، وتطلع هنا بقائمة تأشر عليها. اضغط <i class="ph-bold ph-plus"></i> يم أي دعاء، أو ابدأ بهذا:</p><button class="btn" data-mgpd="1">الصباح والعهد وعاشوراء</button></div>`;
 return `<div class="mgpl"><div class="mgph"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27"/><circle class="v" cx="32" cy="32" r="27" pathLength="100" stroke-dasharray="${n/P.length*100} 100"/></svg><span class="n">${ar(n)}/${ar(P.length)}</span><span><b>${n===P.length?'اكتمل برنامج اليوم':n?'باقي '+(P.length-n===1?'واحد':ar(P.length-n)):'ما بديت اليوم بعد'}</b><small>${run>1?ar(run)+' أيام متتالية':'يتجدد كل يوم'}</small></span></div>${P.map(k=>{const e=MGE[k],on=D.includes(k);return `<div class="mgc ${on?'on':''}"><button class="ck" data-mgck="${k}" role="checkbox" aria-checked="${on}" aria-label="${esc(e[0])}"><i class="ph-bold ph-check"></i></button><button class="tx" data-mge="${k}">${esc(e[0])}</button><button class="rm" data-mgp="${k}" aria-label="شيله من برنامجي"><i class="ph ph-x"></i></button></div>`}).join('')}</div>`}
const mgTop=(t,a)=>`<div class="njtop"><button class="ib" ${a} aria-label="رجوع"><i class="ph-bold ph-arrow-right"></i></button><span>${t}</span></div>`;
const mgSrch=()=>`<div class="mfsrch"><i class="ph-duotone ph-magnifying-glass"></i><input id="mfq" type="search" enterkeyhint="search" autocomplete="off" placeholder="دعاء، زيارة، أو عبارة من النص" value="${esc(mfQ)}"><button data-mfqx="1" aria-label="مسح" ${mfQ?'':'hidden'}><i class="ph-bold ph-x"></i></button></div><div id="mfres"></div>`;
function mgHome(){const M=mfS(),h=hij(0),dw=mfDay<0?new Date().getDay():mfDay,N=mfNow(),last=M.last&&(M.last.k?MGE[M.last.k]:MFI.it[M.last.i])?M.last:null,lt=last&&(last.k?MGE[last.k][0]:mfLabel(MFI.it[last.i]));
 return mgTop('المكتبة الإسلامية','data-act="nhome"')+`<section class="mgh ${mfSky()}">${mfScene(h)}<div class="mght"><h1>مفاتيح الجنان</h1><p>${h?`${MF_DAYS[new Date().getDay()]} ${ar(h.d)} ${HM[h.m-1]} ${ary(h.y)}`:'للمحدّث الشيخ عباس القمي'}</p></div></section>
 ${last?`<button class="mgcn" data-${last.k?`mge="${last.k}"`:`mfopen="${last.i}"`} data-mfj="${last.j||0}"><i class="ph-fill ph-book-open-text"></i><span><small>تابع من حيث وقفت</small><b>${esc(lt)}</b></span><i class="ph-bold ph-caret-left"></i></button>`:''}
 ${mgSrch()}<div id="mfbody" ${mfQ?'hidden':''}>
 ${N.length?`<section class="mgev"><h2>${N.some(x=>x[1]==='اليوم')?'مناسبة اليوم':'أعمال الليلة'}</h2>${N.map(([e,w])=>`<button data-mge="${mgK(e)}"><small>${w}</small><b>${esc(e[0])}</b><i class="ph-bold ph-caret-left"></i></button>`).join('')}</section>`:''}
 ${(U=>U.length?`<section class="mgup"><h2>المناسبات الجاية</h2>${U.map(u=>`<button data-mgto="${u.m}.${u.d}"><span><b>${esc(u.x.t)}</b><small>${ar(u.d)} ${HM[u.m-1]}، ${u.x.n==='l'?'مساء '+mfGr(u.n-1):mfGr(u.n)}</small></span><em>${u.x.n==='l'?(u.n===1?'الليلة':mfIn(u.n-1)):mfIn(u.n)}</em></button>`).join('')}</section>`:'')(mfNext())}
 <section><h2>أعمال اليوم</h2>${mgWeek(dw)}</section>
 <section><h2>برنامجي</h2><div id="mgpl">${mgPlan()}</div></section>
 <section><h2>أبواب الكتاب</h2><div class="mgds">${MFG.secs.map(mgDoor).join('')}</div></section>
 <section><h2>الأكثر قراءة</h2><div class="mgfm">${MFI.fam.map(f=>{const k=mgFam(f);return `<button ${k?`data-mge="${k}"`:`data-mfopen="${f.i}" data-mfj="${f.j}"`}>${esc(f.t)}</button>`}).join('')}</div></section>
 ${M.fav.length?`<section><h2>محفوظاتي</h2><div class="mgls">${M.fav.map(f=>`<div class="mgr"><button class="mgo" data-${f.k&&MGE[f.k]?`mge="${f.k}"`:`mfopen="${f.i}"`} data-mfj="${f.j||0}"><i class="ph-fill ph-bookmark-simple"></i><span><b>${esc(f.t)}</b></span></button></div>`).join('')}</div></section>`:''}
 <button class="mfdl" data-mfdl="1" ${M.dl?'disabled':''}><i class="ph-duotone ph-${M.dl?'check-circle':'cloud-arrow-down'}"></i><span><b>${M.dl?'الكتاب محفوظ بجهازك':'احفظ الكتاب كاملاً بالجهاز'}</b><small id="mfdls">${M.dl?'يشتغل بدون إنترنت، والبحث بكل النصوص فوري':'للقراءة والبحث بدون إنترنت (حوالي ٧٠٠ ك.ب)'}</small></span></button></div>`}
const mgFam=f=>{const q=I=>MFI.seq.indexOf(I);let best='';for(const k in MGE){const e=MGE[k];if((e[2]===f.i?e[3]<=f.j:q(e[2])<q(f.i))&&(e[4]===f.i?e[5]>f.j:q(e[4])>q(f.i))&&(!best||e[6]<MGE[best][6]))best=k}return best};
const mgHd=s=>`<header class="mgsh" style="--dc:${s.c}"><span class="mga op"><em>${mgI(s.k)}</em></span><div><h1>${s.t}</h1><p>${s.d}</p></div></header>`;
function mgSecP(){const s=MFG.secs.find(x=>x.k===mfSec),T=mgTop('مفاتيح الجنان','data-mfback="1"');if(!s){mfSec='';return mgHome()}
 if(s.k==='week')return T+mgHd(s)+mgWeek(mfDay<0?new Date().getDay():mfDay);
 if(s.k==='month')return T+mgHd(s)+`<div id="mgmo">${mgMonth()}</div>`;
 if(s.k==='book')return T+mgHd(s)+mgBook();
 return T+mgHd(s)+`<nav class="mgn" aria-label="أقسام ${s.t}"><button class="${mfSub<0?'on':''}" data-mgu="-1">الكل</button>${s.s.map((u,i)=>`<button class="${mfSub===i?'on':''}" data-mgu="${i}">${u.t}</button>`).join('')}</nav><div class="mgss">${s.s.map((u,i)=>mfSub>=0&&mfSub!==i?'':`<section class="mgu"><h2>${u.t}</h2>${u.d?`<p>${u.d}</p>`:''}${u.i.map(e=>mgRow(e)).join('')}</section>`).join('')}</div>`}
/* ---------- تقويم الشهور ---------- */
function mgMonth(){const h=hij(0);if(!mfMo){mfMo=h?h.m:1;mfMd=h?h.d:1}const A=new Map();MFG.cal.filter(x=>x.m===mfMo).forEach(x=>x.d.forEach(d=>A.set(d,Math.max(A.get(d)||0,x.b?2:1))));const G=MFG.gen[mfMo]||[],L=calOf(mfMo,mfMd),off=mfS().off||0,now=h&&h.m===mfMo;
 const gn=mfYear().get(mfMo+'.'+mfMd),nx=[...A.keys()].sort((a,b)=>a-b).find(d=>d>mfMd&&(mfMo!==9||A.get(d)===2));
 return `<div class="mgms" id="mgms">${HM.map((m,i)=>`<button class="${mfMo===i+1?'on':''} ${h&&h.m===i+1?'td':''}" data-mgm="${i+1}">${m}</button>`).join('')}</div>
 <div class="mgcal" role="group" aria-label="أيام ${HM[mfMo-1]}">${Array.from({length:30},(_,i)=>i+1).map(d=>`<button class="${A.has(d)?'a'+A.get(d):''} ${now&&h.d===d?'td':''} ${mfMd===d?'on':''}" data-mgd="${d}" aria-pressed="${mfMd===d}" aria-label="${ar(d)} ${HM[mfMo-1]}${A.has(d)?'، بيه أعمال':''}">${ar(d)}</button>`).join('')}</div>
 <p class="mgleg"><span class="a2"></span>مناسبة <span class="a1"></span>أعمال خاصة</p>
 <section class="mgu"><h2>${ar(mfMd)} ${HM[mfMo-1]}</h2>${gn!=null?`<p>${mfGr(gn)}، ${mfIn(gn)}</p>`:''}${L.length?['l','y'].map(n=>{const Q=L.filter(x=>x.n===n);const z=zyOf(mfMo,mfMd,n);return Q.length||z.length?`<h3>${n==='l'?'الليلة':'النهار'}</h3>${Q.map(x=>mgRow(x.e)).join('')}${z.map(e=>mgRow(e)).join('')}`:''}).join(''):`<p>الكتاب ما يذكر أعمال خاصة بهذا اليوم.${G.length?' أعمال الشهر العامة بالأسفل.':''}</p>`}${nx?`<button class="mgnx" data-mgd="${nx}">الموعد الجاي: ${ar(nx)} ${HM[mfMo-1]}، ${esc(calOf(mfMo,nx)[0].t)}</button>`:''}</section>
 ${G.length?`<section class="mgu"><h2>أعمال ${HM[mfMo-1]} العامة</h2>${G.map(e=>mgRow(e)).join('')}</section>`:''}
 <section class="mgu"><h2>عامة الشهور</h2>${MFG.first.map(e=>mgRow(e)).join('')}</section>
 <div class="mgof"><span><b>التاريخ يختلف عندك؟</b><small>${mfS().hs?'متزامن وية شبكة الكفيل، ناشرة حقيبة المؤمن':'حسب مكتب السيد السيستاني، ويتزامن من يتصل النت'}${off?`، معدّل ${off>0?'+':'−'}${ar(Math.abs(off))}`:''}</small></span><button data-mgoff="-1" aria-label="أخّر يوم" ${off<=-2?'disabled':''}>−</button><button data-mgoff="1" aria-label="قدّم يوم" ${off>=2?'disabled':''}>+</button></div>`}
const mgBook=()=>['m','b'].map(g=>{const L=MFI.parts.filter(p=>(p.g==='الباقيات الصالحات')===(g==='b'));return `<section class="mgu"><h2>${g==='m'?'مفاتيح الجنان':'الباقيات الصالحات'}</h2>${L.map(p=>{const [lb,ds]=mfSplit(p.t);return `<div class="mgr"><button class="mgo" data-mfpart="${p.id}"><i class="ph-duotone ph-book-open"></i><span><b>${esc(ds)}</b><small>${lb?esc(lb)+'، ':''}${ar(p.ch.reduce((a,c)=>a+c.it.length,0))} عنواناً</small></span></button></div>`}).join('')}</section>`}).join('');
/* ---------- المسبحة ---------- */
let tsN=0,tsG=0;const TSG=[33,34,100,70,1000,0],TSZ=[['الله أكبر',34],['الحمد لله',33],['سبحان الله',33]];let tsZ=-1;
function tsDraw(){const e=$('#mgts');if(!e)return;const z=tsZ>=0?TSZ[tsZ]:null,g=z?z[1]:TSG[tsG],f=g?Math.min(1,tsN/g):0;e.innerHTML=`<div class="tsh"><button data-ts="z" class="${z?'on':''}">تسبيح الزهراء (ع)</button>${z?'':`<button data-ts="g">الهدف ${g?ar(g):'مفتوح'}</button>`}<button data-ts="r">صفّر</button><button data-ts="x" aria-label="إغلاق المسبحة"><i class="ph-bold ph-x"></i></button></div><button class="tsb" data-ts="t" aria-label="سبّح"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54"/><circle class="v" cx="60" cy="60" r="54" pathLength="100" stroke-dasharray="${f*100} 100"/></svg><b>${ar(tsN)}</b>${z?`<small>${z[0]}</small>`:g&&tsN>=g?'<small>اكتمل</small>':''}</button>`}
function tsTap(){tsN++;const z=tsZ>=0?TSZ[tsZ]:null,g=z?z[1]:TSG[tsG];try{navigator.vibrate&&navigator.vibrate(g&&tsN===g?[40,40,60]:12)}catch(e){}if(z&&tsN>=z[1]){if(tsZ<2){tsZ++;tsN=0}else{tsZ=-1;tsN=0;toast('أتممت تسبيح الزهراء (ع)')}}tsDraw()}
/* ---------- التمرير الهادئ ---------- */
let asR=0,asV=0,asY=0;const ASV=[0,14,26,44];
function asSet(v){asV=v;cancelAnimationFrame(asR);const b=$('[data-mgas]');if(b){b.classList.toggle('on',!!v);b.querySelector('span').textContent=v?'سرعة '+ar(v):'تمرير هادئ'}if(!v)return;const el=$('#mfv');if(!el){asV=0;return}asY=el.scrollTop;let t0=0;const f=t=>{if(!asV||!el.isConnected||!$('#reader').classList.contains('on')){asV=0;return}if(t0){const y=el.scrollTop;if(Math.abs(y-asY)>3)asY=y;asY+=Math.min(.1,(t-t0)/1000)*ASV[asV];el.scrollTop=asY;if(el.scrollTop+el.clientHeight>=el.scrollHeight-2){asSet(0);return}}t0=t;asR=requestAnimationFrame(f)};asR=requestAnimationFrame(f)}
/* هوامش الطبعة وعلامات التحويل ما تقطع القراءة: تنجمع بآخر الصفحة */
const mfNote=t=>{t=t.trim();return t.length<170&&(/^\d+\s*-\s.*(خ( ل)?|نسخة|\d+)\s*[-.]*$/.test(t)||/^\d+\s*-\s.{0,80}(رحمه الله|مع زيادة.*|مع اضافات|أي .{2,40})\.?$/.test(t)||/^[^:]{1,70}[:-]\s*خ\s*[-.]*$/.test(t)||/^(رواه .{4,40}|انظر .{4,40}|الصحيفة .{4,20}|مصباح المتهجد|من لا يحضره الفقيه.{0,10})[: ].{0,40}\d+.{0,30}\.?$/.test(t))};
const mfJunk=t=>/^[-\s]{5,}$/.test(t)||/حواست جمع/.test(t);
const mfTidy=t=>t.replace(/\\\.\.\./g,'…').replace(/\s*\^\\\^/g,'').replace(/\\(\[|\])/g,'$1').replace(/\s*\\\s*$/,'').replace(/\s*\\\s*/g,'\n');
document.addEventListener('click',e=>{const b=e.target.closest('[data-mge],[data-mgs],[data-mgw],[data-mgu],[data-mgm],[data-mgd],[data-mgoff],[data-mgp],[data-mgck],[data-mgpd],[data-ts],[data-mgts],[data-mgas],[data-mgfin],[data-mgto]');if(!b||b.disabled)return;const D=b.dataset,V=$('#view');
 const same=f=>{const y=V.scrollTop;f();V.scrollTop=y};
 if(D.mge){buzz();mfRead(MGE[D.mge][2],+(D.mfj||0),'',D.mge);return}
 if(D.mgs){buzz();const go=()=>{mfSec=D.mgs;if(D.mgs==='month')mfMo=0;mfSub=-1;mfPart=0;mfHY=V.scrollTop;V.scrollTop=0;render();V.scrollTop=0};if(matchMedia('(prefers-reduced-motion:reduce)').matches){go();return}b.classList.add('op');setTimeout(go,330);return}
 if(D.mgto){buzz();[mfMo,mfMd]=D.mgto.split('.').map(Number);mfSec='month';mfSub=-1;mfPart=0;mfHY=V.scrollTop;render();V.scrollTop=0;return}
 if(D.mgw){mfDay=+D.mgw;document.querySelectorAll('.mgw button').forEach((x,i)=>{x.classList.toggle('on',i===mfDay);x.setAttribute('aria-selected',i===mfDay)});const w=$('#mgwb');if(w)w.innerHTML=MFG.wk[mfDay].map(x=>mgRow(x)).join('');return}
 if(D.mgu){mfSub=+D.mgu;render();const n=document.querySelector('.mgn');if(n){const o=n.querySelector('.on');if(o)o.scrollIntoView({inline:'center',block:'nearest'});V.scrollTop=Math.min(V.scrollTop,n.offsetTop-8)}return}
 if(D.mgm){mfMo=+D.mgm;const h=hij(0);mfMd=h&&h.m===mfMo?h.d:Math.min(...MFG.cal.filter(x=>x.m===mfMo).flatMap(x=>x.d));same(mgMoD);return}
 if(D.mgd){mfMd=+D.mgd;same(mgMoD);return}
 if(D.mgoff){const M=mfS();M.off=Math.max(-2,Math.min(2,(M.off||0)+ +D.mgoff));save();const h=hij(0);if(h){mfMo=h.m;mfMd=h.d}same(mgMoD);return}
 if(D.mgp){const M=mfS();mfPl();const i=M.plan.indexOf(D.mgp);if(i<0)M.plan.push(D.mgp);else M.plan.splice(i,1);save();toast(i<0?'انضاف لبرنامجك اليومي':'انشال من برنامجك');document.querySelectorAll(`.mgp[data-mgp="${D.mgp}"]`).forEach(x=>{x.classList.toggle('on',i<0);x.setAttribute('aria-pressed',i<0);x.innerHTML=`<i class="ph-bold ph-${i<0?'check':'plus'}"></i>`});const p=$('#mgpl');if(p)same(()=>{p.innerHTML=mgPlan()});return}
 if(D.mgck){buzz();mfMark(D.mgck);const p=$('#mgpl');if(p)p.innerHTML=mgPlan();return}
 if(D.mgpd){const f=t=>Object.keys(MGE).find(k=>MGE[k][0]===t);mfS().plan=['دعاء الصباح','دعاء العهد','زيارة عاشوراء'].map(f).filter(Boolean);save();$('#mgpl').innerHTML=mgPlan();return}
 if(D.mgfin&&mfCur){const on=mfMark(mfCur.k||mfCur.i,undefined);b.classList.toggle('on',on);b.querySelector('span').textContent=on?'أتممتها اليوم':'أتممتها';return}
 if(D.mgts){const t=$('#mgts');t.hidden=!t.hidden;b.classList.toggle('on',!t.hidden);if(!t.hidden)tsDraw();return}
 if(D.mgas){asSet((asV+1)%4);return}
 if(D.ts){if(D.ts==='t')tsTap();else if(D.ts==='r'){tsN=0;if(tsZ>0)tsZ=0;tsDraw()}else if(D.ts==='g'){tsG=(tsG+1)%TSG.length;tsN=0;tsDraw()}else if(D.ts==='z'){tsZ=tsZ<0?0:-1;tsN=0;tsDraw()}else{$('#mgts').hidden=true;const x=$('[data-mgts]');if(x)x.classList.remove('on')}}});
let mfHY=0;const mgMoD=()=>{const e=$('#mgmo');if(!e)return;const x=($('#mgms')||{}).scrollLeft;e.innerHTML=mgMonth();const m=$('#mgms');if(m){if(x!=null)m.scrollLeft=x;const o=m.querySelector('.on');if(o)o.scrollIntoView({inline:'center',block:'nearest'})}};
function mafatih(){
 if(!MFI||!MFG){Promise.all([mfIndex(),mfGuide()]).then(()=>{if(tab==='mafatih')render()}).catch(()=>{const v=$('#mfload');if(v)v.innerHTML='<b>تعذّر فتح مفاتيح الجنان</b><span>تأكد من الإنترنت للمرة الأولى، بعدها يشتغل بدون نت.</span><button class="btn" data-mfhome="1">إعادة المحاولة</button>'});
  return mgTop('المكتبة الإسلامية','data-act="nhome"')+`<section class="mgh ${mfSky()}">${mfScene(null)}<div class="mght"><h1>مفاتيح الجنان</h1></div></section><div class="lstate" id="mfload"><span class="spin">◌</span><b>جارٍ تجهيز الأبواب…</b></div>`}
 const M=mfS(),top=mgTop('الكتاب بترتيبه','data-mfback="1"');
 if(mfPart){const p=MFI.parts.find(x=>x.id===mfPart);if(!p){mfPart=0;return mafatih()}const [lb,ds]=mfSplit(p.t);const nIt=p.ch.reduce((a,c)=>a+c.it.length,0);
  return top+`<section class="mfphd"><div class="mforn"></div><small>${esc(p.g)}${lb&&lb!==ds?'، '+esc(lb):''}</small><h1>${esc(ds)}</h1><div class="mfpst"><span><i class="ph-duotone ph-list-numbers"></i>${ar(p.ch.length)} فصول</span><span><i class="ph-duotone ph-article"></i>${ar(nIt)} عنواناً</span></div></section>
  <nav class="chips mfjump">${p.ch.map((c,ci)=>{const [l,d]=mfSplit(c.t);return `<button class="chip" data-mfch="${ci}">${esc(l||d.slice(0,22))}</button>`}).join('')}</nav>
  ${p.ch.map((c,ci)=>{const [l,d]=mfSplit(c.t);return `<section class="mfch" id="mfch${ci}"><header>${l?`<span class="mfcl">${esc(l)}</span>`:''}<h3>${esc(d)}</h3></header><div class="mfitems">${c.it.map(mfRow).join('')}</div></section>`}).join('')}`}
 return mfSec?mgSecP():mgHome()}
function mfHook(){if(tab!=='mafatih'||!MFI)return;const mo=$('#mgms');if(mo){const o=mo.querySelector('.on');if(o)mo.scrollLeft+=o.getBoundingClientRect().left-mo.getBoundingClientRect().left-(mo.clientWidth-o.offsetWidth)/2}if(mfPart||mfSec)return;const qi=$('#mfq');if(!qi)return;
 qi.oninput=()=>{mfQ=qi.value;const x=document.querySelector('[data-mfqx]');if(x)x.hidden=!mfQ;clearTimeout(mfQT);mfQT=setTimeout(()=>mfSearch(mfQ),280)};
 qi.onkeydown=e=>{if(e.key==='Enter'){clearTimeout(mfQT);mfSearch(mfQ);qi.blur()}};if(mfQ)mfSearch(mfQ)}
const mfRe=q=>{const D='[\\u064B-\\u0652\\u0670\\u0640\\u200c\\u200f]*';const map={'ا':'[اأإآٱ]','ه':'[هة]','ي':'[يىئ]','و':'[وؤ]',' ':'\\s+'};
 const n=mfN(q).trim();if(!n)return null;return new RegExp([...n].map(c=>(map[c]||c.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'))+(c===' '?'':D)).join(''),'g')};
async function mfSearch(q){const box=$('#mfres'),body=$('#mfbody');if(!box)return;const my=++mfSeq;const n=mfN(q).trim();
 if(!n){box.innerHTML='';if(body)body.hidden=false;return}if(body)body.hidden=true;
 const I=await mfIndex();const re=mfRe(q);const tHits=Object.values(I.it).filter(x=>mfN(x.t).includes(n)).slice(0,30);await mfGuide().catch(()=>null);const gk=MFG?Object.keys(MGE).filter(k=>mfN(MGE[k][0]).includes(n)):[],gs=new Set(),gH=gk.filter(k=>{const t=MGE[k][0];if(gs.has(t))return false;gs.add(t);return true}).slice(0,20);if(my!==mfSeq)return;const fHits=I.fam.filter(f=>mfN(f.t).includes(n)&&!(MFG&&mgFam(f)));
 const head=`${gH.length?`<h3 class="mfrh">الأدعية والأعمال</h3><div class="mgls">${gH.map(k=>mgRow(MGE[k])).join('')}</div>`:''}${fHits.length||tHits.length?`<h3 class="mfrh">فصول الكتاب</h3><div class="mfitems">${fHits.map(f=>mfRow({...I.it[f.i],t:f.t,k:f.k}).replace(`data-mfopen="${f.i}"`,`data-mfopen="${f.i}" data-mfj="${f.j}"`)).join('')}${tHits.map(mfRow).join('')}</div>`:''}`;
 if(n.length<3){box.innerHTML=head||'<div class="mfempty">اكتب كلمتين أو أكثر للبحث داخل النصوص</div>';return}
 box.innerHTML=head+`<h3 class="mfrh">في النصوص</h3><div class="mfempty" id="mfsp"><span class="spin">◌</span> جارٍ البحث في الكتاب…</div>`;
 try{await mfLoadAll((a,b)=>{const s=$('#mfsp');if(s&&my===mfSeq)s.innerHTML=`<span class="spin">◌</span> جارٍ البحث في الكتاب… ${ar(Math.round(a/b*100))}٪`})}catch(e){const s=$('#mfsp');if(s)s.textContent='تعذّر تحميل النصوص، تأكد من الإنترنت.';return}
 if(my!==mfSeq)return;const out=[];let total=0;
 for(const id of I.seq){const x=I.it[id],ps=MFP[x.p][id];if(!ps)continue;for(let j=0;j<ps.length;j++){const t=ps[j][1];re.lastIndex=0;const m=re.exec(t);if(!m)continue;total++;
   if(out.length<80){const a=Math.max(0,m.index-60),b=Math.min(t.length,m.index+m[0].length+90);out.push({x,j,s:(a?'…':'')+esc(t.slice(a,m.index))+'<mark>'+esc(m[0])+'</mark>'+esc(t.slice(m.index+m[0].length,b))+(b<t.length?'…':''),d:ps[j][0]==='d'})}}}
 const s=$('#mfsp');if(!s)return;
 s.outerHTML=out.length?`<p class="mut mfcount">${ar(total)} موضعاً${total>out.length?` · أول ${ar(out.length)}`:''}</p><div class="mfhits">${out.map(h=>`<button data-mfopen="${h.x.i}" data-mfj="${h.j}" data-mfhl="${esc(q)}"><small>${mgI(h.x.k)}${esc(mfLabel(h.x))}</small><p class="${h.d?'d':''}">${h.s}</p></button>`).join('')}</div>`:'<div class="mfempty">ما لكينا هالعبارة بنصوص الكتاب</div>'}
/* القارئ */
let mfCur=null,mfST=0;
/* الاستماع للأدعية: تسجيل المستخدم المحفوظ بجهازه (يعمل بدون نت) + روابط بحث يوتيوب بأصوات القرّاء المشهورين (التسجيلات محفوظة الحقوق فلا تُشغَّل من خوادم أخرى داخل التطبيق) */
const MF_RC=['باسم الكربلائي','أباذر الحلواجي','علي فاني','مهدي سماواتي','محمد الحجيرات','ميثم التمار','حسين الأكرف','علي حمادي'];
/* ===== جلسة صوت وحدة لكل التطبيق (القرآن، الأدعية، الكتب المسموعة): غلاف وأزرار شاشة القفل، والرجوع بعد المكالمة ===== */
const MS=('mediaSession' in navigator)?navigator.mediaSession:null,ASN=navigator.audioSession||null;
let MSA=null,hidAt=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)hidAt=Date.now()});
const isReal=a=>{const u=a&&a.getAttribute('src')||'';return !!u&&!u.startsWith('data:')};
const msArt=u=>{const src=new URL(u||'/icons/icon-512.png',location.href).href;return [{src,sizes:'512x512',type:/\.png/.test(src)?'image/png':'image/jpeg'}]};
const msSeek=(a,t)=>{try{const d=isFinite(a.duration)?a.duration:1e9;a.currentTime=Math.max(0,Math.min(d-.5,t))}catch(e){}msPos(a)};
function msPos(a){if(!MS||MSA!==a||!isReal(a))return;try{if(MS.setPositionState&&isFinite(a.duration)&&a.duration>0)MS.setPositionState({duration:a.duration,position:Math.max(0,Math.min(a.duration,a.currentTime)),playbackRate:a.playbackRate||1})}catch(e){}}
function msState(a){if(MSA===a)kaSync();if(!MS||MSA!==a)return;try{MS.playbackState=a.paused&&!a.ended&&!(a._sw&&qWantPlay)?'paused':'playing'}catch(e){}msPos(a)}
/* نَفَس الجلسة: مسار ساكت يدور طول ما التلاوة شغّالة. الآيفون يجمّد التطبيق إذا سكت الصوت وهو بالخلفية،
   وتبديل ملف السورة سكتة قصيرة تكفي حتى يسد الجلسة؛ ويّا هذا المسار الجلسة ما تنقطع بين السور */
let KA=null,kaBad=0;
function kaEl(){if(KA)return KA;const n=8000*30,b=new Uint8Array(44+n).fill(128),v=new DataView(b.buffer),w=(o,t)=>{for(let i=0;i<4;i++)b[o+i]=t.charCodeAt(i)};
 w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);
 KA=document.createElement('audio');KA.id='kaudio';KA.loop=true;KA.preload='auto';KA.setAttribute('playsinline','');KA._u=URL.createObjectURL(new Blob([b],{type:'audio/wav'}));KA.src=KA._u;document.body.appendChild(KA);
 /* نبضة تشتغل حتى والشاشة مقفولة: توقف المسار إذا ما إله داعي، وتكمّل للسورة الجاية إذا علگت */
 KA.addEventListener('timeupdate',()=>{if(!kaNeed()){if(!kaBad)kaBad=Date.now();else if(Date.now()-kaBad>(MSA&&MSA.id!=='qaudio'?700:2500))kaStop();return}kaBad=0;const a=$('#qaudio');if(a&&MSA===a&&qWantPlay&&a.ended&&a._gn!==a.dataset.k)qGoNext(a)});
 KA.addEventListener('pause',()=>{aLog('ka-pause');const a=MSA;setTimeout(()=>msKick(a),200);setTimeout(()=>msKick(a),1500)});return KA}
/* المسار الساكت يشتغل بس باللحظات الحرجة: قبل نهاية السورة، وقت التبديل، ووقت ضعف النت.
   إذا بقى دايم، الآيفون يحتار بين صوتين ويعرض المشغّل «متوقف» والتلاوة شغّالة */
const kaNeed=()=>{const a=MSA;if(!a||a._int||a._up||(ASN&&ASN.state==='interrupted'))return false;const left=isFinite(a.duration)?a.duration-a.currentTime:1e9;
 if(a.id==='qaudio')return qWantPlay&&(!isReal(a)||!!a._sw||!!qRW||a.ended||(!a.paused&&(a.readyState<3||(left<25&&qPC()<114))));
 return !!a._more&&(a.ended||(!a.paused&&(left<20||a.readyState<3)))};
/* المحاضرات والكتب المسموعة: المسار الساكت ما يكفي يتوقف، لازم ينشال مصدره. إذا بقى متوقف الآيفون يعتبره هو المشغّل ويعرض «متوقف» */
function kaStop(){if(!KA)return;KA.pause();if(!MSA||MSA.id==='qaudio')return;if(KA.getAttribute('src')){KA.removeAttribute('src');try{KA.load()}catch(e){}}const a=MSA;[150,900,2500].forEach(t=>setTimeout(()=>msLive(a),t))}
/* نعيد إعلان المشغّل: البيانات والغلاف، وبعدها الحالة والوقت بخطوتين منفصلات حتى النظام ما يدمجهن */
function msLive(a){if(!MS||!a||MSA!==a||a.paused||!isReal(a))return;try{const o=a._mo;if(o)MS.metadata=new MediaMetadata({title:o.title,artist:o.artist||'',album:o.album||'مداد',artwork:msArt(o.art)});MS.playbackState='none'}catch(e){}setTimeout(()=>{if(MSA!==a||a.paused)return;try{MS.playbackState='playing'}catch(e){}msPos(a)},60)}
/* نأكد حالة المشغّل للآيفون: تبديل سريع يجبره يعيد رسم الزر والوقت */
function msKick(a){if(!MS||!a||MSA!==a||a.paused||!isReal(a))return;try{MS.playbackState='paused';MS.playbackState='playing'}catch(e){}msPos(a)}
document.addEventListener('visibilitychange',()=>{const a=MSA;if(!a||a.paused)return;[250,1500].forEach(t=>setTimeout(()=>a.id==='qaudio'?msKick(a):msLive(a),t))});
/* لازم تنّادى من ضغطة المستخدم أول مرة حتى الآيفون يسمح */
function kaOn(){try{const k=kaEl();kaBad=0;if(!k.getAttribute('src'))k.src=k._u;if(k.paused)k.play().catch(e=>aLog('ka-no '+e.name))}catch(e){}}
function kaSync(){if(kaNeed())kaOn();else if(KA&&!KA.paused&&MSA&&MSA.paused&&!MSA.ended)kaStop()}
/* سجل صغير لأحداث الصوت حتى نعرف وين توقف بالآيفون */
const ALOG=(()=>{try{return JSON.parse(localStorage.getItem('aLog')||'[]')}catch(e){return[]}})();
function aLog(t){const a=MSA||$('#qaudio');ALOG.push(new Date().toTimeString().slice(0,8)+(document.hidden?' H ':' V ')+t+(a?` ${a.dataset.k||'-'} ${a.currentTime.toFixed(1)}/${isFinite(a.duration)?a.duration.toFixed(1):'?'}${a.paused?' P':''}${a.error?' E'+a.error.code:''}`:'')+(ASN?' '+ASN.state:''));if(ALOG.length>120)ALOG.splice(0,ALOG.length-120);try{localStorage.setItem('aLog',JSON.stringify(ALOG))}catch(e){}}
document.addEventListener('visibilitychange',()=>{const a=$('#qaudio');if(a&&isReal(a)&&(qWantPlay||!a.paused))aLog('vis')});
/* o: title, artist, album, art, play, pause, prev, next */
function msOn(a,o){MSA=a;
 /* نوع «تشغيل» يخلي الصوت يكمل والشاشة مقفولة وحتى لو زر الصامت شغّال */
 try{if(ASN&&ASN.type!=='playback')ASN.type='playback'}catch(e){}
 if(!a._ms){a._ms=1;['playing','seeked','ratechange','durationchange'].forEach(v=>a.addEventListener(v,()=>msState(a)));
  a.addEventListener('play',()=>{a._int=0;a._up=0});
  a.addEventListener('pause',()=>{if(a.ended)return;if(ASN&&ASN.state==='interrupted'&&!a._up)a._int=Date.now();msState(a)});
  /* نبضة كل كم ثانية تثبّت «يشتغل» والوقت بشاشة القفل */
  if(a.id!=='qaudio')a.addEventListener('timeupdate',()=>{if(MSA!==a||a.paused||Date.now()-(a._mk||0)<5000)return;a._mk=Date.now();msState(a)})}
 a._mo=o;
 if(!MS)return;try{MS.metadata=new MediaMetadata({title:o.title,artist:o.artist||'',album:o.album||'مداد',artwork:msArt(o.art)})}catch(e){}
 const H=(k,f)=>{try{MS.setActionHandler(k,f||null)}catch(e){}};
 H('play',()=>{a._up=0;o.play?o.play():a.play().catch(()=>{})});H('pause',()=>{a._up=1;a._int=0;o.pause?o.pause():a.pause();msState(a)});
 H('seekbackward',d=>msSeek(a,a.currentTime-((d&&d.seekOffset)||10)));H('seekforward',d=>msSeek(a,a.currentTime+((d&&d.seekOffset)||10)));
 H('seekto',d=>{if(d&&d.seekTime!=null)msSeek(a,d.seekTime)});H('previoustrack',o.prev);H('nexttrack',o.next);msState(a)}
function msOff(a){if(a&&MSA!==a)return;MSA=null;if(KA)KA.pause();if(!MS)return;try{MS.metadata=null;MS.playbackState='none'}catch(e){}['play','pause','seekbackward','seekforward','seekto','previoustrack','nexttrack'].forEach(k=>{try{MS.setActionHandler(k,null)}catch(e){}})}
/* مكالمة أو سيري أو منبّه: نرجع نكمل من نفس المكان لما تخلص، بس إذا جان يشتغل وما وقفته أنت */
function msBack(){const a=MSA;if(!a||!a._int||!a.paused||(ASN&&ASN.state==='interrupted'))return;if(Date.now()-a._int>20*6e4){a._int=0;return}
 setTimeout(()=>{if(MSA!==a||!a._int||!a.paused)return;if(a.id==='qaudio'){if(qWantPlay)qResume(a)}else a.play().then(()=>{a._int=0}).catch(()=>{})},350)}
if(ASN&&ASN.addEventListener)ASN.addEventListener('statechange',()=>{aLog('sess');const a=MSA;if(ASN.state==='interrupted'){if(a&&!a._up&&!a.ended&&(!a.paused||Date.now()-(a._pt||0)<1500))a._int=Date.now()}else msBack()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)msBack()});
let mfAU=null;
/* ربط أدعية المفاتيح بصفحات Duas.org (الموقع يسمح بالاستخدام مع ذكر المصدر) */
const MF_DO=[[/كميل/,'kumayl'],[/الصباح/,'sabah'],[/عاشوراء/,'ashura'],[/الندب/,'nudb'],[/التوسل/,'tawas'],[/السمات/,'sima'],[/الافتتاح/,'iftit'],[/ابي حمز/,'hamza'],[/العهد/,'ahad'],[/الجوشن الكبير/,'jawshan kabir'],[/الجوشن الصغير/,'jawshan saghir'],[/الجامعه الكبير/,'jamia'],[/وارث/,'warith'],[/عرفه/,'arafa'],[/مكارم الاخلاق/,'makarim'],[/المشلول/,'mashl'],[/امين الله/,'ameenallah'],[/ال يس|ال ياسين/,'yasin'],[/يستشير/,'yastash'],[/المجير/,'mujeer'],[/العديله/,'adeel'],[/الحزين/,'hazeen'],[/الندبه/,'nudb'],[/زياره الناحيه/,'nahiya'],[/الاحد/,'ahad'],[/الفرج/,'faraj'],[/الكساء/,'kisa']];
const mfDoQ=t=>{const n=mfN(mfClean(t)).replace(/[ًٌٍَُِّْ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه');for(const [re,q] of MF_DO)if(re.test(n))return q;return ''};
const MFDO={};
async function mfDoGet(t){const q=mfDoQ(t);if(!q)return null;if(MFDO[q])return MFDO[q];const k='mfdo:'+q;let j=await IDB.get(k).catch(()=>null);
 if(!j){try{j=await getJSON('/api/duasorg?q='+encodeURIComponent(q),20000);if(j&&j.ok)IDB.set(k,j).catch(()=>{})}catch(e){j=null}}return MFDO[q]=j}
const mfDoLab=a=>{let l=(a.l||'').trim();if(!l||/^(audio|mp3|mp3 audio|recitation)$/i.test(l)||/^(dua|ziyar|hadith|hadis)/i.test(l)&&l.length<24&&!/ by /i.test(l)){try{l=decodeURIComponent(a.u.split('/').pop()).replace(/\.[^.]+$/,'').replace(/[_+]/g,' ')}catch(e){l='تلاوة'}}return l.slice(0,48)};
function mfAudSession(a,t,n){mfDock(a,t,n);if(!a)return;a.onplay=()=>msOn(a,{title:t,artist:n||'مفاتيح الجنان',album:'مفاتيح الجنان',art:'/icons/art/dua.jpg'})}
async function mfAudPaint(){const box=$('#mfaud');if(!box||!mfCur)return;box.dataset.i=String(mfCur.i);const i=mfCur.i,t=mfClean(mfCur.x.t);const own=await IDB.get('mfa:'+i).catch(()=>null);
 if(mfAU){URL.revokeObjectURL(mfAU);mfAU=null}if(own&&own.blob)mfAU=URL.createObjectURL(own.blob);
 box.innerHTML=`<h4><i class="ph-duotone ph-headphones"></i>استمع: ${esc(t.slice(0,40))}</h4>${own&&own.blob?`<audio controls preload="metadata" src="${mfAU}"></audio><div class="row"><span><i class="ph-duotone ph-check-circle"></i>محفوظة بجهازك: ${esc((own.n||'تلاوة').slice(0,34))}</span><button data-mfadel="1"><i class="ph-bold ph-trash"></i>حذف</button></div>`:''}<div id="mfdo"></div>`;mfAudSession(box.querySelector('audio'),t,own&&own.n);mfDoPaint(i,t)}
/* يجمع عناوين الصفحة: عنوان الدعاء + الأقسام الفرعية بداخلها (مثل «زيارة وارث» ضمن فصل آداب الزيارة) */
async function mfDoPaint(i,t){const el=$('#mfdo');if(!el)return;const I=await mfIndex().catch(()=>null);
 const tl=[t,...((I&&I.fam)||[]).filter(f=>f.i===i).map(f=>f.t)];const seen=new Set(),G=[];for(const x of tl){const q=mfDoQ(x);if(q&&!seen.has(q)){seen.add(q);G.push({t:x,q})}}
 if(!G.length){if(!document.querySelector('#mfaud audio'))el.innerHTML='<small>ما متوفر صوت لهذا الدعاء حالياً.</small>';return}
 el.innerHTML='<small><span class="spin">◌</span> جارٍ جلب التلاوات من Duas.org…</small>';const R=await Promise.all(G.map(g=>mfDoGet(g.t)));const el2=$('#mfdo');if(!el2||!mfCur||mfCur.i!==i)return;
 const A=[];let html='';G.forEach((g,k)=>{const j=R[k],L=(j&&j.audios)||[];if(!L.length)return;html+=`<small>${G.length>1||mfDoQ(t)!==g.q?`<b>${esc(mfClean(g.t))}</b> · `:''}تلاوات من <a href="${esc(j.page||'https://www.duas.org')}" target="_blank" rel="noopener">Duas.org</a> (${esc(j.title||'')}):</small><div class="rcs">${L.map(a=>{const n=A.push(a)-1;return `<a href="#" data-mfdop="${n}"><i class="ph-fill ph-play-circle"></i>${esc(mfDoLab(a))}</a>`}).join('')}</div>`});
 if(!A.length){el2.innerHTML=R.some(Boolean)?'<small>ما لگيت تلاوات لهذا الدعاء بـDuas.org.</small>':'<small>تعذّر الاتصال بـDuas.org، تأكد من الإنترنت.</small>';return}
 el2.innerHTML=`<audio id="mfdoa" controls preload="none"></audio>${html}<div class="row"><button data-mfdosave="1" disabled id="mfdosv"><i class="ph-bold ph-download-simple"></i>احفظ التلاوة الحالية بجهازي</button></div><small>المصدر: Duas.org — الموقع يسمح بالاستخدام مع ذكر المصدر.</small>`;
 el2._A=A;el2._t=G.map(g=>mfClean(g.t)).join('، ')}
document.addEventListener('click',async e=>{const p=e.target.closest('[data-mfdop],[data-mfdosave]');if(!p)return;e.preventDefault();const el=$('#mfdo'),au=$('#mfdoa');if(!el||!au||!el._A)return;
 if(p.dataset.mfdop!=null){const a=el._A[+p.dataset.mfdop];el.querySelectorAll('[data-mfdop]').forEach(x=>x.classList.toggle('on',x===p));au.src=a.u;au.dataset.n=p.dataset.mfdop;const own=document.querySelector('#mfaud audio:not(#mfdoa)');if(own)own.pause();kaOn();au.play().catch(()=>{});mfAudSession(au,el._t,mfDoLab(a)+' · Duas.org');const sv=$('#mfdosv');if(sv)sv.disabled=false;return}
 if(p.dataset.mfdosave){if(au.dataset.n==null||!mfCur)return;const a=el._A[+au.dataset.n],i=mfCur.i;p.disabled=true;p.innerHTML='<span class="spin">◌</span> جارٍ الحفظ…';
  try{const blob=await fetchProg(a.u,(g,tt)=>{p.innerHTML=`<span class="spin">◌</span> ${tt?ar(Math.round(g/tt*100))+'٪':fmtSize(g)}`});await IDB.set('mfa:'+i,{blob,n:mfDoLab(a)+' · Duas.org',at:Date.now()});toast('انحفظت التلاوة بجهازك ✓ تشتغل بدون نت');p.innerHTML='<i class="ph-duotone ph-check-circle"></i>محفوظة بجهازك'}catch(err){toast('تعذّر حفظ التلاوة');p.disabled=false;p.innerHTML='<i class="ph-bold ph-download-simple"></i>احفظ التلاوة الحالية بجهازي'}}});
/* استيراد عدة ملفات صوتية مرة وحدة: كل ملف ينربط بالدعاء اللي اسمه أطول تطابق مع اسم الملف */
function mfAudBulk(){const inp=document.createElement('input');inp.type='file';inp.multiple=true;inp.accept='audio/*,.mp3,.m4a,.aac,.wav,.ogg';
 inp.onchange=async()=>{const fs=[...(inp.files||[])];if(!fs.length)return;const I=await mfIndex().catch(()=>null);if(!I){toast('تعذّر قراءة فهرس الكتاب');return}
  const strip=t=>mfN(mfClean(t)).replace(/[^\u0621-\u064A ]/g,' ').replace(/\s+/g,' ').trim();
  const STOP=/^(دعاء|الدعاء|زياره|زيارة|الزياره|مناجاه|بن|ابن|ابي|رض|عليه|السلام|ع|في|من|الى|على|يوم|ليله)$/;
  const cands=Object.values(I.it).map(x=>{const n=strip(x.t);return{i:x.i,k:x.k,n,w:n.split(' ').filter(z=>z.length>2&&!STOP.test(z))}}).filter(x=>x.w.length);let ok=0;const miss=[];
  for(const f of fs){const fn=strip(f.name.replace(/\.[^.]+$/,'').replace(/[_-]+/g,' '));const fw=new Set(fn.split(' '));const kd=/دعاء/.test(fn)?'dua':/زيار/.test(fn)?'ziyara':'';let best=null,bs=0;
   for(const c of cands){if(!fw.has(c.w[0]))continue;const hit=c.w.filter(z=>fw.has(z)).length;const sc=hit*10+hit/c.w.length*5+(kd&&c.k&&c.k.startsWith(kd.slice(0,3))?3:0)-c.n.length/200;if(sc>bs){bs=sc;best=c}}
   if(!best){miss.push(f.name);continue}try{await IDB.set('mfa:'+best.i,{blob:f,n:f.name.replace(/\.[^.]+$/,''),at:Date.now()});ok++}catch(e){miss.push(f.name)}}
  toast(`انربط ${ar(ok)} تسجيل${miss.length?` · ما عرفت ${ar(miss.length)}`:''} ✓`);if(miss.length)setTimeout(()=>alert('هذي الملفات ما عرفت دعاءها، سمّها باسم الدعاء (مثل: دعاء كميل) أو أضفها من صفحة الدعاء:\n\n'+miss.slice(0,20).join('\n')),400);
  if(mfCur)mfAudPaint()};inp.click()}
function mfAudPick(){const i=mfCur&&mfCur.i;if(i==null)return;const inp=document.createElement('input');inp.type='file';inp.accept='audio/*,.mp3,.m4a,.aac,.wav,.ogg';
 inp.onchange=async()=>{const f=inp.files&&inp.files[0];if(!f)return;if(f.size>300*1048576){toast('الملف كبير جداً');return}try{await IDB.set('mfa:'+i,{blob:f,n:f.name.replace(/\.[^.]+$/,''),at:Date.now()});toast('انحفظ التسجيل ✓');if(mfCur&&mfCur.i===i)mfAudPaint()}catch(e){toast('تعذّر حفظ التسجيل')}};inp.click()}
document.addEventListener('click',e=>{const t=e.target.closest('[data-mfaud],[data-mfaup],[data-mfadel],[data-mfabulk]');if(!t)return;
 if(t.dataset.mfaud){const b=$('#mfaud');if(!b)return;b.hidden=!b.hidden;t.classList.toggle('on',!b.hidden);/* الإخفاء ما يوقف الصوت؛ وإعادة الفتح ما تعيد بناء اللوحة حتى يستمر التشغيل */if(!b.hidden&&mfCur&&b.dataset.i!==String(mfCur.i))mfAudPaint();return}
 if(t.dataset.mfaup){mfAudPick();return}
 if(t.dataset.mfabulk){mfAudBulk();return}
 if(t.dataset.mfadel){if(!confirm('تحذف التسجيل من جهازك؟'))return;IDB.del('mfa:'+mfCur.i).then(mfAudPaint);return}});
async function mfRead(i,j,hl,gk){const I=await mfIndex().catch(()=>null);await mfGuide().catch(()=>null);const G=gk&&MGE[gk]||null;asSet(0);if(!I||!I.it[i]){toast('تعذّر الفتح');return}const x=G?{...I.it[i],t:G[0],k:G[1],g:1}:I.it[i];
 try{closeSheet()}catch(e){}
 R={id:'mf',mf:true,b:{t:'مفاتيح الجنان',a:'',kind:'mf'},parts:[],pages:null};const rd=$('#reader');rd.classList.add('fr','on');applyR();rStart=Date.now();
 $('#rtitle').textContent=G?G[0]:mfLabel(x);$('#rext').href='https://ar.wikishia.net/view/'+encodeURIComponent('مفاتيح_الجنان');
 $('#frame').innerHTML='<div class="mfv" id="mfv"><div class="lstate"><span class="spin">◌</span><b>جارٍ الفتح…</b></div></div>';
 let d;try{d=await mfPartData(x.p)}catch(e){$('#mfv').innerHTML=`<div class="lstate"><b>تعذّر الفتح</b><span>تأكد من الإنترنت للمرة الأولى، أو احفظ الكتاب بالجهاز.</span><button class="btn" data-mfopen="${i}">إعادة المحاولة</button></div>`;return}
 if(!R||!R.mf)return;mfCur={i,x,k:G?gk:null};let ps;if(G){ps=[];const a=I.seq.indexOf(G[2]),z=I.seq.indexOf(G[4]);for(let q=a;q<=z;q++){const id=I.seq[q],L=((await mfPartData(I.it[id].p))[id]||[]).slice(q===a?G[3]:0,q===z?G[5]:undefined);if(q>a)ps.push(['h',mfClean(I.it[id].t)]);ps.push(...L)}if(!R||!R.mf||mfCur.k!==gk)return}else ps=d[i]||[];const FN=[];const M=mfS();const p=I.parts.find(q=>q.id===x.p),ch=p.ch[x.ci];const k=MFK[x.k]||MFK.txt;
 const re=hl?mfRe(hl):null;const fmt=t=>{let h=esc(t);if(re)h=h.replace(re,m=>`<mark>${m}</mark>`);return h};
 let body='',grp=false;
 ps.forEach(([ty,t0],n)=>{if(mfJunk(t0))return;if(ty==='n'&&!re&&mfNote(t0)){FN.push(t0);return}const t=mfTidy(t0);if(ty==='h'){if(grp){body+='</div>';grp=false}body+=`<h2 class="mfh2" data-j="${n}">${fmt(t)}</h2>`;return}if(ty==='d'){if(!grp){body+='<div class="mfdua">';grp=true}body+=`<p data-j="${n}">${fmt(t)}</p>`;return}
  if(grp){body+='</div>';grp=false}
  if(ty==='s')body+=`<p class="mfsu" data-j="${n}">${fmt(t).replace(/\((\d{1,3})\)/g,(m,a)=>`<span class="mfa">${ar(+a)}</span>`)}</p>`;
  else body+=`<p class="mfn" data-j="${n}">${fmt(t)}</p>`});
 if(grp)body+='</div>';
 const si=I.seq.indexOf(i),prev=I.it[I.seq[si-1]],next=I.it[I.seq[si+1]];const fav=M.fav.some(f=>G?f.k===gk:f.i===i&&!f.k);const gn=G?MGN[gk]:null,nv=(k,l,c)=>k?`<button data-mge="${k}"><small>${l}</small><b>${esc(MGE[k][0])}</b><i class="ph-bold ph-caret-${c}"></i></button>`:'<span></span>';
 const [pl]=mfSplit(p.t),[cl,cd]=mfSplit(ch.t);
 $('#mfv').innerHTML=`<div class="mfbar"><span class="mimm"><button data-act="rclose" aria-label="رجوع"><i class="ph-bold ph-arrow-right"></i></button><button data-act="fs" aria-label="خروج من ملء الشاشة"><i class="ph-bold ph-arrows-in"></i></button></span><button data-mffs="-1" aria-label="تصغير الخط"><i class="ph-bold ph-text-aa"></i><small>−</small></button><button data-mffs="1" aria-label="تكبير الخط"><i class="ph-bold ph-text-aa"></i><small>+</small></button><button data-mffont="1" aria-label="نوع الخط"><i class="ph-duotone ph-text-t"></i><span id="mffn">${M.font==='Amiri'?'أميري':M.font==='Noto Naskh Arabic'?'نسخ':'كالم'}</span></button><span class="sp"></span><button data-mfaud="1" aria-label="استمع للدعاء"><i class="ph-duotone ph-headphones"></i></button><button data-mffind="1" aria-label="بحث بالصفحة"><i class="ph-bold ph-magnifying-glass"></i></button><button data-mffav="1" class="${fav?'on':''}" aria-label="حفظ"><i class="ph-${fav?'fill':'duotone'} ph-bookmark-simple"></i></button><button data-mfcopy="1" aria-label="نسخ"><i class="ph-duotone ph-copy"></i></button></div>
 <div class="mffind" id="mffind" hidden><i class="ph-duotone ph-magnifying-glass"></i><input id="mffq" type="search" enterkeyhint="search" autocomplete="off" placeholder="ابحث بهذه الصفحة…"><span id="mffc"></span><button data-mffn="1" aria-label="السابق"><i class="ph-bold ph-caret-up"></i></button><button data-mffn="-1" aria-label="التالي"><i class="ph-bold ph-caret-down"></i></button><button data-mffx="1" aria-label="إغلاق"><i class="ph-bold ph-x"></i></button></div><div class="mfaud" id="mfaud" hidden></div><div class="mfprog"><b id="mfpb"></b></div>
 <div class="mfwrap" style="--mfs:${M.fs}px;--mff:'${M.font}'">
 <header class="mfhead"><span class="mfchip mfk-${x.k}">${mgI(x.k)}${k[0]}</span><h1>${esc(mfClean(x.t))}</h1><p>${G?esc(gn.c)+(G[7]?'<br>'+esc(G[7]):''):`${esc(pl||p.g)} · ${esc(cl||cd.slice(0,40))}`}</p><div class="mfsep"><i></i><i class="ph-fill ph-star-four"></i><i></i></div></header>
 <article class="mfart">${body||'<p class="mfn">لا يوجد نص.</p>'}</article>${FN.length?`<details class="mffn"><summary>هوامش الطبعة، ${ar(FN.length)}</summary>${FN.map(t=>`<p>${esc(mfTidy(t))}</p>`).join('')}</details>`:''}${G?`<button class="mgfull" data-mfopen="${i}">اقرأ الفصل كاملاً بالكتاب</button>`:''}
 <div class="mfsep end"><i></i><i class="ph-fill ph-star-four"></i><i></i></div>
 <nav class="mfnav">${G?nv(gn.n,'التالي','left')+nv(gn.p,'السابق','right'):next?`<button data-mfopen="${next.i}"><small>التالي</small><b>${esc(mfLabel(next))}</b><i class="ph-bold ph-caret-left"></i></button>`:'<span></span>'}${G?'':prev?`<button data-mfopen="${prev.i}"><i class="ph-bold ph-caret-right"></i><small>السابق</small><b>${esc(mfLabel(prev))}</b></button>`:'<span></span>'}</nav></div><div class="mgts" id="mgts" hidden></div><div class="mgdk"><button data-mgts="1">${mgI('tsb')}<span>مسبحة</span></button><button data-mgas="1"><i class="ph-bold ph-caret-down"></i><span>تمرير هادئ</span></button><button data-mgfin="1" class="${mfDn().includes(G?gk:i)?'on':''}"><i class="ph-duotone ph-check-circle"></i><span>${mfDn().includes(G?gk:i)?'أتممتها اليوم':'أتممتها'}</span></button></div>`;
 const v=$('#mfv');v.scrollTop=0;
 if(j>0||hl){const el=v.querySelector(`[data-j="${j||0}"]`);if(el){requestAnimationFrame(()=>{v.scrollTop+=el.getBoundingClientRect().top-v.getBoundingClientRect().top-v.querySelector('.mfbar').offsetHeight-14;el.classList.add('mfhit');setTimeout(()=>el.classList.remove('mfhit'),2200)})}}
 let dy=v.scrollTop;v.onscroll=()=>{const dk=v.querySelector('.mgdk'),y=v.scrollTop;if(dk&&Math.abs(y-dy)>10){dk.classList.toggle('hid',y>dy&&!asV&&$('#mgts').hidden&&y+v.clientHeight<v.scrollHeight-120);dy=y}const pb=$('#mfpb');if(pb)pb.style.transform=`scaleX(${Math.min(1,v.scrollTop/Math.max(1,v.scrollHeight-v.clientHeight))})`;clearTimeout(mfST);mfST=setTimeout(mfSavePos,350)};
 M.last={i,j:j||0,...(G?{k:gk}:{})};save()}
function mfSavePos(){const v=$('#mfv');if(!v||!mfCur)return;const y=v.getBoundingClientRect().top+v.querySelector('.mfbar').offsetHeight+20;let jj=0;for(const el of v.querySelectorAll('[data-j]')){if(el.getBoundingClientRect().top>y)break;jj=+el.dataset.j}
 const M=mfS();M.last={i:mfCur.i,j:jj,...(mfCur.k?{k:mfCur.k}:{})};M.pos[mfCur.k||mfCur.i]=jj;save()}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-mfopen],[data-mfpart],[data-mfback],[data-mfg],[data-mffam],[data-mfidx],[data-mfk],[data-mfdl],[data-mffs],[data-mffont],[data-mffav],[data-mfcopy],[data-mfqx],[data-mfhome],[data-mfch]');if(!b)return;const D=b.dataset;
 if(D.mfhome){openMf(0);return}
 if(D.mfopen){e.preventDefault();buzz();mfRead(D.mfopen,+(D.mfj||0),D.mfhl||'');return}
 if(D.mfpart){mfPart=+D.mfpart;$('#view').scrollTop=0;render();return}
 if(D.mfback){if(mfPart){mfPart=0;mfSec='book';$('#view').scrollTop=0;render();return}mfSec='';mfSub=-1;render();$('#view').scrollTop=mfHY;return}
 if(D.mfch){const t=$('#mfch'+D.mfch);if(t)t.scrollIntoView({behavior:'smooth',block:'start'});return}
 if(D.mfg){mfG=D.mfg;const y=$('#view').scrollTop;render();$('#view').scrollTop=y;return}
 if(D.mffam){mfFamAll=!mfFamAll;const y=$('#view').scrollTop;render();$('#view').scrollTop=y;return}
 
 if(D.mfk){mfG='m';const pid={dua:2,ziy:4,sal:3}[D.mfk];if(pid){mfPart=pid;$('#view').scrollTop=0;render()}return}
 if(D.mfqx){mfQ='';const qi=$('#mfq');if(qi){qi.value='';qi.focus()}b.hidden=true;mfSearch('');return}
 if(D.mfdl){if(mfDl)return;mfDl=1;b.classList.add('busy');try{await mfLoadAll((a,n)=>{const s=$('#mfdls');if(s)s.textContent=`جارٍ الحفظ… ${ar(Math.round(a/n*100))}٪`});mfS().dl=1;save();toast('صار مفاتيح الجنان محفوظ بجهازك');if(tab==='mafatih')render()}catch(err){toast('تعذّر الحفظ، تأكد من الإنترنت');const s=$('#mfdls');if(s)s.textContent='حاول مرة ثانية'}mfDl=0;b.classList.remove('busy');return}
 const M=mfS(),w=document.querySelector('.mfwrap');
 if(D.mffs){M.fs=Math.max(16,Math.min(40,M.fs+2*(+D.mffs)));save();if(w){const v=$('#mfv'),r=v.scrollTop/Math.max(1,v.scrollHeight);w.style.setProperty('--mfs',M.fs+'px');v.scrollTop=r*v.scrollHeight}return}
 if(D.mffont){const F=['Amiri','Noto Naskh Arabic','eKalem'],L=['أميري','نسخ','كالم'];const n=(F.indexOf(M.font)+1)%F.length;M.font=F[n];save();if(w)w.style.setProperty('--mff',`'${F[n]}'`);$('#mffn').textContent=L[n];return}
 if(D.mffav&&mfCur){const k=M.fav.findIndex(f=>mfCur.k?f.k===mfCur.k:f.i===mfCur.i&&!f.k);if(k>=0){M.fav.splice(k,1);toast('انشال من المحفوظات')}else{mfSavePos();M.fav.unshift({i:mfCur.i,j:M.pos[mfCur.k||mfCur.i]||0,t:mfCur.k?mfCur.x.t:mfLabel(mfCur.x),...(mfCur.k?{k:mfCur.k}:{})});toast('انحفظ بمحفوظاتي')}save();const on=k<0;b.classList.toggle('on',on);b.firstElementChild.className=`ph-${on?'fill':'duotone'} ph-bookmark-simple`;return}
 if(D.mfcopy){const t=[...document.querySelectorAll('.mfart p')].map(p=>p.textContent).join('\n\n');try{await navigator.clipboard.writeText((mfCur?mfClean(mfCur.x.t)+'\n\n':'')+t);toast('انسخ النص')}catch(err){toast('تعذّر النسخ')}return}
});

/* ---------- منهاج الصالحين (السيد السيستاني): النص يُجلب من موقع مكتبه الرسمي ويُحفظ بالجهاز ---------- */
const MH_PARTS=[{b:'23720',t:'الجزء الأول',s:'العبادات'},{b:'15',t:'الجزء الثاني',s:'المعاملات'},{b:'16',t:'الجزء الثالث',s:'تتمّة المعاملات'}];
let mhB='23720',mhG=-1,mhQ='',mhQT=0,mhSeq=0,mhCur=null,mhST=0,mhDl=0;const MHT={},MHN={};
const mhS=()=>{if(!S.mh)S.mh={fav:[],last:null,pos:{},dl:{}};return S.mh};
const mhClean=t=>String(t).replace(/^[‌‏\s]+/,'').replace(/[‌]/g,' ');
async function mhToc(b){if(MHT[b])return MHT[b];let d=await IDB.get('mh:toc:'+b).catch(()=>null);
 if(!d||!d.toc){const r=await fetch('/api/sistani?b='+b);if(!r.ok)throw new Error('net');d=await r.json();if(!d.ok)throw new Error('empty');IDB.set('mh:toc:'+b,d).catch(()=>{})}
 const groups=[];let cur=null;const gk=x=>x.replace(/^الخاتمة\s+/,'').replace(/^كتاب\s+(ال)?/,'كتاب ').replace(/\s+/g,' ').trim();
 d.toc.forEach((e,i)=>{const segs=e.t.split('»').map(x=>x.trim()).filter(Boolean);let g,it;
  if(segs.length===1){if(/^(كتاب|مستحدثات|الاعتكاف)/.test(segs[0])){g=segs[0];it='مدخل '+segs[0].replace(/^كتاب\s+/,'')}else{g='مقدّمات الرسالة';it=segs[0]}}
  else{g=segs[0].replace(/^الخاتمة\s+/,'');it=segs.slice(1).join(' · ')}
  if(!cur||gk(cur.t)!==gk(g)){cur={t:g,it:[]};groups.push(cur)}
  const lv=/^(الفصل|فصل|الأوّل:|الثاني:|الثالث:|الرابع:|الخامس:|السادس:|السابع:|تنبيه|تتميم|تكملة|\()/.test(it)?2:1;
  cur.it.push({n:e.n,t:it,lv,i})});
 return MHT[b]={b,toc:d.toc,groups,src:d.src}}
async function mhNodes(b){if(MHN[b])return MHN[b];MHN[b]=(await IDB.get('mh:n:'+b).catch(()=>null))||{};return MHN[b]}
let mhSaveT=0;const mhSave=b=>{clearTimeout(mhSaveT);mhSaveT=setTimeout(()=>IDB.set('mh:n:'+b,MHN[b]).catch(()=>{}),800)};
async function mhFetch(b,ns){const r=await fetch(`/api/sistani?b=${b}&ns=${ns.join(',')}`);if(!r.ok)throw new Error('net');const d=await r.json();const N=await mhNodes(b);
 (d.items||[]).forEach(x=>{if(!x.e&&x.p)N[x.n]={t:x.t,p:x.p.map(mhClean)}});mhSave(b);return N}
async function mhNode(b,n){const N=await mhNodes(b);if(N[n])return N[n];const T=await mhToc(b);const k=T.toc.findIndex(x=>x.n===+n);const ns=T.toc.slice(Math.max(0,k),k+10).map(x=>x.n).filter(x=>!N[x]);if(!ns.includes(+n))ns.unshift(+n);await mhFetch(b,ns.slice(0,20));return N[n]}
async function mhLoadAll(b,cb){const T=await mhToc(b),N=await mhNodes(b);const miss=T.toc.map(x=>x.n).filter(x=>!N[x]);const tot=T.toc.length;let done=tot-miss.length;cb&&cb(done,tot);
 for(let i=0;i<miss.length;i+=20){const ch=miss.slice(i,i+20);let ok=false;for(let a=0;a<3&&!ok;a++){try{await mhFetch(b,ch);ok=true}catch(e){await new Promise(r=>setTimeout(r,800))}}if(!ok)throw new Error('net');done+=ch.length;cb&&cb(Math.min(done,tot),tot)}
 mhS().dl[b]=1;save()}
/* ===== الأبراج: عجلة تفاعلية + توقعات يومية متجددة + كتب الأبراج والفلك ===== */
const ZS=[
 {k:'aries',n:'الحمل',en:'Aries',g:'♈',e:'🐏',d:'21 آذار – 19 نيسان',el:'نار',pl:'المريخ',q:'أساسي',day:'الثلاثاء',col:'الأحمر',st:'الألماس',c:'#e4572e',cp:['الأسد','القوس','الجوزاء','الدلو'],s:['شجاع ومبادر','طاقة عالية وحماس','صريح ومباشر','قيادي بالفطرة'],w:['متسرّع أحياناً','قليل الصبر','سريع الغضب'],desc:'أول الأبراج، يرمز للبدايات والاندفاع. صاحبه يحب التحدي ويبدأ المشاريع بحماس، ويحتاج يتعلّم الصبر وإكمال ما يبدأه.'},
 {k:'taurus',n:'الثور',en:'Taurus',g:'♉',e:'🐂',d:'20 نيسان – 20 أيار',el:'تراب',pl:'الزهرة',q:'ثابت',day:'الجمعة',col:'الأخضر',st:'الزمرد',c:'#5a8f3e',cp:['العذراء','الجدي','السرطان','الحوت'],s:['صبور وثابت','وفيّ يعتمد عليه','يحب الجمال والراحة','عملي ومنظم'],w:['عنيد','يقاوم التغيير','متعلّق بالماديات'],desc:'برج الاستقرار والثبات. صاحبه يقدّر الأمان والأشياء الجميلة، ويبني على مهل لكن بثبات.'},
 {k:'gemini',n:'الجوزاء',en:'Gemini',g:'♊',e:'👯',d:'21 أيار – 20 حزيران',el:'هواء',pl:'عطارد',q:'مرن',day:'الأربعاء',col:'الأصفر',st:'العقيق',c:'#e0b52c',cp:['الميزان','الدلو','الحمل','الأسد'],s:['ذكي وفضولي','اجتماعي ومتحدث بارع','سريع التعلّم','مرح ومتجدد'],w:['متقلّب','يتشتت بسهولة','قلِق أحياناً'],desc:'برج التواصل والأفكار. عقل لا يهدأ، يحب الحوار والمعرفة الجديدة والتنقّل بين الاهتمامات.'},
 {k:'cancer',n:'السرطان',en:'Cancer',g:'♋',e:'🦀',d:'21 حزيران – 22 تموز',el:'ماء',pl:'القمر',q:'أساسي',day:'الاثنين',col:'الفضي',st:'اللؤلؤ',c:'#6aa9c9',cp:['العقرب','الحوت','الثور','العذراء'],s:['حنون ومخلص','يهتم بالعائلة','حدسه قوي','حامٍ لمن يحب'],w:['حساس زيادة','متقلّب المزاج','يتمسك بالماضي'],desc:'برج البيت والعاطفة. قلبه كبير ويحمي أحبابه، ومشاعره عميقة تتأثر بسرعة.'},
 {k:'leo',n:'الأسد',en:'Leo',g:'♌',e:'🦁',d:'23 تموز – 22 آب',el:'نار',pl:'الشمس',q:'ثابت',day:'الأحد',col:'الذهبي',st:'الياقوت',c:'#e8962e',cp:['الحمل','القوس','الجوزاء','الميزان'],s:['كريم ودافئ','واثق بنفسه','مبدع وقيادي','مخلص بقوة'],w:['يحب الأضواء','كبرياء عالية','عنيد'],desc:'برج الشمس والحضور. يحب أن يُرى ويُقدَّر، ويمنح من حوله الدفء والحماس بكرم.'},
 {k:'virgo',n:'العذراء',en:'Virgo',g:'♍',e:'🌾',d:'23 آب – 22 أيلول',el:'تراب',pl:'عطارد',q:'مرن',day:'الأربعاء',col:'البني',st:'الياقوت الأزرق',c:'#8a7a4a',cp:['الثور','الجدي','السرطان','العقرب'],s:['دقيق ومنظم','عملي ومجتهد','يحب المساعدة','تحليلي'],w:['ناقد زيادة','قلِق على التفاصيل','يصعب يرضى'],desc:'برج الإتقان والخدمة. عين تلتقط التفاصيل، ويحب أن يرتّب ويحسّن كل شيء حوله.'},
 {k:'libra',n:'الميزان',en:'Libra',g:'♎',e:'⚖️',d:'23 أيلول – 22 تشرين الأول',el:'هواء',pl:'الزهرة',q:'أساسي',day:'الجمعة',col:'الوردي',st:'الأوبال',c:'#d47fa6',cp:['الجوزاء','الدلو','الأسد','القوس'],s:['عادل ومنصف','لبق ودبلوماسي','يحب الجمال والانسجام','اجتماعي'],w:['متردد','يتجنب المواجهة','يتأثر برأي الآخرين'],desc:'برج التوازن والعلاقات. يبحث عن الانسجام والعدل، ويجيد التقريب بين الناس.'},
 {k:'scorpio',n:'العقرب',en:'Scorpio',g:'♏',e:'🦂',d:'23 تشرين الأول – 21 تشرين الثاني',el:'ماء',pl:'المريخ وبلوتو',q:'ثابت',day:'الثلاثاء',col:'الأحمر الداكن',st:'التوباز',c:'#8e2d4c',cp:['السرطان','الحوت','العذراء','الجدي'],s:['عميق وقوي الإرادة','مخلص جداً','حدسه حاد','شجاع بمواجهة الصعب'],w:['غيور','كتوم زيادة','لا ينسى بسهولة'],desc:'برج العمق والتحوّل. شخصية قوية وغامضة، مشاعرها شديدة وولاؤها كبير.'},
 {k:'sagittarius',n:'القوس',en:'Sagittarius',g:'♐',e:'🏹',d:'22 تشرين الثاني – 21 كانون الأول',el:'نار',pl:'المشتري',q:'مرن',day:'الخميس',col:'البنفسجي',st:'الفيروز',c:'#7b4bb8',cp:['الحمل','الأسد','الميزان','الدلو'],s:['متفائل ومرح','يحب السفر والمعرفة','صريح','كريم ومنفتح'],w:['متهوّر أحياناً','قليل الالتزام','صراحته جارحة'],desc:'برج المغامرة والحكمة. يحب الآفاق الواسعة والتعلّم، وتفاؤله معدٍ لمن حوله.'},
 {k:'capricorn',n:'الجدي',en:'Capricorn',g:'♑',e:'🐐',d:'22 كانون الأول – 19 كانون الثاني',el:'تراب',pl:'زحل',q:'أساسي',day:'السبت',col:'الرمادي الداكن',st:'العقيق الأحمر',c:'#5b5b6e',cp:['الثور','العذراء','العقرب','الحوت'],s:['طموح ومنضبط','مسؤول ويُعتمد عليه','صبور على الهدف','عملي'],w:['جدّي زيادة','متشائم أحياناً','يقسو على نفسه'],desc:'برج الطموح والمسؤولية. يتسلق نحو هدفه خطوة بخطوة، ويقدّر العمل المتقن والإنجاز.'},
 {k:'aquarius',n:'الدلو',en:'Aquarius',g:'♒',e:'🏺',d:'20 كانون الثاني – 18 شباط',el:'هواء',pl:'زحل وأورانوس',q:'ثابت',day:'السبت',col:'الأزرق',st:'الجمشت',c:'#3b82c4',cp:['الجوزاء','الميزان','الحمل','القوس'],s:['مبتكر ومستقل','إنساني ومحب للخير','تفكيره مختلف','وفيّ لأصدقائه'],w:['يبدو بارداً','عنيد بأفكاره','يحب العزلة أحياناً'],desc:'برج الأفكار الجديدة والإنسانية. يرى المستقبل قبل غيره ويحب التغيير والحرية.'},
 {k:'pisces',n:'الحوت',en:'Pisces',g:'♓',e:'🐟',d:'19 شباط – 20 آذار',el:'ماء',pl:'المشتري ونبتون',q:'مرن',day:'الخميس',col:'أخضر البحر',st:'الزبرجد',c:'#3fa0a0',cp:['السرطان','العقرب','الثور','الجدي'],s:['رحيم وعطوف','خياله واسع وفنان','حدسي','متسامح'],w:['حالم زيادة','يتهرب من الواقع','يتأثر بسهولة'],desc:'آخر الأبراج، برج الخيال والرحمة. روح حساسة وفنانة تشعر بالآخرين بعمق.'}];
const ZEL={'نار':{i:'🔥',c:'#e4572e'},'تراب':{i:'🌿',c:'#6b8f3e'},'هواء':{i:'🌬️',c:'#5aa0d8'},'ماء':{i:'💧',c:'#3b82c4'}};
const zDate=()=>{const t=new Date(Date.now()-new Date().getTimezoneOffset()*6e4);return t.toISOString().slice(0,10)};
const zToday=()=>{const t=new Date(),m=t.getMonth()+1,d=t.getDate(),b=[[3,21],[4,20],[5,21],[6,21],[7,23],[8,23],[9,23],[10,23],[11,22],[12,22],[1,20],[2,19]];let k=11;for(let i=0;i<12;i++){const [bm,bd]=b[i],[nm,nd]=b[(i+1)%12];const after=m>bm||(m===bm&&d>=bd),before=m<nm||(m===nm&&d<nd);if(bm<nm?(after&&before):(after||before)){k=i;break}}return k};
/* احتياط بدون نت/حد: توقعات تتبدل يومياً من عبارات منوّعة حسب التاريخ والبرج */
const ZFB={g:['يوم مناسب لترتيب أولوياتك والبدء بخطوة صغيرة كنت مؤجلها.','طاقتك اليوم تساعدك تنجز أكثر مما تتوقع، بس وزّع جهدك.','فرصة لطيفة تظهر من مكان ما توقعته، انتبه لها.','هدوءك اليوم سلاحك، لا تستعجل القرارات.','تواصلك مع الناس يفتحلك باب جديد اليوم.','يوم للمراجعة: شنو اللي ينفعك وشنو اللي يستهلكك؟','حماسك عالي، استثمره بشي مفيد بدل الجدال.','خبر بسيط يحسّن مزاجك ويعطيك دفعة.','اهتم بالتفاصيل الصغيرة اليوم، هي اللي تفرق.','يوم مناسب للتعلّم وقراءة شي جديد.','لا تحمل هم أشياء ما بإيدك، ركّز باللي تگدر تغيّره.','مرونتك اليوم تحل موقف كان معقد.'],
 l:['كلمة طيبة منك تقرّب المسافات.','اسمع أكثر مما تتكلم ويّا من تحب.','وقت لطيف للمّة العائلة.','لا تخلي سوء فهم بسيط يكبر.','اهتمام صغير يفرح الطرف الثاني.','صراحتك الهادئة تريح العلاقة.'],
 w:['ركّز على مهمة وحدة وخلصها قبل غيرها.','فكرة جديدة بالشغل تستاهل تطرحها.','تعاونك ويّا زميل يسهّل عليك الشغل.','راجع حساباتك قبل أي التزام جديد.','إنجاز صغير اليوم يبني ثقتك.','نظّم وقتك وتجنب التشتت.'],
 h:['اشرب ماي كافي وارتاح بين فترات الشغل.','مشية قصيرة تجدد نشاطك.','نوم مبكر يفرق وياك باچر.','خفف من القهوة والسهر.','تنفّس بعمق لمن تحس بضغط.','أكل خفيف ومتوازن يريحك اليوم.'],
 a:['ابدأ بالأهم.','خليك لطيف ويّا نفسك.','الصبر مفتاح اليوم.','لا تقارن نفسك بغيرك.','قلّل الكلام وزِد العمل.','اشكر على النعم الصغيرة.'],
 c:['الأزرق','الأخضر','الذهبي','الأبيض','البنفسجي','الفضي','البرتقالي']};
function zHash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function zFallback(d){const o={};ZS.forEach((z,i)=>{const H=k=>zHash(d+z.k+k);const P=(a,k)=>a[H(k)%a.length];o[z.k]={general:P(ZFB.g,'g')+' '+P(ZFB.g,'g2'),love:P(ZFB.l,'l'),work:P(ZFB.w,'w'),health:P(ZFB.h,'h'),advice:P(ZFB.a,'a'),lucky_number:1+H('n')%9,lucky_color:P(ZFB.c,'c'),mood:2+H('m')%4}});return o}
let ZDATA=null,zSel=null,zTab='day';
let zP=null,zFailAt=0;
/* التوقعات تنحفظ بالجهاز لكل يوم، وتنجاب مسبقاً بالخلفية من يفتح التطبيق، فقسم الأبراج يفتح فوراً */
function zLoad(){const d=zDate();if(ZDATA&&ZDATA.d===d&&(ZDATA.live||Date.now()-zFailAt<60000))return Promise.resolve(ZDATA);if(zP)return zP;
 zP=(async()=>{const ck='zod:'+d;let j=await IDB.get(ck).catch(()=>null);
 if(!(j&&j.ok)){try{j=await getJSON('/api/horoscope?d='+d,45000);if(j&&j.ok)IDB.set(ck,j).catch(()=>{})}catch(e){j=null}}
 if(j&&j.ok)ZDATA={d,signs:j.signs,live:1};else{zFailAt=Date.now();ZDATA={d,signs:zFallback(d),live:0}}return ZDATA})().finally(()=>{zP=null});return zP}
setTimeout(()=>{try{if(!document.querySelector('link[href*="Amiri+Quran"]')){const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Amiri+Quran&display=swap';l.onload=()=>{try{document.fonts.load('24px "Amiri Quran"','بسم')}catch(e){}};document.head.appendChild(l)}}catch(e){}},4000);
setTimeout(()=>{try{const d=zDate();IDB.get('zod:'+d).then(j=>{if(!(j&&j.ok))zLoad().then(()=>{if(tab==='abraj')zFill()}).catch(()=>{})}).catch(()=>{})}catch(e){}},2500);
function openAbraj(){tab='abraj';$('#view').scrollTop=0;render()}
function abraj(){if(zSel==null)zSel=S.set.mysign!=null?S.set.mysign:zToday();const z=ZS[zSel];
 const wheel=ZS.map((x,i)=>`<button class="zb${i===zSel?' on':''}" data-zi="${i}" style="--a:${i*30}deg;--zc:${x.c}" aria-label="${x.n}"><span>${x.g}</span></button>`).join('');
 setTimeout(()=>{zLoad().then(()=>{if(tab==='abraj')zFill()})},0);
 return `<div class="njtop"><button class="ib" data-act="nhome" aria-label="رجوع"><i class="ph-bold ph-arrow-right"></i></button><span>الأبراج</span><span></span></div>
 <div class="zduo"><section class="zhero"><div class="zstars"></div><div class="zwheel" id="zwheel" style="--rot:${-zSel*30}deg">${wheel}<div class="zcore" style="--zc:${z.c}"><em>${z.e}</em><b>${z.g}</b><strong>${z.n}</strong><small>${z.d}</small></div></div><p class="zhint">اضغط على أي برج</p></section>
 <section class="zcard" id="zcard" style="--zc:${z.c}"></section></div>
 <section class="njshelf"><h2><span><i class="ph-duotone ph-planet" style="color:#7b4bb8"></i> كتب الأبراج والفلك</span><button data-secall="abraj">عرض الكل<i class="ph-bold ph-caret-left"></i></button></h2><div id="sh-abraj">${'<div class="skel-c"></div>'.repeat(3)}</div></section>`}
function zFill(){const box=$('#zcard');if(!box)return;const z=ZS[zSel],el=ZEL[z.el],D=ZDATA&&ZDATA.signs[z.k],mine=S.set.mysign===zSel;
 const dt=new Date().toLocaleDateString('ar-IQ',{weekday:'long',day:'numeric',month:'long'});
 const stars=n=>'★★★★★'.slice(0,Math.max(1,Math.min(5,+n||3)))+'<i>'+'★★★★★'.slice(0,5-Math.max(1,Math.min(5,+n||3)))+'</i>';
 box.style.setProperty('--zc',z.c);
 box.innerHTML=`<header><span class="zbadge"><em>${z.e}</em><b>${z.g}</b></span><div><h2>برج ${z.n} <small>${z.en}</small></h2><p>${z.d}</p></div><button class="zmine${mine?' on':''}" data-zmine="1"><i class="ph-${mine?'fill':'bold'} ph-star"></i>${mine?'برجي':'هذا برجي'}</button></header>
 <div class="zchips"><span style="--ec:${el.c}">${el.i} ${z.el}</span><span>🪐 ${z.pl}</span><span>🔁 ${z.q}</span><span>📅 ${z.day}</span><span>🎨 ${z.col}</span><span>💎 ${z.st}</span></div>
 <div class="ztabs">${[['day','اليوم'],['trait','الصفات'],['match','التوافق']].map(([k,t])=>`<button class="${zTab===k?'on':''}" data-ztab="${k}">${t}</button>`).join('')}</div>
 <div class="zbody">${zTab==='day'?(D?`<p class="zdate">توقعات ${dt}${ZDATA.live?'':' · <small>بدون اتصال</small>'}</p><p class="zgen">${esc(D.general)}</p>
  <div class="zrows"><div><b>❤️ الحب</b><span>${esc(D.love||'')}</span></div><div><b>💼 العمل</b><span>${esc(D.work||'')}</span></div><div><b>🌿 الصحة</b><span>${esc(D.health||'')}</span></div>${D.advice?`<div><b>💡 نصيحة</b><span>${esc(D.advice)}</span></div>`:''}</div>
  <div class="zluck"><span>المزاج <b class="zst">${stars(D.mood)}</b></span><span>رقم الحظ <b>${ar(+D.lucky_number||7)}</b></span><span>لون الحظ <b>${esc(D.lucky_color||z.col)}</b></span></div>`:'<div class="aiload"><span class="spin">◌</span> يجيب توقعات اليوم…</div>')
 :zTab==='trait'?`<p class="zgen">${z.desc}</p><h4>✨ نقاط القوة</h4><ul>${z.s.map(x=>`<li>${x}</li>`).join('')}</ul><h4>⚠️ نقاط يحتاج ينتبه لها</h4><ul>${z.w.map(x=>`<li>${x}</li>`).join('')}</ul>`
 :`<p class="zgen">أكثر الأبراج انسجاماً ويّا ${z.n}:</p><div class="zmatch">${z.cp.map(n=>{const x=ZS.find(y=>y.n===n);return `<button data-zi="${ZS.indexOf(x)}" style="--zc:${x.c}"><em>${x.e}</em><b>${x.n}</b><small>${x.g} · ${x.el}</small></button>`}).join('')}</div><p class="mut" style="font-size:12px">التوافق حسب العنصر: النار ويّا الهواء، والتراب ويّا الماء.</p>`}</div>
 <p class="znote">التوقعات تتجدد كل يوم</p>`}
function zSelect(i){zSel=i;const w=$('#zwheel');if(!w)return;const z=ZS[i];
 /* أقصر دوران للعجلة نحو البرج المختار */const cur=parseFloat(w.style.getPropertyValue('--rot'))||0;let t=-i*30;while(t-cur>180)t-=360;while(cur-t>180)t+=360;w.style.setProperty('--rot',t+'deg');
 w.querySelectorAll('.zb').forEach((b,k)=>b.classList.toggle('on',k===i));const c=w.querySelector('.zcore');c.style.setProperty('--zc',z.c);c.innerHTML=`<em>${z.e}</em><b>${z.g}</b><strong>${z.n}</strong><small>${z.d}</small>`;c.classList.remove('pop');void c.offsetWidth;c.classList.add('pop');zFill()}
document.addEventListener('click',e=>{const t=e.target.closest('[data-zi],[data-ztab],[data-zmine]');if(!t||tab!=='abraj')return;
 if(t.dataset.zi!=null){zSelect(+t.dataset.zi);if(t.closest('.zmatch'))$('#zwheel').scrollIntoView({behavior:'smooth',block:'center'});return}
 if(t.dataset.ztab){zTab=t.dataset.ztab;zFill();return}
 if(t.dataset.zmine){S.set.mysign=S.set.mysign===zSel?null:zSel;save();zFill();toast(S.set.mysign===zSel?`صار ${ZS[zSel].n} برجك، يفتح عليه كل مرة`:'انشال')}});

function openMh(){tab='minhaj';mhG=-1;$('#view').scrollTop=0;render()}
const mhLvIc=lv=>lv===2?'dot-outline':'bookmark-simple';
const mhRow=(b,x)=>`<button class="mfrow mhrow lv${x.lv}" data-mhopen="${x.n}" data-mhb="${b}"><em class="mfk-${x.lv===2?'txt':'sal'}"><i class="ph-duotone ph-${x.lv===2?'list-dashes':'book-bookmark'}"></i></em><span><b>${esc(x.t)}</b></span>${mhS().fav.some(f=>f.n===x.n)?'<i class="ph-fill ph-bookmark-simple mfbm"></i>':''}<i class="ph-bold ph-caret-left"></i></button>`;
function minhaj(){
 const P=MH_PARTS.find(x=>x.b===mhB)||MH_PARTS[0];const T=MHT[mhB];
 const top=`<div class="njtop"><button class="ib" ${mhG>=0?'data-mhback="1"':'data-act="nhome"'} aria-label="رجوع"><i class="ph-bold ph-arrow-right"></i></button><span>${mhG>=0?'منهاج الصالحين':'المكتبة الإسلامية'}</span></div>`;
 if(!T){mhToc(mhB).then(()=>{if(tab==='minhaj')render()}).catch(()=>{const v=$('#mhload');if(v)v.innerHTML='<b>تعذّر فتح الفهرس</b><span>تأكد من الإنترنت للمرة الأولى، بعدها يشتغل بدون نت.</span><button class="btn" data-mhpart="'+mhB+'">إعادة المحاولة</button>'});
  return top+`<section class="mfhero mhhero"><div class="mforn"></div><h1>منهاج الصالحين</h1></section><div class="lstate" id="mhload"><span class="spin">◌</span><b>جارٍ تجهيز فهرس ${P.t}…</b></div>`}
 const M=mhS();
 if(mhG>=0){const g=T.groups[mhG];if(!g){mhG=-1;return minhaj()}
  return top+`<section class="mfphd mhhero"><div class="mforn"></div><small>${P.t} · ${P.s}</small><h1>${esc(g.t)}</h1><div class="mfpst"><span><i class="ph-duotone ph-list-numbers"></i>${ar(g.it.length)} عنواناً</span></div></section>
  <div class="mfitems mhlist">${g.it.map(x=>mhRow(mhB,x)).join('')}</div>
  <nav class="mfnav" style="margin-top:16px">${T.groups[mhG+1]?`<button data-mhg="${mhG+1}"><small>الكتاب التالي</small><b>${esc(T.groups[mhG+1].t)}</b><i class="ph-bold ph-caret-left"></i></button>`:'<span></span>'}${mhG>0?`<button data-mhg="${mhG-1}"><i class="ph-bold ph-caret-right"></i><small>السابق</small><b>${esc(T.groups[mhG-1].t)}</b></button>`:'<span></span>'}</nav>`}
 const last=M.last;const nAll=T.toc.length;
 return top+`<section class="mfhero mhhero"><div class="mforn"></div><span class="mfkey"><i class="ph-fill ph-scales"></i></span><small>الرسالة العمليّة لسماحة المرجع الديني الأعلى</small><h1>منهاج الصالحين</h1><p>السيد علي الحسيني السيستاني (دام ظلّه) · الطبعة المصحّحة ١٤٤٥ هـ</p>
 <div class="njstats mfstats"><button data-mhpart="23720"><b>${ar(3)}</b><span>أجزاء</span></button><button data-mhidx="1"><b>${ar(T.groups.length)}</b><span>كتاباً بهذا الجزء</span></button><button data-mhidx="1"><b>${ar(nAll)}</b><span>عنواناً</span></button></div>
 <div class="njacts">${last&&last.t?`<button class="btn" data-mhopen="${last.n}" data-mhb="${last.b}" data-mhj="${last.j||0}"><i class="ph-fill ph-book-open-text"></i><span class="mfct">تابع: ${esc(last.t)}</span></button>`:`<button class="btn" data-mhopen="3600" data-mhb="23720"><i class="ph-fill ph-book-open-text"></i>ابدأ بالتقليد</button>`}<button class="btn alt" data-mhidx="1"><i class="ph-bold ph-list-bullets"></i> الفهرس</button></div></section>
 <div class="mfsrch"><i class="ph-duotone ph-magnifying-glass"></i><input id="mhq" type="search" enterkeyhint="search" autocomplete="off" placeholder="ابحث بـ${P.t}: مسألة، حكم، كلمة…" value="${esc(mhQ)}"><button data-mhqx="1" aria-label="مسح" ${mhQ?'':'hidden'}><i class="ph-bold ph-x"></i></button></div>
 <div id="mhres"></div>
 <div id="mhbody" ${mhQ?'hidden':''}>
 <div class="stseg mhseg">${MH_PARTS.map(x=>`<button class="chip ${x.b===mhB?'on':''}" data-mhpart="${x.b}"><b>${x.t}</b><small>${x.s}</small></button>`).join('')}</div>
 ${M.fav.length?`<section><h2><span><i class="ph-duotone ph-bookmark-simple" style="color:var(--gold)"></i> محفوظاتي</span></h2><div class="chips mffavs">${M.fav.map(f=>`<button class="chip" data-mhopen="${f.n}" data-mhb="${f.b}" data-mhj="${f.j||0}"><i class="ph-fill ph-bookmark-simple"></i>${esc(f.t)}</button>`).join('')}</div></section>`:''}
 <section id="mhidx"><h2><span><i class="ph-duotone ph-books" style="color:var(--gold)"></i> كتب ${P.t}</span></h2>
 <div class="mfparts">${T.groups.map((g,n)=>`<button class="mfpc mhpc" data-mhg="${n}"><span class="mfnum"><em>${ar(n+1)}</em></span><span><small>${P.t}</small><b>${esc(g.t)}</b><i>${ar(g.it.length)} عنواناً</i></span><i class="ph-bold ph-caret-left"></i></button>`).join('')}</div></section>
 <button class="mfdl" data-mhdl="1" ${M.dl[mhB]?'disabled':''}><i class="ph-duotone ph-${M.dl[mhB]?'check-circle':'cloud-arrow-down'}"></i><span><b>${M.dl[mhB]?P.t+' محفوظ بجهازك':'احفظ '+P.t+' بالجهاز'}</b><small id="mhdls">${M.dl[mhB]?'يشتغل بدون إنترنت والبحث فوري':'للقراءة بدون إنترنت والبحث السريع بكل المسائل'}</small></span></button>
 </div>`}
function mhHook(){if(tab!=='minhaj'||mhG>=0||!MHT[mhB])return;const qi=$('#mhq');if(!qi)return;
 qi.oninput=()=>{mhQ=qi.value;const x=document.querySelector('[data-mhqx]');if(x)x.hidden=!mhQ;clearTimeout(mhQT);mhQT=setTimeout(()=>mhSearch(mhQ),300)};
 qi.onkeydown=e=>{if(e.key==='Enter'){clearTimeout(mhQT);mhSearch(mhQ);qi.blur()}};if(mhQ)mhSearch(mhQ)}
async function mhSearch(q){const box=$('#mhres'),body=$('#mhbody');if(!box)return;const my=++mhSeq;const n=mfN(q).trim();
 if(!n){box.innerHTML='';if(body)body.hidden=false;return}if(body)body.hidden=true;
 const b=mhB,T=await mhToc(b),re=mfRe(q);const P=MH_PARTS.find(x=>x.b===b);
 const tHits=T.toc.filter(x=>mfN(x.t).includes(n)).slice(0,20);
 const head=tHits.length?`<h3 class="mfrh">العناوين</h3><div class="mfitems">${tHits.map(x=>`<button class="mfrow" data-mhopen="${x.n}" data-mhb="${b}"><em class="mfk-sal"><i class="ph-duotone ph-book-bookmark"></i></em><span><b>${esc(x.t.replace(/\s*»\s*/g,' · '))}</b></span><i class="ph-bold ph-caret-left"></i></button>`).join('')}</div>`:'';
 if(n.length<2){box.innerHTML=head||'<div class="mfempty">اكتب كلمة للبحث</div>';return}
 box.innerHTML=head+`<h3 class="mfrh">في المسائل · ${P.t}</h3><div class="mfempty" id="mhsp"><span class="spin">◌</span> جارٍ تجهيز ${P.t} للبحث…</div>`;
 try{await mhLoadAll(b,(a,t)=>{const s=$('#mhsp');if(s&&my===mhSeq)s.innerHTML=`<span class="spin">◌</span> جارٍ تجهيز ${P.t} للبحث… ${ar(Math.round(a/t*100))}٪<br><small>مرة وحدة بس، بعدها البحث فوري وبدون نت</small>`})}catch(e){const s=$('#mhsp');if(s)s.textContent='تعذّر التحميل، تأكد من الإنترنت.';return}
 if(my!==mhSeq)return;const N=MHN[b],out=[];let total=0;
 for(const e of T.toc){const x=N[e.n];if(!x)continue;for(let j=0;j<x.p.length;j++){const t=x.p[j];re.lastIndex=0;const m=re.exec(t);if(!m)continue;total++;
  if(out.length<80){const a=Math.max(0,m.index-60),z=Math.min(t.length,m.index+m[0].length+100);out.push({e,j,s:(a?'…':'')+esc(t.slice(a,m.index))+'<mark>'+esc(m[0])+'</mark>'+esc(t.slice(m.index+m[0].length,z))+(z<t.length?'…':''),mq:(t.match(/^مسألة\s*([0-9٠-٩]+)/)||[])[1]})}}}
 const s=$('#mhsp');if(!s)return;
 s.outerHTML=out.length?`<p class="mut mfcount">${ar(total)} موضعاً${total>out.length?` · أول ${ar(out.length)}`:''}</p><div class="mfhits">${out.map(h=>`<button data-mhopen="${h.e.n}" data-mhb="${b}" data-mhj="${h.j}" data-mhhl="${esc(q)}"><small><i class="ph-duotone ph-book-bookmark"></i>${esc(h.e.t.replace(/\s*»\s*/g,' · '))}${h.mq?` · مسألة ${ar(+h.mq)}`:''}</small><p>${h.s}</p></button>`).join('')}</div>`:'<div class="mfempty">ما لكينا هالكلمة بهذا الجزء، جرّب جزء ثاني</div>'}
async function mhRead(b,n,j,hl){let T;try{T=await mhToc(b)}catch(e){toast('تعذّر الفتح، تأكد من الإنترنت');return}const k=T.toc.findIndex(x=>x.n===+n);if(k<0){toast('تعذّر الفتح');return}const e=T.toc[k];
 try{closeSheet()}catch(_){}
 R={id:'mh',mf:true,b:{t:'منهاج الصالحين',a:'',kind:'mf'},parts:[],pages:null};const rd=$('#reader');rd.classList.add('fr','on');applyR();rStart=Date.now();
 $('#rtitle').textContent=e.t.split('»').pop().trim();$('#rext').href=`https://www.sistani.org/arabic/book/${b}/${n}/`;
 $('#frame').innerHTML='<div class="mfv" id="mfv"><div class="lstate"><span class="spin">◌</span><b>جارٍ الفتح…</b></div></div>';
 let x;try{x=await mhNode(b,n)}catch(err){$('#mfv').innerHTML=`<div class="lstate"><b>تعذّر الفتح</b><span>تأكد من الإنترنت للمرة الأولى، أو احفظ الجزء بالجهاز.</span><button class="btn" data-mhopen="${n}" data-mhb="${b}">إعادة المحاولة</button></div>`;return}
 if(!R||R.id!=='mh'||!x)return;mhCur={b,n:+n,e};const M=mhS(),MF=mfS();mfCur=null;const P=MH_PARTS.find(q=>q.b===b);
 const re=hl?mfRe(hl):null;const fmt=t=>{let h=esc(t);if(re)h=h.replace(re,m=>`<mark>${m}</mark>`);return h};
 const body=x.p.map((t,i)=>{const m=t.match(/^(مسألة\s*[0-9٠-٩]+)\s*[:：]\s*/);if(m)return `<div class="mhq" data-j="${i}"><span class="mhn">${esc(m[1].replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]))}</span><p>${fmt(t.slice(m[0].length))}</p></div>`;
  if(/^(الأوّل|الثاني|الثالث|الرابع|الخامس|السادس|السابع|الثامن|التاسع|العاشر)\s*[:：]/.test(t)&&t.length<200)return `<h4 class="mhh" data-j="${i}">${fmt(t)}</h4>`;
  return `<p class="mhp" data-j="${i}">${fmt(t)}</p>`}).join('');
 const prev=T.toc[k-1],next=T.toc[k+1];const fav=M.fav.some(f=>f.n===+n);const segs=e.t.split('»').map(s=>s.trim());
 $('#mfv').innerHTML=`<div class="mfbar"><span class="mimm"><button data-act="rclose" aria-label="رجوع"><i class="ph-bold ph-arrow-right"></i></button><button data-act="fs" aria-label="خروج من ملء الشاشة"><i class="ph-bold ph-arrows-in"></i></button></span><button data-mffs="-1" aria-label="تصغير الخط"><i class="ph-bold ph-text-aa"></i><small>−</small></button><button data-mffs="1" aria-label="تكبير الخط"><i class="ph-bold ph-text-aa"></i><small>+</small></button><span class="sp"></span><button data-mffind="1" aria-label="بحث بالصفحة"><i class="ph-bold ph-magnifying-glass"></i></button><button data-mhfav="1" class="${fav?'on':''}" aria-label="حفظ"><i class="ph-${fav?'fill':'duotone'} ph-bookmark-simple"></i></button><button data-mfcopy="1" aria-label="نسخ"><i class="ph-duotone ph-copy"></i></button></div>
 <div class="mffind" id="mffind" hidden><i class="ph-duotone ph-magnifying-glass"></i><input id="mffq" type="search" enterkeyhint="search" autocomplete="off" placeholder="ابحث بهذه الصفحة…"><span id="mffc"></span><button data-mffn="1" aria-label="السابق"><i class="ph-bold ph-caret-up"></i></button><button data-mffn="-1" aria-label="التالي"><i class="ph-bold ph-caret-down"></i></button><button class="mffall" data-mhall="1">بكل الجزء</button><button data-mffx="1" aria-label="إغلاق"><i class="ph-bold ph-x"></i></button></div><div class="mfprog"><b id="mfpb"></b></div>
 <div class="mfwrap" style="--mfs:${MF.fs}px;--mff:'${MF.font}'">
 <header class="mfhead"><span class="mfchip mfk-sal"><i class="ph-duotone ph-scales"></i>${P.t}${segs.length>1?' · '+esc(segs[0]):''}</span><h1>${esc(segs[segs.length-1])}</h1><p>منهاج الصالحين · السيد السيستاني</p><div class="mfsep"><i></i><i class="ph-fill ph-star-four"></i><i></i></div></header>
 <article class="mfart mhart">${body||'<p class="mhp">هذا العنوان مدخل لما بعده، انتقل للتالي.</p>'}</article>
 <div class="mfsep end"><i></i><i class="ph-fill ph-star-four"></i><i></i></div>
 <nav class="mfnav">${next?`<button data-mhopen="${next.n}" data-mhb="${b}"><small>التالي</small><b>${esc(next.t.split('»').pop().trim())}</b><i class="ph-bold ph-caret-left"></i></button>`:'<span></span>'}${prev?`<button data-mhopen="${prev.n}" data-mhb="${b}"><i class="ph-bold ph-caret-right"></i><small>السابق</small><b>${esc(prev.t.split('»').pop().trim())}</b></button>`:'<span></span>'}</nav></div>`;
 const v=$('#mfv');v.scrollTop=0;
 if(j>0||hl){const el=v.querySelector(`[data-j="${j||0}"]`);if(el)requestAnimationFrame(()=>{v.scrollTop+=el.getBoundingClientRect().top-v.getBoundingClientRect().top-v.querySelector('.mfbar').offsetHeight-14;el.classList.add('mfhit');setTimeout(()=>el.classList.remove('mfhit'),2200)})}
 v.onscroll=()=>{const pb=$('#mfpb');if(pb)pb.style.transform=`scaleX(${Math.min(1,v.scrollTop/Math.max(1,v.scrollHeight-v.clientHeight))})`;clearTimeout(mhST);mhST=setTimeout(mhSavePos,350)};
 M.last={b,n:+n,j:j||0,t:segs[segs.length-1]};save();
 if(next&&!MHN[b][next.n])mhNode(b,next.n).catch(()=>{})}
function mhSavePos(){const v=$('#mfv');if(!v||!mhCur||!R||R.id!=='mh')return;const y=v.getBoundingClientRect().top+v.querySelector('.mfbar').offsetHeight+20;let jj=0;for(const el of v.querySelectorAll('[data-j]')){if(el.getBoundingClientRect().top>y)break;jj=+el.dataset.j}
 const M=mhS();M.last={...M.last,b:mhCur.b,n:mhCur.n,j:jj};M.pos[mhCur.n]=jj;save()}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-mhopen],[data-mhpart],[data-mhback],[data-mhg],[data-mhidx],[data-mhdl],[data-mhfav],[data-mhqx],[data-mhhome]');if(!b)return;const D=b.dataset;
 if(D.mhhome){openMh();return}
 if(D.mhopen){e.preventDefault();buzz();mhRead(D.mhb||mhB,+D.mhopen,+(D.mhj||0),D.mhhl||'');return}
 if(D.mhpart){mhB=D.mhpart;mhG=-1;const y=$('#view').scrollTop;render();const t=$('#mhidx');if(t&&y>200)t.scrollIntoView();return}
 if(D.mhback){mhG=-1;render();const t=$('#mhidx');if(t)t.scrollIntoView();return}
 if(D.mhg){mhG=+D.mhg;$('#view').scrollTop=0;render();return}
 if(D.mhidx){const t=$('#mhidx');if(t)t.scrollIntoView({behavior:'smooth'});return}
 if(D.mhqx){mhQ='';const qi=$('#mhq');if(qi){qi.value='';qi.focus()}b.hidden=true;mhSearch('');return}
 if(D.mhdl){if(mhDl)return;mhDl=1;b.classList.add('busy');const P=MH_PARTS.find(x=>x.b===mhB);try{await mhLoadAll(mhB,(a,n)=>{const s=$('#mhdls');if(s)s.textContent=`جارٍ الحفظ… ${ar(Math.round(a/n*100))}٪`});toast(`صار ${P.t} محفوظ بجهازك`);if(tab==='minhaj')render()}catch(err){toast('تعذّر الحفظ، تأكد من الإنترنت');const s=$('#mhdls');if(s)s.textContent='حاول مرة ثانية'}mhDl=0;b.classList.remove('busy');return}
 if(D.mhfav&&mhCur){const M=mhS();const k=M.fav.findIndex(f=>f.n===mhCur.n);if(k>=0){M.fav.splice(k,1);toast('انشال من المحفوظات')}else{mhSavePos();M.fav.unshift({b:mhCur.b,n:mhCur.n,j:M.pos[mhCur.n]||0,t:mhCur.e.t.split('»').pop().trim()});toast('انحفظ بمحفوظاتي')}save();const on=k<0;b.classList.toggle('on',on);b.firstElementChild.className=`ph-${on?'fill':'duotone'} ph-bookmark-simple`;return}
});

/* البحث داخل صفحة القارئ (مفاتيح الجنان ومنهاج الصالحين) */
let mffOrig=null,mffI=0,mffT=0;
function mffRun(q){const art=document.querySelector('#mfv .mfart');if(!art)return;if(mffOrig===null)mffOrig=art.innerHTML;const c=$('#mffc');
 const re=mfN(q).trim().length>=1?mfRe(q):null;art.innerHTML=re?mffOrig.replace(/>([^<]+)</g,(m,t)=>'>'+t.replace(re,x=>`<mark class="mff">${x}</mark>`)+'<'):mffOrig;
 const ms=art.querySelectorAll('mark.mff');mffI=0;if(c)c.textContent=re?(ms.length?`${ar(1)}/${ar(ms.length)}`:'٠'):'';if(ms.length)mffGo(0)}
function mffGo(d){const ms=document.querySelectorAll('#mfv mark.mff');if(!ms.length)return;mffI=(mffI+d+ms.length)%ms.length;ms.forEach(m=>m.classList.remove('cur'));const m=ms[mffI];m.classList.add('cur');
 const v=$('#mfv'),top=v.querySelector('.mfbar').offsetHeight+($('#mffind')?.offsetHeight||0)+30;v.scrollTop+=m.getBoundingClientRect().top-v.getBoundingClientRect().top-top;const c=$('#mffc');if(c)c.textContent=`${ar(mffI+1)}/${ar(ms.length)}`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-mffind],[data-mffn],[data-mffx],[data-mhall]');if(!b)return;const D=b.dataset,f=$('#mffind');
 if(D.mffind){if(!f)return;f.hidden=!f.hidden;if(!f.hidden){mffOrig=null;const qi=$('#mffq');qi.value='';$('#mffc').textContent='';qi.focus();qi.oninput=()=>{clearTimeout(mffT);mffT=setTimeout(()=>mffRun(qi.value),220)};qi.onkeydown=ev=>{if(ev.key==='Enter'){ev.preventDefault();mffGo(ev.shiftKey?-1:1)}}}else{if(mffOrig!==null){const art=document.querySelector('#mfv .mfart');if(art)art.innerHTML=mffOrig}mffOrig=null}return}
 if(D.mffn){mffGo(+D.mffn*-1);return}
 if(D.mffx){if(mffOrig!==null){const art=document.querySelector('#mfv .mfart');if(art)art.innerHTML=mffOrig}mffOrig=null;if(f)f.hidden=true;return}
 if(D.mhall){const q=($('#mffq')||{}).value||'';if(!q.trim())return;mhQ=q;const rc=document.querySelector('[data-act=rclose]');if(rc)rc.click();setTimeout(()=>{tab='minhaj';mhG=-1;$('#view').scrollTop=0;render()},60)}
});

/* عند الخروج من التطبيق (واتساب مثلاً): نحرر الذاكرة غير الضرورية حتى ما يقتل النظام الصفحة، فالرجوع يصير فوري بدل إعادة تحميل كاملة */
document.addEventListener('visibilitychange',()=>{if(!document.hidden)return;try{
 for(const k in tabStore)if(k!==tab)delete tabStore[k];
 const keepP=mfCur&&mfCur.x?mfCur.x.p:null;for(const k in MFP)if(+k!==keepP)delete MFP[k];
 const keepB=mhCur?mhCur.b:mhB;for(const k in MHN)if(k!==keepB)delete MHN[k];
 if(typeof LQC!=='undefined'&&LQC&&!lqT)LQC=null;
}catch(e){}});

/* اختيار خط التطبيق من الإعدادات */
(function(){const st=document.createElement('style');st.textContent=Object.entries(window.AF_LIST||{}).map(([k,v])=>v[1].map(f=>`@font-face{font-family:"AFP_${k}";src:url("${f[0]}") format("woff");font-weight:${f[1]};font-display:swap}`).join('')+`.afp[data-afp=${k}]{font-family:"AFP_${k}",serif}`).join('');document.head.appendChild(st)})();
document.addEventListener('click',e=>{const b=e.target.closest('[data-af]');if(!b)return;const k=b.dataset.af;S.set.af=k;save();window.applyAF(k);document.querySelectorAll('.afo').forEach(x=>x.classList.toggle('on',x.dataset.af===k));buzz&&buzz();toast('تغيّر خط التطبيق إلى «'+window.AF_LIST[k][0]+'»')});

/* أقسام الرئيسية: الأقسام اللي يفتح منها المستخدم كتباً أكثر تطلع أولاً كـ«مقترح لك» */
function homeSecs(){const hit=S.secHit||{};const top=Object.entries(hit).filter(([k,n])=>n>=2&&SECTIONS.some(x=>x.k===k&&!x.nohome)).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k])=>k);
 return [...top.map(k=>({...SECTIONS.find(x=>x.k===k),sug:1})),...SECTIONS.filter(x=>!top.includes(x.k)&&!x.nohome)]}
function localRail(kind){const ids=kind==='want'?Object.entries(S.lib).filter(([id,e])=>(e.want||e.s==='want')&&S.books[id]).sort((a,b)=>(b[1].last||0)-(a[1].last||0)).map(([id])=>id):Object.entries(S.fav).filter(([id])=>S.books[id]).sort((a,b)=>b[1]-a[1]).map(([id])=>id);
 if(!ids.length)return '';const T=kind==='want'?['bookmark-simple','قائمة القراءة','want']:['heart','المفضلة','fav'];
 return `<section><h2><span><i class="ph-duotone ph-${T[0]}" style="color:var(--gold)"></i> ${T[1]} <small class="mut" style="font-weight:500;font-size:13px">${ar(ids.length)}</small></span><button data-golib="${T[2]}">عرض الكل<i class="ph-bold ph-caret-left"></i></button></h2><div class="rail">${ids.slice(0,12).map(id=>card(S.books[id])).join('')}</div></section>`}
function home(){
 if(uiM())return homeM();
 const reading=Object.entries(S.lib).filter(([id,e])=>e.s==='reading'&&S.books[id]).sort((a,b)=>(b[1].last||0)-(a[1].last||0)).map(([id])=>S.books[id]);
 const m=S.days[today()]||0,g=S.set.goal,fr=Math.min(1,m/g),C=2*Math.PI*29,h=new Date().getHours();
 const hero=reading.length?reading.slice(0,3).map(b=>{const e=S.lib[b.id];return `<div class="hero">${cover(b)}<div><h3>${esc(b.t)}</h3><div class="mut">${esc(b.a||srcOf(b.src)?.n||'')}</div>${b.kind==='wiki'||e.pages?`<div class="bar"><b style="width:${pctOf(b.id)}%"></b></div><div class="mut">${e.pages?`صفحة ${ar(e.p)} من ${ar(e.pages)}${e.parts>1?` · الجزء ${ar((e.part||0)+1)} من ${ar(e.parts)}`:''}`:''} · ${ar(pctOf(b.id))}٪</div>`:'<div class="mut" style="margin-top:8px">يُقرأ بقارئ المصدر</div>'}<button class="btn" style="margin-top:12px" data-read="${esc(b.id)}"><i class="ph-fill ph-book-open-text"></i>تابع القراءة</button></div></div>`}).join('')
  :`<div class="hero"><div class="cv" style="--c1:#c79a2e;--c2:#6b4a12"><b>مداد</b><i>مكتبتك</i></div><div><span class="badge"><i class="ph-fill ph-sparkle"></i>مرحباً بك</span><h3>ملايين الكتب بين يديك</h3><div class="mut">ابحث في ويكي مصدر وأرشيف الإنترنت وOpen Library وGutenberg من مكان واحد.</div><button class="btn" style="margin-top:12px" data-tab="explore" data-focus="1"><i class="ph-bold ph-magnifying-glass"></i>ابدأ البحث</button></div></div>`;
 const n=reading.length||1;
 return `<div class="top"><div class="logo"><img class="lgimg" src="icons/icon-192.png?v=2" alt="">مداد</div><span class="mut greet"><i class="ph-duotone ph-${h<12?'sun-horizon':h<18?'sun':'moon-stars'}"></i>${h<12?'صباح الخير':h<18?'نهارك سعيد':'مساء الخير'}</span></div>
 ${installCard()}
 <div class="qcards"><button class="qcard" data-act="qopen"><span class="qstar"><i class="ph-fill ph-book-open"></i></span><span><b>القرآن الكريم</b><small>١١٤ سورة · تلاوات مرتّلة ومجوّدة وتعليمية · تفاسير</small></span><i class="ph-bold ph-caret-left"></i></button><button class="qcard njcard" data-act="nahj"><span class="qstar"><i class="ph-fill ph-scroll"></i></span><span><b>نهج البلاغة</b><small>المتن · ٢٠ كتاباً بين شرح ودراسة مع شرح محتوى كل كتاب</small></span><i class="ph-bold ph-caret-left"></i></button><button class="qcard mfcard" data-mfhome="1"><span class="qstar"><i class="ph-fill ph-key"></i></span><span><b>مفاتيح الجنان</b><small>الأدعية · الزيارات · أعمال الشهور والأيام</small></span><i class="ph-bold ph-caret-left"></i></button><button class="qcard mhcard" data-mhhome="1"><span class="qstar"><i class="ph-fill ph-scales"></i></span><span><b>منهاج الصالحين</b><small>رسالة السيد السيستاني · مع البحث بالمسائل</small></span><i class="ph-bold ph-caret-left"></i></button><button class="qcard wlcard" data-sec="waeli"><span class="qstar"><i class="ph-fill ph-microphone-stage"></i></span><span><b>الشيخ أحمد الوائلي</b><small>محاضراته المسموعة، كتبه، دواوينه، وسيرته</small></span><i class="ph-bold ph-caret-left"></i></button><button class="qcard ntcard" data-tab="notes"><span class="qstar">${MI('notes')}</span><span><b>دفتري</b><small>${(S.nbs||[]).length?ar(S.nbs.length)+' دفتر · ':''}دفاتر بأقلام احترافية وسبورة</small></span><i class="ph-bold ph-caret-left"></i></button></div>
 <button class="sbar" data-tab="explore" data-focus="1"><i class="ph-duotone ph-magnifying-glass"></i>ابحث في ${ar(enabled().length)} مصادر…</button><button class="askbar" data-act="askopen"><span class="askic"><i class="ph-fill ph-sparkle"></i></span><span class="asktx"><b>اسأل مداد</b><small>اسأل عن آية، دعاء، خطبة… ويجاوبك بالمصادر</small></span><i class="ph-bold ph-caret-left askgo"></i></button>
 <div class="feat" id="feat">${hero}</div>
 ${n>1?`<div class="dots">${[...Array(Math.min(n,3))].map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</div>`:''}
 ${localRail('want')}${localRail('fav')}
 <div class="duo one"><div class="goal gh"><svg viewBox="0 0 70 70"><circle cx="35" cy="35" r="29" fill="none" stroke="var(--line)" stroke-width="7"/><circle class="ring" cx="35" cy="35" r="29" fill="none" stroke="var(--gold)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${C*fr} ${C}" transform="rotate(-90 35 35)"/><text x="35" y="41" text-anchor="middle" font-size="17" font-weight="700" fill="currentColor">${ar(m)}</text></svg><div class="ghx"><span class="mut">هدف القراءة اليوم</span><b>${ar(m)} من ${ar(g)} دقيقة</b><span class="mut"><i class="ph-fill ph-fire fire"></i> ${ar(streak())} أيام متتالية</span></div></div>
</div>
 ${dailyCard()}
 ${[...new Set(SECTIONS.map(x=>x.g))].map(g=>`<h2>${g==='عام'?'الأقسام':g}</h2><div class="cats">${SECTIONS.filter(c=>c.g===g).map((c,ci)=>`<button class="cat" data-sec="${c.k}" style="--cc:${c.c};--i:${ci}"><em><i class="ph-duotone ph-${c.ic}"></i></em><span>${c.t}</span><i class="ph-bold ph-caret-left cgo"></i></button>`).join('')}</div>`).join('')}
 ${homeSecs().map(sec=>`<section data-shelf-k="${sec.k}"><h2><span><i class="ph-duotone ph-${sec.ic}" style="color:${sec.c}"></i> ${sec.sug?'<small class="sugt">مقترح لك</small> ':''}${sec.t}</span><button data-sec="${sec.k}">عرض الكل<i class="ph-bold ph-caret-left"></i></button></h2><p class="mut" style="margin:-8px 0 10px;font-size:13px">${sec.d}</p><div id="sh-${sec.k}">${skel(4)}</div></section>`).join('')}
 <p class="mut" style="text-align:center;font-size:12px;margin-top:24px">كل الكتب من مصادر مرخّصة أو ملكية عامة</p>`;
}

/* شريط المقترحات الفخم أعلى كل قسم: بطاقات كبيرة تتمرر يمين ويسار مع تثبيت (snap)، البطاقة الوسطى تكبر، ونقاط ومؤشر، وتقليب تلقائي هادئ يتوقف عند اللمس */
function featPick(r){const fullT=b=>['hw','tr','wiki','nahj'].includes(b.kind)||(b.kind==='gut'&&b.txt);
 const L=r.filter(b=>b.cover&&b.t&&b.t.length<90).map((b,i)=>({b,w:(fullT(b)?3:0)+(b.lang==='ar'?2:0)+(b.a?1:0)-i*.02}));L.sort((x,y)=>y.w-x.w);
 const by=new Map();L.forEach(({b})=>{if(!by.has(b.src))by.set(b.src,[]);by.get(b.src).push(b)});const qs=[...by.values()],out=[];
 /* كل يوم عشرة غيرها: نبدي من مكان مختلف بين أفضل ٣٠ كتاب من كل مصدر */const dn=dayN();for(let k=0;out.length<10&&qs.some(q=>q.length);k++){const q=qs[(k+dn)%qs.length];if(q.length)out.push(q.splice((dn*7+k*5)%Math.min(30,q.length),1)[0])}
 return out}
function featDraw(r,pending){const sf=$('#secfeat');if(!sf||!curSec||q)return;if(sf.dataset.k===curSec.k)return;const P=featPick(r);if(P.length<(pending?6:3))return;sf.dataset.k=curSec.k;
 sf.innerHTML=`<section class="sfeat" style="--cc:${curSec.c}"><div class="fthead"><span class="ftt"><i class="ph-fill ph-sparkle"></i> مقترحات من ${esc(curSec.t)}</span><span class="ftnum">${ar(1)} / ${ar(P.length)}</span></div>
 <div class="fttrack">${P.map((b,i)=>{const s=srcOf(b.src),c=b.c||pal(b.t);return `<button class="fts${i?'':' on'}" data-open="${esc(b.id)}" style="--c1:${c[0]};--c2:${c[1]}"><span class="ftglow"></span><span class="ftcv">${cover(b)}</span><span class="fttx">${s?`<span class="ftsrc"><i style="background:${s.c}"></i>${esc(s.n)}</span>`:''}<b>${esc(b.t)}</b>${b.a?`<em>${esc(b.a)}</em>`:''}<span class="ftgo">${['hw','tr','wiki','nahj'].includes(b.kind)||b.txt?'اقرأ الآن':'تفاصيل الكتاب'}<i class="ph-bold ph-caret-left"></i></span></span></button>`}).join('')}</div>
 <div class="ftdots">${P.map((_,i)=>`<i data-fti="${i}" class="${i?'':'on'}"></i>`).join('')}</div></section>`;
 const f=sf.firstElementChild,tr=f.querySelector('.fttrack'),sl=[...tr.children],dots=[...f.querySelectorAll('.ftdots i')],num=f.querySelector('.ftnum');f._cur=0;
 f._set=i=>{if(i===f._cur&&sl[i].classList.contains('on'))return;f._cur=i;sl.forEach((x,j)=>x.classList.toggle('on',j===i));dots.forEach((x,j)=>x.classList.toggle('on',j===i));num.textContent=ar(i+1)+' / '+ar(sl.length)};
 f._go=i=>{const t=sl[(i+sl.length)%sl.length];const d=t.getBoundingClientRect(),tb=tr.getBoundingClientRect();tr.scrollBy({left:(d.left+d.width/2)-(tb.left+tb.width/2),behavior:'smooth'})};
 if('IntersectionObserver' in window){const io=new IntersectionObserver(en=>{en.forEach(e=>{if(e.isIntersecting)f._set(sl.indexOf(e.target))})},{root:tr,threshold:.62});sl.forEach(x=>io.observe(x))}
 const hold=()=>{f._hold=Date.now()+9000};tr.addEventListener('pointerdown',hold,{passive:true});tr.addEventListener('touchstart',hold,{passive:true});tr.addEventListener('wheel',hold,{passive:true});
 f.querySelector('.ftdots').addEventListener('click',e=>{const d=e.target.closest('[data-fti]');if(d){hold();f._go(+d.dataset.fti)}});
 requestAnimationFrame(()=>f.classList.add('in'))}
setInterval(()=>{const f=document.querySelector('#secfeat .sfeat');if(!f||!f._go||document.hidden||(f._hold||0)>Date.now()||document.querySelector('.nav.scr'))return;const b=f.getBoundingClientRect();if(b.top<0||b.bottom>innerHeight-60)return;f._go(f._cur+1)},5200);

const SEC_AU={"wnovels":[["روائيون عالميون",[["دان براون","روائي أمريكي · شيفرة دافنشي",["دان براون"]],["وليم شكسبير","مسرحي وشاعر إنجليزي",["شكسبير"]],["ليو تولستوي","روائي روسي · الحرب والسلام",["تولستوي"]],["فيودور دوستويفسكي","روائي روسي · الجريمة والعقاب",["دوستويفسكي"]],["فيكتور هوجو","روائي فرنسي · البؤساء",["فيكتور هوجو","فيكتور هيجو"]],["تشارلز ديكنز","روائي إنجليزي · أوليفر تويست",["ديكنز"]],["أجاثا كريستي","ملكة الروايات البوليسية",["أجاثا كريستي"]],["آرثر كونان دويل","شيرلوك هولمز",["كونان دويل"]],["جول فيرن","خيال علمي ومغامرات",["جول فيرن"]],["باولو كويلو","روائي برازيلي · الخيميائي",["باولو كويلو","كويلو"]],["غابرييل غارسيا ماركيز","روائي كولومبي · مئة عام من العزلة",["ماركيز"]],["فرانز كافكا","روائي تشيكي · المسخ",["كافكا"]],["ألبير كامو","روائي فرنسي · الغريب",["ألبير كامو"]],["جورج أورويل","روائي إنجليزي · ١٩٨٤",["أورويل"]],["إرنست همنغواي","روائي أمريكي · العجوز والبحر",["همنغواي","همنجواي"]],["أنطون تشيخوف","قاص روسي",["تشيخوف"]],["ألكسندر دوما","روائي فرنسي · الكونت دي مونت كريستو",["ألكسندر دوما"]],["مارك توين","روائي أمريكي · توم سوير",["مارك توين"]],["جين أوستن","روائية إنجليزية · كبرياء وتحامل",["جين أوستن"]],["أوسكار وايلد","أديب إيرلندي · صورة دوريان غراي",["أوسكار وايلد"]],["إدغار آلان بو","قصص الرعب والغموض",["آلان بو"]],["هاروكي موراكامي","روائي ياباني",["موراكامي"]],["ستيفن كينغ","روائي أمريكي · الرعب",["ستيفن كينج","ستيفن كينغ"]],["خالد حسيني","روائي أفغاني · عداء الطائرة الورقية",["خالد حسيني"]],["إليف شافاك","روائية تركية · قواعد العشق الأربعون",["إليف شافاق","إليف شافاك"]],["ميلان كونديرا","روائي تشيكي",["كونديرا"]],["جبران خليل جبران","أديب لبناني · النبي",["جبران خليل جبران"]]]]],"anovels":[["روائيون عرب",[["نجيب محفوظ","نوبل للآداب · الثلاثية",["نجيب محفوظ"]],["جرجي زيدان","روايات تاريخ الإسلام",["جرجي زيدان"]],["طه حسين","عميد الأدب العربي · الأيام",["طه حسين"]],["توفيق الحكيم","عودة الروح · يوميات نائب في الأرياف",["توفيق الحكيم"]],["أحمد خالد توفيق","يوتوبيا · ما وراء الطبيعة",["أحمد خالد توفيق"]],["أحمد مراد","الفيل الأزرق · تراب الماس",["أحمد مراد"]],["غسان كنفاني","رجال في الشمس",["غسان كنفاني"]],["الطيب صالح","موسم الهجرة إلى الشمال",["الطيب صالح"]],["عبد الرحمن منيف","مدن الملح",["عبد الرحمن منيف"]],["يوسف إدريس","أمير القصة القصيرة",["يوسف إدريس"]],["إحسان عبد القدوس","لا أنام · في بيتنا رجل",["إحسان عبد القدوس"]],["يوسف السباعي","السقا مات · إني راحلة",["يوسف السباعي"]],["مصطفى لطفي المنفلوطي","النظرات · العبرات",["المنفلوطي"]],["محمود تيمور","رائد القصة العربية",["محمود تيمور"]],["حنا مينه","الشراع والعاصفة",["حنا مينه"]],["نجيب الكيلاني","الرواية الإسلامية",["نجيب الكيلاني"]],["أحلام مستغانمي","ذاكرة الجسد",["أحلام مستغانمي"]],["عباس محمود العقاد","سارة · العبقريات",["العقاد"]],["إبراهيم عبد القادر المازني","إبراهيم الكاتب",["المازني"]],["غائب طعمة فرمان","روائي عراقي · النخلة والجيران",["غائب طعمة فرمان"]],["فؤاد التكرلي","روائي عراقي · الرجع البعيد",["فؤاد التكرلي"]],["سنان أنطون","روائي عراقي · وحدها شجرة الرمان",["سنان أنطون"]]]]],"novels":[["روائيون عالميون",[["دان براون","روائي أمريكي · شيفرة دافنشي",["دان براون"]],["وليم شكسبير","مسرحي وشاعر إنجليزي",["شكسبير"]],["ليو تولستوي","روائي روسي · الحرب والسلام",["تولستوي"]],["فيودور دوستويفسكي","روائي روسي · الجريمة والعقاب",["دوستويفسكي"]],["فيكتور هوجو","روائي فرنسي · البؤساء",["فيكتور هوجو","فيكتور هيجو"]],["تشارلز ديكنز","روائي إنجليزي · أوليفر تويست",["ديكنز"]],["أجاثا كريستي","ملكة الروايات البوليسية",["أجاثا كريستي"]],["آرثر كونان دويل","شيرلوك هولمز",["كونان دويل"]],["جول فيرن","خيال علمي ومغامرات",["جول فيرن"]],["باولو كويلو","روائي برازيلي · الخيميائي",["باولو كويلو","كويلو"]],["غابرييل غارسيا ماركيز","روائي كولومبي · مئة عام من العزلة",["ماركيز"]],["فرانز كافكا","روائي تشيكي · المسخ",["كافكا"]],["ألبير كامو","روائي فرنسي · الغريب",["ألبير كامو"]],["جورج أورويل","روائي إنجليزي · ١٩٨٤",["أورويل"]],["إرنست همنغواي","روائي أمريكي · العجوز والبحر",["همنغواي","همنجواي"]],["أنطون تشيخوف","قاص روسي",["تشيخوف"]],["ألكسندر دوما","روائي فرنسي · الكونت دي مونت كريستو",["ألكسندر دوما"]],["مارك توين","روائي أمريكي · توم سوير",["مارك توين"]],["جين أوستن","روائية إنجليزية · كبرياء وتحامل",["جين أوستن"]],["أوسكار وايلد","أديب إيرلندي · صورة دوريان غراي",["أوسكار وايلد"]],["إدغار آلان بو","قصص الرعب والغموض",["آلان بو"]],["هاروكي موراكامي","روائي ياباني",["موراكامي"]],["ستيفن كينغ","روائي أمريكي · الرعب",["ستيفن كينج","ستيفن كينغ"]],["خالد حسيني","روائي أفغاني · عداء الطائرة الورقية",["خالد حسيني"]],["إليف شافاك","روائية تركية · قواعد العشق الأربعون",["إليف شافاق","إليف شافاك"]],["ميلان كونديرا","روائي تشيكي",["كونديرا"]],["جبران خليل جبران","أديب لبناني · النبي",["جبران خليل جبران"]]]],["روائيون عرب",[["نجيب محفوظ","نوبل للآداب · الثلاثية",["نجيب محفوظ"]],["جرجي زيدان","روايات تاريخ الإسلام",["جرجي زيدان"]],["طه حسين","عميد الأدب العربي · الأيام",["طه حسين"]],["توفيق الحكيم","عودة الروح · يوميات نائب في الأرياف",["توفيق الحكيم"]],["أحمد خالد توفيق","يوتوبيا · ما وراء الطبيعة",["أحمد خالد توفيق"]],["أحمد مراد","الفيل الأزرق · تراب الماس",["أحمد مراد"]],["غسان كنفاني","رجال في الشمس",["غسان كنفاني"]],["الطيب صالح","موسم الهجرة إلى الشمال",["الطيب صالح"]],["عبد الرحمن منيف","مدن الملح",["عبد الرحمن منيف"]],["يوسف إدريس","أمير القصة القصيرة",["يوسف إدريس"]],["إحسان عبد القدوس","لا أنام · في بيتنا رجل",["إحسان عبد القدوس"]],["يوسف السباعي","السقا مات · إني راحلة",["يوسف السباعي"]],["مصطفى لطفي المنفلوطي","النظرات · العبرات",["المنفلوطي"]],["محمود تيمور","رائد القصة العربية",["محمود تيمور"]],["حنا مينه","الشراع والعاصفة",["حنا مينه"]],["نجيب الكيلاني","الرواية الإسلامية",["نجيب الكيلاني"]],["أحلام مستغانمي","ذاكرة الجسد",["أحلام مستغانمي"]],["عباس محمود العقاد","سارة · العبقريات",["العقاد"]],["إبراهيم عبد القادر المازني","إبراهيم الكاتب",["المازني"]],["غائب طعمة فرمان","روائي عراقي · النخلة والجيران",["غائب طعمة فرمان"]],["فؤاد التكرلي","روائي عراقي · الرجع البعيد",["فؤاد التكرلي"]],["سنان أنطون","روائي عراقي · وحدها شجرة الرمان",["سنان أنطون"]]]]],"poetry":[["شعراء",[["أبو الطيب المتنبي","شاعر العربية الأكبر",["المتنبي"]],["امرؤ القيس","صاحب المعلقة",["امرؤ القيس"]],["أبو العلاء المعري","اللزوميات · رسالة الغفران",["المعري"]],["أبو تمام","الحماسة",["أبو تمام"]],["البحتري","شاعر العصر العباسي",["البحتري"]],["أبو نواس","شاعر بغداد",["أبو نواس"]],["أحمد شوقي","أمير الشعراء",["أحمد شوقي"]],["حافظ إبراهيم","شاعر النيل",["حافظ إبراهيم"]],["محمد مهدي الجواهري","شاعر العرب الأكبر · العراق",["الجواهري"]],["بدر شاكر السياب","رائد الشعر الحر · العراق",["السياب"]],["نازك الملائكة","رائدة الشعر الحر · العراق",["نازك الملائكة"]],["معروف الرصافي","شاعر عراقي",["الرصافي"]],["نزار قباني","شاعر المرأة",["نزار قباني"]],["محمود درويش","شاعر فلسطين",["محمود درويش"]],["أبو القاسم الشابي","إرادة الحياة",["الشابي"]],["إيليا أبو ماضي","شاعر المهجر",["إيليا أبو ماضي"]]]]],"history":[["مؤرخون",[["ابن خلدون","المقدمة · العبر",["ابن خلدون"]],["الطبري","تاريخ الرسل والملوك",["تاريخ الطبري","الطبري"]],["ابن كثير","البداية والنهاية",["ابن كثير"]],["المسعودي","مروج الذهب",["المسعودي"]],["ابن الأثير","الكامل في التاريخ",["ابن الأثير"]],["المقريزي","الخطط · السلوك",["المقريزي"]],["جواد علي","المفصل في تاريخ العرب · العراق",["جواد علي"]],["علي الوردي","لمحات اجتماعية من تاريخ العراق",["علي الوردي"]],["عبد العزيز الدوري","مؤرخ عراقي",["عبد العزيز الدوري"]],["ول ديورانت","قصة الحضارة",["ول ديورانت"]],["فيليب حتي","تاريخ العرب",["فيليب حتي"]],["أرنولد توينبي","دراسة للتاريخ",["توينبي"]],["هيرودوت","أبو التاريخ",["هيرودوت"]]]]],"philo":[["فلاسفة",[["أفلاطون","الجمهورية",["أفلاطون"]],["أرسطو","المعلم الأول",["أرسطو"]],["الفارابي","المعلم الثاني · آراء أهل المدينة الفاضلة",["الفارابي"]],["ابن سينا","الشفاء · الإشارات",["ابن سينا"]],["ابن رشد","تهافت التهافت",["ابن رشد"]],["أبو حامد الغزالي","تهافت الفلاسفة",["الغزالي"]],["الملا صدرا","الحكمة المتعالية",["ملا صدرا","صدر المتألهين"]],["محمد باقر الصدر","فلسفتنا",["محمد باقر الصدر"]],["ديكارت","مقال عن المنهج",["ديكارت"]],["إيمانويل كانط","نقد العقل المحض",["كانط"]],["هيغل","فينومينولوجيا الروح",["هيجل","هيغل"]],["فريدريك نيتشه","هكذا تكلم زرادشت",["نيتشه"]],["جان بول سارتر","الوجودية",["سارتر"]],["برتراند راسل","تاريخ الفلسفة الغربية",["برتراند راسل"]],["زكي نجيب محمود","فيلسوف مصري",["زكي نجيب محمود"]],["عبد الرحمن بدوي","موسوعة الفلسفة",["عبد الرحمن بدوي"]]]]],"psych":[["علماء النفس",[["سيغموند فرويد","التحليل النفسي",["فرويد"]],["كارل يونغ","علم النفس التحليلي",["يونج","يونغ"]],["ألفريد أدلر","علم النفس الفردي",["أدلر"]],["إريك فروم","فن الحب · الخوف من الحرية",["إريك فروم"]],["فيكتور فرانكل","الإنسان يبحث عن المعنى",["فرانكل"]],["مصطفى حجازي","التخلف الاجتماعي",["مصطفى حجازي"]]]]],"self":[["مؤلفون",[["ديل كارنيجي","دع القلق وابدأ الحياة",["ديل كارنيجي"]],["ستيفن كوفي","العادات السبع",["ستيفن كوفي"]],["إبراهيم الفقي","قوة التفكير",["إبراهيم الفقي"]],["نابليون هيل","فكر وازدد ثراءً",["نابليون هيل"]],["روبن شارما","الراهب الذي باع سيارته الفيراري",["روبن شارما"]],["مارك مانسون","فن اللامبالاة",["مارك مانسون"]]]]],"social":[["مفكرون",[["علي الوردي","وعاظ السلاطين · مهزلة العقل البشري",["علي الوردي"]],["مالك بن نبي","مشكلات الحضارة",["مالك بن نبي"]],["علي شريعتي","العودة إلى الذات",["علي شريعتي"]],["عبد الرحمن الكواكبي","طبائع الاستبداد",["الكواكبي"]],["إدوارد سعيد","الاستشراق",["إدوارد سعيد"]],["محمد عابد الجابري","نقد العقل العربي",["الجابري"]],["قاسم أمين","تحرير المرأة",["قاسم أمين"]],["ماكس فيبر","علم الاجتماع",["ماكس فيبر"]]]]],"politics":[["مفكرون سياسيون",[["نيكولو مكيافيلي","الأمير",["مكيافيلي","ميكافيلي"]],["جان جاك روسو","العقد الاجتماعي",["روسو"]],["مونتسكيو","روح الشرائع",["مونتسكيو"]],["توماس هوبز","اللفياثان",["هوبز"]],["جون لوك","في الحكم المدني",["جون لوك"]],["محمد حسنين هيكل","صحفي ومؤرخ سياسي",["محمد حسنين هيكل"]],["نعوم تشومسكي","نقد السلطة والإعلام",["تشومسكي"]]]]],"heritage":[["أدباء",[["الجاحظ","البيان والتبيين · البخلاء",["الجاحظ"]],["ابن المقفع","كليلة ودمنة",["ابن المقفع"]],["أبو حيان التوحيدي","الإمتاع والمؤانسة",["التوحيدي"]],["أبو الفرج الأصفهاني","الأغاني",["الأصفهاني"]],["ابن قتيبة","عيون الأخبار",["ابن قتيبة"]],["بديع الزمان الهمذاني","المقامات",["الهمذاني"]],["الحريري","مقامات الحريري",["الحريري"]],["مصطفى صادق الرافعي","وحي القلم",["الرافعي"]],["ميخائيل نعيمة","الغربال",["ميخائيل نعيمة"]],["مي زيادة","أديبة لبنانية",["مي زيادة"]]]]],"science":[["علماء",[["ابن الهيثم","المناظر",["ابن الهيثم"]],["الخوارزمي","الجبر والمقابلة",["الخوارزمي"]],["ألبرت أينشتاين","النسبية",["أينشتاين"]],["تشارلز داروين","أصل الأنواع",["داروين"]],["كارل ساغان","الكون",["كارل ساجان","كارل ساغان"]],["ستيفن هوكينغ","تاريخ موجز للزمن",["هوكينج","هوكينغ"]],["أحمد زويل","نوبل للكيمياء",["أحمد زويل"]]]]],"kids":[["كتّاب الأطفال",[["كامل كيلاني","رائد أدب الأطفال",["كامل كيلاني"]],["يعقوب الشاروني","قصص الأطفال",["يعقوب الشاروني"]],["هانز كريستيان أندرسن","حكايات خرافية",["أندرسن"]],["الأخوان غريم","حكايات الأطفال",["جريم","غريم"]],["لافونتين","حكايات على لسان الحيوان",["لافونتين"]],["محمد عطية الأبراشي","قصص للأطفال",["الأبراشي"]]]]],"religion":[["علماء",[["الشيخ المفيد","الإرشاد · المقنعة",["الشيخ المفيد"]],["الشيخ الطوسي","التهذيب · الاستبصار",["الطوسي"]],["العلامة الحلي","تذكرة الفقهاء",["العلامة الحلي"]],["الشهيد الأول","اللمعة الدمشقية",["الشهيد الأول"]],["السيد الخوئي","منهاج الصالحين",["الخوئي"]],["محمد باقر الصدر","الفتاوى الواضحة · اقتصادنا",["محمد باقر الصدر"]],["مرتضى مطهري","مفكر إسلامي",["مطهري"]],["السيد الطباطبائي","الميزان",["الطباطبائي"]],["ابن تيمية","مجموع الفتاوى",["ابن تيمية"]],["النووي","رياض الصالحين",["النووي"]],["ابن قيم الجوزية","زاد المعاد",["ابن القيم"]]]]],"tafsir":[["مفسرون",[["الطبري","جامع البيان",["تفسير الطبري"]],["الطبرسي","مجمع البيان",["الطبرسي"]],["الطباطبائي","الميزان في تفسير القرآن",["الطباطبائي"]],["القرطبي","الجامع لأحكام القرآن",["القرطبي"]],["ابن كثير","تفسير القرآن العظيم",["تفسير ابن كثير"]],["الزمخشري","الكشاف",["الزمخشري"]],["فخر الدين الرازي","مفاتيح الغيب",["الرازي"]],["السيد الخوئي","البيان في تفسير القرآن",["الخوئي"]]]]],"hadith":[["محدّثون",[["الكليني","الكافي",["الكليني"]],["الشيخ الصدوق","من لا يحضره الفقيه",["الصدوق"]],["العلامة المجلسي","بحار الأنوار",["المجلسي"]],["الحر العاملي","وسائل الشيعة",["الحر العاملي"]],["البخاري","الصحيح",["البخاري"]],["مسلم بن الحجاج","صحيح مسلم",["صحيح مسلم"]],["النووي","الأربعين النووية",["النووي"]]]]],"world":[["أدباء عالميون",[["دان براون","روائي أمريكي · شيفرة دافنشي",["دان براون"]],["وليم شكسبير","مسرحي وشاعر إنجليزي",["شكسبير"]],["ليو تولستوي","روائي روسي · الحرب والسلام",["تولستوي"]],["فيودور دوستويفسكي","روائي روسي · الجريمة والعقاب",["دوستويفسكي"]],["فيكتور هوجو","روائي فرنسي · البؤساء",["فيكتور هوجو","فيكتور هيجو"]],["تشارلز ديكنز","روائي إنجليزي · أوليفر تويست",["ديكنز"]],["أجاثا كريستي","ملكة الروايات البوليسية",["أجاثا كريستي"]],["آرثر كونان دويل","شيرلوك هولمز",["كونان دويل"]],["جول فيرن","خيال علمي ومغامرات",["جول فيرن"]],["باولو كويلو","روائي برازيلي · الخيميائي",["باولو كويلو","كويلو"]],["غابرييل غارسيا ماركيز","روائي كولومبي · مئة عام من العزلة",["ماركيز"]],["فرانز كافكا","روائي تشيكي · المسخ",["كافكا"]],["ألبير كامو","روائي فرنسي · الغريب",["ألبير كامو"]],["جورج أورويل","روائي إنجليزي · ١٩٨٤",["أورويل"]],["إرنست همنغواي","روائي أمريكي · العجوز والبحر",["همنغواي","همنجواي"]],["أنطون تشيخوف","قاص روسي",["تشيخوف"]],["ألكسندر دوما","روائي فرنسي · الكونت دي مونت كريستو",["ألكسندر دوما"]],["مارك توين","روائي أمريكي · توم سوير",["مارك توين"]],["جين أوستن","روائية إنجليزية · كبرياء وتحامل",["جين أوستن"]],["أوسكار وايلد","أديب إيرلندي · صورة دوريان غراي",["أوسكار وايلد"]],["إدغار آلان بو","قصص الرعب والغموض",["آلان بو"]],["هاروكي موراكامي","روائي ياباني",["موراكامي"]],["ستيفن كينغ","روائي أمريكي · الرعب",["ستيفن كينج","ستيفن كينغ"]],["خالد حسيني","روائي أفغاني · عداء الطائرة الورقية",["خالد حسيني"]],["إليف شافاك","روائية تركية · قواعد العشق الأربعون",["إليف شافاق","إليف شافاك"]],["ميلان كونديرا","روائي تشيكي",["كونديرا"]],["جبران خليل جبران","أديب لبناني · النبي",["جبران خليل جبران"]]]]]};
/* نفس طريقة البحث العام بالضبط (بدون فلتر لغة عند المصدر لأن كثير من الكتب العربية بلا بيانات لغة)، لكل تهجئة، مع بحث أرشيف الإنترنت بكل الحقول */
const auJobs=al=>al.slice(0,3).flatMap(x=>[...enabled().filter(z=>z.id!=='lv').map(z=>({src:z.id,q:x,o:{ts:z.id==='ia'}})),{src:'ia',q:x,o:{}},{src:'ia',q:`"${x}"`,o:{}}]);
/* مطابقة المؤلف بكل الطرق: حقل المؤلف أو العنوان أو الوصف، وبكل تهجئات الاسم */
function auHit(sec,b){const A=sec._auA||(sec._auA=(sec.aus||[sec.au]).map(n=>({n:AN(n),w:qWords(n).map(qStem)})));const X=bIx(b);const D=AN(b.d||'');
 return A.some(({n,w})=>{if(!w.length)return false;if(X.A.includes(n)||X.T.includes(n)||(n.length>4&&D.includes(n)))return true;let ca=0,ct=0;w.forEach(t=>{ca+=wMatch(t,X.aw)[0];ct+=wMatch(t,X.tw)[0]});return ca/w.length>=.7||(w.length>1&&ct/w.length>=.85)})}
/* ===== أقسام داخل كل قسم: الكل، الأكثر قراءة (أرقام حقيقية)، الأحدث، والمؤلفون مع صفحة لكل مؤلف ===== */
let secTab='all',authFrom=null;
const AUBAD=/^(مجهول|غير معروف|unknown|anonymous|مؤلف|مجموعة مؤلفين|various|n\/a|-)$|كتب|كتاب|مكتب|موقع|منتدى|دار |مؤسسة|مجموعة|pdf|www|\.com|نسخة/i;
function authorsOf(r){const m=new Map();r.forEach(b=>{String(b.a||'').split(/[،,;]| و (?=\S)/).slice(0,2).forEach(a0=>{const a=a0.replace(/\(.*?\)|\[.*?\]|\d{3,4}\s*-?\s*\d{0,4}|(تأليف|ترجمة|مترجم|المؤلف|تحقيق)\s*:?/g,'').replace(/\s+/g,' ').trim();if(a.length<3||a.length>40||AUBAD.test(a))return;const k=AN(a);let x=m.get(k);if(!x){x={n:a,c:0,cv:[],ar:/[؀-ۿ]/.test(a)};m.set(k,x)}x.c++;if(b.cover&&x.cv.length<3)x.cv.push(b.cover)})});
 return [...m.values()].filter(x=>x.c>=3&&x.ar&&x.n.split(' ').length>=2).sort((a,b)=>b.c-a.c||b.cv.length-a.cv.length).slice(0,36)}
const auIni=n=>{const w=n.replace(/^(ال|أبو|ابو|عبد)\s?/,'').split(' ').filter(Boolean);return (w[0]||n)[0]+((w[1]||'')[0]||'')};
const authCard=a=>{const c=pal(a.n);return `<button class="auc" data-au="${esc(a.n)}" style="--c1:${c[0]};--c2:${c[1]}"><span class="auav">${esc(auIni(a.n))}</span><span class="aucv">${a.cv.map(u=>`<img src="${esc(u)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">`).join('')}</span><b>${esc(a.n)}</b><small>${ar(a.c)} ${a.c>2&&a.c<11?'كتب':'كتاب'}</small></button>`};
const auCard=(a,i)=>{const [n,d]=a,c=pal(n);return `<button class="auc cur" data-au="${esc(n)}" data-auq="${esc(a[2].join(';'))}" style="--c1:${c[0]};--c2:${c[1]};--d:${Math.min(i,14)*30}ms"><span class="auav">${esc(auIni(n))}</span><b>${esc(n)}</b><small>${esc(d)}</small><span class="augo">كتبه<i class="ph-bold ph-caret-left"></i></span></button>`};
function openAuthor(name,qs){const base=curSec&&!curSec.au?curSec:null;authFrom={q,from:tab,prev:curSec&&curSec.au?authFrom:null,sec:curSec,title:curTitle,results,rstat,jobs:curJobs,tab:secTab,y:$('#view').scrollTop};
 const c=pal(name);const sec={k:'au:'+AN(name),au:name,t:name,g:base?base.t:'المؤلفون',ic:'feather',c:c[1],d:`كتب ${name} المتوفرة بالعربية من كل المصادر المفتوحة`,arOnly:1,jobs:[]};const al=[...new Set([name,...(qs||[])])];sec.au=al[0];sec.aus=al;
 sec.jobs=auJobs(al);
 q='';fSrc='all';fOpen=false;tab='explore';curTitle=name;curSec=sec;secTab='all';results=[];rstat={};render();searchAll('',{jobs:sec.jobs,title:name,sec});$('#view').scrollTop=0}
/* نرجّع استكشف لصفحة البحث. إذا طالعين لتبويب ثاني نفرّغ الشاشة حتى ما تنحفظ صفحة القسم على إنها صفحة استكشف */
function exReset(leave){q='';curTitle='';curSec=null;curJobs=null;authFrom=null;secFrom=null;results=[];rstat={};stoken++;delete tabStore.explore;if(leave&&tab==='explore')$('#view').textContent=''}
function authBack(){const f=authFrom;if(f.from!=='explore'){exReset(true);tab=f.from;render();requestAnimationFrame(()=>{$('#view').scrollTop=f.y});return}
 authFrom=f.prev||null;q=f.q||'';curSec=f.sec;curTitle=f.title;results=f.results;rstat=f.rstat;curJobs=f.jobs;secTab=f.tab;stoken++;render();if(q||curTitle)drawResultsNow();requestAnimationFrame(()=>{$('#view').scrollTop=f.y})}
document.addEventListener('click',e=>{const t=e.target.closest('[data-stab],[data-au]');if(!t)return;
 if(t.dataset.au){openAuthor(t.dataset.au,t.dataset.auq?t.dataset.auq.split(';'):null);return}
 const k=t.dataset.stab;if(k===secTab)return;secTab=k;document.querySelectorAll('#stabs button').forEach(b=>{const on=b.dataset.stab===k;b.classList.toggle('on',on);const i=b.firstElementChild;i.className=i.className.replace(/ph-(fill|duotone) /,on?'ph-fill ':'ph-duotone ')});
 resFKey='';drawResultsNow();const st=$('#stabs'),v=$('#view');if(st){const y=st.getBoundingClientRect().top-v.getBoundingClientRect().top+v.scrollTop-70;if(v.scrollTop>y)v.scrollTop=y}});
/* ===================== الواجهة العصرية + دفتري (ملاحظات وسبورة) ===================== */
const MI=(n,c)=>`<svg class="mi${c?' '+c:''}" aria-hidden="true"><use href="#mi-${n}"/></svg>`;
const uiM=()=>S.set.ui==='m';
function applyUI(){document.body.classList.toggle('ui-m',uiM())}
/* ---------- الرئيسية العصرية: رأس شخصي، بحث، كبسولات، شبكة مربعات (بنتو)، متابعة القراءة، رفوف ---------- */
function homeM(){
 const reading=Object.entries(S.lib).filter(([id,e])=>e.s==='reading'&&S.books[id]).sort((a,b)=>(b[1].last||0)-(a[1].last||0)).map(([id])=>S.books[id]);
 const m=S.days[today()]||0,g=S.set.goal||20,fr=Math.min(1,m/g),h=new Date().getHours(),st=streakN();
 const cur=reading[0],ce=cur?S.lib[cur.id]:null,cp=cur?pctOf(cur.id):0;
 const caps=SECTIONS.filter(c=>!['nahj'].includes(c.k)).slice(0,14);
 
 return `<div class="mh-top"><div><small>${h<5?'ليلة هادئة':h<12?'صباح الخير':h<18?'نهارك سعيد':'مساء الخير'}</small><h1>مداد</h1></div>
 <div class="mh-chips"><span class="mh-chip" title="أيام متتالية">${MI('flame')}<b>${ar(st)}</b></span><button class="mh-ring" data-tab="profile" style="--p:${Math.round(fr*100)}" aria-label="هدف اليوم"><span>${ar(m)}</span></button></div></div>
 <button class="mh-search" data-tab="explore" data-focus="1">${MI('search')}<span>ابحث عن كتاب، مؤلف، أو موضوع…</span><em>${ar(enabled().length)} مصدر</em></button>
 <div class="mh-caps">${caps.map(c=>`<button class="mh-cap" data-sec="${c.k}" style="--cc:${c.c}"><i class="ph-duotone ph-${c.ic}"></i>${esc(c.t)}</button>`).join('')}</div>
 <div class="mh-bento">
  <button class="mb mb-q" data-act="qopen"><span class="mb-ic">${MI('quran')}</span><span class="mb-tx"><b>القرآن الكريم</b><small>١١٤ سورة · تلاوات وتفاسير</small></span><span class="mb-go">${MI('chev')}</span></button>
  <button class="mb mb-n" data-tab="nahj"><span class="mb-ic">${MI('nahj')}</span><span class="mb-tx"><b>نهج البلاغة</b><small>المتن والشروح</small></span></button>
  <button class="mb mb-m" data-tab="mafatih"><span class="mb-ic">${MI('key')}</span><span class="mb-tx"><b>مفاتيح الجنان</b><small>أدعية وزيارات</small></span></button>
  <button class="mb mb-h" data-tab="minhaj"><span class="mb-ic">${MI('scale')}</span><span class="mb-tx"><b>منهاج الصالحين</b><small>رسالة السيد السيستاني</small></span></button>
  <button class="mb mb-w" data-sec="waeli"><span class="mb-ic"><i class="ph-duotone ph-microphone-stage"></i></span><span class="mb-tx"><b>الشيخ أحمد الوائلي</b><small>محاضرات وكتب ودواوين</small></span></button>
  <button class="mb mb-d" data-tab="notes"><span class="mb-ic">${MI('notes')}</span><span class="mb-tx"><b>دفتري</b><small>${(S.nbs||[]).length?ar(S.nbs.length)+' دفتر':'دفاتر وسبورة'}</small></span></button>
 </div>
 <button class="sblib" data-tab="srcbook"><i class="ph-duotone ph-notebook"></i><span><b>دفتر المصادر</b><small>${sbAll().length?ar(sbAll().length)+(sbAll().length<3?' دفتر':' دفاتر'):'لخّص وقارن واسأل عدة كتب سوية'}</small></span><i class="ph-bold ph-caret-left"></i></button>
 ${cur?`<h2 class="mh-h">${MI('book')}تابع القراءة</h2><button class="mh-cont" data-read="${esc(cur.id)}">${cover(cur)}<span class="mh-ct"><b>${esc(cur.t)}</b><small>${esc(cur.a||srcOf(cur.src)?.n||'')}</small><span class="mh-bar"><i style="width:${cp}%"></i></span><em>${cp?ar(cp)+'٪ مقروء':'ابدأ من حيث توقفت'}</em></span><span class="mh-play">${MI('chev')}</span></button>
 ${reading.length>1?`<div class="mh-rail">${reading.slice(1,10).map(b=>`<button class="mh-mini" data-read="${esc(b.id)}">${cover(b)}<small>${esc(b.t)}</small></button>`).join('')}</div>`:''}`:''}
 ${localRail('want')}${localRail('fav')}
 ${dailyCard()}
 ${[...new Set(SECTIONS.map(x=>x.g))].map(gg=>`<h2 class="mh-h">${MI('compass')}${gg==='عام'?'الأقسام':gg}</h2><div class="mh-grid">${SECTIONS.filter(c=>c.g===gg).map(c=>`<button class="mh-sq" data-sec="${c.k}" style="--cc:${c.c}"><span class="mh-sqi"><i class="ph-duotone ph-${c.ic}"></i></span><b>${esc(c.t)}</b><small>${esc((c.d||'').split(/[،,:·]/)[0].slice(0,40))}</small></button>`).join('')}</div>`).join('')}
 ${homeSecs().map(sec=>`<section data-shelf-k="${sec.k}"><h2><span><i class="ph-duotone ph-${sec.ic}" style="color:${sec.c}"></i> ${sec.sug?'<small class="sugt">مقترح لك</small> ':''}${sec.t}</span><button data-sec="${sec.k}">عرض الكل<i class="ph-bold ph-caret-left"></i></button></h2><div class="rail" id="sh-${sec.k}">${'<div class="skel"></div>'.repeat(4)}</div></section>`).join('')}
 <p class="mut" style="text-align:center;font-size:12px;margin-top:24px">كل الكتب من مصادر مرخّصة أو ملكية عامة</p>`}
function streakN(){let n=0;const d=new Date();for(let i=0;i<400;i++){const k=new Date(d.getTime()-i*864e5).toISOString().slice(0,10);if((S.days[k]||0)>0)n++;else if(i>0)break}return n}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ui]');if(!b)return;S.set.ui=b.dataset.ui;save();applyUI();document.querySelectorAll('.uio').forEach(x=>x.classList.toggle('on',x.dataset.ui===S.set.ui));toast(S.set.ui==='m'?'تفعّلت الواجهة العصرية':'رجعت الواجهة الأصلية');delete tabStore.home});

/* ===================== دفتري بأسلوب Notein: دفاتر بأغلفة، صفحات متعددة، أقلام احترافية، تحديد بالحبل، أشكال، نصوص ===================== */
const NB_COVERS=[['#3b2157','#6a3fa0'],['#0f5132','#2d9466'],['#14214a','#2f4fa0'],['#7a2340','#c2416b'],['#7c4a03','#c79a2e'],['#1f2937','#4b5563'],['#0e7490','#22a3c4'],['#9a3412','#ea7a3c']];
const NB_TPL=[['blank','سادة'],['lines','مسطّر'],['grid','مربّعات'],['dots','نقاط'],['cornell','كورنيل'],['music','نوتة']];
const NB_PAPER={white:'#ffffff',paper:'#fffdf7',cream:'#f6efdf',gray:'#f1f2f4',board:'#1f2a24',night:'#15131c'};
const NB_INK=['#111827','#5b3a85','#1d4ed8','#0e7490','#15803d','#65a30d','#c79a2e','#ea580c','#dc2626','#db2777','#ffffff','#94a3b8'];
const NB_TOOLS=[['pen','fountain','قلم حبر'],['ball','ball','جاف'],['brush','brush','فرشاة'],['hl','hl','تظليل'],['eraser','eraser','ممحاة'],['lasso','lasso','تحديد'],['shape','shapes','أشكال'],['text','text','نص'],['image','image','صورة'],['laser','laser','ليزر'],['hand','hand','تحريك']];
const NB_FONTS=[['ekalem','كالم'],['amiri','أميري'],['naskh','نسخ'],['plex','حديث'],['tajawal','تجوّل'],['cairo','القاهرة'],['reem','كوفي']];
const nbVib=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
const PW=1000,PH=1414;
function nbMigrate(){if(S.nbs)return;S.nbs=[];(S.notes||[]).forEach((n,i)=>{const id='b'+n.id;S.nbs.push({id,t:n.t||'ملاحظة',cv:i%NB_COVERS.length,tp:n.pp==='plain'?'blank':(n.pp||'lines'),pc:n.pc==='board'?'board':n.pc==='night'?'night':n.pc==='cream'?'cream':'paper',u:n.u||Date.now(),np:1,th:n.th||''});
 IDB.get('nt:'+n.id).then(st=>{const k=PW/370;const strokes=(Array.isArray(st)?st:[]).map(s=>({t:s.t==='marker'?'brush':s.t,c:s.c,w:s.w*k*.9,sh:s.sh,p:s.p.map((v,j)=>j%3===2?v:v*k)}));const texts=n.tx?[{id:'x1',x:60,y:60,w:880,fs:42,c:/board|night/.test(n.pc)?'#f4f1ea':'#111827',v:n.tx}]:[];IDB.set('nb:'+id,{pages:[{s:strokes,x:texts}]}).catch(()=>{})}).catch(()=>{})});save()}
/* ---------- المكتبة: دفاتر بأغلفة ---------- */
function notes(){nbMigrate();const L=[...S.nbs].sort((a,b)=>(b.u||0)-(a.u||0));
 return `<div class="njtop"><button class="ib" data-tab="home" aria-label="رجوع">${MI('back')}</button><div class="njt"><h1>دفتري</h1><small>${L.length?ar(L.length)+' دفتر':'دفاتر بصفحات وأقلام احترافية'}</small></div></div>
 <div class="nbshelf"><button class="nbbook nbadd" data-nbnew="1"><span class="nbcv">${MI('plus')}</span><b>دفتر جديد</b><small>اختر الغلاف والورق</small></button>${L.map(n=>{const c=NB_COVERS[n.cv%NB_COVERS.length];return `<div class="nbbook" style="--c1:${c[0]};--c2:${c[1]}"><button class="nbcv" data-nbopen="${n.id}" aria-label="${esc(n.t)}"><span class="nbspine"></span><span class="nblbl"><b>${esc(n.t||'دفتر')}</b><small>${ar(n.np||1)} ${n.np>2&&n.np<11?'صفحات':'صفحة'}</small></span>${n.th?`<img class="nbth" src="${n.th}" alt="">`:''}</button><div class="nbmeta"><span><b>${esc(n.t||'دفتر')}</b><small>${new Date(n.u||Date.now()).toLocaleDateString('ar-IQ',{day:'numeric',month:'short'})}</small></span><button class="nbmore" data-nbmenu="${n.id}" aria-label="خيارات">${MI('more')}</button></div></div>`}).join('')}</div>`}
function nbSheet(n){nbSheetIn();const isNew=!n;n=n||{t:'',cv:(S.nbs.length)%NB_COVERS.length,tp:'lines',pc:'paper'};const sh=$('#sheet');
 sh.innerHTML=`<div class="grab"></div><h3 style="margin:4px 0 14px">${isNew?'دفتر جديد':'تعديل الدفتر'}</h3><input class="nbname" id="nbname" placeholder="اسم الدفتر" value="${esc(n.t||'')}" maxlength="60">
 <div class="nblab">الغلاف</div><div class="nbcovs">${NB_COVERS.map((c,i)=>`<button class="nbcvo ${i===n.cv?'on':''}" data-nbcv="${i}" style="--c1:${c[0]};--c2:${c[1]}"></button>`).join('')}</div>
 <div class="nblab">قالب الورق</div><div class="nbtpls">${NB_TPL.map(([k,l])=>`<button class="nbtp ${k===n.tp?'on':''}" data-nbtp="${k}"><span class="nbtpv tp-${k}"></span>${l}</button>`).join('')}</div>
 <div class="nblab">لون الورق</div><div class="nbpcs">${Object.entries(NB_PAPER).map(([k,c])=>`<button class="ntsw ${k===n.pc?'on':''}" data-nbpc="${k}" style="--c:${c}"></button>`).join('')}</div>
 <button class="btn full" style="margin-top:18px" data-nbsave="${isNew?'':n.id}">${isNew?'إنشاء الدفتر':'حفظ'}</button>${isNew?'':`<button class="btn alt full" style="margin-top:8px;color:var(--bad)" data-nbdel="${n.id}">${MI('trash')} حذف الدفتر</button>`}`;
 sh._nb={cv:n.cv,tp:n.tp,pc:n.pc};($('#sheet').classList.add('on'),$('#scrim').classList.add('on'))}
document.addEventListener('click',e=>{const t=e.target.closest('[data-nbnew],[data-nbopen],[data-nbmenu],[data-nbcv],[data-nbtp],[data-nbpc],[data-nbsave],[data-nbdel]');if(!t)return;const d=t.dataset,sh=$('#sheet');
 if(d.nbnew)nbSheet(null);else if(d.nbopen)nbOpen(d.nbopen);else if(d.nbmenu)nbSheet(S.nbs.find(x=>x.id===d.nbmenu));
 else if(d.nbcv!=null){sh._nb.cv=+d.nbcv;sh.querySelectorAll('[data-nbcv]').forEach(b=>b.classList.toggle('on',b===t))}else if(d.nbtp){sh._nb.tp=d.nbtp;sh.querySelectorAll('[data-nbtp]').forEach(b=>b.classList.toggle('on',b===t))}else if(d.nbpc){sh._nb.pc=d.nbpc;sh.querySelectorAll('[data-nbpc]').forEach(b=>b.classList.toggle('on',b===t))}
 else if(d.nbsave!=null){const nm=($('#nbname').value||'').trim()||'دفتر جديد';if(d.nbsave){const n=S.nbs.find(x=>x.id===d.nbsave);Object.assign(n,sh._nb,{t:nm,u:Date.now()});save();closeSheet();render()}else{const n={id:'b'+Date.now().toString(36),t:nm,...sh._nb,u:Date.now(),np:1,th:''};S.nbs.push(n);save();IDB.set('nb:'+n.id,{pages:[{s:[],x:[]}]}).then(()=>{closeSheet();nbOpen(n.id)})}}
 else if(d.nbdel){if(confirm('تحذف هذا الدفتر بكل صفحاته؟')){S.nbs=S.nbs.filter(x=>x.id!==d.nbdel);{const did=d.nbdel;IDB.get('nb:'+did).then(dd=>{(dd&&dd.pages||[]).forEach(p=>{if(p.im)IDB.del(p.im).catch(()=>{});(p.o||[]).forEach(q=>IDB.del(q.k).catch(()=>{}))});IDB.del('nb:'+did).catch(()=>{})}).catch(()=>{})}save();closeSheet();render()}}});

/* ---------- المحرّر ---------- */
let NB=null;
const nbDefaultTool=()=>({pen:{c:'#111827',w:4,pre:['#111827','#1d4ed8','#dc2626']},ball:{c:'#1d4ed8',w:3,pre:['#111827','#1d4ed8','#15803d']},brush:{c:'#5b3a85',w:9,pre:['#5b3a85','#c79a2e','#0e7490']},hl:{c:'#facc15',w:22,pre:['#facc15','#86efac','#f9a8d4']},eraser:{w:24},shape:{c:'#111827',w:4,k:'rect',pre:['#111827','#dc2626','#1d4ed8']},text:{c:'#111827',w:42,pre:['#111827','#dc2626','#1d4ed8']}});
async function nbOpen(id,goPg){const n=S.nbs.find(x=>x.id===id);if(!n)return;let d=await IDB.get('nb:'+id).catch(()=>null);if(!d||!Array.isArray(d.pages)||!d.pages.length)d={pages:[{s:[],x:[]}]};
 const ims=await nbLoadImgs(d);
 const T=S.nbTools||(S.nbTools=nbDefaultTool());
 NB={n,d,tool:S.nbTool||'pen',T,sh:false,undo:[],redo:[],sel:null,penSeen:false,cur:0,z:1,tp:new Map(),ims};if(goPg!=null)setTimeout(()=>{if(!NB)return;const p=nbPage(goPg),bx=$('#nbpages');if(p&&bx){bx.scrollTop+=p.getBoundingClientRect().top-bx.getBoundingClientRect().top-10;NB.cur=goPg;nbPgLabel()}},80);
 let v=$('#ntv');if(!v){v=document.createElement('section');v.id='ntv';document.body.appendChild(v)}
 v.innerHTML=`<header class="ntbar"><button class="ib" data-nbx="close" aria-label="رجوع">${MI('back')}</button><input class="ntttl" value="${esc(n.t||'')}" maxlength="60" aria-label="اسم الدفتر"><span class="nbsv" id="nbsv">${MI('check')}</span><button class="nbzc" id="nbzc" data-nbx="zoomreset" aria-label="رجوع للحجم الطبيعي"><span>١٠٠٪</span></button><button class="nbpg" id="nbpg" data-nbx="pages" aria-label="كل الصفحات">١/١</button><button class="ib" data-nbx="undo" aria-label="تراجع">${MI('undo')}</button><button class="ib" data-nbx="redo" aria-label="إعادة">${MI('redo')}</button><button class="ib" data-nbx="menu" aria-label="المزيد">${MI('more')}</button></header>
 <div class="nbtb"><div class="nbtools">${NB_TOOLS.map(([k,ic,l])=>`<button class="nbt" data-nbt="${k}" aria-label="${l}">${MI(ic)}</button>`).join('')}</div><div class="nbsub" id="nbsub"></div></div>
 <div class="ntmenu" id="ntmenu"><div class="ntm-l">قالب الورق</div><div class="ntm-row">${NB_TPL.map(([k,l])=>`<button data-nbtpl="${k}">${l}</button>`).join('')}</div><div class="ntm-l">لون الورق</div><div class="ntm-row">${Object.entries(NB_PAPER).map(([k,c])=>`<button class="ntsw" data-nbpaper="${k}" style="--c:${c}"></button>`).join('')}</div><div class="ntm-act"><button data-nbx="addpage">${MI('addpage')}صفحة جديدة بعد الحالية</button><button data-nbx="pages">${MI('pages')}كل الصفحات</button><button data-nbx="zoomin">${MI('zoomin')}تكبير الصفحة</button><button data-nbx="png">${MI('share')}مشاركة الصفحة كصورة</button><button data-nbx="pngall">${MI('share')}مشاركة الدفتر كامل</button><button data-nbx="clearpg">${MI('eraser')}مسح الصفحة</button><button data-nbx="delpg" class="bad">${MI('trash')}حذف الصفحة</button></div></div>
 <div class="nbpages" id="nbpages"></div>${(()=>{const c=NB_COVERS[n.cv%NB_COVERS.length];return `<div class="nbcover" style="--c1:${c[0]};--c2:${c[1]}" aria-hidden="true"><span class="nbspine"></span><b>${esc(n.t||'دفتر')}</b></div>`})()}`;
 v.classList.add('on');document.body.classList.add('nt-open');nbBuild();nbUi();nbPinch($('#nbpages'));{const cv=v.querySelector('.nbcover');if(cv)cv.addEventListener('animationend',()=>cv.remove())}
 $('.ntttl').addEventListener('input',e=>{NB.n.t=e.target.value;nbSave()});nbRW=innerWidth;addEventListener('resize',nbResize)}
function nbPaperDark(){return /board|night/.test(NB.n.pc)}
function nbBuild(){const box=$('#nbpages');nbFreeAll(box);box.style.setProperty('--z',NB.z);box.innerHTML=`<div class="nbzm" style="width:${NB.z*100}%">`+NB.d.pages.map((pp,i)=>`<div class="nbpw"><div class="nbp tp-${NB.n.tp} ${nbPaperDark()?'dark':''} ${pp.im?'hasim':''}" data-pg="${i}" style="--paper:${NB_PAPER[NB.n.pc]||'#fff'}">${pp.im&&NB.ims[pp.im]?`<img class="nbim" src="${NB.ims[pp.im].u}" alt="" draggable="false">`:''}<div class="nbo"></div><canvas class="nbc"></canvas><canvas class="nbl"></canvas><div class="nbx"></div></div><div class="nbpn">${ar(i+1)}</div></div>`).join('')+`<button class="nbaddp" data-nbx="addend">${MI('addpage')}<span>صفحة جديدة</span></button></div>`;
 NB.W=box.querySelector('.nbp').clientWidth;NB.k=NB.W/PW;/* نحدّ دقة اللوحة بالتكبير حتى ما تتجاوز حد ذاكرة المتصفح */NB.dpr=Math.min(2,devicePixelRatio||1,Math.sqrt(4e6/(NB.W*NB.W*PH/PW)));{const zc=$('#nbzc');if(zc){zc.classList.toggle('on',NB.z>1.01);zc.querySelector('span').textContent=ar(Math.round(NB.z*100))+'٪'}}
 box.querySelectorAll('.nbp').forEach(p=>{p.style.height=(NB.W*PH/PW)+'px';nbTexts(+p.dataset.pg);nbObjs(+p.dataset.pg)});
 if(NB.io)NB.io.disconnect();NB.io=new IntersectionObserver(en=>en.forEach(e=>{const i=+e.target.dataset.pg;if(e.isIntersecting)nbPaint(i);else nbFree(i)}),{root:box,rootMargin:NB.z>1.2?'35% 0px':'120% 0px'});box.querySelectorAll('.nbp').forEach(p=>NB.io.observe(p));
 if(NB.io2)NB.io2.disconnect();NB.io2=new IntersectionObserver(en=>{en.forEach(e=>{if(e.isIntersecting&&e.intersectionRatio>.4){NB.cur=+e.target.dataset.pg;nbPgLabel()}})},{root:box,threshold:[.4]});box.querySelectorAll('.nbp').forEach(p=>NB.io2.observe(p));
 box.querySelectorAll('.nbp').forEach(p=>nbBind(p));nbPgLabel()}
function nbPgLabel(){const l=$('#nbpg');if(l)l.innerHTML=MI('pages')+ar(NB.cur+1)+'/'+ar(NB.d.pages.length)}
const nbPage=i=>document.querySelector(`.nbp[data-pg="${i}"]`);
function nbCanvasFit(cv){const p=cv.parentElement,w=p.clientWidth;const W=Math.round(w*NB.dpr),H=Math.round(W*PH/PW);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}return cv}
function nbPaint(i,skip){const p=nbPage(i);if(!p)return;const cv=nbCanvasFit(p.querySelector('.nbc'));const x=cv.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);const sc=cv.width/PW;const S2=skip?NB.d.pages[i].s.filter((_,k)=>!skip.includes(k)):NB.d.pages[i].s;
 S2.forEach(s=>nbDrawStroke(x,s,sc));if(NB.sel&&NB.sel.pg===i&&!skip)nbSelBox(x,sc)}
function nbFree(i){const p=nbPage(i);if(!p)return;const cv=p.querySelector('.nbc');cv.width=1;cv.height=1}
/* آيفون ما يحرر ذاكرة اللوحات القديمة بسرعة؛ نصفّرها يدوياً قبل إعادة البناء حتى ما يعلگ التطبيق بعد التكبير */
function nbFreeAll(box){if(box)box.querySelectorAll('canvas').forEach(c=>{c.width=0;c.height=0})}
/* رسم ضربة: القلم الحبر والفرشاة بسمك متغيّر حسب الضغط والسرعة، الجاف موحّد، التظليل شفاف تحت الحبر، الأشكال هندسية */
function nbDrawStroke(x,s,sc,from){x.save();const p=s.p,n=p.length/3;x.strokeStyle=s.c;x.fillStyle=s.c;x.lineCap='round';x.lineJoin='round';
 if(s.sh){x.shadowColor=s.c;x.shadowBlur=Math.max(4,s.w*sc*2.2)}
 if(s.t==='hl'){const dk=NB&&/board|night/.test(NB.n.pc);x.globalAlpha=dk?.38:.5;x.globalCompositeOperation=dk?'source-over':'multiply';x.lineCap='butt';x.shadowBlur=0}
 if(s.t==='erase'){x.globalCompositeOperation='destination-out';x.shadowBlur=0}
 if(s.t==='shape'){x.lineWidth=s.w*sc;const [x0,y0,,x1,y1]=p.map(v=>v*sc);x.beginPath();if(s.k==='rect')x.rect(Math.min(x0,x1),Math.min(y0,y1),Math.abs(x1-x0),Math.abs(y1-y0));else if(s.k==='ell')x.ellipse((x0+x1)/2,(y0+y1)/2,Math.abs(x1-x0)/2,Math.abs(y1-y0)/2,0,0,7);else{x.moveTo(x0,y0);x.lineTo(x1,y1);if(s.k==='arrow'){const a=Math.atan2(y1-y0,x1-x0),L=Math.max(14,s.w*sc*4);x.moveTo(x1,y1);x.lineTo(x1-L*Math.cos(a-.45),y1-L*Math.sin(a-.45));x.moveTo(x1,y1);x.lineTo(x1-L*Math.cos(a+.45),y1-L*Math.sin(a+.45))}}x.stroke();x.restore();return}
 if(n===1){x.beginPath();x.arc(p[0]*sc,p[1]*sc,Math.max(.6,s.w*sc*(s.t==='ball'||s.t==='hl'||s.t==='erase'?.5:p[2]*.55)),0,7);x.fill();x.restore();return}
 if(s.t==='ball'||s.t==='hl'||s.t==='erase'){x.lineWidth=s.w*sc;x.beginPath();const st=Math.max(0,(from||0)-2);x.moveTo(p[st*3]*sc,p[st*3+1]*sc);for(let i=st+1;i<n-1;i++){const xa=p[i*3]*sc,ya=p[i*3+1]*sc,xb=p[(i+1)*3]*sc,yb=p[(i+1)*3+1]*sc;x.quadraticCurveTo(xa,ya,(xa+xb)/2,(ya+yb)/2)}x.lineTo(p[(n-1)*3]*sc,p[(n-1)*3+1]*sc);x.stroke();x.restore();return}
 for(let i=Math.max(1,from||1);i<n;i++){const x0=p[(i-1)*3],y0=p[(i-1)*3+1],x1=p[i*3],y1=p[i*3+1];const xm0=i>1?(p[(i-2)*3]+x0)/2:x0,ym0=i>1?(p[(i-2)*3+1]+y0)/2:y0;x.beginPath();x.lineWidth=Math.max(.5,s.w*sc*(p[(i-1)*3+2]+p[i*3+2])/2);x.moveTo(xm0*sc,ym0*sc);x.quadraticCurveTo(x0*sc,y0*sc,(x0+x1)/2*sc,(y0+y1)/2*sc);x.stroke()}x.restore()}
function nbSelBox(x,sc){const b=NB.sel.b;x.save();x.setLineDash([8,6]);x.strokeStyle='#5b3a85';x.lineWidth=1.5*NB.dpr;x.strokeRect((b[0]-12)*sc,(b[1]-12)*sc,(b[2]-b[0]+24)*sc,(b[3]-b[1]+24)*sc);x.restore()}
/* ---------- اللمس والقلم: طبقة حيّة منفصلة بسياق منخفض التأخير، دمج الأحداث، وتوقّع الحركة ---------- */
function nbBind(pg){const i=+pg.dataset.pg,live=pg.querySelector('.nbl');let lx=null,cur=null,raf=0,drawn=0,erasedAny=false,lasso=null,drag=null,pinch=new Map(),las=null,holdT=0,did=null,shE=null,shRaf=0;
 const box=$('#nbpages');const pos=e=>{const r=pg.getBoundingClientRect(),k=r.width/PW;return [(e.clientX-r.left)/k,(e.clientY-r.top)/k]};
 const ctxL=()=>{if(!lx){nbCanvasFit(live);lx=live.getContext('2d',{desynchronized:true,alpha:true})||live.getContext('2d')}return lx};
 const frame=()=>{raf=0;if(!cur)return;const x=ctxL(),sc=live.width/PW;const n=cur.p.length/3;
  if(cur.t==='erase'){const mc=nbCanvasFit(pg.querySelector('.nbc')).getContext('2d');nbDrawStroke(mc,cur,mc.canvas.width/PW,drawn);drawn=Math.max(1,n-1)}
  else if(cur.t==='pen'||cur.t==='brush'){nbDrawStroke(x,cur,sc,drawn);drawn=Math.max(1,n-1)}
  else{x.clearRect(0,0,live.width,live.height);nbDrawStroke(x,cur,sc)}};
 /* إلغاء الرسم الجاري لما يبدأ التكبير بإصبعين */
 pg._resetLive=()=>{if(lx){live.width=1;live.height=1;lx=null}};pg._cancel=()=>{did=null;clearTimeout(holdT);if(raf){cancelAnimationFrame(raf);raf=0}const er=cur&&cur.t==='erase';cur=null;lasso=null;las=null;if(lx)lx.clearRect(0,0,live.width,live.height);if(er)nbPaint(i)};
 /* ليزر: أثر متوهّج يختفي وحده وما ينحفظ */
 const lasLoop=()=>{if(!las)return;const now=performance.now(),x=ctxL(),sc=live.width/PW,D=650;las.pts=las.pts.filter(q=>now-q[2]<D);x.clearRect(0,0,live.width,live.height);
  if(!las.pts.length){if(las.up){las=null;return}}else{x.save();x.lineCap='round';x.lineJoin='round';for(let k=1;k<las.pts.length;k++){const a=las.pts[k-1],b=las.pts[k],al=Math.max(0,1-(now-b[2])/D);x.globalAlpha=al;x.shadowColor='#ff2d55';x.shadowBlur=14*NB.dpr;x.strokeStyle='#ff2d55';x.lineWidth=7*sc*(.4+al*.6);x.beginPath();x.moveTo(a[0]*sc,a[1]*sc);x.lineTo(b[0]*sc,b[1]*sc);x.stroke();x.shadowBlur=0;x.strokeStyle='#fff';x.lineWidth=2.4*sc*al;x.stroke()}const t=las.pts[las.pts.length-1];if(!las.up){x.globalAlpha=1;x.shadowColor='#ff2d55';x.shadowBlur=18*NB.dpr;x.fillStyle='#ff2d55';x.beginPath();x.arc(t[0]*sc,t[1]*sc,6*sc,0,7);x.fill();x.shadowBlur=0;x.fillStyle='#fff';x.beginPath();x.arc(t[0]*sc,t[1]*sc,2.6*sc,0,7);x.fill()}x.restore()}
  requestAnimationFrame(lasLoop)};
 /* ارسم واثبت القلم: يتحوّل الخط لشكل هندسي مضبوط */
 const armHold=()=>{clearTimeout(holdT);if(!cur||cur.t==='shape'||!['pen','ball','brush'].includes(cur.t))return;holdT=setTimeout(()=>{if(!cur||cur.t==='shape')return;const r=nbRecog(cur);if(!r)return;if(raf){cancelAnimationFrame(raf);raf=0}cur={t:'shape',k:r.k,c:cur.c,w:cur.t==='brush'?cur.w*.6:cur.w*(cur.t==='pen'?.85:1),sh:cur.sh,p:r.p,_lock:r.k!=='line'};const x=ctxL();x.clearRect(0,0,live.width,live.height);nbDrawStroke(x,cur,live.width/PW);nbVib(14);live.classList.remove('snap');void live.offsetWidth;live.classList.add('snap')},520)};
 /* تعديل الأشكال: نقاط بالأطراف/الزوايا للتكبير والتصغير بحرية، وسحب الشكل نفسه لتحريكه */
 const shH=s=>s.k==='line'||s.k==='arrow'?[[0,1],[3,4]]:[[0,1],[3,1],[0,4],[3,4]];
 const shHit=(s,X,Y,selected)=>{const R0=34/NB.k,p=s.p;let bh=null,bd=R0;for(const c of shH(s)){const d=Math.hypot(p[c[0]]-X,p[c[1]]-Y);if(d<bd){bd=d;bh=c}}if(bh)return{m:'h',c:bh};const tol=Math.max((selected?30:22)/NB.k,(s.w||3)*1.5);
  if(s.k==='line'||s.k==='arrow'){const ax=p[0],ay=p[1],bx=p[3],by=p[4],L2=(bx-ax)**2+(by-ay)**2||1,t=Math.max(0,Math.min(1,((X-ax)*(bx-ax)+(Y-ay)*(by-ay))/L2));if(Math.hypot(ax+t*(bx-ax)-X,ay+t*(by-ay)-Y)<tol)return{m:'move'};return null}
  const x0=Math.min(p[0],p[3]),x1=Math.max(p[0],p[3]),y0=Math.min(p[1],p[4]),y1=Math.max(p[1],p[4]);return X>x0-tol&&X<x1+tol&&Y>y0-tol&&Y<y1+tol?{m:'move'}:null};
 pg._shDraw=(s,withStroke)=>{const x=ctxL(),sc=live.width/PW,d=NB.dpr;x.clearRect(0,0,live.width,live.height);if(!s)return;if(withStroke)nbDrawStroke(x,s,sc);const p=s.p,x0=Math.min(p[0],p[3])*sc,x1=Math.max(p[0],p[3])*sc,y0=Math.min(p[1],p[4])*sc,y1=Math.max(p[1],p[4])*sc;x.save();
  if(s.k!=='line'&&s.k!=='arrow'){x.setLineDash([5*d,4*d]);x.strokeStyle='rgba(91,58,133,.7)';x.lineWidth=1.3*d;x.strokeRect(x0-6*d,y0-6*d,x1-x0+12*d,y1-y0+12*d);x.setLineDash([])}
  shH(s).forEach(c=>{const hx=p[c[0]]*sc,hy=p[c[1]]*sc;x.beginPath();x.arc(hx,hy,9*d,0,7);x.fillStyle='#c79a2e';x.shadowColor='rgba(0,0,0,.3)';x.shadowBlur=5*d;x.fill();x.shadowBlur=0;x.lineWidth=2.5*d;x.strokeStyle='#fff';x.stroke()});x.restore()};
 const push=(e)=>{const [X,Y]=pos(e);const p=cur.p,L=p.length;const px=p[L-3],py=p[L-2];const dist=Math.hypot(X-px,Y-py);if(dist<1.2)return 0;
  let f=.5;if(cur.t==='pen'||cur.t==='brush'){const pr=e.pointerType==='pen'&&e.pressure>0?e.pressure:.5;const dt=Math.max(1,e.timeStamp-(cur._t||e.timeStamp-16));const v=dist/dt;cur._t=e.timeStamp;const sp=Math.min(1.25,Math.max(cur.t==='brush'?.35:.55,1.3-v*(cur.t==='brush'?.9:.45)));f=(.45+pr*(cur.t==='brush'?1.3:.9))*sp;f=p[L-1]*.6+f*.4}p.push(Math.round(X*10)/10,Math.round(Y*10)/10,Math.round(f*100)/100);return 1};
 const down=e=>{if(NB.tool==='hand'||NB.tool==='text'||NB.tool==='image')return;if(e.pointerType==='pen')NB.penSeen=true;
  if(e.pointerType==='touch'){pinch.set(e.pointerId,e.clientY);if(NB.penSeen){move._y=e.clientY;move._x=e.clientX;return}/* إصبع ثاني = تكبير، نلغي الخط وما نرسم */if(NB.tp.size>=2||pinch.size>=2||(did!=null&&did!==e.pointerId)){pg._cancel();return}}
  e.preventDefault();try{pg.setPointerCapture(e.pointerId)}catch(_){}did=e.pointerId;
  const [X,Y]=pos(e);
  if(NB.sel&&NB.sel.pg===i&&NB.tool==='lasso'){const b=NB.sel.b;if(X>b[0]-20&&X<b[2]+20&&Y>b[1]-20&&Y<b[3]+20){drag={x:X,y:Y,dx:0,dy:0};nbSnap(i);/* نرفع المحدّد لطبقة منفصلة ونحرّكها على معالج الرسوم، فالسحب فوري وسلس */const lx2=ctxL(),sc=live.width/PW;lx2.clearRect(0,0,live.width,live.height);const sel=NB.sel.ids.map(k=>NB.d.pages[i].s[k]);sel.forEach(s=>nbDrawStroke(lx2,s,sc));nbSelBox(lx2,sc);nbPaint(i,NB.sel.ids);return}nbSelClear()}
  if(NB.tool==='eraser'&&NB.T.eraser.m==='stroke'){nbSnap(i);erasedAny=false;move._e=[X,Y];if(nbErase(i,X,Y))erasedAny=true;return}
  if(NB.tool==='eraser'){/* ممحاة جزئية: تمسح بس المكان اللي تمر عليه */cur={t:'erase',c:'#000',w:NB.T.eraser.w,p:[Math.round(X*10)/10,Math.round(Y*10)/10,.5]};drawn=0;if(!raf)raf=requestAnimationFrame(frame);return}
  if(NB.tool==='lasso'){lasso=[X,Y];return}
  if(NB.tool==='laser'){const st=!las;las=las||{pts:[]};las.up=false;las.pts.push([X,Y,performance.now()]);ctxL();if(st)requestAnimationFrame(lasLoop);return}
  const T=NB.T[NB.tool];if(NB.tool==='shape'){const S2=NB.d.pages[i].s;let k=NB.shSel&&NB.shSel.i===i?NB.shSel.k:-1,h=k>=0&&S2[k]&&S2[k].t==='shape'?shHit(S2[k],X,Y,true):null;
   if(!h){k=-1;for(let q=S2.length-1;q>=0;q--){if(S2[q].t==='shape'){const r=shHit(S2[q],X,Y);if(r&&r.m==='move'){k=q;h=r;break}}}}
   if(h){if(NB.shSel&&NB.shSel.i!==i)nbShClear();NB.shSel={i,k};nbSnap(i);shE={k,h,x:X,y:Y,o:S2[k].p.slice(),mv:0};nbPaint(i,[k]);pg._shDraw(S2[k],true);nbUi();return}
   /* إذا أكو شكل محدد ولمست مكان فاضي: اللمسة تلغي التحديد بس، ما ترسم شكل جديد بالغلط */
   if(NB.shSel){nbShClear();nbUi();return}cur={t:'shape',k:T.k||'rect',c:T.c,w:T.w,sh:NB.sh,p:[X,Y,0,X,Y,0]};return}
  cur={t:NB.tool,c:T.c,w:T.w,sh:NB.sh&&NB.tool!=='hl',p:[Math.round(X*10)/10,Math.round(Y*10)/10,NB.tool==='ball'||NB.tool==='hl'?.5:.5],_t:e.timeStamp};drawn=0;ctxL();if(!raf)raf=requestAnimationFrame(frame)};
 const move=e=>{if(did!=null&&e.pointerId!==did&&!(NB.penSeen&&e.pointerType==='touch'))return;if(e.pointerType==='touch'){if(NB.tp.size>=2||pinch.size>=2&&!NB.penSeen)return;if(pinch.has(e.pointerId)&&NB.penSeen){if(move._y!=null){box.scrollTop-=(e.clientY-move._y);box.scrollLeft-=(e.clientX-move._x)}move._y=e.clientY;move._x=e.clientX;return}}
  if(las&&!las.up&&e.buttons){const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];evs.forEach(ev=>{const [X,Y]=pos(ev);las.pts.push([X,Y,performance.now()])});return}
  if(drag){const [X,Y]=pos(e);drag.dx=X-drag.x;drag.dy=Y-drag.y;if(!drag.raf)drag.raf=requestAnimationFrame(()=>{if(!drag)return;drag.raf=0;const k=pg.clientWidth/PW,tr=`translate3d(${drag.dx*k}px,${drag.dy*k}px,0)`;live.style.transform=tr;(NB.sel.tx||[]).forEach(id=>{const w=pg.querySelector(`[data-txw="${id}"]`);if(w)w.style.transform=tr})});return}
  if(NB.tool==='eraser'&&NB.T.eraser.m==='stroke'&&e.buttons){const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];evs.forEach(ev=>{const [X,Y]=pos(ev);const L=move._e||[X,Y],d=Math.hypot(X-L[0],Y-L[1]),st=Math.max(1,Math.ceil(d/(NB.T.eraser.w/3)));for(let q=1;q<=st;q++){if(nbErase(i,L[0]+(X-L[0])*q/st,L[1]+(Y-L[1])*q/st))erasedAny=true}move._e=[X,Y]});return}
  if(shE){const [X,Y]=pos(e),s=NB.d.pages[i].s[shE.k],o=shE.o,dx=X-shE.x,dy=Y-shE.y;if(!s)return;shE.mv=Math.max(shE.mv,Math.abs(dx)+Math.abs(dy));if(shE.h.m==='move'){s.p[0]=o[0]+dx;s.p[1]=o[1]+dy;s.p[3]=o[3]+dx;s.p[4]=o[4]+dy}else{const c=shE.h.c;s.p[c[0]]=o[c[0]]+dx;s.p[c[1]]=o[c[1]]+dy}if(!shRaf)shRaf=requestAnimationFrame(()=>{shRaf=0;if(shE)pg._shDraw(NB.d.pages[i].s[shE.k],true)});return}
  if(lasso){const [X,Y]=pos(e);lasso.push(X,Y);const x=ctxL(),sc=live.width/PW;x.clearRect(0,0,live.width,live.height);x.save();x.setLineDash([6,5]);x.strokeStyle='#5b3a85';x.lineWidth=1.6*NB.dpr;x.fillStyle='rgba(91,58,133,.07)';x.beginPath();x.moveTo(lasso[0]*sc,lasso[1]*sc);for(let j=2;j<lasso.length;j+=2)x.lineTo(lasso[j]*sc,lasso[j+1]*sc);x.closePath();x.fill();x.stroke();x.restore();return}
  if(!cur)return;
  if(cur.t==='shape'){if(cur._lock)return;const [X,Y]=pos(e);cur.p[3]=X;cur.p[4]=Y}else{const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];let ad=0;evs.forEach(ev=>{ad+=push(ev)});if(ad)armHold()}
  if(!raf)raf=requestAnimationFrame(frame)};
 const up=e=>{if(e.pointerType==='touch'){pinch.delete(e.pointerId);if(pinch.size<2)move._y=null}if(did!=null&&e.pointerId!==did)return;did=null;clearTimeout(holdT);if(las){las.up=true;return}
  if(drag){if(drag.raf)cancelAnimationFrame(drag.raf);const {dx,dy}=drag;drag=null;if(Math.abs(dx)+Math.abs(dy)>1){NB.sel.ids.forEach(k=>{const s=NB.d.pages[i].s[k];for(let j=0;j<s.p.length;j+=3){s.p[j]+=dx;s.p[j+1]+=dy}});(NB.sel.tx||[]).forEach(id=>{const t=(NB.d.pages[i].x||[]).find(z=>z.id===id);if(t){t.x+=dx;t.y+=dy}});const b=NB.sel.b;NB.sel.b=[b[0]+dx,b[1]+dy,b[2]+dx,b[3]+dy];nbSave()}else NB.undo.pop();nbPaint(i);ctxL().clearRect(0,0,live.width,live.height);live.style.transform='';(NB.sel.tx||[]).forEach(id=>{const t=(NB.d.pages[i].x||[]).find(z=>z.id===id),w=pg.querySelector(`[data-txw="${id}"]`);if(t&&w){w.style.transform='';w.setAttribute('style',nbTxStyle(t));w.classList.add('sel')}});return}
  if(NB.tool==='eraser'&&NB.T.eraser.m==='stroke'){if(!erasedAny)NB.undo.pop();else{NB.redo=[];nbSave()}nbUi();return}
  if(shE){const E=shE;shE=null;if(shRaf){cancelAnimationFrame(shRaf);shRaf=0}if(E.mv<1)NB.undo.pop();else{NB.redo=[];nbSave()}nbPaint(i);pg._shDraw(NB.d.pages[i].s[E.k],false);return}
  if(lasso){const poly=lasso;lasso=null;ctxL().clearRect(0,0,live.width,live.height);if(poly.length>6)nbSelect(i,poly);return}
  if(!cur)return;cancelAnimationFrame(raf);raf=0;const s=cur;cur=null;delete s._t;delete s._lock;
  /* ذيل مدبّب لقلم الحبر والفرشاة مثل الحبر الحقيقي */
  if((s.t==='pen'||s.t==='brush')&&s.p.length>=24){const n=s.p.length/3,m=[.32,.52,.7,.86];for(let q=0;q<4;q++)s.p[(n-1-q)*3+2]=Math.round(s.p[(n-1-q)*3+2]*m[q]*100)/100}
  if(s.t==='shape'&&Math.hypot(s.p[3]-s.p[0],s.p[4]-s.p[1])<6){ctxL().clearRect(0,0,live.width,live.height);return}
  nbSnap(i);NB.d.pages[i].s.push(s);NB.redo=[];
  if(s.t!=='erase'){const cv=nbCanvasFit(pg.querySelector('.nbc'));nbDrawStroke(cv.getContext('2d'),s,cv.width/PW)}ctxL().clearRect(0,0,live.width,live.height);if(s.t==='shape'&&NB.tool==='shape'){NB.shSel={i,k:NB.d.pages[i].s.length-1};pg._shDraw(s,false)}nbSave();nbUi()};
 pg.addEventListener('pointerdown',down,{passive:false});
 pg.addEventListener('touchmove',e=>{if(NB&&NB.tool!=='hand'&&NB.tool!=='text'&&NB.tool!=='image')e.preventDefault()},{passive:false});pg.addEventListener('touchstart',e=>{if(NB&&NB.tool!=='hand'&&NB.tool!=='text'&&NB.tool!=='image'&&e.touches.length===1&&e.target.tagName==='CANVAS')e.preventDefault()},{passive:false});
 pg.addEventListener(('onpointerrawupdate' in window)?'pointerrawupdate':'pointermove',move,{passive:true});
 if('onpointerrawupdate' in window)pg.addEventListener('pointermove',e=>{if(drag||lasso||pinch.size>=2)move(e)},{passive:true});
 pg.addEventListener('pointerup',up);pg.addEventListener('pointercancel',up);
 pg.addEventListener('click',e=>{if(NB.tool!=='text'||e.target.closest('.nbtxw'))return;if(NB.ftx){const ft=nbFTx();NB.ftx=null;document.querySelectorAll('.nbtxw.on').forEach(w=>w.classList.remove('on'));if(ft&&document.activeElement&&document.activeElement.closest&&document.activeElement.closest('.nbtxw')){document.activeElement.blur();nbUi();return}}const [X,Y]=pos(e);nbAddText(i,X,Y)})}
function nbErase(i,X,Y){const r=NB.T.eraser.w/2+4;const S2=NB.d.pages[i].s;let hit=false;for(let k=S2.length-1;k>=0;k--){const s=S2[k],p=s.p;let on=false;if(s.t==='shape'){const [x0,y0,,x1,y1]=p;on=X>Math.min(x0,x1)-r&&X<Math.max(x0,x1)+r&&Y>Math.min(y0,y1)-r&&Y<Math.max(y0,y1)+r}else for(let j=0;j<p.length;j+=3){if(Math.abs(p[j]-X)<r+s.w/2&&Math.abs(p[j+1]-Y)<r+s.w/2){on=true;break}}if(on){S2.splice(k,1);hit=true}}if(hit)nbPaint(i);return hit}
function nbSelect(i,poly){const S2=NB.d.pages[i].s,ids=[];const inP=(x,y)=>{let c=false;for(let a=0,b=poly.length-2;a<poly.length;b=a,a+=2){const xi=poly[a],yi=poly[a+1],xj=poly[b],yj=poly[b+1];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))c=!c}return c};
 S2.forEach((s,k)=>{if(s.t==='erase')return;let n=0,t=0;for(let j=0;j<s.p.length;j+=3){t++;if(inP(s.p[j],s.p[j+1]))n++}if(t&&n/t>=.5)ids.push(k)});
 const k0=pg_k(i),tx=[],tb=[];(NB.d.pages[i].x||[]).forEach(t=>{const w=nbPage(i).querySelector(`[data-txw="${t.id}"]`);const h=w?w.offsetHeight/k0:t.fs*1.4,ww=w?w.offsetWidth/k0:t.w;const c=[[t.x+ww/2,t.y+h/2],[t.x+10,t.y+h/2],[t.x+ww-10,t.y+h/2]];if(c.some(([x,y])=>inP(x,y))){tx.push(t.id);tb.push([t.x,t.y,t.x+ww,t.y+h])}});
 if(!ids.length&&!tx.length){toast('ما حدّدت شي');return}let b=[1e9,1e9,-1e9,-1e9];tb.forEach(r=>{b[0]=Math.min(b[0],r[0]);b[1]=Math.min(b[1],r[1]);b[2]=Math.max(b[2],r[2]);b[3]=Math.max(b[3],r[3])});ids.forEach(k=>{const p=S2[k].p;for(let j=0;j<p.length;j+=3){b[0]=Math.min(b[0],p[j]);b[1]=Math.min(b[1],p[j+1]);b[2]=Math.max(b[2],p[j]);b[3]=Math.max(b[3],p[j+1])}});
 NB.sel={pg:i,ids,b,tx};nbTxSel(true);nbPaint(i);nbVib(8)}
function nbTxSel(on){if(!NB.sel)return;const p=nbPage(NB.sel.pg);if(!p)return;(NB.sel.tx||[]).forEach(id=>{const w=p.querySelector(`[data-txw="${id}"]`);if(w)w.classList.toggle('sel',on)})}
function nbSelClear(){if(!NB.sel)return;nbTxSel(false);const i=NB.sel.pg;NB.sel=null;nbPaint(i)}
function nbSnap(i){NB.undo.push({i,s:JSON.stringify(NB.d.pages[i].s),x:JSON.stringify(NB.d.pages[i].x||[]),o:JSON.stringify(NB.d.pages[i].o||[])});if(NB.undo.length>60)NB.undo.shift()}
function nbRestore(st,stackTo){const i=st.i;if(!NB.d.pages[i])return;nbShClear();stackTo.push({i,s:JSON.stringify(NB.d.pages[i].s),x:JSON.stringify(NB.d.pages[i].x||[]),o:JSON.stringify(NB.d.pages[i].o||[])});NB.d.pages[i].s=JSON.parse(st.s);NB.d.pages[i].x=JSON.parse(st.x);if(st.o)NB.d.pages[i].o=JSON.parse(st.o);nbSelClear();nbPaint(i);nbTexts(i);nbObjs(i);nbSave();nbUi()}
/* ---------- النصوص على الصفحة ---------- */
/* النصوص: صندوق قابل للكتابة + مقبض للسحب، ولون وحجم وعريض وظل لكل نص */
const nbTxStyle=t=>`font-family:'AFP_${t.f||'ekalem'}',eKalem,Amiri,serif;left:${t.x*NB.k}px;top:${t.y*NB.k}px;width:${t.w*NB.k}px;font-size:${t.fs*NB.k}px;color:${t.c};font-weight:${t.b?800:400};text-shadow:${t.sh?`0 0 ${Math.max(6,t.fs*NB.k*.45)}px ${t.c}`:'none'}`;
function nbTexts(i){const p=nbPage(i);if(!p)return;const L=p.querySelector('.nbx');const X=NB.d.pages[i].x||(NB.d.pages[i].x=[]);
 L.innerHTML=X.map(t=>`<div class="nbtxw ${NB.ftx&&NB.ftx.id===t.id?'on':''} ${NB.sel&&NB.sel.pg===i&&(NB.sel.tx||[]).includes(t.id)?'sel':''}" data-txw="${t.id}" style="${nbTxStyle(t)}"><span class="nbgrip" data-grip="${t.id}" aria-label="تحريك">${MI('hand')}</span><div class="nbtx" contenteditable="true" dir="auto" data-tx="${t.id}">${esc(t.v).replace(/\n/g,'<br>')}</div></div>`).join('');
 L.querySelectorAll('.nbtx').forEach(el=>{const id=el.dataset.tx;
  el.addEventListener('focus',()=>{NB.ftx={i,id};L.querySelectorAll('.nbtxw').forEach(w=>w.classList.toggle('on',w.dataset.txw===id));if(NB.tool!=='text'){NB.tool='text';S.nbTool='text'}nbUi()});
  el.addEventListener('input',()=>{const t=X.find(z=>z.id===id);if(t){t.v=el.innerText;nbSave()}});
  el.addEventListener('blur',()=>{const t=X.find(z=>z.id===id);if(t&&!t.v.trim()){NB.d.pages[i].x=X.filter(z=>z!==t);el.parentElement.remove();if(NB.ftx&&NB.ftx.id===id)NB.ftx=null;nbSave()}})});
 L.querySelectorAll('.nbgrip').forEach(g=>{let st=null,raf=0;const w=g.parentElement;
  g.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();const t=X.find(z=>z.id===g.dataset.grip);if(!t)return;nbSnap(i);g.setPointerCapture(e.pointerId);st={t,x:e.clientX,y:e.clientY,dx:0,dy:0};NB.ftx={i,id:t.id};L.querySelectorAll('.nbtxw').forEach(z=>z.classList.toggle('on',z===w));w.classList.add('drag')});
  g.addEventListener('pointermove',e=>{if(!st)return;st.dx=e.clientX-st.x;st.dy=e.clientY-st.y;if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(st)w.style.transform=`translate3d(${st.dx}px,${st.dy}px,0)`})});
  const end=()=>{if(!st)return;const k=pg_k(i);st.t.x=Math.max(0,Math.min(PW-60,st.t.x+st.dx/k));st.t.y=Math.max(0,Math.min(PH-40,st.t.y+st.dy/k));w.style.transform='';w.classList.remove('drag');w.style.left=st.t.x*NB.k+'px';w.style.top=st.t.y*NB.k+'px';if(Math.abs(st.dx)+Math.abs(st.dy)<2)NB.undo.pop();else nbSave();st=null;nbUi()};
  g.addEventListener('pointerup',end);g.addEventListener('pointercancel',end)})}
const pg_k=i=>{const p=nbPage(i);return p?p.clientWidth/PW:NB.k};
function nbFTx(){if(!NB||!NB.ftx)return null;const pgx=NB.d.pages[NB.ftx.i];return pgx&&(pgx.x||[]).find(z=>z.id===NB.ftx.id)||null}
function nbTxApply(fn){const t=nbFTx();if(!t)return false;nbSnap(NB.ftx.i);fn(t);const w=document.querySelector(`[data-txw="${t.id}"]`);if(w)w.setAttribute('style',nbTxStyle(t));nbSave();return true}
function nbAddText(i,X,Y){nbSnap(i);const T=NB.T.text;const R=Math.min(PW-30,Math.max(X+10,300)),t={id:'x'+Date.now().toString(36),x:40,y:Math.max(10,Y-T.w*.6),w:R-40,fs:T.w,c:T.c,b:!!T.b,sh:!!T.sh,f:T.f||'ekalem',v:''};(NB.d.pages[i].x=NB.d.pages[i].x||[]).push(t);NB.ftx={i,id:t.id};nbTexts(i);const el=nbPage(i).querySelector(`[data-tx="${t.id}"]`);if(el)el.focus()}
/* ---------- شريط الأدوات ---------- */
function nbUi(){if(!NB)return;const v=$('#ntv');v.dataset.tool=NB.tool;document.querySelectorAll('[data-nbt]').forEach(b=>{b.classList.toggle('on',b.dataset.nbt===NB.tool);const T0=NB.T[b.dataset.nbt];b.style.setProperty('--tc',T0&&T0.c?T0.c:b.dataset.nbt==='laser'?'#ff2d55':'currentColor')});
 document.querySelectorAll('.nbp').forEach(p=>{p.style.touchAction=NB.tool==='hand'||NB.tool==='text'||NB.tool==='image'?(NB.z>1.01?'pan-x pan-y':'pan-y'):'none'});
 const T=NB.T[NB.tool],sub=$('#nbsub');let h='';
 if(T&&T.pre){h+=`<div class="nbpre">${T.pre.map((c,k)=>`<button class="nbsw ${c===T.c?'on':''}" data-nbpre="${k}" style="--c:${c}" aria-label="لون ${k+1}"></button>`).join('')}<button class="nbsw nbmorec" data-nbx="palette" aria-label="ألوان أكثر">${MI('plus')}</button></div><span class="nbsep"></span>`}
 if(NB.tool==='eraser')h+=`<div class="nbem">${[['px','eraser','جزئية'],['stroke','trash','الخط كامل']].map(([k,ic,l])=>`<button class="nbemb ${(T.m==='stroke'?'stroke':'px')===k?'on':''}" data-nbem="${k}">${MI(ic)}<span>${l}</span></button>`).join('')}</div><span class="nbsep"></span>`;
 if(NB.tool==='shape')h+=`<div class="nbshp">${['line','arrow','rect','ell'].map(k=>`<button class="nbsk ${T.k===k?'on':''}" data-nbshape="${k}">${MI(k)}</button>`).join('')}</div>${NB.shSel?`<button class="nbglow" data-nbx="shdel">${MI('trash')}<small>حذف</small></button>`:''}<span class="nbsep"></span>`;
 if(T&&T.w!=null){const sizes=NB.tool==='hl'?[14,22,34]:NB.tool==='eraser'?[14,28,50]:NB.tool==='text'?[30,42,60]:NB.tool==='brush'?[5,9,16]:[2,4,7];h+=`<div class="nbsz">${sizes.map(w=>`<button class="nbszb ${Math.abs(T.w-w)<.01?'on':''}" data-nbw="${w}"><i style="--s:${Math.min(22,Math.max(3,w*(NB.tool==='eraser'||NB.tool==='hl'||NB.tool==='text'?.42:1.6)))}px"></i></button>`).join('')}</div>`}
 if(NB.tool==='text'){const ft=nbFTx(),src=ft||T;h+=`<span class="nbsep"></span><button class="nbglow" data-nbx="font"><b style="font:700 16px/1 'AFP_${src.f||'ekalem'}',eKalem,serif">أ</b><small>${(NB_FONTS.find(f=>f[0]===(src.f||'ekalem'))||NB_FONTS[0])[1]}</small></button><button class="nbglow ${src.b?'on':''}" data-nbx="bold"><b style="font-size:15px">B</b><small>عريض</small></button><button class="nbglow ${src.sh?'on':''}" data-nbx="tglow">${MI('shadow')}<small>ظل</small></button>${ft?`<button class="nbglow" data-nbx="tdel">${MI('trash')}<small>حذف</small></button>`:''}`}
 if(['pen','ball','brush','shape'].includes(NB.tool))h+=`<span class="nbsep"></span><button class="nbglow ${NB.sh?'on':''}" data-nbx="glow">${MI('shadow')}<small>ظل</small></button>`;
 if(NB.tool==='lasso')h=`<small class="nbhint">${MI('lasso')} ارسم حلقة حول اللي تريد تحدّده، وبعدين اسحبه حتى تنقله</small>`;
 if(NB.tool==='hand')h=`<small class="nbhint">${MI('hand')} مرّر الصفحات بإصبعك بحرية</small>`;
 if(NB.tool==='laser')h=`<small class="nbhint">${MI('laser')} أشّر على الصفحة، الأثر يختفي وحده وما ينحفظ</small>`;
 if(NB.tool==='image'){const so=nbOSel();h=`<button class="nbglow on" data-nbx="imgadd">${MI('plus')}<small>إضافة صورة</small></button>`+(so?`<span class="nbsep"></span><button class="nbglow" data-nbx="imgrot">${MI('rotate')}<small>تدوير</small></button><button class="nbglow" data-nbx="imgfront">${MI('pages')}<small>${so.front?'للخلف':'للأمام'}</small></button><button class="nbglow" data-nbx="imgdel">${MI('trash')}<small>حذف</small></button>`:`<small class="nbhint">دوس على الصورة حتى تحركها، واسحب النقطة الذهبية حتى تكبّرها أو تصغّرها</small>`)}
 if(['pen','ball','brush'].includes(NB.tool)&&!S.nbHint1){S.nbHint1=1;save();setTimeout(()=>toast('جرّب: ارسم دائرة أو خط وثبّت القلم لحظة، يتعدّل لشكل مضبوط'),400)}
 sub.innerHTML=h;
 document.querySelector('[data-nbx=undo]').classList.toggle('dim',!NB.undo.length);document.querySelector('[data-nbx=redo]').classList.toggle('dim',!NB.redo.length);
 document.querySelectorAll('[data-nbtpl]').forEach(b=>b.classList.toggle('on',b.dataset.nbtpl===NB.n.tp));document.querySelectorAll('[data-nbpaper]').forEach(b=>b.classList.toggle('on',b.dataset.nbpaper===NB.n.pc))}
function nbPalette(){const T=NB.T[NB.tool];if(!T)return;nbSheetIn();const sh=$('#sheet');sh.innerHTML=`<div class="grab"></div><h3 style="margin:4px 0 14px">الألوان</h3><div class="nbpal">${NB_INK.concat(['#facc15','#86efac','#93c5fd','#f9a8d4','#fdba74','#c4b5fd']).map(c=>`<button class="ntsw ${c===T.c?'on':''}" data-nbcol="${c}" style="--c:${c}"></button>`).join('')}</div><label class="nbcustom">لون مخصّص <input type="color" id="nbcx" value="${T.c||'#5b3a85'}"></label><p class="mut" style="font-size:12px">اللون اللي تختاره يحلّ محل اللون المحدّد بالشريط</p>`;($('#sheet').classList.add('on'),$('#scrim').classList.add('on'));
 $('#nbcx').addEventListener('input',e=>nbSetColor(e.target.value))}
function nbSetColor(c){const T=NB.T[NB.tool];if(!T)return;const k=T.pre.indexOf(T.c);T.c=c;if(!T.pre.includes(c))T.pre[k<0?0:k]=c;save();if(NB.tool==='text')nbTxApply(t=>t.c=c);nbShApply(st=>st.c=c);nbUi();if(NB.sel)nbSelColor(c)}
function nbSelColor(c){const i=NB.sel.pg;nbSnap(i);NB.sel.ids.forEach(k=>NB.d.pages[i].s[k].c=c);nbPaint(i);nbSave()}
document.addEventListener('click',e=>{if(!NB)return;const t=e.target.closest('[data-nbt],[data-nbx],[data-nbpre],[data-nbw],[data-nbshape],[data-nbem],[data-nbtpl],[data-nbpaper],[data-nbs],[data-nbcol],[data-nbgo],[data-nbdup],[data-nbfont],[data-nbdelp]');if(!t){if(!e.target.closest('#ntmenu'))$('#ntmenu')?.classList.remove('on');return}const d=t.dataset;
 if(d.nbdelp!=null){nbDelPage(+d.nbdelp);if(NB)nbPagesSheet();return}
 if(d.nbgo!=null){const g=+d.nbgo;closeSheet();setTimeout(()=>{const p=nbPage(g);if(p){p.scrollIntoView({behavior:'smooth',block:'start'});NB.cur=g;nbPgLabel()}},80);return}
 if(d.nbdup!=null){const g=+d.nbdup;NB.d.pages.splice(g+1,0,JSON.parse(JSON.stringify(NB.d.pages[g])));NB.undo=[];NB.redo=[];nbBuild();nbUi();nbSave();nbVib(8);nbPagesSheet();toast('انسخت الصفحة '+ar(g+1));return}
 if(d.nbfont){const T=NB.T.text;T.f=d.nbfont;save();nbTxApply(t=>t.f=d.nbfont);closeSheet();nbUi();return}
 if(d.nbt){if(d.nbt!==NB.tool)nbVib(6);if(d.nbt!=='shape')nbShClear();if(d.nbt!=='text'&&NB.ftx){NB.ftx=null;document.querySelectorAll('.nbtxw.on').forEach(w=>w.classList.remove('on'));document.activeElement?.blur?.()}if(NB.tool!=='lasso'||d.nbt!=='lasso')nbSelClear();NB.tool=d.nbt;S.nbTool=NB.tool;nbUi()}
 else if(d.nbpre!=null){const T=NB.T[NB.tool];T.c=T.pre[+d.nbpre];save();if(NB.tool==='text')nbTxApply(t=>t.c=T.c);nbShApply(st=>st.c=T.c);nbUi();if(NB.sel)nbSelColor(T.c)}
 else if(d.nbcol){nbSetColor(d.nbcol);closeSheet()}
 else if(d.nbw){NB.T[NB.tool].w=+d.nbw;save();if(NB.tool==='text')nbTxApply(t=>t.fs=+d.nbw);nbShApply(st=>st.w=+d.nbw);nbUi()}
 else if(d.nbshape){NB.T.shape.k=d.nbshape;save();nbUi()}
 else if(d.nbem){NB.T.eraser.m=d.nbem;save();nbUi()}
 else if(d.nbtpl){NB.n.tp=d.nbtpl;document.querySelectorAll('.nbp').forEach(p=>{p.className=p.className.replace(/tp-\w+/,'tp-'+d.nbtpl)});nbUi();nbSave()}
 else if(d.nbpaper){const was=nbPaperDark();NB.n.pc=d.nbpaper;const dk=nbPaperDark();document.querySelectorAll('.nbp').forEach(p=>{p.style.setProperty('--paper',NB_PAPER[NB.n.pc]);p.classList.toggle('dark',dk)});if(was!==dk)['pen','ball','shape','text'].forEach(k=>{const T=NB.T[k];if(T.c===(dk?'#111827':'#ffffff'))T.c=dk?'#ffffff':'#111827'});nbUi();nbSave()}
 else if(d.nbs){const s=NB.sel;if(!s)return;const i=s.pg;if(d.nbs==='del'){nbSnap(i);NB.d.pages[i].s=NB.d.pages[i].s.filter((_,k)=>!s.ids.includes(k));nbSelClear();nbSave()}else if(d.nbs==='dup'){nbSnap(i);const n0=NB.d.pages[i].s.length;s.ids.forEach(k=>{const c=JSON.parse(JSON.stringify(NB.d.pages[i].s[k]));for(let j=0;j<c.p.length;j+=3){c.p[j]+=30;c.p[j+1]+=30}NB.d.pages[i].s.push(c)});NB.sel={pg:i,ids:s.ids.map((_,j)=>n0+j),b:[s.b[0]+30,s.b[1]+30,s.b[2]+30,s.b[3]+30]};nbPaint(i);nbSave()}else if(d.nbs==='color')nbPalette()}
 else{const x=d.nbx;
  if(x==='bold'){const T=NB.T.text;if(!nbTxApply(t=>t.b=!t.b)){T.b=!T.b;save()}else{T.b=nbFTx().b;save()}nbUi()}
  else if(x==='tglow'){const T=NB.T.text;if(!nbTxApply(t=>t.sh=!t.sh)){T.sh=!T.sh;save()}else{T.sh=nbFTx().sh;save()}nbUi()}
  else if(x==='tdel'){const ft=nbFTx();if(ft){const i=NB.ftx.i;nbSnap(i);NB.d.pages[i].x=NB.d.pages[i].x.filter(z=>z!==ft);NB.ftx=null;nbTexts(i);nbSave();nbUi()}}
  else if(x==='font')nbFontSheet();
  else if(x==='shdel'){const ss=NB.shSel;if(!ss)return;nbSnap(ss.i);NB.d.pages[ss.i].s.splice(ss.k,1);nbShClear();nbPaint(ss.i);nbSave();nbUi()}
  else if(x==='imgadd'){const inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.onchange=()=>{const f=inp.files&&inp.files[0];if(f)nbAddImg(f)};inp.click()}
  else if(x==='imgrot'||x==='imgdel'||x==='imgfront'){const so=nbOSel();if(!so)return;const i=NB.osel.i,O=NB.d.pages[i].o;nbSnap(i);if(x==='imgrot')so.r=((so.r||0)+90)%360;else if(x==='imgdel'){NB.d.pages[i].o=O.filter(z=>z!==so);NB.osel=null}else{const k=O.indexOf(so);O.splice(k,1);if(so.front){O.unshift(so);so.front=0}else{O.push(so);so.front=1}}nbObjs(i);nbSave();nbUi()}
  else if(x==='pages'){$('#ntmenu').classList.remove('on');nbPagesSheet()}
  else if(x==='zoomreset')nbZoom(1);else if(x==='zoomin'){$('#ntmenu').classList.remove('on');nbZoom(NB.z<1.4?1.5:NB.z<1.9?2:1)}
  else if(x==='pngall'){$('#ntmenu').classList.remove('on');nbShareAll()}
  else if(x==='close')nbClose();else if(x==='menu')$('#ntmenu').classList.toggle('on');else if(x==='palette')nbPalette();else if(x==='glow'){NB.sh=!NB.sh;nbUi()}
  else if(x==='undo'){const st=NB.undo.pop();if(st)nbRestore(st,NB.redo)}else if(x==='redo'){const st=NB.redo.pop();if(st)nbRestore(st,NB.undo)}
  else if(x==='addend'||x==='addpage'){if($('#sheet').classList.contains('on'))closeSheet();const at=x==='addend'?NB.d.pages.length:NB.cur+1;NB.d.pages.splice(at,0,{s:[],x:[]});NB.undo=[];NB.redo=[];nbBuild();nbUi();nbSave();$('#ntmenu').classList.remove('on');setTimeout(()=>{const p=nbPage(at);if(p)p.scrollIntoView({behavior:'smooth',block:'start'})},60)}
  else if(x==='delpg'){$('#ntmenu').classList.remove('on');nbDelPage(nbVisPage())}
  else if(x==='clearpg'){$('#ntmenu').classList.remove('on');if(confirm('تمسح كل شي بهالصفحة؟')){nbSnap(NB.cur);NB.d.pages[NB.cur]={s:[],x:[],...(NB.d.pages[NB.cur].im?{im:NB.d.pages[NB.cur].im}:{})};nbPaint(NB.cur);nbTexts(NB.cur);nbSave();nbUi()}}
  else if(x==='png'){$('#ntmenu').classList.remove('on');nbPNG(NB.cur)}}});
let nbST=0;function nbSave(){if(!NB)return;NB.n.u=Date.now();NB.n.np=NB.d.pages.length;clearTimeout(nbST);nbST=setTimeout(nbFlush,600)}
function nbFlush(){if(!NB)return;IDB.set('nb:'+NB.n.id,NB.d).then(()=>{const e=$('#nbsv');if(e){e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}}).catch(()=>{});NB.n.th=nbThumb(0);save()}
function nbRender(i,scale){const W=Math.round(PW*scale),H=Math.round(PH*scale),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle=NB_PAPER[NB.n.pc]||'#fff';x.fillRect(0,0,W,H);const dk=nbPaperDark(),lc=dk?'rgba(255,255,255,.1)':'rgba(40,40,80,.12)',tp=NB.n.tp;x.strokeStyle=lc;x.fillStyle=lc;x.lineWidth=Math.max(1,scale*1.2);
 const pim=NB.d.pages[i].im&&NB.ims&&NB.ims[NB.d.pages[i].im];if(pim){const iw=pim.img.naturalWidth,ih=pim.img.naturalHeight,k=Math.min(W/iw,H/ih),dw=iw*k,dh=ih*k;try{x.drawImage(pim.img,(W-dw)/2,(H-dh)/2,dw,dh)}catch(e){}}
 if(!pim&&(tp==='lines'||tp==='cornell')){for(let y=110;y<PH;y+=56){x.beginPath();x.moveTo(0,y*scale);x.lineTo(W,y*scale);x.stroke()}}if(tp==='cornell'){x.beginPath();x.moveTo(280*scale,0);x.lineTo(280*scale,1180*scale);x.moveTo(0,1180*scale);x.lineTo(W,1180*scale);x.stroke()}
 if(!pim&&tp==='grid'){for(let g=40;g<PW;g+=40){x.beginPath();x.moveTo(g*scale,0);x.lineTo(g*scale,H);x.stroke()}for(let g=40;g<PH;g+=40){x.beginPath();x.moveTo(0,g*scale);x.lineTo(W,g*scale);x.stroke()}}
 if(!pim&&tp==='dots'){for(let gx=36;gx<PW;gx+=36)for(let gy=36;gy<PH;gy+=36){x.beginPath();x.arc(gx*scale,gy*scale,Math.max(.8,scale*1.8),0,7);x.fill()}}
 if(!pim&&tp==='music'){for(let y=140;y<PH-60;y+=150)for(let l=0;l<5;l++){x.beginPath();x.moveTo(60*scale,(y+l*18)*scale);x.lineTo(W-60*scale,(y+l*18)*scale);x.stroke()}}
 (NB.d.pages[i].o||[]).forEach(o=>{const m=NB.ims&&NB.ims[o.k];if(!m)return;x.save();x.translate((o.x+o.w/2)*scale,(o.y+o.h/2)*scale);x.rotate((o.r||0)*Math.PI/180);try{x.drawImage(m.img,-o.w*scale/2,-o.h*scale/2,o.w*scale,o.h*scale)}catch(e){}x.restore()});
 {const ic=document.createElement('canvas');ic.width=W;ic.height=H;const ix=ic.getContext('2d');NB.d.pages[i].s.forEach(s=>nbDrawStroke(ix,s,scale));if(pim&&!dk)x.globalCompositeOperation='multiply';x.drawImage(ic,0,0);x.globalCompositeOperation='source-over'}
 (NB.d.pages[i].x||[]).forEach(t=>{x.fillStyle=t.c;x.shadowColor=t.sh?t.c:'transparent';x.shadowBlur=t.sh?t.fs*scale*.45:0;x.font=`${t.b?'800 ':''}${t.fs*scale}px "AFP_${t.f||'ekalem'}", eKalem, Amiri, serif`;x.direction='rtl';x.textAlign='right';x.textBaseline='top';let y=t.y;String(t.v).split('\n').forEach(ln=>{const ws=ln.split(' ');let line='';const out=[];ws.forEach(w=>{const tt=line?line+' '+w:w;if(x.measureText(tt).width>t.w*scale&&line){out.push(line);line=w}else line=tt});out.push(line);out.forEach(l2=>{x.fillText(l2,(t.x+t.w)*scale,y*scale);y+=t.fs*1.55})})});return c}
function nbThumb(i){try{return nbRender(i,.2).toDataURL('image/webp',.62)}catch(e){return ''}}
async function nbFontsReady(){try{const fs=new Set();NB.d.pages.forEach(p=>(p.x||[]).forEach(t=>fs.add(t.f||'ekalem')));await Promise.all([...fs].map(f=>document.fonts.load(`20px "AFP_${f}"`,'أب')))}catch(e){}}
async function nbPNG(i){await nbFontsReady();const c=nbRender(i,2);const blob=await new Promise(r=>c.toBlob(r,'image/png'));const f=new File([blob],(NB.n.t||'دفتر')+'-'+(i+1)+'.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:NB.n.t})}catch(e){}}else{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=f.name;a.click()}}
let nbRT=0,nbRW=0;function nbResize(){clearTimeout(nbRT);nbRT=setTimeout(()=>{if(NB&&$('#ntv.on')){/* الكيبورد بالأندرويد يغيّر الارتفاع بس؛ إعادة البناء كانت تمسح مربع النص */const w=innerWidth;if(w===nbRW)return;nbRW=w;const y=$('#nbpages').scrollTop/$('#nbpages').scrollHeight;nbBuild();$('#nbpages').scrollTop=y*$('#nbpages').scrollHeight}},180)}
/* التعرّف على الشكل: خط مستقيم (ويثبت على الزوايا ٠/٤٥/٩٠)، دائرة أو بيضوي، مستطيل */
function nbRecog(s){const p=s.p,n=p.length/3;if(n<8)return null;let a=1e9,b=1e9,c=-1e9,d=-1e9,L=0;for(let i=0;i<n;i++){const x=p[i*3],y=p[i*3+1];if(x<a)a=x;if(y<b)b=y;if(x>c)c=x;if(y>d)d=y;if(i)L+=Math.hypot(x-p[i*3-3],y-p[i*3-2])}
 const w=c-a,h=d-b,M=Math.max(w,h);if(M<26)return null;const x0=p[0],y0=p[1],x1=p[n*3-3],y1=p[n*3-2],ch=Math.hypot(x1-x0,y1-y0);
 if(ch/L>.93){const ang=Math.atan2(y1-y0,x1-x0),st=Math.PI/4,r=Math.round(ang/st)*st;let X1=x1,Y1=y1;if(Math.abs(ang-r)<.12){X1=x0+Math.cos(r)*ch;Y1=y0+Math.sin(r)*ch}return{k:'line',p:[x0,y0,0,Math.round(X1*10)/10,Math.round(Y1*10)/10,0]}}
 if(ch>M*.38||L<M*2.3||Math.min(w,h)<M*.12)return null;const cx=(a+c)/2,cy=(b+d)/2,rx=w/2,ry=h/2;let e=0,r=0;for(let i=0;i<n;i++){const x=p[i*3],y=p[i*3+1];e+=Math.abs(Math.hypot((x-cx)/rx,(y-cy)/ry)-1);r+=Math.min(x-a,c-x,y-b,d-y)/Math.min(w,h)}e/=n;r/=n;
 const ell=()=>{if(Math.abs(w-h)<M*.16){const R2=(w+h)/4;return{k:'ell',p:[cx-R2,cy-R2,0,cx+R2,cy+R2,0]}}return{k:'ell',p:[a,b,0,c,d,0]}};
 if(e<.1)return ell();if(r<.055)return{k:'rect',p:[a,b,0,c,d,0]};if(e<.17)return ell();if(r<.085)return{k:'rect',p:[a,b,0,c,d,0]};return null}
/* التكبير بإصبعين + لمسة بإصبعين تراجع، وبثلاث إعادة */
function nbPinch(box){if(box._pz)return;box._pz=1;let pz=null;const pt=()=>{const v=[...NB.tp.values()];return{d:Math.hypot(v[0].x-v[1].x,v[0].y-v[1].y)||1,mx:(v[0].x+v[1].x)/2,my:(v[0].y+v[1].y)/2}};
 const zm=()=>box.querySelector('.nbzm');
 const end=(cancel,e)=>{const P=pz;pz=null;box.style.overflow='';if(P&&P.raf)cancelAnimationFrame(P.raf);if(P&&P.items)P.items.forEach(o=>{o.el.style.transform='';o.el.style.willChange=''});if(!P||!NB)return;
  if(!cancel&&P.moved<18&&e.timeStamp-P.t<320){const b=document.querySelector(P.n>=3?'[data-nbx=redo]':'[data-nbx=undo]');if(b){b.click();b.classList.remove('ping');void b.offsetWidth;b.classList.add('ping');nbVib(10)}return}
  if(cancel)return;const nz=Math.min(3,Math.max(1,P.z0*P.s));/* النتيجة النهائية = نفس المعاينة بالضبط: التمرير الجديد = (التمرير القديم − الإزاحة)×نسبة التكبير */
  const tx=P.tx!=null?P.tx:0,ty=P.ty!=null?P.ty:0,nl=P.sx-tx,nt=P.sy-ty;
  if(Math.abs(nz-P.z0)>.02){nbZoomApply(nz);box.scrollLeft=Math.max(0,nl);box.scrollTop=Math.max(0,nt);nbPaintVis(box)}else{box.scrollLeft=Math.max(0,nl);box.scrollTop=Math.max(0,nt)}};
 /* القلم: لمسات الكف أثناء الكتابة ما تسوي تكبير ولا تراجع */
 box.addEventListener('pointerdown',e=>{if(NB&&e.pointerType==='pen'){NB.penDown=1;if(pz)end(true,e);NB.tp.clear()}},true);
 const penUp=e=>{if(NB&&e.pointerType==='pen'){NB.penDown=0;NB.penT=e.timeStamp}};box.addEventListener('pointerup',penUp,true);box.addEventListener('pointercancel',penUp,true);
 box.addEventListener('pointerdown',e=>{if(!NB||e.pointerType!=='touch'||NB.tool==='hand')return;if(e.isPrimary){NB.tp.clear();if(pz)end(true,e);box.style.overflow=''}
  if(NB.penDown||(NB.penT&&e.timeStamp-NB.penT<900))return;NB.tp.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(NB.tp.size===2){box.querySelectorAll('.nbp').forEach(p=>p._cancel&&p._cancel());const r=box.getBoundingClientRect(),q=pt();pz={an:nbAnchorGet(box,q.mx,q.my),d0:q.d,m0x:q.mx-r.left,m0y:q.my-r.top,mx:q.mx-r.left,my:q.my-r.top,sx:box.scrollLeft,sy:box.scrollTop,z0:NB.z,s:1,r,moved:0,t:e.timeStamp,n:2};const z=zm();if(z){pz.cw=z.offsetWidth;pz.ch=z.offsetHeight;
   /* نحرّك الصفحات القريبة بس (كل وحدة طبقة صغيرة) بدل ما نكبّر الدفتر كله كطبقة عملاقة تعلّگ الآيفون */
   const vh=r.height,M=vh*Math.max(1.5,NB.z*1.2);pz.items=[];for(const el of z.children){const rr=el.getBoundingClientRect();if(rr.bottom>r.top-M&&rr.top<r.bottom+M){el.style.transformOrigin='0 0';el.style.willChange='transform';pz.items.push({el,px:rr.left-r.left+pz.sx,py:rr.top-r.top+pz.sy})}}}box.style.overflow='hidden'}else if(pz&&NB.tp.size>=3)pz.n=3},true);
 box.addEventListener('pointermove',e=>{if(!NB||!NB.tp.has(e.pointerId))return;const o=NB.tp.get(e.pointerId);if(pz)pz.moved+=Math.hypot(e.clientX-o.x,e.clientY-o.y);o.x=e.clientX;o.y=e.clientY;if(!pz||NB.tp.size<2)return;
  const q=pt();/* التكبير يبدأ بس إذا الإصبعين تباعدوا أو تقاربوا بوضوح، غير هيج تمرير بس */if(!pz.go){if(Math.abs(q.d/pz.d0-1)>.12){pz.go=1;pz.d0=q.d}else{pz.s=1}}if(pz.go)pz.s=Math.min(3/pz.z0,Math.max(1/pz.z0,q.d/pz.d0));pz.mx=q.mx-pz.r.left;pz.my=q.my-pz.r.top;
  if(!pz.raf)pz.raf=requestAnimationFrame(()=>{if(!pz)return;pz.raf=0;const z=zm();if(!z)return;/* النقطة اللي بدأت تحت الأصابع تبقى تحتها: موقعها المرئي = -التمرير + c×s + tx */
   let tx=pz.mx+box.scrollLeft-(pz.sx+pz.m0x)*pz.s,ty=pz.my+box.scrollTop-(pz.sy+pz.m0y)*pz.s;
   /* ما نخلي الصفحة تطلع برا حدودها بالمعاينة، حتى النتيجة النهائية تطابق اللي تشوفه */
   const vw=box.clientWidth,vh=box.clientHeight,W=pz.cw*pz.s,H=pz.ch*pz.s,sl=box.scrollLeft,st=box.scrollTop;
   if(W>=vw)tx=Math.min(sl,Math.max(sl+vw-W,tx));else tx=sl+(vw-W)/2;if(H>=vh)ty=Math.min(st,Math.max(st+vh-H,ty));
   pz.tx=tx;pz.ty=ty;const s=pz.s;for(const o of pz.items||[])o.el.style.transform=`translate3d(${o.px*(s-1)+tx}px,${o.py*(s-1)+ty}px,0) scale(${s})`})},true);
 const upF=c=>e=>{if(!NB||!NB.tp.has(e.pointerId))return;NB.tp.delete(e.pointerId);if(pz&&NB.tp.size<2)end(c,e)};
 box.addEventListener('pointerup',upF(false),true);box.addEventListener('pointercancel',upF(false),true)}
/* تثبيت نقطة التكبير: نحفظ أي صفحة وأي نقطة بيها (كنسبة) تحت الأصابع، وبعد إعادة البناء نرجّعها لنفس مكان الأصابع بالضبط */
function nbAnchorGet(box,cx,cy){let best=null,bd=1e9;for(const p of box.querySelectorAll('.nbp')){const r=p.getBoundingClientRect();const dy=cy<r.top?r.top-cy:cy>r.bottom?cy-r.bottom:0;if(dy<bd){bd=dy;best={i:+p.dataset.pg,fx:(cx-r.left)/r.width,fy:Math.min(1,Math.max(0,(cy-r.top)/r.height))}}if(dy===0)break}return best}
function nbAnchorSet(box,a,cx,cy){const p=box.querySelector(`.nbp[data-pg="${a.i}"]`);if(!p)return;let r=p.getBoundingClientRect();box.scrollLeft+=r.left+a.fx*r.width-cx;box.scrollTop+=r.top+a.fy*r.height-cy;
 /* نرسم الصفحات الظاهرة فوراً حتى ما تومض فاضية */const br=box.getBoundingClientRect();box.querySelectorAll('.nbp').forEach(q=>{const rr=q.getBoundingClientRect();if(rr.bottom>br.top-50&&rr.top<br.bottom+50)nbPaint(+q.dataset.pg)})}
function nbPaintVis(box){const br=box.getBoundingClientRect();box.querySelectorAll('.nbp').forEach(q=>{const rr=q.getBoundingClientRect();if(rr.bottom>br.top-50&&rr.top<br.bottom+50)nbPaint(+q.dataset.pg)})}
/* تطبيق التكبير بدون إعادة بناء الصفحات: نغيّر المقاسات بس، ونفرّغ اللوحات، ونرسم الظاهرة */
function nbZoomApply(z){const box=$('#nbpages'),zmE=box&&box.querySelector('.nbzm');if(!zmE)return;if(NB.sel)nbSelClear();NB.z=z;box.style.setProperty('--z',z);zmE.style.width=z*100+'%';
 const p0=box.querySelector('.nbp');NB.W=p0.clientWidth;NB.k=NB.W/PW;NB.dpr=Math.min(2,devicePixelRatio||1,Math.sqrt(4e6/(NB.W*NB.W*PH/PW)));const h=NB.W*PH/PW;
 box.querySelectorAll('.nbp').forEach(p=>{p.style.height=h+'px';if(p._resetLive)p._resetLive();nbFree(+p.dataset.pg)});NB.d.pages.forEach((_,i)=>{nbTexts(i);nbObjs(i)});
 {const zc=$('#nbzc');if(zc){zc.classList.toggle('on',NB.z>1.01);zc.querySelector('span').textContent=ar(Math.round(NB.z*100))+'٪'}}
 if(NB.io){NB.io.disconnect();NB.io=new IntersectionObserver(en=>en.forEach(e=>{const i=+e.target.dataset.pg;if(e.isIntersecting)nbPaint(i);else nbFree(i)}),{root:box,rootMargin:NB.z>1.2?'35% 0px':'120% 0px'});box.querySelectorAll('.nbp').forEach(p=>NB.io.observe(p))}
 nbUi()}
function nbZoom(z){const box=$('#nbpages');const r=box.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,an=nbAnchorGet(box,cx,cy);nbZoomApply(z);if(an)nbAnchorSet(box,an,cx,cy);nbVib(6)}
function nbPagesSheet(){nbSheetIn();const sh=$('#sheet'),N=NB.d.pages.length;sh.innerHTML=`<div class="grab"></div><h3 style="margin:4px 0 14px">صفحات الدفتر <small class="mut" style="font-size:13px;font-weight:500">${ar(N)}</small></h3><div class="nbov" style="--paper:${NB_PAPER[NB.n.pc]||'#fff'}">${NB.d.pages.map((_,i)=>`<div class="nbovi ${i===NB.cur?'on':''}"><button class="nbovp" data-nbgo="${i}" aria-label="الصفحة ${ar(i+1)}"><img alt="" data-ovi="${i}"></button><div class="nbovm"><b>${ar(i+1)}</b><span><button data-nbdelp="${i}" aria-label="حذف الصفحة">${MI('trash')}</button><button data-nbdup="${i}" aria-label="نسخ الصفحة">${MI('copy')}</button></span></div></div>`).join('')}<button class="nbovadd" data-nbx="addend" aria-label="صفحة جديدة">${MI('addpage')}</button></div>`;
 sh.classList.add('on');$('#scrim').classList.add('on');const imgs=[...sh.querySelectorAll('[data-ovi]')];let k=0;const step=()=>{if(!NB||!sh.classList.contains('on'))return;const t0=performance.now();while(k<imgs.length&&performance.now()-t0<12){const im=imgs[k++];try{im.src=nbRender(+im.dataset.ovi,.24).toDataURL('image/webp',.7)}catch(e){}im.onload=()=>im.classList.add('ld')}if(k<imgs.length)requestAnimationFrame(step)};requestAnimationFrame(step);
 const on=sh.querySelector('.nbovi.on');if(on)setTimeout(()=>on.scrollIntoView({block:'nearest'}),50)}
function nbFontSheet(){nbSheetIn();const cur=(nbFTx()||NB.T.text).f||'ekalem',sh=$('#sheet');sh.innerHTML=`<div class="grab"></div><h3 style="margin:4px 0 14px">خط الكتابة</h3><div class="nbfonts">${NB_FONTS.map(([k,l])=>`<button class="nbfo ${k===cur?'on':''}" data-nbfont="${k}"><span style="font-family:'AFP_${k}',eKalem,serif">بسم الله نبدأ الكتابة</span><small>${l}</small></button>`).join('')}</div>`;sh.classList.add('on');$('#scrim').classList.add('on')}
async function nbShareAll(){toast('دا أجهّز صفحات الدفتر…');await nbFontsReady();const files=[];for(let i=0;i<NB.d.pages.length;i++){const c=nbRender(i,1.6);const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.9));files.push(new File([b],(NB.n.t||'دفتر')+'-'+(i+1)+'.jpg',{type:'image/jpeg'}));await new Promise(r=>setTimeout(r,0))}
 if(navigator.canShare&&navigator.canShare({files})){try{await navigator.share({files,title:NB.n.t})}catch(e){}}else files.forEach((f,k)=>setTimeout(()=>{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click()},k*300))}
async function nbLoadImgs(d){const o={},keys=new Set();d.pages.forEach(p=>{if(p.im)keys.add(p.im);(p.o||[]).forEach(q=>keys.add(q.k))});for(const k of keys){try{const bl=await IDB.get(k);if(bl){const u=URL.createObjectURL(bl),img=new Image();img.src=u;try{await img.decode()}catch(e){}o[k]={u,img}}}catch(e){}}return o}
/* ===== من الكتاب للدفتر: الصفحة الظاهرة بالكتاب تصير صفحة بالدفتر، تكتب وترسم فوقها ===== */
function bookPageEl(){const v=$('#pdfv');if(!v)return null;const mid=v.scrollTop+v.clientHeight/2;let el=null;for(const k of v.querySelectorAll('.pp')){if(k.offsetTop<=mid)el=k;else break}return el}
async function bookPageBlob(el){const c=el.querySelector('canvas');if(c&&c.width>10)return await new Promise(r=>c.toBlob(r,'image/jpeg',.9));
 const im=el.querySelector('img');if(!im||!im.src)return null;const src=im.currentSrc||im.src;
 if(/^(blob|data):/.test(src))return await (await fetch(src)).blob();
 try{const r=await fetch(src,{mode:'cors'});if(r.ok)return await r.blob()}catch(e){}
 const r=await fetch(PROXY+encodeURIComponent(src));return r.ok?await r.blob():null}
/* من أي مصدر: صفحات PDF/مصوّرة تنأخذ كصورة، والكتب النصية تنرسم كصفحة مرتبة بخط القارئ، والمواقع المضمّنة (اللي المتصفح يمنع تصويرها) نأخذها من لقطة شاشة */
function tonbSheet(blobs,label,bt){nbMigrate();const sh=$('#sheet'),pv=URL.createObjectURL(blobs[0]);
 sh.innerHTML=`<div class="grab"></div><h3 style="margin:4px 0 4px">حوّل الصفحة للدفتر</h3><p class="mut" style="margin:0 0 14px;font-size:13px">${esc(label)}${blobs.length>1?` — تنضاف ${ar(blobs.length)} صفحات`:''}، وتكتب وترسم فوقها</p><img class="tonbpv" src="${pv}" alt=""><div class="tonb"><button data-tonb="new">${MI('plus')}<span><b>دفتر جديد</b><small>${esc(bt)}</small></span></button>${S.nbs.slice().sort((a,c)=>(c.u||0)-(a.u||0)).map(n=>{const c=NB_COVERS[(n.cv||0)%NB_COVERS.length];return `<button data-tonb="${n.id}"><i style="background:linear-gradient(150deg,${c[0]},${c[1]})"></i><span><b>${esc(n.t||'دفتر')}</b><small>${ar(n.np||1)} صفحة</small></span></button>`}).join('')}</div>`;
 sh._tonb={bs:blobs,bt,pv};sh.classList.add('on','shz');$('#scrim').classList.add('on','shz')}
/* ترسيم صفحة نصية على ورقة بمقاس الدفتر: عناوين بالوسط، فقرات مسطّرة من اليمين، وأبيات الشعر بشطرين */
async function textPageBlobs(blocks,bt,pn){try{await document.fonts.load('34px eKalem','أب');await document.fonts.load('700 34px eKalem','أب')}catch(e){}
 const SC=1.6,W=PW*SC,H=PH*SC,M=80*SC,CW=W-2*M,top=110*SC,bot=H-90*SC,out=[];let c,x,y;
 const page=()=>{c=document.createElement('canvas');c.width=W;c.height=H;x=c.getContext('2d');x.fillStyle='#fffdf7';x.fillRect(0,0,W,H);x.direction='rtl';x.textBaseline='alphabetic';
  x.fillStyle='#8a7a5c';x.font=`${20*SC}px eKalem, Amiri, serif`;x.textAlign='center';x.fillText(`${bt} — ص ${ar(pn)}${out.length?' ('+ar(out.length+1)+')':''}`,W/2,64*SC);x.strokeStyle='rgba(138,122,92,.35)';x.lineWidth=1.2*SC;x.beginPath();x.moveTo(M,80*SC);x.lineTo(W-M,80*SC);x.stroke();y=top};
 const flush=async()=>{out.push(await new Promise(r=>c.toBlob(r,'image/jpeg',.9)))};
 const need=async h=>{if(y+h>bot){const f=x.font,fl=x.fillStyle,al=x.textAlign;await flush();page();x.font=f;x.fillStyle=fl;x.textAlign=al}};
 const wrap=(t,w)=>{const ws=t.split(/\s+/).filter(Boolean),L=[];let ln='';ws.forEach(wd=>{const tt=ln?ln+' '+wd:wd;if(x.measureText(tt).width>w&&ln){L.push(ln);ln=wd}else ln=tt});if(ln)L.push(ln);return L};
 page();
 for(const bl of blocks||[]){const t=(bl.t||'').trim();if(!t)continue;
  if(bl.k==='p'||bl.k==='q'||!bl.k){const fs=33*SC,lh=fs*1.95;x.font=`${fs}px eKalem, Amiri, serif`;x.fillStyle='#1f1a14';
   if(t.includes('\t')){const hs=t.split('\t');await need(lh);x.textAlign='right';x.fillText(hs[0],W-M,y+fs);x.textAlign='left';x.fillText(hs.slice(1).join(' '),M,y+fs);y+=lh+8*SC;continue}
   const L=wrap(t,CW);x.textAlign='right';for(const ln of L){await need(lh);x.fillText(ln,W-M,y+fs);y+=lh}y+=14*SC}
  else{const big=bl.k==='H',fs=(big?44:38)*SC,lh=fs*1.7;x.font=`700 ${fs}px eKalem, Amiri, serif`;x.fillStyle=big?'#5b3a85':'#2b2117';const L=wrap(t,CW);await need(lh*Math.min(L.length,2)+20*SC);y+=10*SC;x.textAlign='center';for(const ln of L){await need(lh);x.fillText(ln,W/2,y+fs);y+=lh}y+=12*SC}}
 await flush();return out}
async function toNotebook(){const bt=(R&&R.b&&R.b.t)||($('#rtitle')||{}).textContent||'كتاب';
 /* ١) صفحات PDF أو مصوّرة */
 if($('#pdfv')){const el=bookPageEl();if(!el){toast('افتح صفحة من الكتاب أول');return}const n0=(+el.dataset.n||0)+(el.closest('.scanv')||el.querySelector('canvas')?0:1);
  let b=null;try{b=await bookPageBlob(el)}catch(e){}if(b&&b.size>1500){tonbSheet([b],`صفحة ${ar(n0)} من «${bt}»`,bt);return}if(!el.querySelector('img,canvas')){toast('انتظر لحد ما تتحمّل الصفحة وجرّب مرة ثانية');return}
  tonbShot(bt,'ما گدرنا ناخذ هالصفحة مباشرة');return}
 /* ٢) كتاب نصي: نرسم الصفحة الحالية */
 if(R&&R.pages&&!$('#reader').classList.contains('fr')){const e=S.lib[R.id]||{},p=e.p||1;try{if(typeof ensurePage==='function')await ensurePage(p)}catch(_){}const bl=R.pages[p-1];
  if(bl&&bl.length){toast('دا أجهّز الصفحة…');const bs=await textPageBlobs(bl,bt,p);if(bs.length){tonbSheet(bs,`صفحة ${ar(p)} من «${bt}»`,bt);return}}}
 /* ٣) موقع مضمّن: من لقطة شاشة */
 tonbShot(bt)}
function tonbShot(bt,why){const sh=$('#sheet');nbMigrate();
 sh.innerHTML=`<div class="grab"></div><h3 style="margin:4px 0 6px">حوّل الصفحة للدفتر</h3><p class="mut" style="margin:0 0 14px;font-size:13.5px;line-height:1.8">${why?esc(why)+'. ':''}هذا الكتاب معروض من موقعه، والمتصفح ما يسمح للتطبيق ياخذ صورته مباشرة. الحل سهل:</p>
 <ol class="tonbsteps"><li><b>خذ لقطة شاشة</b> للصفحة اللي تريدها (زر الجانب ويه رفع الصوت بالآيفون).</li><li><b>دوس الزر جوة</b> واختار اللقطة من الاستديو، والتطبيق يقصّ الأطراف وحده ويحطها بالدفتر.</li></ol>
 <button class="btn full" data-tonbpick="1" style="margin-top:6px">${MI('image')} اختر لقطة الصفحة</button>`;
 {const fr=$('#frame iframe')||$('#frame');const r=fr?fr.getBoundingClientRect():null;sh._tonbCrop=r&&r.height>100?{t:r.top,b:r.bottom,l:r.left,r:r.right,W:innerWidth,H:innerHeight}:null}
 sh._tonbBt=bt;sh.classList.add('on','shz');$('#scrim').classList.add('on','shz')}
/* لقطة الشاشة: نقصّ شريط الحالة والأطراف الملوّنة (أشرطة التطبيق) ونخلي الصفحة بس */
async function shotBlob(f,crop){const bmp=await createImageBitmap(f);let w=bmp.width,h=bmp.height;const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(bmp,0,0);try{bmp.close()}catch(e){}
 /* إذا اللقطة من نفس الشاشة (نفس النسبة) نقصّ مكان الكتاب بالضبط */
 if(crop&&Math.abs(h/w-crop.H/crop.W)<.03){const k=w/crop.W,t0=Math.max(0,Math.round(crop.t*k)),b0=Math.min(h,Math.round(crop.b*k));if(b0-t0>h*.3){const o=document.createElement('canvas');o.width=w;o.height=b0-t0;o.getContext('2d').drawImage(c,0,t0,w,b0-t0,0,0,w,b0-t0);c.width=c.height=0;const bl=await new Promise(r=>o.toBlob(r,'image/jpeg',.9));o.width=o.height=0;return bl}}
 let t=0,b=h;try{const d=x.getImageData(0,0,w,h).data;const rowLum=r=>{let s=0,n=0;for(let i=0;i<w;i+=Math.max(1,w>>6)){const o=(r*w+i)*4;s+=(d[o]+d[o+1]+d[o+2])/3;n++}return s/n};const rowVar=r=>{let mn=255,mx=0;for(let i=0;i<w;i+=Math.max(1,w>>6)){const o=(r*w+i)*4,v=(d[o]+d[o+1]+d[o+2])/3;if(v<mn)mn=v;if(v>mx)mx=v}return mx-mn};
  /* نتخطى ~٦٪ من الأعلى (الساعة والبطارية) ونلگى أول سطر فاتح يبدأ بيه الورق */const s0=Math.round(h*.06);t=s0;for(let r=s0;r<h*.3;r++){if(rowLum(r)>200){t=r;break}}for(let r=h-1;r>h*.7;r--){if(rowLum(r)>200){b=r+1;break}}if(b-t<h*.4){t=s0;b=h}}catch(e){}
 const o=document.createElement('canvas');o.width=w;o.height=b-t;o.getContext('2d').drawImage(c,0,t,w,b-t,0,0,w,b-t);c.width=c.height=0;const bl=await new Promise(r=>o.toBlob(r,'image/jpeg',.9));o.width=o.height=0;return bl}
document.addEventListener('click',e=>{if(!e.target.closest('[data-tonbpick]'))return;const inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.onchange=async()=>{const f=inp.files&&inp.files[0];if(!f)return;const bt=$('#sheet')._tonbBt||'كتاب';try{const b=await shotBlob(f,$('#sheet')._tonbCrop);tonbSheet([b],'لقطة من «'+bt+'»',bt)}catch(_){toast('ما گدرنا نفتح الصورة')}};inp.click()});
async function tonbAdd(id){const sh=$('#sheet'),o=sh._tonb;if(!o)return;sh._tonb=null;let n;const bs=o.bs||[o.b];
 if(id==='new'){n={id:'b'+Date.now().toString(36),t:o.bt.slice(0,60),cv:S.nbs.length%NB_COVERS.length,tp:'blank',pc:'white',u:Date.now(),np:0,th:''};S.nbs.push(n)}else n=S.nbs.find(x=>x.id===id);if(!n)return;
 let d=await IDB.get('nb:'+n.id).catch(()=>null);if(!d||!Array.isArray(d.pages))d={pages:[]};
 const pgs=[];try{for(let q=0;q<bs.length;q++){const key='nbi:'+n.id+':'+Date.now().toString(36)+q;await IDB.set(key,bs[q]);pgs.push({s:[],x:[],im:key})}}catch(e){toast('ما انحفظت الصورة — المساحة ممتلئة؟');return}
 const p0=d.pages[0];if(d.pages.length===1&&p0&&!p0.s.length&&!(p0.x||[]).length&&!p0.im&&!(p0.o||[]).length)d.pages=pgs;else d.pages.push(...pgs);
 await IDB.set('nb:'+n.id,d);n.np=d.pages.length;n.u=Date.now();save();closeSheet();try{URL.revokeObjectURL(o.pv)}catch(e){}
 await nbOpen(n.id,d.pages.length-pgs.length);nbVib(8);toast('انضافت الصفحة للدفتر — اكتب وارسم فوقها')}
document.addEventListener('click',e=>{if(e.target.closest('#rtonb')){toNotebook();return}const t=e.target.closest('[data-tonb]');if(t)tonbAdd(t.dataset.tonb)});
/* ===== صور داخل الصفحة: تتحرك وتكبر وتصغر وتندار، والحبر يرتسم فوقها ===== */
const nbOSel=()=>{if(!NB||!NB.osel)return null;const pg=NB.d.pages[NB.osel.i];return pg&&(pg.o||[]).find(o=>o.id===NB.osel.id)||null};
function nbObjs(i){const p=nbPage(i);if(!p)return;const L=p.querySelector('.nbo');if(!L)return;const O=NB.d.pages[i].o||[],k=NB.k;
 L.innerHTML=O.map(o=>{const m=NB.ims&&NB.ims[o.k];return `<div class="nbob ${NB.osel&&NB.osel.id===o.id?'on':''}" data-ob="${o.id}" style="left:${o.x*k}px;top:${o.y*k}px;width:${o.w*k}px;height:${o.h*k}px;transform:rotate(${o.r||0}deg)">${m?`<img src="${m.u}" alt="" draggable="false">`:''}<span class="nbobh" aria-label="تكبير وتصغير"></span></div>`}).join('');
 L.querySelectorAll('.nbob').forEach(el=>{const o=O.find(z=>z.id===el.dataset.ob);if(!o)return;let st=null,raf=0;const h=el.querySelector('.nbobh');
  const sel=()=>{NB.osel={i,id:o.id};document.querySelectorAll('.nbob.on').forEach(z=>z.classList.toggle('on',z===el));el.classList.add('on');nbUi()};
  const paint=()=>{raf=0;if(!st)return;if(st.rs){el.style.width=st.nw*NB.k+'px';el.style.height=st.nh*NB.k+'px'}else el.style.transform=`translate3d(${st.dx}px,${st.dy}px,0) rotate(${o.r||0}deg)`};
  el.addEventListener('pointerdown',e=>{if(NB.tool!=='image')return;e.preventDefault();e.stopPropagation();const rs=e.target===h;sel();nbSnap(i);try{el.setPointerCapture(e.pointerId)}catch(_){}st={rs,x:e.clientX,y:e.clientY,dx:0,dy:0,nw:o.w,nh:o.h,pid:e.pointerId};el.classList.add('drag')});
  el.addEventListener('pointermove',e=>{if(!st||e.pointerId!==st.pid)return;st.dx=e.clientX-st.x;st.dy=e.clientY-st.y;if(st.rs){const d=(st.dx+st.dy)/2/NB.k;st.nw=Math.max(50,Math.min(PW*1.2,o.w+d));st.nh=st.nw*o.h/o.w}if(!raf)raf=requestAnimationFrame(paint)});
  const up=e=>{if(!st||e.pointerId!==st.pid)return;const S2=st;st=null;el.classList.remove('drag');const mv=Math.abs(S2.dx)+Math.abs(S2.dy);
   if(mv<3){NB.undo.pop();return}if(S2.rs){const cx=o.x+o.w/2,cy=o.y+o.h/2;o.x=cx-S2.nw/2;o.y=cy-S2.nh/2;o.w=S2.nw;o.h=S2.nh}else{o.x+=S2.dx/NB.k;o.y+=S2.dy/NB.k}
   o.x=Math.max(-o.w*.7,Math.min(PW-o.w*.3,o.x));o.y=Math.max(-o.h*.7,Math.min(PH-o.h*.3,o.y));o.x=Math.round(o.x*10)/10;o.y=Math.round(o.y*10)/10;o.w=Math.round(o.w*10)/10;o.h=Math.round(o.h*10)/10;nbObjs(i);nbSave()};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)})}
async function nbAddImg(f){try{const bmp=await createImageBitmap(f);const M=1600,sc=Math.min(1,M/Math.max(bmp.width,bmp.height)),c=document.createElement('canvas');c.width=Math.round(bmp.width*sc);c.height=Math.round(bmp.height*sc);c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);try{bmp.close()}catch(e){}
  const alpha=/png|gif|webp/.test(f.type),blob=await new Promise(r=>c.toBlob(r,alpha?'image/png':'image/jpeg',.88));c.width=c.height=0;if(!blob)throw 0;
  const key='nbi:'+NB.n.id+':'+Date.now().toString(36);await IDB.set(key,blob);const u=URL.createObjectURL(blob),img=new Image();img.src=u;try{await img.decode()}catch(e){}NB.ims[key]={u,img};
  const i=NB.cur,P=NB.d.pages[i];P.o=P.o||[];const w=420,h=Math.round(w*img.naturalHeight/(img.naturalWidth||1))||300;let cy=PH/2;const p=nbPage(i),box=$('#nbpages');if(p&&box){const r=p.getBoundingClientRect(),br=box.getBoundingClientRect();cy=((br.top+br.height/2)-r.top)/NB.k}
  const o={id:'o'+Date.now().toString(36),k:key,x:Math.round((PW-w)/2),y:Math.round(Math.max(20,Math.min(PH-h-20,cy-h/2))),w,h,r:0};nbSnap(i);P.o.push(o);NB.osel={i,id:o.id};NB.tool='image';S.nbTool='image';nbObjs(i);nbUi();nbSave();nbVib(8)}
 catch(e){toast('ما گدرنا نفتح الصورة — جرّب صورة ثانية')}}
document.addEventListener('pointerdown',e=>{if(!NB||NB.tool!=='image'||!NB.osel)return;if(e.target.closest('.nbob,.nbbar,.nbsub,#ntsub,.nbtools,header,button'))return;if(!e.target.closest('.nbp'))return;NB.osel=null;document.querySelectorAll('.nbob.on').forEach(z=>z.classList.remove('on'));nbUi()},true);
function nbShApply(fn){if(!NB||NB.tool!=='shape'||!NB.shSel)return;const ss=NB.shSel,st=NB.d.pages[ss.i].s[ss.k];if(!st)return;nbSnap(ss.i);fn(st);nbPaint(ss.i);const p=nbPage(ss.i);if(p&&p._shDraw)p._shDraw(st,false);nbSave()}
/* الصفحة الظاهرة فعلاً بالشاشة (أكثر صفحة تبين) */
function nbVisPage(){const box=$('#nbpages');if(!box)return NB.cur;const br=box.getBoundingClientRect();let best=NB.cur,bv=-1;box.querySelectorAll('.nbp').forEach(p=>{const r=p.getBoundingClientRect(),v=Math.min(r.bottom,br.bottom)-Math.max(r.top,br.top);if(v>bv){bv=v;best=+p.dataset.pg}});return best}
function nbDelPage(i){if(!NB||!NB.d.pages[i])return;const one=NB.d.pages.length<2;
 if(!confirm(one?'هذي الصفحة الوحيدة بالدفتر — تمسحها وتبقى صفحة فاضية؟':'تحذف الصفحة '+ar(i+1)+'؟'))return;
 nbShClear();NB.osel=null;if(NB.sel)nbSelClear();NB.ftx=null;const old=NB.d.pages[i];
 if(one)NB.d.pages=[{s:[],x:[]}];else NB.d.pages.splice(i,1);
 /* نحذف صور الصفحة إذا ما مستخدمة بصفحة ثانية */const used=new Set();NB.d.pages.forEach(p=>{if(p.im)used.add(p.im);(p.o||[]).forEach(q=>used.add(q.k))});[old.im,...(old.o||[]).map(q=>q.k)].filter(k=>k&&!used.has(k)).forEach(k=>{IDB.del(k).catch(()=>{});if(NB.ims[k]){try{URL.revokeObjectURL(NB.ims[k].u)}catch(e){}delete NB.ims[k]}});
 NB.cur=Math.max(0,Math.min(i,NB.d.pages.length-1));NB.undo=[];NB.redo=[];const box=$('#nbpages'),y=box?box.scrollTop:0;nbBuild();nbUi();if(box)box.scrollTop=y;nbSave();nbFlush();nbVib(10);toast(one?'انمسحت الصفحة':'انحذفت الصفحة')}
function nbShClear(){if(!NB||!NB.shSel)return;const p=nbPage(NB.shSel.i);NB.shSel=null;if(p&&p._shDraw)p._shDraw(null)}
function nbSheetIn(){const v=$('#ntv.on');if(v&&$('#sheet').parentElement!==v)v.append($('#scrim'),$('#sheet'))}
function nbSheetOut(){const r=$('#reader');if($('#sheet').parentElement!==r.parentElement)r.before($('#scrim'),$('#sheet'))}
function nbClose(){if(!NB)return;nbFreeAll($('#nbpages'));Object.values(NB.ims||{}).forEach(o=>{try{URL.revokeObjectURL(o.u)}catch(e){}});nbSheetOut();clearTimeout(nbST);nbFlush();removeEventListener('resize',nbResize);nbRW=0;if(NB.io)NB.io.disconnect();if(NB.io2)NB.io2.disconnect();NB=null;const v=$('#ntv');if(v){v.classList.remove('on');setTimeout(()=>{if(!NB)v.innerHTML=''},300)}document.body.classList.remove('nt-open');if(tab==='notes')render()}
const ntClose=nbClose;

applyUI();
/* =====================================================================
   هوية الأقسام: كل قسم إله (١) مشهد مرسوم بالهيدر (٢) أداة تفاعلية تخصه (٣) أصناف تترتب عليها كتبه
   SX[k] = {w:العالم البصري, sc:المشهد, tl:[الأداة, عنوانها, بياناتها], c:[[الصنف, الأيقونة, كلمات المطابقة, عبارة البحث]], sh:شكل الرفوف}
   ===================================================================== */
const sl=(x1,y1,x2,y2)=>`<path d="M${x1} ${y1}L${x2} ${y2}"/>`,sc=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}"${f?' class="f"':''}/>`,sr=(x,y,w,h,r,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r||0}"${f?' class="f"':''}/>`,sp=(d,f)=>`<path d="${d}"${f?' class="f"':''}/>`,rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const star8=(x,y,r)=>{let d='';for(let i=0;i<16;i++){const a=i*Math.PI/8,q=i%2?r*.62:r;d+=(i?'L':'M')+(x+q*Math.cos(a)).toFixed(1)+' '+(y+q*Math.sin(a)).toFixed(1)}return sp(d+'Z')};
const sBook=(x,y,w,h)=>sp(`M${x} ${y}q${w/4} ${-h/6} ${w/2} 0v${h}q${-w/4} ${-h/6} ${-w/2} 0zM${x+w/2} ${y}q${w/4} ${-h/6} ${w/2} 0v${h}q${-w/4} ${-h/6} ${-w/2} 0z`);
const sMosque=(x,y)=>sp(`M${x} ${y}v-34q0 -8 6 -14q22 -14 24 -34q2 20 24 34q6 6 6 14v34zM${x-18} ${y}v-78l5 -12l5 12v78M${x+68} ${y}v-78l5 -12l5 12v78M${x+22} ${y}v-18q8 -14 16 0v18`);
const SCENE={
 fresh:()=>rep(3,i=>sr(30+i*42,34+i*14,34,48,4))+sp('M160 20l4 12l12 4l-12 4l-4 12l-4 -12l-12 -4l12 -4z',1)+sl(20,112,180,112),
 iraq:()=>sp('M40 128q4 -50 0 -78M40 50q-22 -14 -34 2M40 50q-14 -26 -32 -22M40 50q2 -28 -10 -38M40 50q12 -26 30 -26M40 50q24 -12 36 4')+sp('M90 118q24 -14 48 0t60 0M84 130q26 -14 52 0t64 0')+sp('M120 104v-40h52v40M130 104v-20q10 -14 20 0v20'),
 kids:()=>sp('M60 60a20 24 0 1 0 -.1 0M60 60l0 60M104 44a18 22 0 1 0 -.1 0M104 44q-4 40 -44 76M148 66a20 24 0 1 0 -.1 0M148 66q-20 40 -88 54'),
 comics:()=>sp('M14 18h74v52l-74 14zM98 18h84v34l-84 16zM14 94l74 -14v46h-74zM98 80l84 -18v64h-84z')+sp('M116 30h44v14h-30l-8 8v-8h-6z',1)+sp('M40 104l6 -12l4 10l12 -4l-6 12z',1),
 audio:()=>rep(22,i=>{const h=14+Math.abs(Math.sin(i*.9)*46+Math.sin(i*.37)*24);return sl(10+i*8.6,74-h/2,10+i*8.6,74+h/2)}),
 hindawi:()=>rep(9,i=>sr(14+i*19,40-(i*7%16),15,84+(i*7%16),2))+sl(8,124,192,124),
 poetry:()=>sp('M150 14q-70 20 -96 104q50 -10 78 -48q14 -20 18 -56zM54 118q30 -48 78 -82')+sp('M20 128q30 -10 60 0t60 0'),
 heritage:()=>sp('M36 26h112q14 0 14 14v62h-112v-62q0 -14 -14 -14q-14 0 -14 14v8h28M50 102q0 14 14 14h112q-14 0 -14 -14')+rep(4,i=>sl(66,46+i*13,146,46+i*13)),
 novels:()=>sBook(40,56,116,58)+sp('M98 40q-10 -18 6 -30M112 38q-4 -12 10 -18M84 40q-14 -8 -10 -20'),
 anovels:()=>sp('M10 124v-34h24v-20q12 -16 24 0v20h20v-46l6 -10l6 10v46h22v-14q16 -24 32 0v14h40v34z')+sc(166,30,13)+sp('M88 124v-14q8 -10 16 0v14',1),
 wnovels:()=>sr(20,40,64,46,3)+sr(96,24,84,60,3)+sc(138,54,16)+sp('M20 40l32 26l32 -26M104 100q20 -8 40 0t40 0M104 110q20 -8 40 0t40 0'),
 world:()=>sc(104,72,54)+sp('M50 72h108M104 18q-34 54 0 108M104 18q34 54 0 108M60 44q44 18 88 0M60 100q44 -18 88 0'),
 lang:()=>sp('M26 90q18 22 44 6q8 -8 4 -26M50 112v.1M92 40v66M116 96q-4 -20 14 -20t14 20q0 16 -28 18M130 60v.1')+sc(50,118,3,1)+sc(130,60,3,1)+sp('M154 96h34M154 106h22'),
 callig:()=>sp('M150 16l22 22l-70 70l-30 8l8 -30zM72 116l14 -14')+rep(4,i=>sp(`M${24+i*16} 118l7 -7l7 7l-7 7z`,1)),
 history:()=>rep(4,i=>sr(36+i*34,44,14,66))+sp('M24 44h138l-69 -30zM22 110h142v10h-142z')+sl(30,38,156,38),
 politics:()=>sp('M30 118h140M42 118v-46M66 118v-46M90 118v-46M114 118v-46M138 118v-46M34 72h124M48 72q48 -62 96 0M96 30v-18h20l-5 6l5 6h-20'),
 philo:()=>sc(100,54,30)+sp('M88 84v14h24v-14M90 106h20M100 14v-8M58 54h-10M152 54h-10M70 24l-7 -7M130 24l7 -7M92 60l8 -14l8 14'),
 social:()=>[[40,40],[100,24],[160,46],[64,100],[132,104],[100,66]].map(([x,y])=>sc(x,y,9)).join('')+sp('M49 42l42 22M100 33v24M151 48l-42 16M70 93l24 -20M126 97l-20 -24M49 36l42 -10M109 26l42 16M72 100h50'),
 psych:()=>sp('M70 122v-20q-30 -8 -30 -42a50 46 0 0 1 98 -8l12 26h-12v20q0 10 -12 10h-14v14M70 58q0 -16 16 -16q8 -10 20 -2q14 0 14 14q8 10 -4 18q-4 10 -16 6q-12 6 -20 -4q-12 -2 -10 -16'),
 self:()=>rep(5,i=>sr(24+i*30,104-i*18,30,20+i*18))+sp('M156 20v-14l16 6l-16 6'),
 biog:()=>sc(60,56,34)+sc(60,46,11)+sp('M40 78q20 -26 40 0')+sc(140,72,34)+sc(140,62,11)+sp('M120 94q20 -26 40 0'),
 law:()=>sp('M100 18v100M70 118h60M44 38h112M44 38l-20 42h40zM156 38l-20 42h40z')+sp('M24 80q20 18 40 0M136 80q20 18 40 0'),
 edu:()=>sr(28,20,130,78,4)+sp('M44 44h44M44 58h70M44 72h30M93 98v22M66 126l27 -22l27 22')+sp('M126 62l12 -22l12 22z'),
 uni:()=>sp('M100 26l74 30l-74 30l-74 -30zM56 70v30q44 26 88 0v-30M174 56v40')+sc(174,102,6),
 mag:()=>sr(30,14,120,112,3)+sp('M42 30h96M42 44h44v34h-44zM96 48h42M96 58h42M96 68h42M96 78h30M42 92h96M42 102h96M42 112h60'),
 women:()=>sp('M100 120v-40M100 80q-34 -6 -34 -34q24 0 34 22q10 -22 34 -22q0 28 -34 34M100 68q-14 -22 0 -46q14 24 0 46M100 104q-22 0 -30 -14q20 -4 30 14q10 -18 30 -14q-8 14 -30 14'),
 encyc:()=>['ا','ب','ج','د','هـ','و'].map((t,i)=>`<g>${sr(20+i%3*54,18+(i>>1&0)+(i>2?56:0),44,46,5)}<text x="${42+i%3*54}" y="${49+(i>2?56:0)}">${t}</text></g>`).join(''),
 religion:()=>sMosque(68,124)+sc(172,26,2,1),
 quran:()=>star8(100,64,54)+star8(100,64,36)+sBook(74,56,52,26),
 tafsir:()=>sBook(24,50,110,60)+sc(148,56,24)+sl(166,73,186,94)+sp('M138 56h20M148 46v20'),
 hadith:()=>rep(5,i=>sr(28+(i%2)*6,24+i*20,132-(i%2)*12,16,3))+sl(20,126,176,126),
 fiqh_shia:()=>sp('M60 124v-60q0 -30 40 -50q40 20 40 50v60M74 124v-54q0 -22 26 -38q26 16 26 38v54')+star8(100,80,14)+sl(40,124,160,124),
 fiqh_sunni:()=>rep(4,i=>sp(`M${18+i*42} 122v-50q0 -18 18 -32q18 14 18 32v50z`))+sl(10,122,190,122),
 fiqh_other:()=>rep(3,i=>sp(`M${24+i*54} 122v-${64+i%2*18}q22 -28 44 0v${64+i%2*18}z`)),
 usul:()=>sp('M100 126v-40M100 86q-40 0 -56 -34M100 86q40 0 56 -34M100 86v-50M72 78q-6 -30 -2 -46M128 78q6 -30 2 -46')+[[44,46],[70,26],[100,28],[130,26],[156,46]].map(([x,y])=>sc(x,y,7)).join(''),
 aqida:()=>sc(100,70,22)+rep(12,i=>{const a=i*Math.PI/6;return sl((100+32*Math.cos(a)).toFixed(1),(70+32*Math.sin(a)).toFixed(1),(100+(i%2?46:58)*Math.cos(a)).toFixed(1),(70+(i%2?46:58)*Math.sin(a)).toFixed(1))}),
 sira:()=>sr(84,56,56,62,1)+sp('M84 74h56M84 82h56M124 118v-24h10v24M10 118q30 -40 66 0M144 118q24 -28 50 0')+sc(40,36,11)+sp('M10 126h180'),
 ziyarat:()=>sp('M58 120v-44q0 -40 42 -54q42 14 42 54v44zM100 22v-14M30 120v-72l5 -10l5 10v72M160 120v-72l5 -10l5 10v72')+star8(100,82,16),
 dua:()=>rep(22,i=>{const a=i*Math.PI/11;return sc((100+58*Math.cos(a)).toFixed(1),(62+42*Math.sin(a)).toFixed(1),4.6)})+sp('M100 104v20M94 124h12'),
 akhlaq:()=>sp('M100 116q-62 -38 -48 -74q18 -26 48 4q30 -30 48 -4q14 36 -48 74z')+sp('M100 92q-34 -22 -26 -42q10 -14 26 4q16 -18 26 -4q8 20 -26 42z'),
 marja:()=>sp('M66 124q0 -40 34 -40t34 40M74 52a26 28 0 0 0 52 0M70 52q0 -28 30 -28t30 28q-30 -12 -60 0M76 40q24 -14 48 0'),
 religions:()=>sBook(20,64,50,34)+sBook(76,40,50,34)+sBook(132,64,50,34)+sp('M45 110v12M101 86v36M157 110v12M30 122h142'),
 sports:()=>sp('M66 18h68v30q0 32 -34 36q-34 -4 -34 -36zM66 28h-20q0 28 24 32M134 28h20q0 28 -24 32M100 84v20M78 120q0 -16 22 -16t22 16z'),
 football:()=>sr(12,16,176,108,2)+sl(100,16,100,124)+sc(100,70,22)+sr(12,42,26,56)+sr(162,42,26,56),
 gym:()=>sp('M52 70h96M40 44h12v52h-12zM148 44h12v52h-12zM28 54h12v32h-12zM160 54h12v32h-12zM16 70h12M172 70h12'),
 martial:()=>rep(4,i=>sl(16,36+i*26,184,36+i*26))+sl(30,16,30,128)+sl(170,16,170,128)+sp('M84 94v-30q0 -14 16 -14t16 14v30z'),
 basket:()=>sr(60,14,80,56,3)+sr(84,34,32,22)+sp('M78 74h44M82 74l8 34M118 74l-8 34M90 74l14 34M110 74l-14 34M84 90h32'),
 running:()=>rep(5,i=>sp(`M10 ${50+i*16}q90 -${34-i*3} 180 0`))+sp('M160 28v-18h22l-5 7l5 7h-22'),
 swim:()=>rep(5,i=>sp(`M8 ${36+i*20}q15 -12 30 0t30 0t30 0t30 0t30 0t30 0`)),
 chess:()=>rep(16,i=>(i+(i>>2))%2?sr(112+(i%4)*18,40+(i>>2)*18,18,18,0,1):sr(112+(i%4)*18,40+(i>>2)*18,18,18))+sp('M40 116h44v-10h-44zM46 106q8 -20 4 -44h24q-4 24 4 44M44 62l-6 -26l12 10l12 -18l12 18l12 -10l-6 26z'),
 tennis:()=>sc(140,44,24)+sp('M122 28q18 16 0 32M158 28q-18 16 0 32')+sp('M20 110h160')+rep(12,i=>sl(24+i*13.6,92,24+i*13.6,110))+sl(20,92,180,92),
 horse:()=>sp('M60 126q-4 -46 22 -66l-4 -24l18 14q34 2 50 34l14 24q-4 16 -20 10l-24 -14q-10 14 0 34')+sc(118,72,3,1)+sp('M82 60q-24 14 -30 46'),
 science:()=>sp('M82 18h36M88 18v34l-34 58q-4 14 10 14h72q14 0 10 -14l-34 -58v-34M68 92h64')+sc(90,106,5)+sc(112,100,3)+sc(104,80,3),
 health:()=>sp('M8 74h44l12 -34l18 70l16 -56l10 20h84')+sp('M150 28v24M138 40h24'),
 space:()=>sc(100,70,16,1)+['34 14','58 26','84 40'].map(r=>{const[a,b]=r.split(' ');return `<ellipse cx="100" cy="70" rx="${a}" ry="${b}"/>`}).join('')+sc(134,70,4,1)+sc(58,52,6)+sc(172,50,8)+rep(9,i=>sc(12+i*22,(i*37)%120+8,1.2,1)),
 math:()=>sp('M24 120h152M36 128v-116M36 120q40 -4 62 -50t74 -52')+sp('M98 70v50M36 70h62')+sc(98,70,4,1),
 tech:()=>sr(20,18,160,104,8)+sl(20,38,180,38)+sc(32,28,3)+sc(44,28,3)+sc(56,28,3)+sp('M40 58l14 10l-14 10M66 80h30M40 96h60M110 96h30M112 62h46'),
 eng:()=>{const g=(x,y,r,n)=>sc(x,y,r)+sc(x,y,r*.4)+rep(n,i=>{const a=i*2*Math.PI/n;return sl((x+r*Math.cos(a)).toFixed(1),(y+r*Math.sin(a)).toFixed(1),(x+(r+7)*Math.cos(a)).toFixed(1),(y+(r+7)*Math.sin(a)).toFixed(1))});return g(74,76,34,12)+g(142,48,20,9)},
 nature:()=>sp('M100 128v-70M100 90q-44 0 -48 -44q44 0 48 44M100 76q40 -4 42 -46q-40 2 -42 46M100 112q26 0 34 -24q-28 -2 -34 24M20 128h160'),
 env:()=>sp('M10 48h96q18 0 18 -16t-16 -16M10 70h140q20 0 20 18t-18 16M10 92h74q16 0 16 14t-14 14'),
 biz:()=>sc(96,72,50)+sc(96,72,32)+sc(96,72,14)+sp('M96 72l70 -50M152 18l14 4l2 -14M152 18l14 -10'),
 econ:()=>rep(6,i=>sr(24+i*26,104-[18,34,28,52,60,78][i],16,20+[18,34,28,52,60,78][i],2))+sp('M24 74l28 -16l26 6l26 -24l26 -8l34 -22M150 8l16 2l-6 14'),
 art:()=>{let s='';for(let i=0;i<3;i++)for(let j=0;j<2;j++)s+=star8(42+i*58,42+j*58,28);return s},
 cook:()=>sp('M40 62h112v36q0 24 -24 24h-64q-24 0 -24 -24zM26 72h14M152 72h14M34 54h124M96 54v-8M70 38q-8 -10 0 -18M96 34q-8 -10 0 -18M122 38q-8 -10 0 -18'),
 travel:()=>sc(100,70,50)+sc(100,70,42)+sp('M100 36l10 34l-10 34l-10 -34z')+sp('M100 36l10 34h-20z',1)+['100 14','100 134','36 74','164 74'].map(p=>`<path d="M${p}h.1"/>`).join('')};
/* الأصناف: [الاسم، الأيقونة، كلمات المطابقة، عبارة البحث الإضافي] — المطابقة تصير على عنوان الكتاب ومؤلفه */
const SX={
fresh:{w:'know',sh:'rail',tl:['feed','نبض المصادر'],c:[]},
iraq:{w:'craft',sh:'rail',tl:['map','مدن على الرافدين',{bg:'rivers',it:[['الموصل','نينوى القديمة','على ضفة دجلة المقابلة لها آثار نينوى، عاصمة الآشوريين.','الموصل',42,12],['سامراء','٢٢١هـ','بناها الخليفة المعتصم عاصمةً للعباسيين، وبيها المئذنة الملوية.','سامراء',52,33],['بغداد','١٤٥هـ','أسسها أبو جعفر المنصور مدينةً مدوّرة، وصارت بيها بيت الحكمة.','بغداد',62,47],['بابل','مدينة حمورابي','على الفرات قرب الحلة، ومنها جت شريعة حمورابي.','بابل',37,58],['الكوفة','١٧هـ','من أول أمصار الإسلام، ومدرستها بالنحو تنافس البصرة.','الكوفة',28,71],['النجف','مرقد الإمام علي (ع)','مدينة الحوزة العلمية ومكتباتها ومخطوطاتها.','النجف',18,60],['البصرة','مدينة الخليل وسيبويه','منها الخليل بن أحمد واضع علم العروض، والجاحظ.','البصرة',80,86]]}],c:[['تاريخ العراق','bank','تاريخ|بغداد|حضاره|بابل|سومر|اشور','تاريخ العراق'],['شعراء العراق','feather','ديوان|شعر|المتنبي|الرصافي|الزهاوي|السياب|الجواهري','ديوان الرصافي'],['الجاحظ وأدباؤه','scroll','الجاحظ|البيان والتبيين|الحيوان|البخلاء|ادب|مقامات','الجاحظ'],['مدن العراق','map-pin','بغداد|البصره|الموصل|الكوفه|النجف|كربلاء|سامراء','مدينة بغداد'],['دين وفقه','mosque','فقه|تفسير|حديث|الامام|شيعه|عقيده',''],['قانون ودولة','gavel','قانون|دستور|سياس|دوله|حكومه','القانون العراقي']]},
comics:{w:'play',sh:'big',tl:['panels','حلقات بيبر وكاروت'],c:[['بيبر وكاروت','magic-wand','بيبر|كاروت',''],['كتب مصوّرة','images','مصور|رسوم|كوميك|مانجا','']]},
kids:{w:'play',sh:'big',tl:['pick','اختارلي قصة'],c:[['حيوانات','cat','حيوان|ارنب|اسد|قط|كلب|فيل|ثعلب|دب|طير|عصفور|سمك|lion|cat|dog|rabbit|bear|bird','قصص الحيوان'],['حكايات قديمة','book-open-text','حكايه|حكايات|الف ليله|كليله|سندباد|علاء الدين|fairy|tale','حكايات للأطفال'],['مغامرات','compass','مغامر|رحله|كنز|بحر|غابه|adventure','مغامرات للأطفال'],['تعلّم','lightbulb','تعليم|حروف|ارقام|علوم|الوان|learn|science|alphabet','تعليم الأطفال'],['كامل كيلاني','star','كيلاني','كامل كيلاني']]},
audio:{w:'play',sh:'list',tl:['wave','اسمع حسب وقتك'],c:[['روايات وقصص','book-open-text','روايه|قصه|قصص|novel|story|stories|adventure|tale',''],['شعر','feather','شعر|ديوان|poem|poetry',''],['فكر وفلسفة','lightbulb','فلسف|فكر|philosoph|essay',''],['للأطفال','balloon','طفل|اطفال|child|fairy','']]},
poetry:{w:'lit',sh:'spine',tl:['verse','بيت اليوم'],c:[['الجاهلي','sun-horizon','معلق|امرو القيس|امرئ القيس|عنتره|طرفه|زهير|لبيد|النابغه|جاهلي|الاعشي|الخنساء','شعراء الجاهلية'],['الأموي','path','جرير|الفرزدق|الاخطل|قيس|جميل بثينه|عمر بن ابي ربيعه|كثير عزه|اموي','ديوان جرير'],['العباسي','crown-simple','المتنبي|ابو تمام|البحتري|المعري|ابو نواس|ابن الرومي|ابو فراس|بشار|ابو العتاهيه|الشريف الرضي','ديوان المتنبي'],['الأندلسي','flower-lotus','اندلس|ابن زيدون|ابن خفاجه|موشح|المعتمد|ابن هاني','ديوان ابن زيدون'],['الحديث','sun-horizon','شوقي|حافظ ابراهيم|مطران|الرصافي|الزهاوي|جبران|ايليا|السياب|الجواهري|البارودي|الشابي|ناجي','الشوقيات'],['نقد وعروض','sliders-horizontal','نقد|عروض|قافيه|موازنه|طبقات|بلاغه|شرح ديوان','العروض']]},
heritage:{w:'lit',sh:'spine',tl:['spines','أمهات الأدب'],c:[['نثر وبلاغة','quotes','البيان|بلاغه|الكامل|ادب الكاتب|نثر|رسائل','الجاحظ'],['مقامات','microphone-stage','مقام','مقامات الحريري'],['أخبار ونوادر','quotes','نوادر|اخبار|الاغاني|بخلاء|مستطرف|عقد|ظراف|حمقي','نوادر'],['نقد الأدب','magnifying-glass','نقد|تاريخ الادب|دراس|في الادب','النقد الأدبي'],['حِكم وأمثال','lightbulb','امثال|حكم|حكمه|كليله|ادب الدنيا','مجمع الأمثال'],['أدب حديث','pen-nib','حديث|معاصر|مقالات|فيض الخاطر|النظرات','مقالات أدبية']]},
novels:{w:'lit',sh:'rail',tl:['mood','شنو مزاجك اليوم؟',{it:[['غموض','detective','تحقيق وأدلة ونهاية ما تتوقعها.','قصص بوليسية','بوليس|جريمه|شرلوك|هولمز|لغز|لوبين|محقق|تحقيق|قاتل'],['حب','heart','عاطفة وفراق ولقاء.','رواية حب','حب|غرام|عشق|عاطف|هوي|قلب|العبرات'],['مغامرة','compass','بحار وجزر ورحلات بعيدة.','جول فيرن','مغامر|جزيره|رحله|حول العالم|كنز|بحار|سندباد'],['رعب','moon-stars','للّيل بس.','قصص رعب','رعب|شبح|اشباح|مصاص|دراكولا|فرانكنشتاين|بيت مسكون'],['تاريخ','crown-simple','قصور وحروب وفرسان.','جرجي زيدان','تاريخ|جرجي|فتاه غسان|شجره الدر|المملوك|صلاح الدين|الحجاج|العباسه'],['خيال علمي','planet','مستقبل وآلات وكواكب.','خيال علمي','خيال علمي|اله الزمن|ويلز|الفضاء|القمر|المستقبل']]}],c:[['بوليسية','detective','بوليس|جريمه|شرلوك|هولمز|لغز|لوبين|محقق|قاتل','قصص بوليسية'],['رومانسية','heart','حب|غرام|عشق|عاطف','رواية حب'],['تاريخية','crown-simple','جرجي|تاريخي|المملوك|صلاح الدين|شجره الدر|غسان|العباسه','روايات تاريخ الإسلام'],['خيال ومغامرة','planet','مغامر|خيال|جزيره|رحله|اله الزمن|فيرن|ويلز','جول فيرن'],['قصص قصيرة','rows','قصص|مجموعه قصصيه|اقصوصه|حكايات','قصص قصيرة'],['مسرح','cards','مسرح|تمثيل|هاملت|عطيل|ماكبث|روميو','مسرحية']]},
anovels:{w:'lit',sh:'big',tl:['gen','أجيال الرواية العربية',{it:[['جرجي زيدان','١٨٦١','حوّل تاريخ الإسلام إلى سلسلة روايات.','جرجي زيدان'],['المنفلوطي','١٨٧٦','نثر عذب، وقصص مترجمة بأسلوبه.','المنفلوطي'],['طه حسين','١٨٨٩','دعاء الكروان، والأيام.','طه حسين'],['توفيق الحكيم','١٨٩٨','عودة الروح، ورائد المسرح الذهني.','توفيق الحكيم'],['نجيب محفوظ','١٩١١','أول عربي ياخذ نوبل للآداب، سنة ١٩٨٨.','نجيب محفوظ'],['غسان كنفاني','١٩٣٦','رجال في الشمس، وعائد إلى حيفا.','غسان كنفاني']]}],c:[['تاريخية','crown-simple','جرجي زيدان|زيدان|تاريخ','جرجي زيدان'],['اجتماعية','users-three','زينب|دعاء الكروان|يوميات|الايام|سلوي|نداء','رواية اجتماعية'],['قصص قصيرة','rows','قصص|مجموعه|اقاصيص|حكايات','محمود تيمور'],['مسرح عربي','cards','مسرح|شهرزاد|اهل الكهف|تمثيل|كليوباترا|مجنون ليلي','توفيق الحكيم'],['روايات عراقية','tree-palm','عراق|بغداد|النخله والجيران|فرمان|التكرلي','رواية عراقية']]},
wnovels:{w:'lit',sh:'rail',tl:['stamps','طوابع من بلاد الرواية',{it:[['روسيا','تولستوي · دوستويفسكي · تشيخوف','رواية النفس البشرية والأسئلة الكبيرة.','تولستوي','تولستوي|دوستويفسكي|دستويفسكي|تشيخوف|غوغول|جوجول|تورجنيف|بوشكين|غوركي|جوركي'],['فرنسا','هوجو · دوما · فيرن','ثورة ومبارزات ورحلات خيال.','فيكتور هوجو','هوجو|هيجو|دوما|فيرن|موباسان|بلزاك|كامو|فلوبير|لوبلان|زولا'],['إنجلترا','ديكنز · أوستن · دويل','من ضباب لندن إلى بيكر ستريت.','تشارلز ديكنز','ديكنز|اوستن|دويل|شكسبير|كريستي|ويلز|وايلد|برونتي|ستيفنسون|اورويل'],['أمريكا','توين · بو · لندن','نهر المسيسيبي والبراري والرعب القوطي.','مارك توين','توين|الان بو|جاك لندن|همنجواي|همنغواي|ملفيل|او هنري'],['ألمانيا والنمسا','غوته · كافكا · زفايغ','عواطف حادة وأحلام غريبة.','غوته','غوته|جوته|كافكا|زفايج|زفايغ|هسه|مان']]}],c:[['روسية','book-bookmark','تولستوي|دوستويفسكي|دستويفسكي|تشيخوف|غوغول|تورجنيف|بوشكين|غوركي','دوستويفسكي'],['فرنسية','book-bookmark','هوجو|هيجو|دوما|فيرن|موباسان|بلزاك|كامو|لوبلان|زولا','ألكسندر دوما'],['إنجليزية','book-bookmark','ديكنز|اوستن|دويل|شكسبير|كريستي|ويلز|وايلد|ستيفنسون|اورويل','آرثر كونان دويل'],['أمريكية','book-bookmark','توين|الان بو|جاك لندن|همنجواي|همنغواي|ملفيل|او هنري','مارك توين'],['بوليسية','detective','هولمز|شرلوك|لوبين|كريستي|بوليس|جريمه|لغز','شيرلوك هولمز'],['مسرحيات','cards','مسرح|هاملت|ماكبث|عطيل|لير|البندقيه|روميو|العاصفه','مسرحيات شكسبير']]},
world:{w:'lit',sh:'list',tl:['globe','كتب غيّرت الأدب',{it:[['الإلياذة','اليونان · هوميروس','ملحمة حرب طروادة، من أقدم نصوص الأدب الأوروبي.','الإلياذة','الالياذه|هوميروس|الاوديسه'],['الشاهنامه','فارس · الفردوسي','ملحمة ملوك فارس، اكتملت حوالي سنة ١٠١٠م.','الشاهنامه','الشاهنامه|الفردوسي|الخيام|سعدي|حافظ الشيرازي'],['الكوميديا الإلهية','إيطاليا · دانتي','رحلة بالجحيم والمطهر والفردوس، من القرن ١٤.','دانتي','دانتي|الكوميديا الالهيه|بوكاتشو'],['دون كيخوته','إسبانيا · سرفانتس','فارس يحارب طواحين الهواء، صدر جزؤها الأول ١٦٠٥.','دون كيخوته','كيخوته|كيشوت|سرفانتس|ثربانتس'],['فاوست','ألمانيا · غوته','عالِم يبيع روحه مقابل المعرفة.','فاوست','فاوست|غوته|جوته|شيلر'],['جيتانجالي','الهند · طاغور','بيه صار طاغور أول آسيوي ياخذ نوبل، سنة ١٩١٣.','طاغور','طاغور|تاجور']]}],c:[['ملاحم قديمة','seal-check','الياذه|اوديسه|شاهنامه|ملحمه|جلجامش|iliad|odyssey|epic','ملحمة'],['مسرح عالمي','cards','مسرح|هاملت|ماكبث|شكسبير|ابسن|موليير|شو|hamlet|macbeth|play|drama','موليير'],['أدب روسي','book-bookmark','تولستوي|دوستويفسكي|تشيخوف|روسي|tolstoy|dostoy|chekhov|russian','تشيخوف'],['أدب أوروبي','globe','هوجو|غوته|جوته|دانتي|ديكنز|فرنسي|انجليزي|الماني|dickens|hugo|austen|french','الأدب الأوروبي'],['شعر العالم','feather','الخيام|طاغور|رباعيات|شعر|poem|poetry|sonnet','رباعيات الخيام'],['كلاسيكيات بالإنجليزية','text-aa','[a-z]{4}','']]},
lang:{w:'know',sh:'list',tl:['irab','إعراب اليوم'],c:[['نحو','tree-structure','نحو|اعراب|الاجروميه|ابن عقيل|الفيه|قطر الندي|مغني اللبيب|سيبويه|شذور','النحو'],['صرف','swap','صرف|تصريف|اوزان|اشتقاق','الصرف'],['بلاغة','quotes','بلاغ|بيان|بديع|المعاني','البلاغة'],['معاجم','books','معجم|قاموس|لسان العرب|مختار الصحاح|الفاظ','معجم'],['إملاء وخط','pencil-simple','املاء|كتابه|ترقيم|همزه','الإملاء'],['لغات ثانية','translate','انجليز|فرنس|لغات|تعلم اللغه|english|french|grammar','تعلم الإنجليزية']]},
callig:{w:'craft',sh:'big',tl:['scripts','شوف اسمك بالخطوط'],c:[['الثلث','pen-nib','ثلث','خط الثلث'],['النسخ','pen-nib','نسخ','خط النسخ'],['الرقعة','pen-nib','رقعه','خط الرقعة'],['الديواني','pen-nib','ديواني','الخط الديواني'],['الكوفي','pen-nib','كوفي','الخط الكوفي'],['كراسات وتعليم','note-pencil','كراس|تعليم|قواعد|تحسين','كراسة خط'],['تاريخ الخط','scroll','تاريخ|مخطوط|نشاه|تطور','تاريخ الخط العربي']]},
history:{w:'know',sh:'big',tl:['time','اختار عصر وادخله',{it:[['الراشدون','٦٣٢–٦٦١','فتوح الشام والعراق ومصر، والعاصمة المدينة ثم الكوفة.','الخلفاء الراشدين','راشد|ابو بكر|عمر بن الخطاب|عثمان بن عفان|فتوح'],['الأمويون','٦٦١–٧٥٠','العاصمة دمشق، ودولة من الأندلس إلى السند.','الدولة الأموية','اموي|امويه|معاويه|دمشق'],['العباسيون','٧٥٠–١٢٥٨','بغداد وبيت الحكمة، وانتهت بدخول المغول.','الدولة العباسية','عباسي|عباسيه|بغداد|الرشيد|المامون'],['الأندلس','٧١١–١٤٩٢','قرطبة وغرناطة، ثمان قرون تقريباً.','تاريخ الأندلس','اندلس|قرطبه|غرناطه|اشبيليه'],['الفاطميون','٩٠٩–١١٧١','بنوا القاهرة والجامع الأزهر.','الدولة الفاطمية','فاطمي|فاطميه|المعز'],['المماليك','١٢٥٠–١٥١٧','وقفوا المغول بعين جالوت سنة ١٢٦٠.','المماليك','مملوك|مماليك|بيبرس|قطز|جالوت'],['العثمانيون','١٢٩٩–١٩٢٢','ست قرون، ومن سنة ١٤٥٣ عاصمتهم القسطنطينية.','الدولة العثمانية','عثماني|عثمانيه|سلاطين|تركيا']]}],c:[['حضارات قديمة','bank','سومر|بابل|اشور|فرعون|فراعنه|مصر القديمه|رومان|يونان|قديم|ancient','الحضارات القديمة'],['صدر الإسلام','mosque','راشد|فتوح|صدر الاسلام|الصحابه|هجر','فتوح البلدان'],['الدول الإسلامية','crown-simple','امويه|عباسيه|فاطميه|ايوبيه|مملوك|مماليك|عثمانيه|اندلس|سلجوق','تاريخ الدولة'],['كتب المؤرخين','scroll','الطبري|ابن الاثير|المسعودي|ابن خلدون|البدايه والنهايه|اليعقوبي|المقريزي','تاريخ الطبري'],['العرب الحديث','megaphone','حديث|معاصر|ثوره|استقلال|استعمار|حرب','تاريخ العرب الحديث'],['تاريخ العالم','globe','اوروبا|عالم|امريكا|روسيا|الصين|world|europe','تاريخ العالم']]},
politics:{w:'know',sh:'list',tl:['flip','اقلب البطاقة',{it:[['ديمقراطية','حكم الشعب','الناس تنتخب من يمثلها، والحاكم محدود بقانون ومدة.','الديمقراطية','ديمقراط|انتخاب|برلمان'],['ملكية','حكم بالوراثة','مطلقة بيد الملك، أو دستورية والحكم للبرلمان.','الملكية الدستورية','ملكي|ملك|عرش'],['جمهورية','رئيس مو ملك','رئيس منتخب أو مختار لمدة، والسيادة للأمة.','الجمهورية','جمهوري'],['ثيوقراطية','حكم ديني','السلطة تستمد شرعيتها من الدين ورجاله.','السلطة الدينية','ديني|خلافه|امامه|ولايه'],['استبداد','حكم الفرد','شرحه الكواكبي بكتابه «طبائع الاستبداد».','طبائع الاستبداد','استبداد|طغيان|دكتاتور|كواكبي']]}],c:[['فكر سياسي','lightbulb','فكر|طبائع|الامير|كواكبي|نظري','الفكر السياسي'],['دساتير وأنظمة','scroll','دستور|نظام|حكم|حكومه|سلطان','الأنظمة الدستورية'],['علاقات دولية','globe','دولي|علاقات|دبلوماس|خارجيه|امم','العلاقات الدولية'],['حروب وصراعات','megaphone','حرب|صراع|فلسطين|احتلال|ثوره','الصراع السياسي'],['مذكرات ساسة','user-focus','مذكرات|سيره|ذكريات','مذكرات سياسية']]},
philo:{w:'know',sh:'spine',tl:['ask','سؤال اليوم'],c:[['يونانية','bank','افلاطون|ارسطو|سقراط|يونان|ابيقور|رواقي|plato|aristotle','أفلاطون'],['إسلامية','mosque','الفارابي|ابن سينا|ابن رشد|الكندي|الغزالي|تهافت|ابن طفيل|حي بن يقظان|السهروردي|الملا صدرا','الفارابي'],['حديثة','lightbulb','ديكارت|كانت|هيجل|نيتشه|سبينوزا|شوبنهاور|وجودي|سارتر','نيتشه'],['منطق','tree-structure','منطق|برهان|قياس','المنطق'],['أخلاق','heart','اخلاق|فضيله|سعاده','فلسفة الأخلاق'],['مداخل وتاريخ','stairs','تاريخ الفلسفه|مدخل|مبادئ|قصه الفلسفه|مقدمه','تاريخ الفلسفة']]},
social:{w:'know',sh:'list',tl:['net','المجتمع شبكة',{it:[['الأسرة','أول جماعة','أول مكان نتعلم بيه اللغة والعادات.','الأسرة والمجتمع','اسره|زواج|عائله',50,16],['القبيلة','عصبية','ابن خلدون فسّر بالعصبية شلون تقوم الدول.','ابن خلدون','قبيل|عشائر|عصبيه|بدو|خلدون',16,36],['المدينة','ناس غرباء','علاقات أسرع وأقل عمق من القرية.','المدينة','مدين|حضر|عمران',84,36],['الدين','قيم مشتركة','يجمع الناس على طقوس ومعنى.','الدين والمجتمع','دين|اسلام',28,78],['التعليم','سلّم','يغيّر مكانة الإنسان بمجتمعه.','التعليم والمجتمع','تعليم|تربيه|ثقاف',72,78]]}],c:[['علم الاجتماع','users-three','اجتماع|سوسيولوج|خلدون','علم الاجتماع'],['فكر ونهضة','sun-horizon','نهضه|فكر|تجديد|اصلاح|حضاره|تنوير','النهضة العربية'],['ثقافة وهوية','globe','ثقاف|هويه|عروبه|تراث','الثقافة العربية'],['شخصية ومجتمع','user-focus','شخصيه|طبيعه|عادات|تقاليد|الوردي','علي الوردي'],['مقالات','article','مقال|خواطر|مقالات|احاديث','مقالات فكرية']]},
psych:{w:'know',sh:'rail',tl:['breath','دقيقة هدوء'],c:[['مداخل','stairs','علم النفس|مبادئ|مدخل|اسس|psycholog','مبادئ علم النفس'],['تحليل نفسي','brain','فرويد|تحليل|احلام|لاوعي|يونج|freud','فرويد'],['شخصية وسلوك','user-focus','شخصيه|سلوك|عادات|طباع','الشخصية'],['طفولة ونمو','balloon','طفل|طفوله|مراهق|نمو','علم نفس الطفل'],['قلق وعلاج','heart','قلق|اكتئاب|علاج|صحه نفسيه|ضغوط','الصحة النفسية']]},
self:{w:'play',sh:'list',tl:['habit','سلسلة العادة'],c:[['عادات','check-circle','عاده|عادات','العادات'],['وقت وإنتاجية','clock-clockwise','وقت|انتاج|تنظيم|اداره الوقت|تخطيط','إدارة الوقت'],['ثقة وتواصل','users-three','ثقه|تواصل|اصدقاء|تاثير|حوار|كارنيجي|خطابه','فن التواصل'],['تفكير','brain','تفكير|عقل|ذكاء|ابداع|ذاكره','التفكير الإبداعي'],['نجاح وهدف','target','نجاح|هدف|طموح|قياده|حياه','النجاح']]},
biog:{w:'lit',sh:'big',tl:['medal','وجوه من التاريخ',{}],c:[['أدباء وشعراء','feather','شاعر|اديب|المتنبي|المعري|شوقي|شعراء|ادباء','سيرة شاعر'],['علماء ومفكرون','atom','عالم|علماء|فيلسوف|ابن سينا|ابن خلدون|ابن رشد|مفكر','سير العلماء'],['قادة وحكام','crown-simple','ملك|خليفه|قائد|سلطان|نابليون|صلاح الدين|رئيس|عبقريه','سيرة قائد'],['سير ذاتية','user-circle','سيره ذاتيه|مذكرات|ذكريات|حياتي|الايام|اعترافات','مذكرات'],['كتب الطبقات','books','طبقات|وفيات الاعيان|اعلام|تراجم|معجم الادباء','وفيات الأعيان']]},
law:{w:'know',sh:'list',tl:['rights','حقك بالإعلان العالمي',{note:'ملخّص بلهجتنا لمواد الإعلان العالمي لحقوق الإنسان (١٩٤٨)، مو النص الرسمي.'}],c:[['مدني','users-three','مدني|عقود|التزام|احوال','القانون المدني'],['جنائي','gavel','جنائ|عقوبات|جزائ|جريمه','قانون العقوبات'],['دستوري وإداري','bank','دستور|اداري|سلطات','القانون الدستوري'],['دولي وحقوق','globe','دولي|حقوق الانسان|انساني','القانون الدولي'],['تجاري وعمل','chart-line-up','تجاري|شركات|عمل|عمال','القانون التجاري'],['مداخل','stairs','مدخل|اصول القانون|نظريه|تاريخ القانون','المدخل إلى القانون']]},
edu:{w:'play',sh:'list',tl:['pomo','مؤقت المذاكرة'],c:[['طرق تدريس','chalkboard-teacher','تدريس|طرق|طرائق|معلم|مدرس','طرق التدريس'],['تربية الأطفال','balloon','طفل|اطفال|طفوله|اسره','تربية الأطفال'],['فلسفة التربية','lightbulb','فلسف|اصول التربيه|فكر تربوي|روسو|تاريخ التربيه','أصول التربية'],['مناهج وتقويم','exam','منهج|مناهج|تقويم|اختبار|قياس','المناهج'],['تعليم حديث','code','الكترون|تقني|عن بعد|حاسوب|رقمي','التعليم الإلكتروني']]},
uni:{w:'know',sh:'list',tl:['cite','سوي توثيق للمرجع'],c:[['لغة وأدب','feather','ادب|لغه|شعر|روايه|بلاغ|نحو|نقد',''],['شريعة ودين','mosque','شريعه|فقه|قران|حديث|اسلام|عقيده',''],['قانون وسياسة','gavel','قانون|دستور|سياس|دولي|حقوق',''],['تربية وتعليم','chalkboard-teacher','تربي|تعليم|مدرس|طلاب|منهج',''],['إدارة واقتصاد','chart-line-up','اداره|اقتصاد|مالي|شركات|تسويق|محاسب',''],['علوم وصحة','flask','صح|طب|هندس|علوم|بيئ|كيمياء','']]},
mag:{w:'know',sh:'rail',tl:['front','الصفحة الأولى'],c:[['أدبية','feather','الرساله|الهلال|ادب|ثقافه|شعر','مجلة الرسالة'],['علمية','atom','المقتطف|علم|علوم|طب','مجلة المقتطف'],['اليونسكو','globe','يونسكو',''],['سياسية وصحف','megaphone','جريده|صحيفه|سياس|الاهرام|اخبار','جريدة'],['محكّمة','graduation-cap','جامعه|كليه|محكم|دراسات|بحوث','مجلة جامعة']]},
women:{w:'lit',sh:'big',tl:['pion','رائدات',{it:[['عائشة التيمورية','١٨٤٠–١٩٠٢','شاعرة كتبت بالعربية والتركية والفارسية.','عائشة التيمورية'],['هدى شعراوي','١٨٧٩–١٩٤٧','أسست الاتحاد النسائي المصري سنة ١٩٢٣.','هدى شعراوي'],['مي زيادة','١٨٨٦–١٩٤١','صالونها الأدبي جمع كبار كتّاب عصرها.','مي زيادة'],['ملك حفني ناصف','١٨٨٦–١٩١٨','«باحثة البادية»، كتبت عن تعليم البنات.','باحثة البادية'],['نازك الملائكة','١٩٢٣–٢٠٠٧','من بغداد، ومن رواد الشعر الحر.','نازك الملائكة'],['زها حديد','١٩٥٠–٢٠١٦','معمارية من بغداد، أول امرأة تاخذ جائزة بريتزكر.','زها حديد']]}],c:[['حقوق وقضايا','scales','حقوق|تحرير|قضيه|قضايا|مساواه|قاسم امين','تحرير المرأة'],['أسرة وزواج','users-four','اسره|زواج|طلاق|زوج|احوال','الأسرة'],['تربية وأمومة','balloon','تربيه|الام|امومه|طفل|بنات','الأمومة'],['أدب نسوي','feather','نسوي|شاعر|روايه|كاتب|مي زياده|ادب','مي زيادة'],['المرأة بالإسلام','mosque','اسلام|شريعه|حجاب|فقه','المرأة في الإسلام']]},
encyc:{w:'know',sh:'spine',tl:['alpha','افتح على حرف'],c:[['معاجم لغة','text-aa','لسان|قاموس|صحاح|المحيط|تاج العروس|معجم الوسيط|لغه','لسان العرب'],['موسوعات','books','موسوعه|دائره المعارف|encyclop','موسوعة'],['معاجم أعلام','user-list','اعلام|ادباء|بلدان|مولفين|تراجم','معجم البلدان'],['مصطلحات','tag','مصطلح|تعريفات|مفاهيم|كشاف','معجم المصطلحات'],['ثنائية اللغة','translate','انجليز|عربي|فرنس|english|dictionary','قاموس إنجليزي عربي']]},
religion:{w:'isl',sh:'rail',tl:['gates','أبواب المكتبة الإسلامية'],c:[['فقه','scales','فقه|احكام|فتاوي|عباد|صلاه|صوم','الفقه'],['تفسير وقرآن','book-open','تفسير|قران','التفسير'],['حديث','scroll','حديث|صحيح|سنن|احاديث|الكافي','الحديث'],['عقيدة','sun','عقيده|عقائد|توحيد|كلام|ايمان','العقيدة'],['سيرة','path','سيره|نبوي|الرسول|اهل البيت|صحابه','السيرة النبوية'],['أخلاق ودعاء','heart','اخلاق|دعاء|اذكار|زهد|تصوف','الأخلاق الإسلامية']]},
quran:{w:'isl',sh:'big',tl:['mushaf','المصحف داخل مداد'],c:[['مصاحف','book-open','مصحف|المصحف|القران الكريم','مصحف'],['تجويد','microphone-stage','تجويد|مخارج|احكام التلاوه|المقدمه الجزريه','التجويد'],['قراءات','repeat','قراءات|قراءه|حفص|ورش|قالون|الشاطبيه|روايه','القراءات'],['علوم القرآن','books','علوم القران|اسباب النزول|الاتقان|ناسخ|اعجاز','علوم القرآن'],['غريب وإعراب','translate','غريب|اعراب|مفردات|معاني القران','إعراب القرآن']]},
tafsir:{w:'isl',sh:'spine',tl:['surah','التفسير سورة سورة'],c:[['بالمأثور','scroll','الطبري|ابن كثير|الدر المنثور|البغوي|القمي|العياشي|ماثور','تفسير ابن كثير'],['بالرأي والبلاغة','lightbulb','الكشاف|الزمخشري|الرازي|البيضاوي|مفاتيح الغيب|ابو السعود','تفسير الكشاف'],['شيعية','star','الميزان|مجمع البيان|الطبرسي|التبيان|الصافي|الامثل|الطباطبائي','تفسير الميزان'],['حديثة','sun-horizon','المنار|ظلال|التحرير والتنوير|السعدي|حديث|معاصر|الميسر','التحرير والتنوير'],['موضوعية وقصار','rows','سوره|موضوعي|جزء عم|ايات','التفسير الموضوعي']]},
hadith:{w:'isl',sh:'spine',tl:['stack','الكتب المعتمدة',{a:['الكتب الستة',[['صحيح البخاري','ت ٢٥٦هـ'],['صحيح مسلم','ت ٢٦١هـ'],['سنن أبي داود','ت ٢٧٥هـ'],['سنن الترمذي','ت ٢٧٩هـ'],['سنن النسائي','ت ٣٠٣هـ'],['سنن ابن ماجه','ت ٢٧٣هـ']]],b:['الكتب الأربعة',[['الكافي','الكليني ت ٣٢٩هـ'],['من لا يحضره الفقيه','الصدوق ت ٣٨١هـ'],['تهذيب الأحكام','الطوسي ت ٤٦٠هـ'],['الاستبصار','الطوسي ت ٤٦٠هـ']]]}],c:[['الصحاح والسنن','books','صحيح|سنن|الموطا|مسند','صحيح البخاري'],['الكتب الأربعة','books','الكافي|الفقيه|تهذيب الاحكام|الاستبصار|وسائل الشيعه|بحار','الكافي'],['شروح','note-pencil','شرح|فتح الباري|عون|تحفه|مراه العقول','فتح الباري'],['علوم الحديث','tree-structure','مصطلح|علوم الحديث|رجال|جرح|نخبه|درايه','مصطلح الحديث'],['أربعينات ومختصرات','list-numbers','اربعين|رياض الصالحين|بلوغ المرام|مختصر','الأربعون النووية']]},
fiqh_shia:{w:'isl',sh:'list',tl:['babs','أبواب الفقه',{it:['الطهارة','الصلاة','الصوم','الزكاة','الخمس','الحج','التجارة','النكاح','الطلاق','الإرث','القضاء','الديات'],mh:1}],c:[['رسائل عملية','book-open-text','منهاج الصالحين|تحرير الوسيله|العروه|رساله|توضيح المسائل|فتاوي','منهاج الصالحين'],['استدلالي','tree-structure','جواهر|الحدائق|مستمسك|استدلال|المكاسب|مسالك|بحوث','جواهر الكلام'],['متون','scroll','شرائع|اللمعه|المختصر|قواعد الاحكام|تبصره','شرائع الإسلام'],['عبادات','mosque','صلاه|صوم|حج|طهاره|خمس|زكاه','كتاب الصلاة'],['معاملات','scales','بيع|تجاره|مكاسب|نكاح|ارث|اجاره','كتاب البيع']]},
fiqh_sunni:{w:'isl',sh:'rail',tl:['imams','الأئمة الأربعة',{it:[['الحنفي','أبو حنيفة النعمان','٨٠–١٥٠هـ · الكوفة','الفقه الحنفي','حنف|الهدايه|القدوري|المبسوط|ابن عابدين|الكاساني'],['المالكي','مالك بن أنس','٩٣–١٧٩هـ · المدينة','الفقه المالكي','مالك|المدونه|خليل|الرساله|القيرواني'],['الشافعي','محمد بن إدريس','١٥٠–٢٠٤هـ · غزة ومكة ومصر','الفقه الشافعي','شافع|المنهاج|المجموع|الام|المهذب|نهايه المحتاج'],['الحنبلي','أحمد بن حنبل','١٦٤–٢٤١هـ · بغداد','الفقه الحنبلي','حنبل|المغني|زاد المستقنع|الروض المربع|ابن قدامه']]}],c:[['حنفي','scales','حنف|الهدايه|القدوري|المبسوط|ابن عابدين|الكاساني','الفقه الحنفي'],['مالكي','scales','مالك|المدونه|خليل|القيرواني','الفقه المالكي'],['شافعي','scales','شافع|المنهاج|المجموع|المهذب','الفقه الشافعي'],['حنبلي','scales','حنبل|المغني|زاد المستقنع|الروض المربع|ابن قدامه','الفقه الحنبلي'],['فقه مقارن','swap','مقارن|المذاهب|بدايه المجتهد|الفقه الاسلامي وادلته','بداية المجتهد'],['فتاوى','question','فتاوي|فتوي|مسائل','فتاوى']]},
fiqh_other:{w:'isl',sh:'list',tl:['doors','مذاهب وكتبها',{it:[['الزيدية','اليمن','متن الأزهار لابن المرتضى (ت ٨٤٠هـ) من أشهر متونهم.','الزيدية','زيدي|الازهار|البحر الزخار|المرتضي'],['الإباضية','عُمان والمغرب العربي','شرح النيل للقطب أطفيش، ومسند الربيع بن حبيب.','الإباضية','اباضي|شرح النيل|الربيع بن حبيب|اطفيش|السالمي'],['الظاهرية','الأندلس','المحلّى لابن حزم (ت ٤٥٦هـ): الأخذ بظاهر النص.','المحلى ابن حزم','ظاهري|المحلي|ابن حزم']]}],c:[['زيدية','book-bookmark','زيدي|الازهار|البحر الزخار|المرتضي','الزيدية'],['إباضية','book-bookmark','اباضي|شرح النيل|اطفيش|السالمي','الإباضية'],['ظاهرية','book-bookmark','ظاهري|المحلي|ابن حزم','ابن حزم'],['فرق ومذاهب','tree-structure','فرق|مذاهب|ملل|نحل','المذاهب الإسلامية']]},
usul:{w:'isl',sh:'list',tl:['tree','من وين ينجاب الحكم؟',{it:[['الكتاب','القرآن الكريم','المصدر الأول عند كل المذاهب.','دلالة الكتاب','كتاب|دلال'],['السنّة','قول وفعل وتقرير','وعند الإمامية تشمل سنّة المعصومين.','حجية السنة','سنه|خبر الواحد'],['الإجماع','اتفاق العلماء','حجيته وشروطه من أوسع مسائل الأصول خلافاً.','الإجماع','اجماع'],['القياس','عند أهل السنّة','إلحاق مسألة ما بيها نص بمسألة بيها نص لعلّة مشتركة.','القياس','قياس|علل'],['العقل','عند الإمامية','الدليل الرابع عدهم، ومنه بحث الأصول العملية.','الأصول العملية','عقل|اصول عمليه|براءه|استصحاب']]}],c:[['متون','scroll','الورقات|المستصفي|متن|مختصر|الرساله|المنهاج','الورقات'],['أصول الإمامية','star','كفايه|فرائد|معالم|حلقات|المظفر|الخراساني|الصدر','كفاية الأصول'],['قواعد فقهية','list-numbers','قواعد|اشباه ونظائر','القواعد الفقهية'],['مقاصد','target','مقاصد|الموافقات|الشاطبي','مقاصد الشريعة'],['دراسات حديثة','magnifying-glass','دراسه|وجيز|تيسير|معاصر|علم اصول','علم أصول الفقه']]},
aqida:{w:'isl',sh:'rail',tl:['sunny','مباحث العقيدة',{it:[['التوحيد','أصل الأصول','وحدانية الله بذاته وصفاته وأفعاله.','التوحيد','توحيد|صفات|اسماء الله'],['النبوة','الوحي','حاجة الناس للأنبياء، والمعجزة، والعصمة.','النبوة','نبوه|انبياء|معجز|عصمه'],['الإمامة','القيادة بعد النبي','من أكثر المباحث خلافاً بين المذاهب.','الإمامة','امامه|خلافه|غدير|ولايه'],['المعاد','الآخرة','البعث والحساب والجزاء.','المعاد','معاد|بعث|اخره|برزخ|قيامه'],['القضاء والقدر','اختيار الإنسان','الجبر والتفويض وما بينهما.','القضاء والقدر','قدر|قضاء|جبر|اختيار']]}],c:[['توحيد','sun','توحيد|صفات|الواسطيه|اسماء الله','التوحيد'],['علم الكلام','quotes','كلام|تجريد|المواقف|المقاصد|جدل','علم الكلام'],['إمامة','star','امامه|غدير|شافي|ولايه|المراجعات','الإمامة'],['فرق وملل','tree-structure','فرق|ملل|نحل|مذاهب|معتزله|اشاعره','الملل والنحل'],['متون وشروح','scroll','الطحاويه|شرح|متن|عقائد|الباب الحادي عشر','شرح العقيدة']]},
sira:{w:'isl',sh:'big',tl:['steps','محطات السيرة',{it:[['المولد','عام الفيل · نحو ٥٧٠م','ولد النبي ﷺ بمكة يتيم الأب.','مولد النبي'],['البعثة','نحو ٦١٠م','نزول الوحي بغار حراء.','البعثة النبوية'],['الهجرة','٦٢٢م · ١هـ','من مكة إلى المدينة، ومنها يبدي التقويم الهجري.','الهجرة النبوية'],['بدر','٢هـ','أول معركة كبيرة بالإسلام.','غزوة بدر'],['أُحد','٣هـ','بيها استشهد حمزة عم النبي.','غزوة أحد'],['الخندق','٥هـ','حفر الخندق بمشورة سلمان الفارسي.','غزوة الخندق'],['الحديبية','٦هـ','صلح فتح الباب لدخول الناس بالإسلام.','صلح الحديبية'],['فتح مكة','٨هـ','دخلها النبي ﷺ وعفا عن أهلها.','فتح مكة'],['حجة الوداع','١٠هـ','خطبته الجامعة بعرفة.','حجة الوداع'],['الوفاة','١١هـ','توفي النبي ﷺ بالمدينة.','وفاة النبي']]}],c:[['السيرة النبوية','path','سيره|نبوي|ابن هشام|الرسول|الرحيق','السيرة النبوية'],['أهل البيت','star','اهل البيت|الحسين|الامام|فاطمه|الارشاد|مقتل|الائمه','سيرة أهل البيت'],['الصحابة','users-three','صحابه|ابو بكر|عمر|عثمان|خلفاء|الاصابه','حياة الصحابة'],['مغازي وفتوح','megaphone','مغازي|غزو|فتوح|معركه','المغازي'],['تاريخ إسلامي','scroll','تاريخ|الطبري|الكامل|اليعقوبي','التاريخ الإسلامي']]},
ziyarat:{w:'isl',sh:'rail',tl:['week','زيارات أيام الأسبوع'],c:[['كتب الأدعية','book-open','مفاتيح|الصحيفه|مصباح|اقبال|البلد الامين|عده الداعي','الصحيفة السجادية'],['زيارات','mosque','زياره|زيارات|كامل الزيارات|عاشوراء','كامل الزيارات'],['شروح','note-pencil','شرح|رياض السالكين|في ظلال|تفسير','شرح دعاء كميل'],['أعمال السنة','calendar-check','اعمال|شهر|رمضان|رجب|شعبان|محرم','أعمال شهر رمضان']]},
dua:{w:'isl',sh:'list',tl:['tasbih','سبحة'],c:[['أذكار','sun-horizon','اذكار|ذكر|حصن المسلم|الوابل','الأذكار'],['أدعية','hands-praying','دعاء|ادعيه|الدعاء','الدعاء'],['شروح وآداب','note-pencil','شرح|اداب|فضل|فقه الادعيه','شرح الأذكار']]},
akhlaq:{w:'isl',sh:'spine',tl:['muhasaba','محاسبة قبل النوم'],c:[['تهذيب النفس','heart','تهذيب|اخلاق|جامع السعادات|اداب|النفس','جامع السعادات'],['تصوف','moon-stars','تصوف|صوفي|الرساله القشيريه|الحكم العطائيه|احياء','إحياء علوم الدين'],['عرفان','sun','عرفان|منازل السائرين|فصوص|سلوك|سير','منازل السائرين'],['زهد ومواعظ','leaf','زهد|مواعظ|موعظه|رقائق|كبائر|نصائح','المواعظ']]},
marja:{w:'isl',sh:'rail',tl:['scholars','مؤلفون بهذا القسم'],c:[['فقه وفتاوى','scales','فقه|فتاوي|احكام|رساله|مسائل','فتاوى'],['فكر إسلامي','lightbulb','فكر|اسلام|اقتصادنا|فلسفتنا|مجتمع|حضاره','الفكر الإسلامي'],['تفسير وقرآن','book-open','تفسير|قران','التفسير'],['بحوث أصولية','tree-structure','اصول|بحوث|تقريرات|دروس','تقريرات']]},
religions:{w:'isl',sh:'list',tl:['holy','كتب الأديان',{it:[['اليهودية','التوراة','أسفار موسى الخمسة، وبعدها التلمود شروح.','اليهودية','يهود|توراه|تلمود|اسرائيل'],['المسيحية','الإنجيل','أربعة أناجيل ورسائل، مع العهد القديم.','المسيحية','مسيح|انجيل|نصراني|نصاري|كنيسه'],['الإسلام','القرآن','١١٤ سورة نزلت على النبي محمد ﷺ.','الإسلام','اسلام|قران'],['المندائية','الكنزا ربا','ديانة قديمة بجنوب العراق، تعمّد بالماء الجاري.','الصابئة المندائيون','مندائ|صابئ'],['الزرادشتية','الأفستا','ديانة فارس القديمة.','الزرادشتية','زرادشت|مجوس|فارس'],['الهندوسية','الفيدا','من أقدم النصوص الدينية المستعملة لليوم.','الهندوسية','هندوس|فيدا|براهم'],['البوذية','التيبيتاكا','تعاليم بوذا المجموعة بثلاث سلال.','البوذية','بوذ']]}],c:[['مقارنة أديان','swap','مقارن|اديان|حوار','مقارنة الأديان'],['مسيحية','book-bookmark','مسيح|انجيل|نصراني|نصاري|كنيسه','المسيحية'],['يهودية','book-bookmark','يهود|توراه|تلمود','اليهودية'],['أديان قديمة','bank','قديم|وثني|بابل|مصر|زرادشت|اساطير|هند','الأديان القديمة'],['فرق','tree-structure','فرق|ملل|نحل|مذاهب','الملل والنحل']]},
sports:{w:'sport',sh:'list',tl:['stopw','ساعة إيقاف'],c:[['تدريب','repeat','تدريب|تمارين|لياقه|training','التدريب الرياضي'],['تاريخ وأولمبياد','trophy','تاريخ|اولمب|olymp','الألعاب الأولمبية'],['قوانين وتحكيم','gavel','قانون|تحكيم|قواعد|rules','قوانين الألعاب'],['علوم الرياضة','heartbeat','فسيولوج|تشريح|علم|اصابات|تغذيه','علم الرياضة'],['تربية رياضية','chalkboard-teacher','تربيه|مدرس|اطفال','التربية الرياضية']]},
football:{w:'sport',sh:'rail',tl:['pitch','غيّر التشكيلة'],c:[['تكتيك','puzzle-piece','تكتيك|خطط|خطه|tactic|system','تكتيك كرة القدم'],['تدريب ومهارات','repeat','تدريب|مهار|تمارين|coach|skill|training','تدريب كرة القدم'],['تاريخ وبطولات','trophy','تاريخ|كاس|مونديال|بطول|history|cup','كأس العالم'],['قانون اللعبة','gavel','قانون|تحكيم|حكم|laws','قانون كرة القدم']]},
gym:{w:'sport',sh:'big',tl:['orm','احسب أقصى وزن'],c:[['تمارين القوة','barbell','تمارين|قوه|عضلات|حديد|strength|muscle|weight','تمارين العضلات'],['تشريح','user-focus','تشريح|anatomy','تشريح العضلات'],['تغذية رياضية','cooking-pot','تغذيه|غذاء|بروتين|nutrition','التغذية الرياضية'],['لياقة بيتية','house-line','لياقه|منزل|سويدي|fitness|calisthenics','اللياقة البدنية']]},
martial:{w:'sport',sh:'list',tl:['rounds','مؤقت الجولات'],c:[['ملاكمة','hand-fist','ملاكم|box','الملاكمة'],['كاراتيه وتايكواندو','hand-fist','كاراتيه|تايكواندو|كونغ|karate|kung|taekwondo','كاراتيه'],['جودو ومصارعة','hand-fist','جودو|مصارع|جوجيتسو|judo|wrestl|jiu','الجودو'],['دفاع عن النفس','seal-check','دفاع|self.?defen','الدفاع عن النفس'],['فلسفة ومحاربون','book-open-text','ساموراي|فن الحرب|zen|samurai|bushido','فن الحرب']]},
basket:{w:'sport',sh:'list',tl:['board','لوحة النتيجة'],c:[['كرة السلة','basketball','سله|basket','كرة السلة'],['كرة الطائرة','volleyball','طائره|volley','الكرة الطائرة'],['كرة اليد','hand-fist','اليد|handball','كرة اليد'],['خطط وتدريب','repeat','خطط|تدريب|مهار|coach','تدريب كرة السلة']]},
running:{w:'sport',sh:'list',tl:['pace','احسب إيقاعك'],c:[['مسافات وماراثون','path','ماراثون|مسافات|جري|marathon|running','الجري'],['سرعة وعدو','fire','عدو|سرعه|sprint','العدو'],['قفز ورمي','target','وثب|قفز|رمي|رمح|قرص|jump|throw','ألعاب القوى'],['تدريب ولياقة','repeat','تدريب|لياقه|تحمل|training','تدريب التحمل']]},
swim:{w:'sport',sh:'rail',tl:['lanes','حارات السباحة',{it:[['حرة','الأسرع','تبديل الذراعين والتنفس من الجنب.'],['ظهر','الوجه للأعلى','البداية من داخل الماء، والنظر للسقف.'],['صدر','الأقدم','ركلة الضفدع، والراس يطلع كل سحبة.'],['فراشة','الأصعب','الذراعين سوية وركلة الدولفين.']]}],c:[['تعلّم السباحة','swimming-pool','تعليم|تعلم|سباحه|swim','تعليم السباحة'],['غوص','fire','غوص|غطس|div','الغوص'],['إنقاذ','warning','انقاذ|غرق|اسعاف|rescue|lifesav','الإنقاذ من الغرق'],['زوارق وشراع','wind','شراع|تجذيف|زوارق|sail|row','التجذيف']]},
chess:{w:'sport',sh:'list',tl:['chessb','افتتاحيات خطوة بخطوة'],c:[['افتتاحيات','book-open','افتتاح|opening|gambit|defen','افتتاحيات الشطرنج'],['نهايات','crown-simple','نهاي|endgame|ending','نهايات الشطرنج'],['مباريات وأبطال','trophy','مباريات|بطل|ابطال|game|champion|master','مباريات الشطرنج'],['تعليم','chalkboard-teacher','تعليم|تعلم|مبادئ|قواعد|beginner|learn|strategy','تعليم الشطرنج'],['شطرنج التراث','scroll','الشطرنج|العدلي|الصولي|نرد','كتاب الشطرنج']]},
tennis:{w:'sport',sh:'list',tl:['tscore','عدّاد النقاط'],c:[['تنس أرضي','tennis-ball','التنس|تنس الارض|lawn|tennis','التنس الأرضي'],['تنس طاولة','tennis-ball','طاوله|table|ping','تنس الطاولة'],['ريشة وإسكواش','tennis-ball','ريشه|اسكواش|badminton|squash','الريشة الطائرة']]},
horse:{w:'craft',sh:'big',tl:['coats','ألوان الخيل عند العرب',{it:[['أدهم','#1c1a1c','أسود خالص، ومن أسماء خيلهم المشهورة أدهم عنترة.'],['كُميت','#6d2f1c','بين الأسود والأحمر، وعرفه وذيله أسود.'],['أشقر','#b4642a','أحمر صافي، والعرف والذيل بلون الجسم.'],['أشهب','#b9b6b0','بياض يخالطه سواد.'],['أبلق','#e9e4da','أبيض وأسود بقطع واضحة.'],['أصفر','#d3b071','ذهبي فاتح.']]}],c:[['الخيل','horse','خيل|فرس|حصان|جواد|horse','الخيل'],['فروسية','trophy','فروسيه|فارس|ركوب|riding','الفروسية'],['رماية','target','رمايه|رمي|قوس|سهم|نشاب|archery','الرماية'],['بيطرة ورعاية','heartbeat','بيطر|علاج|رعايه|تربيه|veterinar','البيطرة'],['صيد وطير','bird','صيد|صقور|بيزره|falcon|hunt','الصيد']]},
science:{w:'sci',sh:'rail',tl:['elems','عناصر تعرفها'],c:[['كيمياء','flask','كيمياء|عناصر|chem','الكيمياء'],['أحياء','leaf','احياء|حيوان|نبات|وراث|تطور|خليه|biolog','علم الأحياء'],['علوم العرب','scroll','عند العرب|جابر بن حيان|ابن الهيثم|البيروني|المسلمين|تراث','تاريخ العلوم عند العرب'],['تبسيط العلوم','lightbulb','مبسط|قصه|كيف|لماذا|عجائب|مقدمه قصيره','تبسيط العلوم'],['فلسفة العلم','brain','فلسف|منهج|تاريخ العلم','فلسفة العلم']]},
health:{w:'sci',sh:'list',tl:['pulse','عد نبضك'],c:[['تغذية','cooking-pot','تغذيه|غذاء|فيتامين|طعام|nutrition|food','التغذية الصحية'],['أمراض ووقاية','warning','مرض|امراض|وقايه|لقاح|سكري|ضغط|سرطان|عدوي|كوفيد','الوقاية من الأمراض'],['صحة الأم والطفل','balloon','طفل|حمل|ولاده|رضاع|امومه','صحة الطفل'],['صحة نفسية','brain','نفسي|قلق|اكتئاب','الصحة النفسية'],['طب قديم','scroll','ابن سينا|القانون في الطب|الرازي|اعشاب|نبوي|الحاوي','القانون في الطب'],['إسعافات','heartbeat','اسعاف|طوارئ|انقاذ','الإسعافات الأولية']]},
space:{w:'sci',sh:'big',tl:['orbit','المجموعة الشمسية'],c:[['كواكب ونظام شمسي','planet','كوكب|كواكب|شمس|قمر|مريخ|planet|moon|sun|mars','المجموعة الشمسية'],['نجوم وكون','star-four','نجوم|نجم|كون|مجر|ثقوب|انفجار|star|cosmos|universe','الكون'],['فلك العرب','scroll','البيروني|البتاني|زيج|اسطرلاب|صور الكواكب|الهيئه|الصوفي','علم الهيئة'],['رحلات الفضاء','paper-plane-tilt','فضاء|صاروخ|رواد|ابولو|space|rocket','رحلات الفضاء']]},
math:{w:'sci',sh:'list',tl:['quiz','تحدي ٦٠ ثانية'],c:[['جبر وحساب','math-operations','جبر|حساب|معادل|عدد|algebra|arithmetic','الجبر'],['هندسة','perspective','هندسه|اقليدس|مثلث|geometr|euclid','الهندسة'],['تفاضل وتحليل','chart-line-up','تفاضل|تكامل|تحليل|calculus|analysis','التفاضل والتكامل'],['فيزياء','atom','فيزياء|ميكانيك|كهرب|ضوء|نسبيه|كم|physic|relativ|quantum','الفيزياء'],['إحصاء واحتمال','chart-bar','احصاء|احتمال|statist|probab','الإحصاء']]},
tech:{w:'sci',sh:'list',tl:['term','اختار لغة'],c:[['برمجة','code','برمج|بايثون|جافا|سي|php|python|java|c\\+\\+|html|programming|ruby','البرمجة'],['ويب','globe','ويب|html|css|جافاسكربت|javascript|web|مواقع','تصميم المواقع'],['ذكاء اصطناعي وبيانات','brain','ذكاء|تعلم الاله|بيانات|خوارزم|artificial|data|algorithm','الذكاء الاصطناعي'],['شبكات وأمن','lock','شبك|امن|اختراق|حمايه|network|security','أمن المعلومات'],['أنظمة ولينكس','gear','لينكس|نظام|خوادم|دوكر|linux|devops|system','لينكس']]},
eng:{w:'sci',sh:'rail',tl:['conv','محوّل الوحدات'],c:[['مدنية وبناء','bank','مدني|بناء|انشاء|خرسان|جسور|civil|construct','الهندسة المدنية'],['كهرباء وإلكترون','lamp','كهرب|الكترون|دوائر|electr','الهندسة الكهربائية'],['ميكانيك ومحركات','gear','ميكانيك|محرك|سيار|الات|mechan|engine','الميكانيكا'],['صناعة ومواد','stack','صناع|معادن|لحام|مواد|نسيج|industr|metal','الصناعة'],['حيل العرب','scroll','الحيل|الجزري|بنو موسي','الجزري الحيل']]},
nature:{w:'craft',sh:'big',tl:['king','شجرة الأحياء',{it:[['ثدييات','ترضع صغارها','الحوت والخفاش منها، رغم إن واحد يسبح والثاني يطير.','الثدييات','حيوان|ثدي|اسد|حوت|mammal'],['طيور','ريش وعظام خفيفة','النعامة أكبرها، وما تطير.','الطيور','طير|طيور|حمام|صقر|bird'],['حشرات','ست أرجل','أكثر الحيوانات تنوعاً على الأرض.','الحشرات','حشر|نحل|نمل|فراش|insect|bee'],['نباتات','تصنع غذاها','بالضوء والماء وثاني أكسيد الكربون.','النبات','نبات|زهور|اشجار|نخيل|اعشاب|plant|flower|tree'],['أسماك','تتنفس بالخياشيم','أقدم الفقاريات ظهوراً.','الأسماك','سمك|اسماك|بحر|fish']]}],c:[['زراعة','plant','زراع|فلاح|محاصيل|بستن|حدائق|ري|farm|garden','الزراعة'],['نخيل وأشجار','tree-palm','نخيل|نخل|اشجار|فاكه|تمور|tree|fruit','النخيل'],['حيوان','cat','حيوان|الحيوان|ماشيه|دواجن|بيطر|animal','الحيوان'],['طيور وحشرات','bird','طير|طيور|نحل|حشر|bird|bee|insect','تربية النحل'],['نبات وأعشاب','leaf','نبات|اعشاب|زهور|plant|flower|botan','علم النبات']]},
env:{w:'sci',sh:'list',tl:['water','الماي المخفي بالأشياء'],c:[['مناخ','sun-horizon','مناخ|احتباس|حرار|كربون|انبعاث','تغير المناخ'],['مياه','swimming-pool','مياه|ماء|انهار|ري|جفاف','المياه'],['تلوث ونفايات','trash','تلوث|نفايات|تدوير|بلاستيك|كيميائ','التلوث'],['طاقة','lamp','طاقه|شمسيه|رياح|وقود','الطاقة المتجددة'],['استدامة وتنوع','leaf','استدام|تنوع|غابات|تصحر|حمايه|محمي','التنمية المستدامة']]},
biz:{w:'know',sh:'list',tl:['rate','شكد تاخذ بالساعة؟'],c:[['عمل حر','user-focus','عمل حر|مستقل|عن بعد|فريلانس','العمل الحر'],['بدء مشروع','target','مشروع|رياد|شركه ناشئ|فكره|تاسيس','ريادة الأعمال'],['تسويق ومبيعات','megaphone','تسويق|مبيع|اعلان|عميل|علامه','التسويق'],['إدارة وتوظيف','users-three','اداره|توظيف|فريق|قياده','إدارة المشاريع']]},
econ:{w:'know',sh:'rail',tl:['margin','حاسبة الربح'],c:[['اقتصاد','chart-line-up','اقتصاد|ثروه الامم|تنميه|تجاره|econom','علم الاقتصاد'],['إدارة','users-three','اداره|قياده|تنظيم|manag','الإدارة'],['محاسبة ومال','table','محاسب|مالي|بنوك|استثمار|اسهم|financ|account','المحاسبة'],['تسويق','megaphone','تسويق|اعلان|مبيع|market','التسويق'],['اقتصاد إسلامي','mosque','اسلامي|زكاه|خراج|الاموال|ربا','الاقتصاد الإسلامي']]},
art:{w:'craft',sh:'big',tl:['pattern','ارسم زخرفتك'],c:[['زخرفة','flower-lotus','زخرف|نقش|ارابيسك|ornament|pattern','الزخرفة الإسلامية'],['عمارة','bank','عمار|معمار|مساجد|بناء|architect','العمارة الإسلامية'],['رسم وتصوير','palette','رسم|تصوير|لوحات|الوان|paint|draw','تعليم الرسم'],['موسيقى','headphones','موسيق|غناء|مقام|عود|music','الموسيقى العربية'],['تاريخ الفن','scroll','تاريخ|فنون|مدارس|متحف|history','تاريخ الفن'],['تصميم','perspective','تصميم|جرافيك|شعار|design','تصميم الجرافيك']]},
cook:{w:'craft',sh:'big',tl:['cups','محوّل مقادير المطبخ'],c:[['أكلات عربية','cooking-pot','عربي|شرقي|عراقي|مصري|شامي|خليجي|مغربي|arab','الطبخ العربي'],['حلويات ومعجنات','star','حلوي|حلويات|كيك|معجن|خبز|بسكويت|dessert|cake|bread|bak','حلويات'],['مطبخ عالمي','globe','عالمي|ايطالي|صيني|هندي|فرنسي|italian|chinese|french|indian','المطبخ العالمي'],['طبخ التراث','scroll','الطبيخ|الوصله|بغدادي|الوراق|اطعمه','كتاب الطبيخ'],['أكل صحي','leaf','صحي|خضار|نباتي|vegetar|health','الطبخ الصحي']]},
travel:{w:'craft',sh:'rail',tl:['route','على خطى ابن بطوطة',{it:[['طنجة','١٣٢٥م','طلع منها وعمره حوالي ٢١ سنة قاصد الحج.','طنجة',7,34],['القاهرة','١٣٢٦م','وصفها بأم البلاد.','القاهرة',33,46],['بغداد','١٣٢٧م','وصف مدارسها وحماماتها.','بغداد',45,36],['مكة','١٣٢٦م','أول حجة من عدة حجات.','مكة',42,60],['كِلوة','نحو ١٣٣١م','ميناء بشرق أفريقيا.','شرق أفريقيا',40,86],['دلهي','نحو ١٣٣٤م','اشتغل قاضي عند السلطان محمد بن تغلق.','الهند',68,48],['المالديف','١٣٤٣م','وهناك هم صار قاضي.','المالديف',66,80],['الصين','نحو ١٣٤٥م','وصل موانئها الجنوبية، حسب روايته.','الصين',91,46]]}],c:[['رحلات','path','رحله|ابن بطوطه|ابن جبير|مسالك|ابن فضلان|travel|voyage','رحلة ابن بطوطة'],['جغرافيا','globe-hemisphere-east','جغراف|اقاليم|خرائط|بلدان|geograph|atlas','الجغرافيا'],['مدن وبلدان','map-pin','مدينه|مصر|الشام|المغرب|اليمن|الهند|الصين|city','وصف المدن'],['استكشاف','compass','اكتشاف|استكشاف|قطب|محيط|كولومبوس|explor|discover','الاستكشاف']]},
hindawi:{w:'lit',sh:'spine',tl:['tiles','رفوف هنداوي',{it:[['روايات','novels','book-open-text'],['شعر','poetry','feather'],['تاريخ','history','bank'],['فلسفة','philosophy','lightbulb'],['علوم','science','atom'],['أطفال','children.stories','balloon'],['أعمال','business','chart-line-up'],['تقنية','technology','code']]}],c:[['روايات','book-open-text','روايه|قصه|قصص|جرجي زيدان|هولمز','رواية'],['شعر','feather','ديوان|شعر|شوقي','ديوان'],['فكر وفلسفة','lightbulb','فلسف|فكر|منطق|اخلاق|عقل','الفلسفة'],['تاريخ وسير','bank','تاريخ|سيره|حياه|عبقريه|مذكرات','تاريخ'],['علوم','atom','علم|علوم|كون|فيزياء|طب|تطور','علوم'],['مسرح','cards','مسرح|تمثيل|هاملت|شهرزاد','مسرحية']]}
};
/* ---------- أدوات الأقسام ---------- */
const SXS={};let secCat=null,sxT=0;/* حالة الأداة الحالية */
const sxDay=()=>Math.floor((Date.now()+3*36e5)/864e5);
const sxI=(ic,w)=>`<i class="ph-${w||'duotone'} ph-${ic}"></i>`;
const sxBtn=(a,v,h,c)=>`<button class="${c||'sxb'}" data-sx="${a}"${v!=null?` data-v="${esc(String(v))}"`:''}>${h}</button>`;
/* لوحة تفاصيل مشتركة لكل أداة بيها عناصر تنضغط */
const sxDet=(x,i)=>`<div class="sxdet"><div><b>${esc(x[0])}</b><em>${esc(x[1]||'')}</em><p>${esc(x[2]||'')}</p></div>${x[3]?sxBtn('go',i,`الكتب ${sxI('caret-left','bold')}`,'sxgo'):''}</div>`;
const sxPick=(cls,it,f,extra)=>({h:st=>`<div class="sxp ${cls}">${extra||''}${it.map((x,i)=>`<button class="${i===st.i?'on':''}" data-sx="pick" data-v="${i}" aria-pressed="${i===st.i}"${x.length>5&&typeof x[x.length-1]==='number'?` style="left:${x[x.length-2]}%;top:${x[x.length-1]}%"`:''}>${f(x,i)}</button>`).join('')}</div>${sxDet(it[st.i],st.i)}`,init:()=>({i:sxDay()%it.length}),daily:1});
const VERSES=[['على قدرِ أهلِ العزمِ تأتي العزائمُ','وتأتي على قدرِ الكرامِ المكارمُ','المتنبي'],['السيفُ أصدقُ أنباءً من الكتبِ','في حدِّهِ الحدُّ بينَ الجِدِّ واللعبِ','أبو تمام'],['ستُبدي لكَ الأيامُ ما كنتَ جاهلاً','ويأتيكَ بالأخبارِ مَن لم تُزوِّدِ','طرفة بن العبد'],['قِفا نبكِ من ذكرى حبيبٍ ومنزلِ','بسِقطِ اللوى بينَ الدَّخولِ فحَومَلِ','امرؤ القيس'],['أراكَ عصيَّ الدمعِ شيمتُكَ الصبرُ','أما للهوى نهيٌ عليكَ ولا أمرُ','أبو فراس الحمداني'],['إذا غامرتَ في شرفٍ مَرومِ','فلا تقنعْ بما دونَ النجومِ','المتنبي'],['ألا كلُّ شيءٍ ما خلا اللهَ باطلُ','وكلُّ نعيمٍ لا محالةَ زائلُ','لبيد بن ربيعة'],
['الخيلُ والليلُ والبيداءُ تعرفني','والسيفُ والرمحُ والقرطاسُ والقلمُ','المتنبي'],['ما كلُّ ما يتمنى المرءُ يدركُهُ','تجري الرياحُ بما لا تشتهي السفنُ','المتنبي'],['إذا أنتَ أكرمتَ الكريمَ ملكتَهُ','وإن أنتَ أكرمتَ اللئيمَ تمرّدا','المتنبي'],['ذو العقلِ يشقى في النعيمِ بعقلِهِ','وأخو الجهالةِ في الشقاوةِ ينعمُ','المتنبي'],['أعزُّ مكانٍ في الدُّنى سرجُ سابحٍ','وخيرُ جليسٍ في الزمانِ كتابُ','المتنبي'],['وإذا كانتِ النفوسُ كباراً','تعبتْ في مرادِها الأجسامُ','المتنبي'],['ومن يكُ ذا فمٍ مُرٍّ مريضٍ','يجدْ مُرّاً بهِ الماءَ الزُّلالا','المتنبي'],
['هل غادرَ الشعراءُ من مُتَرَدَّمِ','أم هل عرفتَ الدارَ بعدَ توهُّمِ','عنترة بن شداد'],['لا تسقِني ماءَ الحياةِ بذلّةٍ','بل فاسقِني بالعزِّ كأسَ الحنظلِ','عنترة بن شداد'],['سئمتُ تكاليفَ الحياةِ ومن يعشْ','ثمانينَ حولاً لا أبا لكَ يسأمِ','زهير بن أبي سلمى'],['ومهما تكنْ عندَ امرئٍ من خليقةٍ','وإن خالَها تخفى على الناسِ تُعلَمِ','زهير بن أبي سلمى'],['ومن لم يصانعْ في أمورٍ كثيرةٍ','يُضرَّسْ بأنيابٍ ويوطأْ بمنسمِ','زهير بن أبي سلمى'],['وليلٍ كموجِ البحرِ أرخى سدولَهُ','عليَّ بأنواعِ الهمومِ ليبتلي','امرؤ القيس'],['وظلمُ ذوي القربى أشدُّ مضاضةً','على المرءِ من وقعِ الحسامِ المهنّدِ','طرفة بن العبد'],['إذا المرءُ لم يدنَسْ من اللؤمِ عِرضُهُ','فكلُّ رداءٍ يرتديهِ جميلُ','السموأل'],['بانت سعادُ فقلبي اليومَ متبولُ','متيَّمٌ إثرَها لم يُفدَ مكبولُ','كعب بن زهير'],
['هذا الذي تعرفُ البطحاءُ وطأتَهُ','والبيتُ يعرفُهُ والحِلُّ والحرمُ','الفرزدق'],['إذا الشعبُ يوماً أرادَ الحياةَ','فلا بدَّ أن يستجيبَ القدرْ','أبو القاسم الشابي'],['ومن يتهيّبْ صعودَ الجبالِ','يعشْ أبدَ الدهرِ بينَ الحُفرْ','أبو القاسم الشابي'],['قمْ للمعلّمِ وفِّهِ التبجيلا','كادَ المعلّمُ أن يكونَ رسولا','أحمد شوقي'],['وطني لو شُغِلتُ بالخلدِ عنهُ','نازعتني إليهِ في الخلدِ نفسي','أحمد شوقي'],['وما نيلُ المطالبِ بالتمنّي','ولكن تُؤخذُ الدنيا غِلابا','أحمد شوقي'],['دقّاتُ قلبِ المرءِ قائلةٌ لهُ','إنَّ الحياةَ دقائقٌ وثواني','أحمد شوقي'],['الأمُّ مدرسةٌ إذا أعددتَها','أعددتَ شعباً طيّبَ الأعراقِ','حافظ إبراهيم'],['أنا البحرُ في أحشائِهِ الدرُّ كامنٌ','فهل سألوا الغوّاصَ عن صدفاتي','حافظ إبراهيم'],['بلادي وإن جارت عليَّ عزيزةٌ','وأهلي وإن ضنّوا عليَّ كرامُ','الشريف قتادة'],
['غيرُ مُجدٍ في ملّتي واعتقادي','نوحُ باكٍ ولا ترنّمُ شادِ','أبو العلاء المعري'],['وإني وإن كنتُ الأخيرَ زمانُهُ','لآتٍ بما لم تستطعهُ الأوائلُ','أبو العلاء المعري'],['خفّفِ الوطءَ ما أظنُّ أديمَ الـ','أرضِ إلا من هذهِ الأجسادِ','أبو العلاء المعري'],['صنتُ نفسي عمّا يدنّسُ نفسي','وترفّعتُ عن جَدا كلِّ جِبسِ','البحتري'],['نقّلْ فؤادَكَ حيثُ شئتَ من الهوى','ما الحبُّ إلا للحبيبِ الأولِ','أبو تمام'],['وإذا أرادَ اللهُ نشرَ فضيلةٍ','طُويتْ أتاحَ لها لسانَ حسودِ','أبو تمام'],['أضحى التنائي بديلاً من تدانينا','ونابَ عن طيبِ لقيانا تجافينا','ابن زيدون'],['لكلِّ شيءٍ إذا ما تمَّ نقصانُ','فلا يُغرَّ بطيبِ العيشِ إنسانُ','أبو البقاء الرندي'],['دعِ الأيامَ تفعلُ ما تشاءُ','وطبْ نفساً إذا حكمَ القضاءُ','الإمام الشافعي'],['إذا بلغَ الفطامَ لنا صبيٌّ','تخرُّ لهُ الجبابرُ ساجدينا','عمرو بن كلثوم'],['ألا لا يجهلنْ أحدٌ علينا','فنجهلَ فوقَ جهلِ الجاهلينا','عمرو بن كلثوم'],['ألا ليتَ الشبابَ يعودُ يوماً','فأخبرَهُ بما فعلَ المشيبُ','أبو العتاهية'],['إذا كنتَ في كلِّ الأمورِ معاتباً','صديقَكَ لم تلقَ الذي لا تعاتبُهْ','بشار بن برد'],['يا قومُ أذني لبعضِ الحيِّ عاشقةٌ','والأذنُ تعشقُ قبلَ العينِ أحيانا','بشار بن برد'],['إنَّ العيونَ التي في طرفِها حَوَرٌ','قتلننا ثم لم يحيينَ قتلانا','جرير'],['ألستم خيرَ من ركبَ المطايا','وأندى العالمينَ بطونَ راحِ','جرير'],['دعْ عنكَ لومي فإنَّ اللومَ إغراءُ','وداوني بالتي كانت هي الداءُ','أبو نواس'],['لقد أسمعتَ لو ناديتَ حيّاً','ولكن لا حياةَ لمن تنادي','عمرو بن معديكرب'],['يا جارةَ الوادي طربتُ وعادني','ما يشبهُ الأحلامَ من ذكراكِ','أحمد شوقي'],['وعينُ الرضا عن كلِّ عيبٍ كليلةٌ','ولكنَّ عينَ السخطِ تبدي المساويا','عبد الله بن معاوية'],['وإنَّ صخراً لتأتمُّ الهداةُ بهِ','كأنّهُ علمٌ في رأسِهِ نارُ','الخنساء'],['أمرُّ على الديارِ ديارِ ليلى','أقبّلُ ذا الجدارَ وذا الجدارا','قيس بن الملوح'],['أعلّلُ النفسَ بالآمالِ أرقبُها','ما أضيقَ العيشَ لولا فسحةُ الأملِ','الطغرائي'],['حبُّ السلامةِ يثني همَّ صاحبِهِ','عن المعالي ويغري المرءَ بالكسلِ','الطغرائي']];
const PHQ=[['هل المعرفة تجي من الحواس لو من العقل؟','ديكارت بدا من العقل، ولوك من التجربة، وكانت حاول يجمع بينهم.','نظرية المعرفة'],['شنو السعادة؟','أرسطو شافها حياة تنعاش بالفضيلة، مو لحظة لذة.','السعادة أرسطو'],['إذا انربى إنسان وحده بجزيرة، شنو يعرف؟','هذا سؤال ابن طفيل بقصة «حي بن يقظان».','حي بن يقظان'],['هل الإنسان حر بأفعاله؟','من أقدم أسئلة المتكلمين والفلاسفة: الجبر والاختيار.','الحرية الفلسفة'],['شنو العدل؟','أفلاطون خصص له محاورة «الجمهورية» كلها.','جمهورية أفلاطون'],['هل الشك طريق لليقين؟','الغزالي وديكارت الاثنين بدوا رحلتهم من الشك.','المنقذ من الضلال'],
['هل يتعارض العقل ويّا الدين؟','ابن رشد كتب «فصل المقال» حتى يبيّن إن الحق ما يضاد الحق.','فصل المقال'],['إذا تبدلت كل ألواح السفينة، تبقى نفس السفينة؟','لغز سفينة ثيسيوس، نقله بلوتارخ وناقشه هوبز بعده.','الهوية الفلسفة'],['هل اللي نشوفه حقيقة لو ظل؟','أفلاطون جاوب بقصة الكهف: ناس مقيدين يحسبون الظلال كل العالم.','أفلاطون الكهف'],['ليش أكو شي بدل لا شي؟','سؤال طرحه لايبنتز، وهايدغر خلاه أول أسئلة الميتافيزيقا.','الميتافيزيقا'],['نحكم على الفعل من نيته لو من نتيجته؟','كانت مال للنية والواجب، ومِل مال للمنفعة والنتيجة.','فلسفة الأخلاق'],['هل النفس غير الجسد؟','ابن سينا تخيّل «الإنسان الطائر» حتى يثبت وعي النفس بذاتها.','النفس ابن سينا'],['شلون تصير المدينة فاضلة؟','الفارابي شبّهها بجسم سليم تتعاون أعضاؤه.','المدينة الفاضلة'],['هل الزمن موجود برّا عقولنا؟','أرسطو ربطه بالحركة، وكانت شافه شكل من أشكال إدراكنا.','الزمان الفلسفة'],['هل الموت يخوّف؟','أبيقور گال: من نكون موجودين الموت مو هنا، ومن يجي إحنا مو هنا.','أبيقور'],['شنو اللي بيدنا وشنو اللي مو بيدنا؟','على هذا السؤال بنى إبكتيتوس الرواقي فلسفته.','الرواقية'],['الحياة غير المفحوصة تستاهل تنعاش؟','سقراط گال بمحاكمته: لا، ما تستاهل.','محاكمة سقراط'],['هل الجمال بالشي لو بعين اللي يشوفه؟','هيوم مال للذوق، وكانت گال إن حكم الجمال يطلب موافقة الكل.','فلسفة الجمال'],['هل السببية شي نشوفه لو نتعود عليه؟','الغزالي بـ«تهافت الفلاسفة» وهيوم بعده شككوا بضرورتها.','تهافت الفلاسفة'],['ليش نحتاج دولة؟','هوبز گال: حتى نطلع من حرب الكل ضد الكل. وروسو گال: عقد بين الناس.','العقد الاجتماعي'],['شلون تقوم الدول وتسقط؟','ابن خلدون ربطها بالعصبية: تقوى بالبداوة وتضعف بالترف.','مقدمة ابن خلدون'],['الوجود أول لو الماهية؟','الملا صدرا گال بأصالة الوجود، وهي أساس حكمته المتعالية.','الملا صدرا'],['الإنسان مولود بطبع لو يسوّي نفسه؟','سارتر گال: الوجود يسبق الماهية، يعني إحنا نصنع أنفسنا.','الوجودية'],['شلون نعيش إذا الحياة بلا معنى جاهز؟','كامو تخيّل سيزيف سعيد وهو يدفع صخرته.','ألبير كامو'],['هل المعرفة قوة؟','فرانسيس بيكون ربط العلم بالقدرة على تغيير الطبيعة.','فرانسيس بيكون'],['هل الوسط دائماً أفضل؟','أرسطو شاف الفضيلة وسط بين رذيلتين: الشجاعة بين التهور والجبن.','أرسطو الأخلاق'],['هل الأفكار تولد ويانا؟','ديكارت گال نعم لبعضها، ولوك شبّه العقل بورقة بيضا.','جون لوك'],['ممكن تنزل بنفس النهر مرتين؟','هيراقليطس شاف كل شي يجري ويتغير.','الفلسفة اليونانية'],['شنو أول أصل للأشياء؟','طاليس گال الماء، وبهذا السؤال بدت الفلسفة اليونانية.','تاريخ الفلسفة اليونانية'],['هل نگدر نهذّب أخلاقنا؟','مسكويه گال نعم، وكتب «تهذيب الأخلاق» على هالأساس.','تهذيب الأخلاق']];
const IRAB=[[['العلمُ','مبتدأ مرفوع، وعلامة رفعه الضمة'],['نورٌ','خبر مرفوع، وعلامة رفعه الضمة']],[['قرأَ','فعل ماضٍ مبني على الفتح'],['الطالبُ','فاعل مرفوع، وعلامة رفعه الضمة'],['الكتابَ','مفعول به منصوب، وعلامة نصبه الفتحة']],[['إنَّ','حرف توكيد ونصب'],['الصبرَ','اسم إنَّ منصوب، وعلامة نصبه الفتحة'],['جميلٌ','خبر إنَّ مرفوع، وعلامة رفعه الضمة']],[['كانَ','فعل ماضٍ ناقص مبني على الفتح'],['الجوُّ','اسم كان مرفوع، وعلامة رفعه الضمة'],['بارداً','خبر كان منصوب، وعلامة نصبه الفتحة']],[['ذهبتُ','فعل ماضٍ مبني على السكون، والتاء ضمير بمحل رفع فاعل'],['إلى','حرف جر'],['المكتبةِ','اسم مجرور، وعلامة جره الكسرة']]];

const PLAN=[['عطارد','٨٨ يوم','أصغر الكواكب وأقربها للشمس.',20,2.4],['الزهرة','٢٢٥ يوم','أحر كوكب، بسبب غلافه الكثيف.',29,3.6],['الأرض','٣٦٥ يوم','الوحيد اللي نعرف بيه حياة.',39,3.8],['المريخ','٦٨٧ يوم','بيه أعلى جبل بالمجموعة: أوليمبوس.',49,3],['المشتري','١٢ سنة تقريباً','أكبرها، وبقعته الحمرا عاصفة.',63,8],['زحل','٢٩٫٥ سنة','حلقاته من جليد وصخور.',77,6.6],['أورانوس','٨٤ سنة','يدور وهو نايم على جنبه.',88,5],['نبتون','١٦٥ سنة','أبعدها، ورياحه الأسرع.',97,4.8]];
const TERMS=[['Python','print("مرحبا")','بايثون: أسهل بداية، وتستعمل بالبيانات والذكاء الاصطناعي','بايثون'],['JavaScript','console.log("مرحبا")','لغة المتصفح وكل المواقع','جافاسكربت'],['Java','System.out.println("مرحبا");','تطبيقات أندرويد والأنظمة الكبيرة','جافا'],['C','printf("مرحبا\\n");','أساس أنظمة التشغيل، وقريبة من الجهاز','لغة سي'],['SQL','SELECT * FROM books;','سؤال قواعد البيانات','قواعد البيانات'],['HTML','<h1>مرحبا</h1>','هيكل صفحة الويب','HTML']];
const OPEN=[['الإيطالي','e2e4 e7e5 g1f3 b8c6 f1c4','الفيل يضغط على مربع f7 الضعيف.'],['الإسباني','e2e4 e7e5 g1f3 b8c6 f1b5','اسمه روي لوبيز، قس إسباني من القرن ١٦.'],['الصقلي','e2e4 c7c5 g1f3 d7d6 d2d4','رد هجومي وغير متناظر من الأسود.'],['الفرنسي','e2e4 e7e6 d2d4 d7d5','دفاع متين، وفيله الأبيض يتأخر.'],['غامبيت الوزير','d2d4 d7d5 c2c4','الأبيض يعرض بيدق حتى يسيطر على الوسط.']];
const FORM={'4-3-3':['توازن وضغط بالأجنحة',[4,3,3]],'4-4-2':['خطين متراصين، سهلة للتعلّم',[4,4,2]],'4-2-3-1':['ارتكازين وصانع ألعاب',[4,2,3,1]],'3-5-2':['كثافة بالوسط وظهيرين طايرين',[3,5,2]],'5-3-2':['دفاع ومرتدات',[5,3,2]]};
const WATR=[['قهوة','كوب ١٢٥ مل','١٣٠',130],['تفاح','كيلو','٨٢٢',822],['رز','كيلو','٢٬٤٩٧',2497],['قميص قطن','٢٥٠ غرام','٢٬٤٩٥',2495],['لحم بقر','كيلو','١٥٬٤١٥',15415]];
/* شوف نصك بالخطوط: كل خط ينفتح شاشة كاملة تكتب بيها نص بأي طول */
const FXL=[1.95,1.9,1.9,2.6,1.75];let fxI=0;
const fxShort=t=>{t=String(t||'').trim().replace(/\s+/g,' ');return t?t.slice(0,60):'مداد'};
const fxSet=t=>{if(SXS.callig)SXS.callig.t=t;S.fnt={...(S.fnt||{}),t};save()};
/* المعاينة الصغيرة: نصغر الخط حتى يبين كله، والطويل ينتهي بنقاط */
function fxFit(){document.querySelectorAll('.sxscr b').forEach(b=>{b.style.fontSize='';const k=b.clientWidth/b.scrollWidth;if(k<1)b.style.fontSize=Math.max(14,Math.floor(30*k*.96))+'px'});const t=$('#sxnm');if(t){t.style.height='auto';t.style.height=Math.min(150,t.scrollHeight+2)+'px'}}
const fxGrow=()=>{const t=$('#fxt');if(t){t.style.height='auto';t.style.height=t.scrollHeight+'px'}};
function fxShow(){const f=FIDX[fxI],t=$('#fxt'),z=(S.fnt||{}).z||34;[['font-family',`'${f[1]}',Amiri,serif`],['font-size',z+'px'],['line-height',FXL[fxI]]].forEach(x=>t.style.setProperty(x[0],x[1],'important'));document.querySelectorAll('#fxv [data-fxi]').forEach((b,i)=>{b.classList.toggle('on',i===fxI);b.setAttribute('aria-pressed',i===fxI)});fxGrow();if(document.fonts)document.fonts.load(`${z}px '${f[1]}'`,t.value||'مداد').then(fxGrow,()=>{})}
function fxOpen(i){fxI=i;let v=$('#fxv');if(!v){v=document.createElement('div');v.id='fxv';v.setAttribute('role','dialog');v.setAttribute('aria-label','النص بالخطوط');($('#reader')||document.body).insertAdjacentElement('afterend',v)}
 v.innerHTML=`<header><button class="ib" data-fxa="x" aria-label="رجوع"><i class="ph-bold ph-arrow-right"></i></button><b>نصك بالخطوط</b><button class="ib" data-fxa="-" aria-label="صغّر الخط"><span class="s">أ</span></button><button class="ib" data-fxa="+" aria-label="كبّر الخط"><span>أ</span></button></header><div class="fxtabs">${FIDX.map((f,k)=>`<button data-fxi="${k}">${f[0]}</button>`).join('')}</div><div class="fxpg"><textarea id="fxt" dir="auto" spellcheck="false" maxlength="20000" placeholder="اكتب أو الصق نصك هنا" aria-label="النص">${esc((SXS.callig||{}).t||'')}</textarea></div><footer><button class="btn alt" data-fxa="cp"><i class="ph-bold ph-copy"></i> نسخ النص</button><button class="btn" data-fxa="im"><i class="ph-bold ph-download-simple"></i> احفظه صورة</button></footer>`;
 void v.offsetWidth;v.classList.add('on');fxShow();
 const vv=window.visualViewport,fit=()=>{if(!v.classList.contains('on'))return;const k=vv&&innerHeight-vv.height>120;v.style.height=k?vv.height+'px':'';v.style.top=k?vv.offsetTop+'px':'';v.classList.toggle('kb',!!k)};if(vv&&!v._vv){v._vv=1;vv.addEventListener('resize',fit);vv.addEventListener('scroll',fit)}}
function fxClose(){const v=$('#fxv');if(!v)return;if(document.activeElement&&v.contains(document.activeElement))document.activeElement.blur();v.classList.remove('on','kb');v.style.height=v.style.top='';const t=$('#sxnm');if(t){t.value=(SXS.callig||{}).t||'';document.querySelectorAll('.sxscr b').forEach(b=>b.textContent=fxShort(t.value));fxFit()}}
/* صورة للنص: أسطر ملفوفة بالخط نفسه، والطويل ينقسم كم صورة */
async function fxImg(){const t=$('#fxt').value.trim();if(!t){toast('اكتب نص أول');return}const f=FIDX[fxI],W=1080,M=84,fs=Math.round(((S.fnt||{}).z||34)*W/Math.max(320,Math.min(560,$('#fxv').clientWidth))),font=`${fs}px '${f[1]}', Amiri, serif`,lh=Math.round(fs*FXL[fxI]);
 let ok=0;try{ok=(await document.fonts.load(`${fs}px '${f[1]}'`,t)).length}catch(e){}if(!ok&&fxI){toast('هذا الخط يحتاج نت أول مرة، جرّب من يرجع',3000);return}
 const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.font=font;g.textAlign='center';g.textBaseline='middle';return [c,g]},m=mk(10,10)[1],L=[];
 t.split('\n').forEach(p=>{let l='';p.trim().split(/\s+/).forEach(w=>{const a=l?l+' '+w:w;if(l&&m.measureText(a).width>W-2*M){L.push(l);l=w}else l=a;while(m.measureText(l).width>W-2*M&&l.length>1){let k=l.length-1;while(k>1&&m.measureText(l.slice(0,k)).width>W-2*M)k--;L.push(l.slice(0,k));l=l.slice(k)}});L.push(l)});
 const per=Math.max(1,Math.floor((4000-2*M)/lh)),F=[],n=Math.ceil(L.length/per);if(n>12)toast('نص طويل، دا أجهّز '+ar(n)+' صورة…');
 for(let i=0;i<n;i++){const P=L.slice(i*per,(i+1)*per),[c,g]=mk(W,Math.max(n>1?0:540,P.length*lh+2*M)),y0=(c.height-P.length*lh)/2;g.fillStyle='#fdfaf3';g.fillRect(0,0,c.width,c.height);g.fillStyle='#1d1626';P.forEach((x,k)=>{g.direction=/[\u0590-\u08ff]/.test(x)?'rtl':'ltr';g.fillText(x,W/2,y0+(k+.5)*lh)});const b=await new Promise(z=>c.toBlob(z,'image/png'));c.width=c.height=0;F.push(new File([b],`خط ${f[0]}${n>1?' '+(i+1):''}.png`,{type:'image/png'}))}
 if(navigator.canShare&&navigator.canShare({files:F})){try{await navigator.share({files:F})}catch(e){if(e.name==='NotAllowedError')toast('الصورة جاهزة، اضغط «احفظه صورة» مرة ثانية')}}else F.forEach(x=>{const a=document.createElement('a');a.href=URL.createObjectURL(x);a.download=x.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000)})}
document.addEventListener('input',e=>{if(e.target.id==='fxt'){fxSet(e.target.value);fxGrow()}});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-fx],[data-fxi],[data-fxa]');if(!b){if(e.target.classList&&e.target.classList.contains('fxpg'))$('#fxt').focus();return}const d=b.dataset;if(d.fx)return fxOpen(+d.fx);if(d.fxi){fxI=+d.fxi;return fxShow()}
 const a=d.fxa;if(a==='x')fxClose();else if(a==='+'||a==='-'){S.fnt={...(S.fnt||{}),z:Math.max(18,Math.min(90,((S.fnt||{}).z||34)+(a==='+'?4:-4)))};save();fxShow()}else if(a==='cp')(navigator.clipboard?navigator.clipboard.writeText($('#fxt').value):Promise.reject()).then(()=>toast('انتسخ ✓'),()=>toast('تعذّر النسخ'));else if(a==='im')fxImg()});
addEventListener('resize',()=>{fxFit();fxGrow()});
const FIDX=[['نسخ','Amiri','كتبوا بيه المصاحف والكتب المطبوعة'],['رقعة','Aref Ruqaa','خط الكتابة اليومية السريع'],['كوفي','Reem Kufi','هندسي الزوايا، من أقدم الخطوط'],['نستعليق','Noto Nastaliq Urdu','مائل ومعلّق، خط الفرس والأوردو'],['مغربي حديث','Lateef','مبسّط وواضح للقراءة']];
const RIGHTS=[['المادة ١','الكرامة','الناس كلهم يولدون أحرار ومتساوين بالكرامة والحقوق.','حقوق الإنسان'],['المادة ٢','عدم التمييز','الحقوق للكل بلا فرق بلون أو لغة أو دين أو رأي.','المساواة'],['المادة ٣','الحياة','إلك حق بالحياة والحرية والأمان على نفسك.','الحق في الحياة'],['المادة ٤','منع الرق','ما يجوز استعباد أي إنسان ولا المتاجرة بيه.','الرق'],['المادة ٥','منع التعذيب','ماكو أحد يتعذب أو يتعامل بشكل يهين كرامته.','التعذيب القانون'],['المادة ٦','الشخصية','القانون يعترف بيك كشخص وين ما تكون.','الشخصية القانونية'],['المادة ٧','المساواة','الكل سواسية گدام القانون وبحمايته.','المساواة أمام القانون'],['المادة ٨','الإنصاف','إذا انتهكوا حقك، تلجأ للمحاكم الوطنية.','القضاء'],['المادة ٩','الحرية','ماكو أحد ينحجز أو ينحبس أو ينفى بشكل تعسفي.','الحريات العامة'],['المادة ١٠','المحاكمة العادلة','قضيتك تنظرها محكمة مستقلة ونزيهة وبشكل علني.','المحاكمة العادلة'],['المادة ١١','البراءة','المتهم بريء إلى أن تثبت إدانته بمحاكمة علنية.','القانون الجنائي'],['المادة ١٢','الخصوصية','بيتك ومراسلاتك وسمعتك محمية من التدخل التعسفي.','الخصوصية القانون'],['المادة ١٣','التنقل','تتنقل وتسكن بحرية، وتطلع من بلدك وترجع له.','الحريات العامة'],['المادة ١٤','اللجوء','المضطهد إله حق يطلب اللجوء ببلد ثاني.','اللجوء القانون الدولي'],['المادة ١٥','الجنسية','لكل واحد جنسية، وما تنسحب منه تعسفاً.','الجنسية القانون'],['المادة ١٦','الزواج','الزواج برضا الطرفين الكامل، والأسرة إلها حماية.','قانون الأحوال الشخصية'],['المادة ١٧','التملك','تتملك وحدك أو ويّا غيرك، وما ينوخذ ملكك تعسفاً.','حق الملكية'],['المادة ١٨','الفكر والدين','حرية الفكر والضمير والدين للكل.','حرية الفكر'],['المادة ١٩','الرأي','إلك حق بالرأي والتعبير عنه بأي وسيلة.','حرية التعبير'],['المادة ٢٠','التجمع','التجمع والجمعيات السلمية حق، وماكو إجبار على الانضمام.','الجمعيات القانون'],['المادة ٢١','المشاركة','تشارك بإدارة بلدك وتنتخب بحرية.','القانون الدستوري'],['المادة ٢٢','الضمان','الضمان الاجتماعي حق لكل فرد بالمجتمع.','الضمان الاجتماعي'],['المادة ٢٣','العمل','تختار شغلك، وأجر متساوي للعمل المتساوي.','قانون العمل'],['المادة ٢٤','الراحة','إلك حق بالراحة وساعات عمل معقولة وعطل مدفوعة.','قانون العمل'],['المادة ٢٥','المعيشة','مستوى معيشة يكفي للصحة والغذاء والسكن.','حقوق الإنسان'],['المادة ٢٦','التعليم','التعليم حق للكل، والابتدائي منه مجاني وإلزامي.','الحق في التعليم'],['المادة ٢٧','الثقافة','تشارك بالحياة الثقافية، ونتاجك الفكري محمي.','حقوق المؤلف'],['المادة ٢٨','النظام','إلك حق بنظام اجتماعي ودولي تتحقق بيه هالحقوق.','القانون الدولي'],['المادة ٢٩','الواجبات','عليك واجبات للمجتمع، وحريتك تراعي حرية غيرك.','الحقوق والواجبات'],['المادة ٣٠','الحماية','ماكو نص هنا يسمح بهدم هالحقوق.','حقوق الإنسان']];
const FACES=[['ابن سينا','٩٨٠–١٠٣٧','طبيب وفيلسوف، وكتابه «القانون» درّسوه بأوروبا قرون.','ابن سينا'],['الخوارزمي','ت نحو ٨٥٠','مؤسس الجبر، ومن اسمه جت كلمة «خوارزمية».','الخوارزمي'],['ابن الهيثم','٩٦٥–نحو ١٠٤٠','من البصرة، وكتابه «المناظر» غيّر علم الضوء.','ابن الهيثم'],['ابن خلدون','١٣٣٢–١٤٠٦','صاحب «المقدمة»، ورائد علم العمران.','ابن خلدون'],['ابن رشد','١١٢٦–١١٩٨','فيلسوف قرطبة وشارح أرسطو.','ابن رشد'],['المتنبي','٩١٥–٩٦٥','من الكوفة، وشاغل الناس بشعره.','المتنبي'],['الجاحظ','ت ٨٦٨','من البصرة، صاحب «الحيوان» و«البيان والتبيين».','الجاحظ'],['الفارابي','ت ٩٥٠','سمّوه المعلم الثاني بعد أرسطو.','الفارابي'],['البيروني','٩٧٣–نحو ١٠٥٠','قاس محيط الأرض وكتب عن الهند.','البيروني'],['الرازي','ت نحو ٩٢٥','طبيب فرّق بين الجدري والحصبة.','أبو بكر الرازي'],['جابر بن حيان','القرن ٨','من أشهر أسماء الكيمياء القديمة.','جابر بن حيان'],['الكندي','ت نحو ٨٧٣','فيلسوف العرب، وكتب بتحليل الشفرات.','الكندي'],['ابن بطوطة','١٣٠٤–١٣٦٩ تقريباً','رحالة من طنجة، وصل للصين.','ابن بطوطة'],['الإدريسي','القرن ١٢','رسم لروجر الثاني خريطة العالم.','الإدريسي'],['الزهراوي','ت نحو ١٠١٣','جراح الأندلس، رسم أدواته بكتاب «التصريف».','الزهراوي'],['ابن النفيس','ت ١٢٨٨','وصف الدورة الدموية الرئوية.','ابن النفيس'],['الغزالي','١٠٥٨–١١١١','صاحب «إحياء علوم الدين».','الغزالي'],['المعري','٩٧٣–١٠٥٧','شاعر المعرة، وصاحب «رسالة الغفران».','أبو العلاء المعري'],['صلاح الدين','ت ١١٩٣','ولد بتكريت، واسترجع القدس سنة ١١٨٧.','صلاح الدين الأيوبي'],['طه حسين','١٨٨٩–١٩٧٣','عميد الأدب العربي، وكتب سيرته بـ«الأيام».','طه حسين']];
const ELEMS=[['H','١','هيدروجين','أخف العناصر وأكثرها بالكون'],['He','٢','هيليوم','اكتشفوه بالشمس قبل الأرض'],['C','٦','كربون','أساس كل كائن حي نعرفه'],['N','٧','نتروجين','حوالي ٧٨٪ من الهواء'],['O','٨','أوكسجين','حوالي ٢١٪ من الهواء'],['Na','١١','صوديوم','يتفاعل بعنف ويّا الماء، وويّا الكلور يصير ملح طعام'],['Mg','١٢','مغنيسيوم','بقلب الكلوروفيل اللي يخضّر النبات'],['Al','١٣','ألمنيوم','أكثر معدن بقشرة الأرض'],['Si','١٤','سيليكون','منه الرمل ورقائق الحاسوب'],['Cl','١٧','كلور','يعقّم الماء، وغازه سام'],['Ca','٢٠','كالسيوم','بالعظام والأسنان وحجر الكلس'],['Ti','٢٢','تيتانيوم','قوي وخفيف، ويستعملوه بالطائرات والعظام'],['Fe','٢٦','حديد','بالدم وبالجسور، ومنه لب الأرض'],['Cu','٢٩','نحاس','موصّل ممتاز للكهرباء'],['Ag','٤٧','فضة','أحسن معدن يوصل الكهرباء'],['Au','٧٩','ذهب','ما يصدأ، ورمزه من اللاتينية'],['Hg','٨٠','زئبق','معدن سائل بحرارة الغرفة'],['U','٩٢','يورانيوم','وقود المفاعلات النووية']];
const ADAB=[['البيان والتبيين','٢٥٥'],['أدب الكاتب','٢٧٦'],['الكامل','٢٨٦'],['العقد الفريد','٣٢٨'],['الأمالي','٣٥٦'],['الأغاني','٣٥٦'],['يتيمة الدهر','٤٢٩'],['مقامات الحريري','٥١٦'],['كتاب الحيوان','٢٥٥'],['البخلاء','٢٥٥'],['عيون الأخبار','٢٧٦'],['الشعر والشعراء','٢٧٦'],['الإمتاع والمؤانسة','٤١٤'],['زهر الآداب','٤٥٣'],['محاضرات الأدباء','٥٠٢'],['مقامات الهمذاني','٣٩٨'],['رسالة الغفران','٤٤٩'],['دلائل الإعجاز','٤٧١'],['المثل السائر','٦٣٧'],['وفيات الأعيان','٦٨١'],['نهاية الأرب','٧٣٣'],['صبح الأعشى','٨٢١'],['المستطرف','٨٥٢'],['خزانة الأدب','١٠٩٣']];
const MUHA=['أدّيت اللي عليّ اليوم؟','ظلمت أحد لو جرحته بكلمة؟','سويت خير لأحد؟','شنو أريد أصلّح باچر؟','صلّيت بقلب حاضر؟','حچيت على أحد بغيابه؟','وصلت رحمي لو سألت عن قريب؟','ضيّعت وقت أندم عليه؟','شكرت على نعمة اليوم؟','مسكت غضبي؟','وفيت بوعودي؟','اعتذرت لمن غلطت بحقه؟'];
const AYN=[7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
/* آية الإعراب: كل يوم آية من القرآن كله، ونفضّل القصيرة حتى تنقرا بسهولة */
const ayAt=n=>{n=((n%6236)+6236)%6236;for(let s=0;s<114;s++){if(n<AYN[s])return [s+1,n+1];n-=AYN[s]}return [1,1]};
async function irabAyah(st,k0){st.ld=1;const tk=st.tk=(st.tk||0)+1;for(let z=0;z<5;z++){const [s,a]=ayAt(k0+z*1559);try{const ck=`sht2:e3rab:${s}:${a}`;let j=await IDB.get(ck).catch(()=>null);if(!j){j=await getJSON(`/api/e3rab?s=${s}&a=${a}`,20000);if(j&&j.ok)IDB.set(ck,j).catch(()=>{})}if(st.tk!==tk)return;if(!j||!j.ok)continue;
  const W=[];let on=0;for(const p of j.paras){const h=String(p).trim().match(/^(الإعراب|الصرف|البلاغة|الفوائد)\s*:?$/);if(h){on=h[1]==='الإعراب';if(!on&&W.length)break;continue}if(!on)continue;if(/^و?جملة/.test(p))break;const it=e3Items(p);if(it)it.forEach(([w,d])=>{d=d.split(/\s(?=و?جملة\s*:?)/)[0].replace(/[،,\s]+$/,'');if(d)W.push([w,d])})}
  if(W.length<2||W.length>26)continue;st.v=W;st.s=s;st.a=a;st.w=0;st.ld=0;if(TL_cur&&TL_cur.k==='lang')sxDraw();return}catch(e){if(st.tk!==tk)return;break}}
 st.ld=0;st.v=null;st.i=((k0%IRAB.length)+IRAB.length)%IRAB.length;if(TL_cur&&TL_cur.k==='lang')sxDraw()}
const WEEKZ=['أمير المؤمنين والزهراء (ع)','الحسن والحسين (ع)','السجاد والباقر والصادق (ع)','الكاظم والرضا والجواد والهادي (ع)','الحسن العسكري (ع)','صاحب الزمان (عج)','النبي الأكرم ﷺ'],WDN=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const sxNum=(id,l,v,o)=>`<label class="sxn"><span>${l}</span><input id="${id}" inputmode="decimal" type="text" value="${v}" data-sxi="1"${o||''}></label>`;
const nv=id=>{const e=$('#'+id);return e?parseFloat(String(e.value).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫,،]/g,'.'))||0:0};
const af=(n,d=1)=>Number.isFinite(n)?n.toLocaleString('ar-EG',{maximumFractionDigits:d}):'—';
const mmss=s=>{s=Math.max(0,Math.round(s));return ary(Math.floor(s/60)).padStart(2,'٠')+':'+ary(s%60).padStart(2,'٠')};
const sxAuth=r=>{try{return authorsOf(r).slice(0,8)}catch(e){return []}};
const TL={
 map:d=>sxPick('sxmap',d.it,x=>`<i></i><span>${x[0]}</span>`,'<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M40 0C46 14 50 28 60 44S62 66 74 74S82 88 92 100"/><path d="M4 18C16 34 26 50 36 58S52 76 74 76"/></svg>'),
 route:d=>sxPick('sxmap rt',d.it,(x,i)=>`<i>${ar(i+1)}</i><span>${x[0]}</span>`,'<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="da" d="M7 34Q20 52 33 46T42 60T45 36Q30 70 40 86Q60 78 68 48T66 80Q84 86 91 46"/></svg>'),
 time:d=>sxPick('sxtime',d.it,x=>`<span>${x[1]}</span><i></i><b>${x[0]}</b>`),
 gen:d=>sxPick('sxgen',d.it,x=>`<em>${esc(auIni(x[0]))}</em><b>${x[0]}</b><span>${x[1]}</span>`),
 stamps:d=>sxPick('sxstamp',d.it,x=>`<b>${x[0]}</b><span>${x[1].split(' · ')[0]}</span>`),
 globe:d=>sxPick('sxglobe',d.it,(x,i)=>`<em>${ar(i+1)}</em><span><b>${x[0]}</b><small>${x[1]}</small></span>`),
 mood:d=>sxPick('sxmood',d.it.map(x=>[x[0],'',x[2],x[3],x[4]]),(x,i)=>`${sxI(d.it[i][1])}<b>${x[0]}</b>`),
 flip:d=>sxPick('sxflip',d.it,x=>`<b>${x[0]}</b><span>${x[1]}</span>`),
 net:d=>sxPick('sxmap nt',d.it,x=>`<span>${x[0]}</span>`,'<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M50 16L16 36L28 78L72 78L84 36L50 16L28 78M50 16L72 78M16 36H84M16 36L72 78M84 36L28 78"/></svg>'),
 medal:d=>sxPick('sxmedal',d.it=FACES,x=>`<em>${esc(x[0].replace('ابن ','').replace('ال','').slice(0,1))}</em><b>${x[0]}</b>`),
 pion:d=>sxPick('sxpion',d.it,x=>`<b>${x[0]}</b><span>${x[1]}</span>`),
 rights:d=>(d.it=RIGHTS,{...sxPick('sxrights',d.it,x=>`<small>${x[0]}</small><b>${x[1]}</b>`),note:d.note}),
 imams:d=>sxPick('sximam',d.it,x=>`<b>${x[0]}</b><span>${x[1]}</span>`),
 doors:d=>sxPick('sxdoor',d.it,x=>`<b>${x[0]}</b><span>${x[1]}</span>`),
 tree:d=>sxPick('sxtree',d.it,x=>`<b>${x[0]}</b>`),
 sunny:d=>sxPick('sxsun',d.it,x=>`<b>${x[0]}</b>`),
 holy:d=>sxPick('sxholy',d.it,x=>`<b>${x[1]}</b><span>${x[0]}</span>`),
 king:d=>sxPick('sxking',d.it,x=>`<b>${x[0]}</b>`),
 lanes:d=>({daily:1,init:()=>({i:sxDay()%d.it.length}),h:st=>`<div class="sxlanes">${d.it.map((x,i)=>`<button class="${i===st.i?'on':''}" data-sx="pick" data-v="${i}"><i style="--p:${[82,56,40,68][i]}%"></i><b>${x[0]}</b><span>${x[1]}</span></button>`).join('')}</div>${sxDet(d.it[st.i],st.i)}`}),
 coats:d=>({daily:1,init:()=>({i:sxDay()%d.it.length}),h:st=>`<div class="sxcoat">${d.it.map((x,i)=>`<button class="${i===st.i?'on':''}" data-sx="pick" data-v="${i}"><i style="background:${i===4?'conic-gradient(#f3efe8 0 25%,#262326 0 50%,#f3efe8 0 75%,#262326 0)':x[1]}"></i><b>${x[0]}</b></button>`).join('')}</div>${sxDet([d.it[st.i][0],'',d.it[st.i][2]],st.i)}`}),
 steps:d=>({init:()=>({i:0}),h:st=>{const x=d.it[st.i],n=d.it.length;return `<div class="sxsteps"><div class="stbar">${d.it.map((_,i)=>`<i class="${i<=st.i?'on':''}"></i>`).join('')}</div><small>${ar(st.i+1)} / ${ar(n)} · ${x[1]}</small><b>${x[0]}</b><p>${x[2]}</p><div class="sxrow">${sxBtn('step',-1,sxI('caret-right','bold')+' السابقة')}${sxBtn('go',st.i,'الكتب عنها','sxgo')}${sxBtn('step',1,'التالية '+sxI('caret-left','bold'))}</div></div>`}}),
 verse:()=>({daily:1,init:()=>({i:sxDay()*23%VERSES.length}),h:st=>{const v=VERSES[st.i];return `<figure class="sxverse"><blockquote><span>${v[0]}</span><span>${v[1]}</span></blockquote><figcaption>${v[2]}</figcaption></figure><div class="sxrow">${sxBtn('q',v[2],'ديوانه','sxgo')}${sxBtn('copy',v[0]+' … '+v[1]+' — '+v[2],sxI('copy')+' انسخ')}${sxBtn('nx',VERSES.length,'بيت ثاني')}</div>`}}),
 ask:()=>({daily:1,init:()=>({i:sxDay()*7%PHQ.length,o:0}),h:st=>{const v=PHQ[st.i];return `<div class="sxask"><b>${v[0]}</b>${st.o?`<p>${v[1]}</p>`:''}</div><div class="sxrow">${st.o?sxBtn('q',v[2],'اقرا عنه','sxgo'):sxBtn('open',1,'شنو قالوا الفلاسفة؟','sxgo')}${sxBtn('nx',PHQ.length,'سؤال ثاني')}</div>`}}),
 irab:()=>({daily:1,init:()=>{const st={i:0,w:0,k:sxDay()*2741};irabAyah(st,st.k);return st},h:st=>{const v=st.v||IRAB[st.i];if(st.ld)return '<p class="sxnote on"><span class="spin">◌</span> يجيب آية اليوم…</p>';return `${st.v?`<p class="sxnote ayl">${SNM[st.s-1]} · الآية ${ar(st.a)}</p>`:''}<div class="sxirab${v.length>7?' sm':''}">${v.map((x,i)=>`<button class="${i===st.w?'on':''}" data-sx="w" data-v="${i}">${esc(x[0])}</button>`).join('')}</div><p class="sxnote on"><b>${esc(v[st.w][0])}</b>: ${esc(v[st.w][1])}</p><div class="sxrow">${sxBtn('irn',null,'غيرها','sxgo')}</div>${st.v?'<p class="sxnote">من «الجدول في إعراب القرآن» لمحمود صافي، عبر الموسوعة القرآنية.</p>':''}`}}),
 spines:()=>({daily:1,init:()=>({}),h:()=>`<div class="sxspines">${[...Array(8)].map((_,i)=>ADAB[(sxDay()*8+i)%ADAB.length]).map((x,i)=>`<button data-sx="q" data-v="${x[0]}" style="--h:${[92,80,88,97,78,96,86,84][i]}%;--n:${i}"><b>${x[0]}</b><small>ت ${x[1]}هـ</small></button>`).join('')}</div><p class="sxnote">اضغط على الكتاب حتى تجيبه من المصادر. السنة هي سنة وفاة المؤلف.</p>`}),
 stack:d=>({init:()=>({}),h:()=>`<div class="sxstack">${[d.a,d.b].map(g=>`<div><h4>${g[0]}</h4>${g[1].map(x=>`<button data-sx="q" data-v="${x[0]}"><b>${x[0]}</b><small>${x[1]}</small></button>`).join('')}</div>`).join('')}</div>`}),
 babs:d=>({init:()=>({}),h:()=>`<div class="sxbabs">${d.it.map((x,i)=>`<button data-sx="q" data-v="فقه ${x}"><em>${ar(i+1)}</em>${x}</button>`).join('')}</div>${d.mh?`<div class="sxrow"><button class="sxgo" data-mhb="23720">افتح منهاج الصالحين داخل مداد</button></div>`:''}`}),
 gates:()=>({init:()=>({}),h:()=>{let hd='';try{hd=mfHijri()}catch(e){}return `${hd?`<p class="sxhij">${hd}<small>متزامن وية شبكة الكفيل، ناشرة حقيبة المؤمن</small></p>`:''}<div class="sxgates">${[['quran','القرآن'],['tafsir','التفسير'],['hadith','الحديث'],['fiqh_shia','الفقه الجعفري'],['fiqh_sunni','المذاهب الأربعة'],['aqida','العقيدة'],['sira','السيرة'],['ziyarat','الزيارات'],['akhlaq','الأخلاق']].map(x=>`<button data-sec="${x[0]}"><b>${x[1]}</b></button>`).join('')}</div>`}}),
 mushaf:()=>({init:()=>({}),h:()=>`<div class="sxmus"><div><b>١١٤</b><span>سورة</span></div><div><b>٣٠</b><span>جزء</span></div><div><b>٦٠</b><span>حزب</span></div></div><div class="sxrow"><button class="sxgo" data-act="qopen">${sxI('book-open','fill')} افتح المصحف واسمع التلاوة</button></div>`}),
 surah:()=>({init:()=>({}),h:()=>{const l=(S.tafp||{}).last,t=tfT();return `<div class="sxrow wr tfsel">${QTAFS.filter(x=>x.b).map(x=>`<button class="sxb${x.id===t.id?' on':''}" data-tft="${x.id}">${esc(x.n)}</button>`).join('')}</div><div class="sxrow in"><input id="sxsq" placeholder="اسم السورة أو رقمها" enterkeyhint="go" autocomplete="off" aria-label="اسم السورة"></div><div class="sxsurah" id="sxsl">${tfPills()}</div><div class="sxrow">${l?`<button class="sxgo" data-tfs="${l.s}">كمّل ${SNM[l.s-1]} · ${ar(l.a)}</button>`:''}<button class="${l?'sxb':'sxgo'}" data-tfi="1">كل السور ${ar(114)}</button></div>`}}),
 week:()=>({init:()=>({i:new Date().getDay()}),h:st=>`<div class="sxweek">${WDN.map((x,i)=>`<button class="${i===st.i?'on':''}${i===new Date().getDay()?' td':''}" data-sx="pick" data-v="${i}">${x.replace('ال','')}</button>`).join('')}</div><div class="sxdet"><div><b>${WDN[st.i]}</b><em>زيارة هذا اليوم</em><p>${WEEKZ[st.i]}</p></div><button class="sxgo" data-mfhome="1">مفاتيح الجنان</button></div><p class="sxnote">حسب ترتيب زيارات الأسبوع بمفاتيح الجنان.</p>`}),
 tasbih:()=>({init:()=>({n:0,g:33}),h:st=>`<button class="sxtas" data-sx="tas" style="--p:${Math.min(100,(st.n%st.g||(st.n?st.g:0))/st.g*100)}" aria-label="عدّ"><b>${ar(st.n)}</b><span>${st.n&&st.n%st.g===0?'تمّت الدورة':'اضغط للعد'}</span></button><div class="sxrow">${[33,34,100].map(g=>sxBtn('goal',g,ar(g),'sxb'+(st.g===g?' on':''))).join('')}${sxBtn('zero',null,'صفّر')}</div>`}),
 muhasaba:()=>({daily:1,init:()=>({c:[0,0,0,0]}),h:st=>`<div class="sxmuh">${[0,1,2,3].map(i=>MUHA[(sxDay()*4+i)%MUHA.length]).map((x,i)=>`<button class="${st.c[i]?'on':''}" data-sx="chk" data-v="${i}">${sxI(st.c[i]?'check-circle':'circle',st.c[i]?'fill':'bold')}<span>${x}</span></button>`).join('')}</div><p class="sxnote">${st.c.every(Boolean)?'كمّلت المحاسبة. نوم هادئ.':'أربع أسئلة لنفسك، وما ننحفظ أجوبتها.'}</p>`}),
 scholars:()=>({init:()=>({}),up:1,h:(st,r)=>{const A=sxAuth(r);return A.length?`<div class="sxschol">${A.map(a=>`<button data-au="${esc(a.n)}"><em>${esc(auIni(a.n))}</em><b>${esc(a.n)}</b><small>${ar(a.c)} كتاب</small></button>`).join('')}</div>`:'<p class="sxnote">يطلعون هنا بعد ما توصل كتب القسم.</p>'}}),
 feed:()=>({init:()=>({}),up:1,h:(st,r)=>{const D=864e5,now=Date.now(),b=[['آخر أسبوع',7],['آخر شهر',30],['آخر شهرين',60]].map(([l,n])=>[l,r.filter(x=>x.add&&now-Date.parse(x.add)<n*D).length]),m=Math.max(1,...b.map(x=>x[1]));const by={};r.forEach(x=>by[x.src]=(by[x.src]||0)+1);return `<div class="sxfeed">${b.map(x=>`<div><span>${x[0]}</span><i style="--p:${x[1]/m*100}%"></i><b>${ar(x[1])}</b></div>`).join('')}</div><p class="sxnote">${ar(r.length)} كتاب وصل من ${ar(Object.keys(by).length)} مصادر. الأعداد للكتب اللي مصدرها يذكر تاريخ الإضافة.</p>`}}),
 panels:()=>({init:()=>({}),up:1,h:(st,r)=>{const L=r.filter(b=>b.kind==='comic').slice(0,6);return L.length?`<div class="sxpan">${L.map((b,i)=>{const e=S.lib[b.id];return `<button data-open="${esc(b.id)}">${b.cover?`<img src="${esc(b.cover)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">`:''}<em>${ar(b.n||i+1)}</em><b>${esc(b.t.split(': ').pop())}</b>${e&&e.pct?`<i style="--p:${Math.round(e.pct)}%"></i>`:''}</button>`}).join('')}</div>`:'<p class="sxnote">الحلقات توصل بعد لحظات…</p>'}}),
 pick:()=>({init:()=>({b:null}),up:1,h:(st,r)=>{const b=st.b&&S_get(st.b,r);return b?`<div class="sxpk"><div class="pkc">${cover(b)}</div><div><small>قصتك هي</small><b>${esc(b.t)}</b>${b.a?`<span>${esc(b.a)}</span>`:''}<div class="sxrow"><button class="sxgo" data-open="${esc(b.id)}">افتحها</button>${sxBtn('rnd',null,'غيرها')}</div></div></div>`:`<button class="sxbig" data-sx="rnd"${r.length?'':' disabled'}>${sxI('magic-wand','fill')}<b>${r.length?'اضغط واختارلي قصة':'القصص بالطريق…'}</b></button>`}}),
 wave:()=>({init:()=>({b:null}),up:1,h:(st,r)=>{const b=st.b&&S_get(st.b,r);return `<div class="sxwave${b?' on':''}" aria-hidden="true">${rep(36,i=>`<i style="--h:${20+Math.abs(Math.sin(i*.7)*60+Math.sin(i*.31)*20)|0}%;--d:${i%9*90}ms"></i>`)}</div>${b?`<div class="sxdet"><div><b>${esc(b.t)}</b><em>${esc(b.a||'')}</em></div><button class="sxgo" data-open="${esc(b.id)}">اسمعه</button></div>`:''}<div class="sxrow">${[['قصة قبل النوم','قص|حكاي|story|tale|fairy'],['مشوار بالسيارة','رواي|novel|adventure'],['فاجئني','']].map(x=>`<button class="sxb" data-sx="wv" data-v="${x[1]}"${r.length?'':' disabled'}>${x[0]}</button>`).join('')}</div>`}}),
 tiles:d=>({init:()=>({}),h:()=>`<div class="sxtiles">${d.it.map(x=>`<button data-sx="hw" data-v="${x[1]}" data-l="${x[0]}">${sxI(x[2])}<b>${x[0]}</b></button>`).join('')}</div>`}),
 front:()=>({init:()=>({}),up:1,h:(st,r)=>{const L=r.filter(b=>b.t.length>8).slice(0,4);const dt=new Intl.DateTimeFormat('ar-IQ',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date());return `<div class="sxfront"><header><span>${dt}</span><h3>جريدة مداد</h3><span>${ar(r.length)} عدد متوفر</span></header>${L.length?`<button class="ld" data-open="${esc(L[0].id)}"><span>${cover(L[0])}</span><b>${esc(L[0].t)}</b></button><div>${L.slice(1).map(b=>`<button data-open="${esc(b.id)}"><b>${esc(b.t)}</b><small>${esc(b.a||'')}</small></button>`).join('')}</div>`:'<p class="sxnote">الأعداد توصل…</p>'}</div>`}}),
 alpha:()=>({init:()=>({l:''}),up:1,h:(st,r)=>{const f=b=>AN(b.t).replace(/^(معجم|موسوعه|قاموس|كتاب)\s+/,'').replace(/^ال/,'').charAt(0);const has=new Set(r.map(f));return `<div class="sxalpha">${'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'.split('').map(x=>`<button class="${st.l===x?'on':''}" data-sx="al" data-v="${x}"${has.has(x)?'':' disabled'}>${x}</button>`).join('')}</div><p class="sxnote">الفهرس على أول حرف من العنوان، بدون «ال» وكلمة معجم.</p>`}}),
 breath:()=>({init:()=>({on:0}),h:st=>`<div class="sxbr${st.on?' on':''}"><button data-sx="tog" aria-label="ابدأ التنفس"><b id="sxbt">${st.on?'شهيق':'ابدأ'}</b></button></div><p class="sxnote">٤ ثواني شهيق، ٤ حبس، ٦ زفير. وقّف إذا حسيت بدوخة.</p>`,stop:st=>{st.on=0},run:st=>{let t=0;const f=()=>{const e=$('#sxbt');if(!e||!st.on)return;const p=t%14;e.textContent=p<4?'شهيق':p<8?'احبس':'زفير';t++};f();sxT=setInterval(f,1000)}}),
 habit:()=>({init:()=>({}),h:()=>{const H=S.habit||(S.habit={n:'',d:{}});const ds=rep7();let k=0;for(let i=0;i<400;i++){if(H.d[dayKey(i)])k++;else if(i>0)break}return `<div class="sxrow in"><input id="sxhn" value="${esc(H.n)}" maxlength="40" placeholder="اكتب عادة وحدة، مثلاً: ١٠ صفحات" data-sxi="1" aria-label="اسم العادة"></div><div class="sxhab">${ds.map(d=>`<button class="${H.d[d.k]?'on':''}${d.o?'':' td'}" data-sx="hab" data-v="${d.k}"><i>${H.d[d.k]?sxI('check','bold'):''}</i><span>${d.n}</span></button>`).join('')}</div><p class="sxnote on">${k?`سلسلتك <b>${ar(k)}</b> ${k===1?'يوم':k===2?'يومين':k<11?'أيام':'يوم'} متتالية`:'علّم اليوم وابدأ السلسلة'}</p>`}}),
 pomo:()=>({init:()=>({on:0,m:25,left:1500}),h:st=>`<div class="sxring" style="--p:${100-st.left/(st.m*60)*100}"><b id="sxpt">${mmss(st.left)}</b><span>${st.m<=5?'استراحة':'مذاكرة'}</span></div><div class="sxrow">${[25,45,5].map(m=>sxBtn('pm',m,ar(m)+' د','sxb'+(st.m===m?' on':''))).join('')}${sxBtn('tog',null,st.on?'وقّف':'ابدأ','sxgo')}</div>`,stop:st=>{st.on=0},run:st=>{const end=Date.now()+st.left*1000;sxT=setInterval(()=>{st.left=Math.max(0,(end-Date.now())/1000);const e=$('#sxpt');if(!e){clearInterval(sxT);return}e.textContent=mmss(st.left);e.parentElement.style.setProperty('--p',100-st.left/(st.m*60)*100);if(st.left<=0){clearInterval(sxT);st.on=0;st.left=st.m*60;buzz();toast(st.m<=5?'خلصت الاستراحة':'خلص وقت المذاكرة، خذلك استراحة');sxDraw()}},250)}}),
 cite:()=>({init:()=>({}),live:1,h:()=>`<div class="sxform">${sxNum('ca','المؤلف','طه حسين',' inputmode="text"')}${sxNum('ct','عنوان الكتاب','الأيام',' inputmode="text"')}${sxNum('cp','الناشر','',' inputmode="text"')}${sxNum('cy','السنة','','')}</div><p class="sxout" id="sxout"></p><div class="sxrow">${sxBtn('cpout',null,sxI('copy')+' انسخ التوثيق','sxgo')}</div>`,out:()=>{const v=k=>($('#'+k)||{}).value.trim(),a=v('ca'),p=a.split(/\s+/),l=p.length>1?p.slice(-1)[0]+'، '+p.slice(0,-1).join(' '):a;return `${l||'المؤلف'}. (${v('cy')||'د.ت'}). ${v('ct')||'العنوان'}.${v('cp')?' '+v('cp')+'.':''}`}}),
 stopw:()=>({init:()=>({on:0,a:0,t:0,l:[]}),h:st=>`<div class="sxsw"><b id="sxsw">${swF(st.a)}</b></div><div class="sxrow">${sxBtn('tog',null,st.on?'وقّف':'ابدأ','sxgo')}${sxBtn(st.on?'lap':'zero',null,st.on?'لفّة':'صفّر')}</div>${st.l.length?`<ol class="sxlap">${st.l.slice(-4).map((x,i)=>`<li>${swF(x)}</li>`).join('')}</ol>`:''}`,stop:st=>{if(st.on){st.a+=Date.now()-st.t;st.on=0}},run:st=>{st.t=Date.now();sxT=setInterval(()=>{const e=$('#sxsw');if(e)e.textContent=swF(st.a+Date.now()-st.t)},90)}}),
 pitch:()=>({daily:1,init:()=>({k:Object.keys(FORM)[sxDay()%5]}),h:st=>{const [d,R]=FORM[st.k];let h='<i style="left:50%;top:91%"></i>';R.forEach((n,r)=>{for(let i=0;i<n;i++)h+=`<i style="left:${(i+1)/(n+1)*100}%;top:${76-r*(62/(R.length-1||1))+(n>3&&(i===0||i===n-1)?-5:0)}%"></i>`});return `<div class="sxpitch"><svg viewBox="0 0 200 130" preserveAspectRatio="none" aria-hidden="true"><path d="M4 4h192v122h-192zM4 65h192M62 126v-24h76v24M62 4v20h76v-20"/><circle cx="100" cy="65" r="18"/></svg>${h}</div><div class="sxrow wr">${Object.keys(FORM).map(k=>sxBtn('fm',k,`<bdi dir="ltr">${k}</bdi>`,'sxb'+(k===st.k?' on':''))).join('')}</div><p class="sxnote on">${d}</p>`}}),
 orm:()=>({init:()=>({}),live:1,h:()=>`<div class="sxform two">${sxNum('ow','الوزن (كغم)','60')}${sxNum('or','التكرارات','8')}</div><div id="sxout" class="sxbars"></div><p class="sxnote">تقدير بمعادلة إيبلي، أدق شي تحت ١٠ تكرارات. لا تجرب أقصى وزن وحدك.</p>`,out:()=>{const w=nv('ow'),r=Math.min(30,nv('or')),m=r<=1?w:w*(1+r/30);return [[100,'أقصى وزن'],[85,'قوة'],[75,'تضخيم'],[60,'تحمّل']].map(([p,l])=>`<div><span>${l}</span><i style="--p:${p}%"></i><b>${af(m*p/100)} كغم</b></div>`).join('')}}),
 rounds:()=>({init:()=>({on:0,r:1,ph:0,left:180}),h:st=>`<div class="sxrd ${st.ph?'rs':''}"><small>الجولة ${ar(st.r)}</small><b id="sxrt">${mmss(st.left)}</b><span>${st.ph?'راحة':'نزال'}</span></div><div class="sxrow">${sxBtn('tog',null,st.on?'وقّف':'رن الجرس','sxgo')}${sxBtn('zero',null,'من جديد')}</div><p class="sxnote">٣ دقايق جولة ودقيقة راحة.</p>`,stop:st=>{st.on=0},run:st=>{let end=Date.now()+st.left*1000;sxT=setInterval(()=>{st.left=(end-Date.now())/1000;const e=$('#sxrt');if(!e){clearInterval(sxT);return}if(st.left<=0){buzz();if(st.ph)st.r++;st.ph=1-st.ph;st.left=st.ph?60:180;clearInterval(sxT);sxDraw();TL_cur.run(st);return}e.textContent=mmss(st.left)},250)}}),
 board:()=>({init:()=>({a:0,b:0}),h:st=>`<div class="sxscore">${[['a','أصحاب الأرض'],['b','الضيوف']].map(([k,l])=>`<div><span>${l}</span><b>${ar(st[k])}</b><div>${[1,2,3].map(n=>sxBtn('pt',k+n,'+'+ar(n))).join('')}</div></div>`).join('')}</div><div class="sxrow">${sxBtn('undo',null,'رجّع آخر نقطة')}${sxBtn('zero',null,'مباراة جديدة')}</div>`}),
 pace:()=>({init:()=>({}),live:1,h:()=>`<div class="sxform two">${sxNum('pk','المسافة (كم)','5')}${sxNum('pm','الوقت (دقيقة)','30')}</div><div id="sxout"></div>`,out:()=>{const k=nv('pk'),m=nv('pm');if(!k||!m)return '<p class="sxnote">اكتب المسافة والوقت</p>';const p=m/k;return `<div class="sxtrack"><b>${mmss(p*60)}</b><span>دقيقة لكل كيلومتر · ${af(60/p)} كم/س</span></div><div class="sxtwo">${[[10,'١٠ كم'],[21.0975,'نص ماراثون'],[42.195,'ماراثون']].map(([d,l])=>{const t=d*p;return `<div><span>${l}</span><b>${ar(Math.floor(t/60))}:${ary(Math.round(t%60)%60).padStart(2,'٠')}</b></div>`}).join('')}</div><p class="sxnote">إذا بقيت على نفس الإيقاع طول المسافة (ساعة:دقيقة).</p>`}}),
 chessb:()=>({daily:1,init:()=>({i:sxDay()%OPEN.length,s:0}),h:st=>{const [n,mv,d]=OPEN[st.i],M=mv.split(' '),B={};'rnbqkbnr'.split('').forEach((p,i)=>{const f='abcdefgh'[i];B[f+8]=p;B[f+7]='p';B[f+2]='P';B[f+1]=p.toUpperCase()});let lm='';M.slice(0,st.s).forEach(m=>{B[m.slice(2)]=B[m.slice(0,2)];delete B[m.slice(0,2)];lm=m});const G={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};let h='';for(let r=8;r>0;r--)for(const f of 'abcdefgh'){const p=B[f+r],dk=('abcdefgh'.indexOf(f)+r)%2===1;h+=`<i class="${dk?'d':''}${lm&&(lm.slice(0,2)===f+r||lm.slice(2)===f+r)?' m':''}">${p?`<u class="${p===p.toUpperCase()?'w':'k'}">${G[p.toLowerCase()]}&#xFE0E;</u>`:''}</i>`}return `<div class="sxchess"><div class="bd" dir="ltr" role="img" aria-label="رقعة ${n}">${h}</div><div class="sd"><b>${n}</b><p>${d}</p><small>النقلة ${ar(st.s)} من ${ar(M.length)}</small><div class="sxrow">${sxBtn('ch',-1,sxI('caret-right','bold'))}${sxBtn('ch',1,'التالي '+sxI('caret-left','bold'),'sxgo')}</div></div></div><div class="sxrow wr">${OPEN.map((o,i)=>sxBtn('co',i,o[0],'sxb'+(i===st.i?' on':''))).join('')}</div>`}}),
 tscore:()=>({init:()=>({p:[0,0],g:[0,0],s:[0,0]}),h:st=>{const T=['٠','١٥','٣٠','٤٠'];const [a,b]=st.p,lab=k=>{const o=1-k;if(st.p[0]>=3&&st.p[1]>=3)return st.p[k]>st.p[o]?'أفضلية':st.p[k]===st.p[o]?'٤٠':'—';return T[st.p[k]]};return `<div class="sxten">${[0,1].map(k=>`<button data-sx="tn" data-v="${k}"><span>لاعب ${ar(k+1)}</span><b>${lab(k)}</b><small>أشواط ${ar(st.g[k])} · مجموعات ${ar(st.s[k])}</small></button>`).join('<i></i>')}</div><p class="sxnote">اضغط على اللاعب اللي كسب النقطة.${a>=3&&a===b?' التعادل ٤٠: لازم فرق نقطتين.':''}</p><div class="sxrow">${sxBtn('zero',null,'مباراة جديدة')}</div>`}}),
 elems:()=>({daily:1,init:()=>({i:sxDay()*5%ELEMS.length}),h:st=>`<div class="sxel" dir="ltr">${ELEMS.map((x,i)=>`<button class="${i===st.i?'on':''}" data-sx="pick" data-v="${i}"><small>${x[1]}</small><b>${x[0]}</b></button>`).join('')}</div>${sxDet([ELEMS[st.i][2],'العدد الذري '+ELEMS[st.i][1],ELEMS[st.i][3]],0)}`}),
 pulse:()=>({init:()=>({t:[]}),h:st=>{const t=st.t,n=t.length,bpm=n>3?Math.round(60000*(n-1)/(t[n-1]-t[0])):0;return `<button class="sxpulse" data-sx="beat">${sxI('heartbeat','fill')}<b>${bpm?ar(bpm):n?ar(n):'اضغط ويّا كل نبضة'}</b><span>${bpm?'نبضة بالدقيقة':n?'كمّل…':'حط إصبعك على رسغك وعد'}</span></button><p class="sxnote">الطبيعي وقت الراحة للبالغين ٦٠–١٠٠ حسب جمعية القلب الأمريكية. هذا عدّاد مو جهاز طبي؛ إذا تحس بدوخة أو ألم صدر راجع طبيب.</p>`}}),
 orbit:()=>({daily:1,init:()=>({i:sxDay()%PLAN.length}),h:st=>`<div class="sxorb"><svg viewBox="0 0 210 104" aria-hidden="true"><circle class="s" cx="105" cy="52" r="7"/>${PLAN.map((p,i)=>{const a=[.6,2.4,4.1,5.4,.3,3.4,1.9,5.8][i];return `<ellipse class="${i===st.i?'on':''}" cx="105" cy="52" rx="${p[3]}" ry="${p[3]*.48}"/>${i===5?`<ellipse class="rg" cx="${(105+p[3]*Math.cos(a)).toFixed(1)}" cy="${(52+p[3]*.48*Math.sin(a)).toFixed(1)}" rx="9.5" ry="2.6"/>`:''}<circle style="fill:${['#a9a39b','#e3b778','#5b9bd8','#cf6b45','#d9a878','#e2c791','#9fd4d8','#5a78d6'][i]}" class="p${i===st.i?' on':''}" cx="${(105+p[3]*Math.cos(a)).toFixed(1)}" cy="${(52+p[3]*.48*Math.sin(a)).toFixed(1)}" r="${p[4]*.8}"/>`}).join('')}</svg></div><div class="sxrow wr">${PLAN.map((p,i)=>sxBtn('pick',i,p[0],'sxb'+(i===st.i?' on':''))).join('')}</div>${sxDet([PLAN[st.i][0],'سنته: '+PLAN[st.i][1],PLAN[st.i][2]],0)}<p class="sxnote">الأبعاد والأحجام بالرسم تقريبية مو بمقياس حقيقي.</p>`}),
 quiz:()=>({init:()=>({on:0,left:60,ok:0,q:null}),h:st=>st.on?`<div class="sxqz"><div><span id="sxqt">${ar(Math.ceil(st.left))}</span><small>صح: ${ar(st.ok)}</small></div><b dir="ltr">${st.q.t}</b><div class="op">${st.q.o.map(o=>sxBtn('an',o,ar(o))).join('')}</div></div>`:`<div class="sxqz st"><b>${st.done?`جبت ${ar(st.ok)} صح`:'كم مسألة تحل بدقيقة؟'}</b>${S.quizBest?`<small>أحسن نتيجة إلك: ${ar(S.quizBest)}</small>`:''}<div class="sxrow">${sxBtn('tog',null,st.done?'مرة ثانية':'ابدأ','sxgo')}</div></div>`,stop:st=>{st.on=0},run:st=>{st.left=60;st.ok=0;st.q=qzNew();const end=Date.now()+6e4;sxT=setInterval(()=>{st.left=(end-Date.now())/1000;const e=$('#sxqt');if(!e){clearInterval(sxT);return}e.textContent=ar(Math.max(0,Math.ceil(st.left)));if(st.left<=0){clearInterval(sxT);st.on=0;st.done=1;if(st.ok>(S.quizBest||0)){S.quizBest=st.ok;save()}sxDraw()}},250);sxDraw()}}),
 term:()=>({daily:1,init:()=>({i:sxDay()%TERMS.length}),h:st=>`<div class="sxterm"><div class="tb"><i></i><i></i><i></i><span dir="ltr">${TERMS[st.i][0]}</span></div><pre dir="ltr"><code><em>$</em> ${esc(TERMS[st.i][1])}<u></u></code></pre></div><div class="sxrow wr" dir="ltr">${TERMS.map((x,i)=>sxBtn('pick',i,x[0],'sxb'+(i===st.i?' on':''))).join('')}</div><div class="sxdet"><div><p>${TERMS[st.i][2]}</p></div>${sxBtn('q',TERMS[st.i][3],'كتبها','sxgo')}</div>`}),
 conv:()=>({init:()=>({u:'len'}),live:1,h:st=>`<div class="sxrow wr">${Object.entries(UN).map(([k,v])=>sxBtn('un',k,v[0],'sxb'+(k===st.u?' on':''))).join('')}</div><div class="sxform one">${sxNum('cv',UN[st.u][1],'1')}</div><div id="sxout" class="sxtwo"></div>`,out:st=>UN[st.u][2].map(([l,f])=>`<div><span>${l}</span><b>${af(typeof f==='function'?f(nv('cv')):nv('cv')*f,3)}</b></div>`).join('')}),
 water:()=>({init:()=>({}),h:()=>`<div class="sxwat">${WATR.map(x=>`<div><span>${x[0]}<small>${x[1]}</small></span><i style="--p:${(x[3]/15415*100).toFixed(2)}%"></i><b>${x[2]} لتر</b></div>`).join('')}</div><p class="sxnote">أطوال الأشرطة بنسبتها الحقيقية. متوسط عالمي للماء المستعمل بالإنتاج كله، من أرقام شبكة البصمة المائية <bdi>(Water Footprint Network)</bdi>، ويفرق حسب البلد وطريقة الإنتاج.</p>`}),
 rate:()=>({init:()=>({}),live:1,h:()=>`<div class="sxform">${sxNum('rs','الدخل اللي تريده بالشهر','1500')}${sxNum('rc','مصاريف شغلك بالشهر','200')}${sxNum('rd','أيام الشغل بالشهر','20')}${sxNum('rh','ساعات فعلية باليوم','5')}</div><div id="sxout"></div><p class="sxnote">بأي عملة تكتب بيها. ما تحسب الضرايب ولا عمولة المنصات.</p>`,out:()=>{const h=nv('rd')*nv('rh'),t=nv('rs')+nv('rc');return `<div class="sxtrack"><b>${h?af(t/h,2):'—'}</b><span>أقل سعر للساعة، على ${af(h,0)} ساعة شغل</span></div>`}}),
 margin:()=>({init:()=>({}),live:1,h:()=>`<div class="sxform two">${sxNum('mc','الكلفة','70')}${sxNum('ms','سعر البيع','100')}</div><div id="sxout" class="sxtwo"></div><p class="sxnote">الهامش من سعر البيع، والزيادة من الكلفة. ناس هواي تخلط بينهم.</p>`,out:()=>{const c=nv('mc'),s=nv('ms');return [['الربح',af(s-c,2)],['هامش الربح',s?af((s-c)/s*100)+'٪':'—'],['الزيادة على الكلفة',c?af((s-c)/c*100)+'٪':'—']].map(([l,v])=>`<div><span>${l}</span><b>${v}</b></div>`).join('')}}),
 pattern:()=>({daily:1,init:()=>({n:[6,8,10,12][sxDay()%4],k:35+sxDay()*7%35,c:sxDay()%4}),h:st=>`<div class="sxpat" id="sxpat">${patSvg(st)}</div><div class="sxrow wr">${[6,8,10,12].map(n=>sxBtn('pn',n,'نجمة '+ar(n),'sxb'+(st.n===n?' on':''))).join('')}${sxBtn('pc',null,sxI('palette')+' لون')}</div><label class="sxrng"><span>عمق النجمة</span><input type="range" min="25" max="80" value="${st.k}" data-sxr="k" aria-label="عمق النجمة"></label>`}),
 cups:()=>({init:()=>({i:0}),live:1,h:st=>`<div class="sxrow wr">${CUP.map((x,i)=>sxBtn('pick',i,x[0],'sxb'+(i===st.i?' on':''))).join('')}</div><div class="sxform one">${sxNum('cu','عدد الأكواب','1')}</div><div id="sxout" class="sxtwo"></div><p class="sxnote">كوب القياس ٢٤٠ مل. الأوزان تقريبية وتفرق حسب الكبس.</p>`,out:st=>{const n=nv('cu'),g=CUP[st.i][1];return [['غرام',af(n*g,0)],['مل',af(n*240,0)],['ملعقة أكل',af(n*16,1)],['ملعقة شاي',af(n*48,0)]].map(([l,v])=>`<div><span>${l}</span><b>${v}</b></div>`).join('')}}),
 scripts:()=>({init:()=>({t:(S.fnt&&S.fnt.t)||'مداد'}),h:st=>`<div class="sxrow in"><textarea id="sxnm" rows="1" maxlength="20000" data-sxi="1" placeholder="اكتب اسمك أو أي نص" aria-label="اكتب اسمك أو أي نص">${esc(st.t)}</textarea></div><div class="sxscr">${FIDX.map((f,i)=>`<button data-fx="${i}" aria-label="افتح النص بخط ${f[0]}"><small>${f[0]}</small><b style="font-family:'${f[1]}',Amiri,serif">${esc(fxShort(st.t))}</b><span>${f[2]}</span></button>`).join('')}</div>`,run0:()=>{setTimeout(fxFit,0);if(document.fonts)document.fonts.ready.then(fxFit);if(!$('#sxfont')){const l=document.createElement('link');l.id='sxfont';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@400;700&family=Lateef&family=Noto+Nastaliq+Urdu&family=Reem+Kufi&display=swap';document.head.appendChild(l)}}})
};
const S_get=(id,r)=>r.find(b=>b.id===id)||S.books[id];
const rep7=()=>Array.from({length:7},(_,i)=>{const o=6-i,k=dayKey(o);return {o,k,n:new Date(k+'T12:00:00').toLocaleDateString('ar-IQ',{weekday:'short'}).replace('ال','')}});
const swF=ms=>mmss(Math.floor(ms/1000))+'٫'+ary(Math.floor(ms/100)%10);
const qzNew=()=>{const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),k=R(0,3);let a,b,v,t;if(k===0){a=R(11,89);b=R(11,89);v=a+b;t=a+' + '+b}else if(k===1){a=R(30,99);b=R(5,a-5);v=a-b;t=a+' − '+b}else if(k===2){a=R(3,12);b=R(3,12);v=a*b;t=a+' × '+b}else{b=R(3,12);v=R(3,12);a=b*v;t=a+' ÷ '+b}const o=new Set([v]);while(o.size<4){const x=v+R(-9,9);if(x>0)o.add(x)}return {t:t.replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]),v,o:[...o].sort(()=>Math.random()-.5)}};
const UN={len:['طول','متر',[['قدم',3.28084],['إنش',39.3701],['ياردة',1.09361]]],prs:['ضغط','بار',[['PSI',14.5038],['كيلوباسكال',100],['ضغط جوي',.986923]]],pow:['قدرة','كيلوواط',[['حصان ميكانيكي',1.34102],['حصان متري',1.35962],['وحدة BTU/ساعة',3412.14]]],tmp:['حرارة','مئوي',[['فهرنهايت',c=>c*9/5+32],['كلفن',c=>c+273.15]]],vol:['حجم','لتر',[['غالون أمريكي',.264172],['متر مكعب',.001],['قدم مكعب',.0353147]]]};
const CUP=[['طحين',120],['سكر',200],['رز',185],['زبدة',227],['حليب',245],['زيت',218]];
const PCOL=[['#1f4e6b','#e6c26a'],['#2e5a3a','#f3ecd9'],['#7a2e4f','#f0c9a0'],['#2a1b3d','#c79a2e'],['#f3ecd9','#8a3b1f']];
function patSvg(st){const [bg,fg]=PCOL[st.c%PCOL.length],one=(x,y,r,k)=>{let d='';const n=st.n*2;for(let i=0;i<n;i++){const a=i*Math.PI/st.n-Math.PI/2,q=i%2?r*k/100:r;d+=(i?'L':'M')+(x+q*Math.cos(a)).toFixed(1)+' '+(y+q*Math.sin(a)).toFixed(1)}return d+'Z'};let s='';for(let r=0;r<3;r++)for(let c=0;c<6;c++){const x=c*60+30,y=r*60+30;s+=`<path d="${one(x,y,30,st.k)}"/><path d="${one(x,y,16,st.k)}" class="f"/>`}for(let r=0;r<4;r++)for(let c=0;c<7;c++)s+=`<path d="${one(c*60,r*60,12,60)}"/>`;return `<svg viewBox="0 0 360 180" preserveAspectRatio="xMidYMid slice" style="background:${bg};--f:${fg}" role="img" aria-label="زخرفة هندسية">${s}</svg>`}
/* ---------- محرّك الأداة ---------- */
let TL_cur=null,sxR=[];
function sxHTML(sec){const x=SX[sec.k];if(!x||!x.tl)return '';return `<section class="sxt w-${x.w} t-${x.tl[0]} k-${sec.k}" style="--cc:${sec.c}" aria-label="${esc(x.tl[1])}">${SCENE[sec.k]?`<div class="sxwm" aria-hidden="true"><svg viewBox="0 0 200 140">${SCENE[sec.k]()}</svg></div>`:''}<h2>${esc(x.tl[1])}</h2><div id="sxbody"></div></section>`}
function sxStart(sec){clearInterval(sxT);if(SXS._d!==sxDay()){Object.keys(SXS).forEach(k=>delete SXS[k]);SXS._d=sxDay()}TL_cur=null;const x=SX[sec.k];if(!x||!$('#sxbody'))return;TL_cur=TL[x.tl[0]](x.tl[2]||{});TL_cur.k=sec.k;if(!SXS[sec.k])SXS[sec.k]=TL_cur.init();else if(TL_cur.stop)TL_cur.stop(SXS[sec.k]);sxR=results;if(TL_cur.run0)TL_cur.run0();sxDraw();const h2=document.querySelector('.sxt h2');if(h2&&TL_cur.daily&&!h2.lastElementChild)h2.insertAdjacentHTML('beforeend','<small>يتجدد يومياً</small>');const p=$('#sxbody .sxp'),o=p&&p.querySelector('.on');if(o&&p.scrollWidth>p.clientWidth+4){const a=o.getBoundingClientRect(),b=p.getBoundingClientRect();p.scrollLeft+=a.left+a.width/2-b.left-b.width/2}}
/* التطبيق مفتوح من البارحة؟ نبدّل محتوى اليوم أول ما يرجع له */
document.addEventListener('visibilitychange',()=>{if(document.hidden||SXS._d===undefined||SXS._d===sxDay())return;if(tab==='explore'&&curSec&&!q){const f=$('#secfeat');if(f){f.innerHTML='';delete f.dataset.k}sxStart(curSec);drawResults()}else if(tab==='home')render()});
function sxDraw(){const b=$('#sxbody');if(!b||!TL_cur)return;const st=SXS[TL_cur.k];const o=b.querySelector('.sxp'),y=o?o.scrollLeft:0;b.innerHTML=TL_cur.h(st,sxR)+(TL_cur.note?`<p class="sxnote">${TL_cur.note}</p>`:'');const n=b.querySelector('.sxp');if(n&&y)n.scrollLeft=y;sxOut()}
function sxOut(){if(TL_cur&&TL_cur.live){const o=$('#sxout');if(o){const h=TL_cur.out(SXS[TL_cur.k]);TL_cur.k==='uni'?o.textContent=h:o.innerHTML=h}}}
/* بعد وصول نتائج جديدة: بس الأدوات اللي تعتمد على كتب القسم تنرسم، وبدون ما نقاطع اللي يكتب */
function sxUp(r){sxR=r;if(TL_cur&&TL_cur.up){const sig=r.length+'|'+(r[0]||{}).id;if(TL_cur.sig!==sig&&!(SXS[TL_cur.k]||{}).b){TL_cur.sig=sig;sxDraw()}}}
/* فتح صنف: نصفّي كتب القسم، وإذا قليلة نجيب زيادة من المصادر بنفس الموضوع */
/* لما ينفتح صنف: الأداة والمقترحات تتنحى والكتب تصعد. وإذا الموضوع جاي من الأداة ينضاف كصنف مؤقت حتى يعرف وين هو */
function catUi(c){const S1=$('#seccat'),t=document.querySelector('.sxt'),f=$('#secfeat'),h=!!c&&!(TL_cur&&TL_cur.k==='encyc');if(t)t.hidden=h;if(f)f.hidden=!!c;if(!S1)return;const o=S1.querySelector('.tmp');if(o)o.remove();
 if(c&&![...S1.children].some(b=>b.dataset.l===c.l)){const b=document.createElement('button');b.className='tmp';b.dataset.l=c.l;b.dataset.sx='cat';b.dataset.v='-1';b.innerHTML=esc(c.l)+'<i class="ph-bold ph-x" aria-hidden="true"></i><small></small>';S1.firstElementChild.after(b);S1.scrollTo({left:0})}}
const catTop=()=>{const r=TL_cur&&TL_cur.k==='encyc'?$('#stabs'):$('#seccat');if(r){const v=$('#view'),y=v.scrollTop+r.getBoundingClientRect().top-64;if(v.scrollTop>y||TL_cur&&TL_cur.k==='encyc')v.scrollTo({top:Math.max(0,y)})}};
function sxCat(c){if(!curSec)return;if(secCat&&c&&secCat.l===c.l){c=null}secCat=c;resFKey='';resN=36;catUi(c);document.querySelectorAll('#seccat button').forEach(b=>{const on=c?b.dataset.l===c.l:!b.dataset.l;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});drawResultsNow();if(!c)return;
 const have=results.filter(b=>catHit(b,c)).length;if(have<18&&c.q&&!c.done){c.done=1;const tk=stoken,srcs=[...new Set(curSec.jobs.map(j=>j.src))],P=['hw','ia','tr','aco','wiki','cm','af','who','qu','aub'].filter(s=>S.src.some(x=>x.id===s&&x.on)&&(srcs.includes(s)||s==='hw'||s==='ia')).slice(0,6);c.busy=1;drawResultsNow();
  Promise.allSettled(P.map(s=>runJob({src:s,q:c.q,o:s==='ia'?{ar:true,ts:1}:{}},1).then(L=>{if(tk!==stoken)return;const seen=new Set(results.map(dkey));L.forEach(b=>{const k=dkey(b);if(seen.has(k))return;/* لازم يطابق الصنف، ويكون من لغة ونوع القسم */if(curSec.arOnly&&b.lang!=='ar')return;if((b.kind==='audio'||b.media==='audio')!==(curSec.k==='audio'))return;if(!catHit(b,c)&&!titleQ(norm(b.t+' '+(b.a||'')),c.q))return;seen.add(k);cxAdd(b,c.l);results.push(b)});drawResults()}))).then(()=>{c.busy=0;if(tk===stoken)drawResultsNow()})}}
const catRe=c=>c.re||(c.re=c.kw?(/^\[a-z\]/.test(c.kw)?{test:t=>/^[^؀-ۿ]*[a-z]{4}/.test(t)}:kwRe(c.kw)):null);
function catHit(b,c){if(c.fn)return c.fn(b);if((CX.get(b)||{})[c.l])return true;let m=c.m||(c.m=new WeakMap());let v=m.get(b);if(v===undefined){const re=catRe(c),x=norm(b.t+' '+(b.a||''));v=re?re.test(x):!!c.q&&titleQ(x,c.q);m.set(b,v)}return v}
const CX=new WeakMap(),cxAdd=(b,l)=>{const o=CX.get(b)||{};o[l]=1;CX.set(b,o)};
const secCats=sec=>{const x=SX[sec.k];if(!x)return [];return x._c||(x._c=(x.c||[]).map(c=>({l:c[0],ic:c[1],kw:c[2],q:c[3]})))};
const sxGo=(l,q,kw)=>{if(!curSec)return;secTabAll();sxCat({l,q,kw:kw||null});catTop()};
const secTabAll=()=>{if(secTab!=='all'){const b=document.querySelector('#stabs [data-stab=all]');if(b)b.click()}};
function catsHTML(sec){const C=secCats(sec);return C.length?`<div class="seccat w-${SX[sec.k].w}" id="seccat" style="--cc:${sec.c}" role="group" aria-label="أصناف القسم"><button class="on" data-sx="cat" data-v="-1" aria-pressed="true">الكل</button>${C.map((c,i)=>`<button data-sx="cat" data-v="${i}" data-l="${esc(c.l)}" aria-pressed="false"><i class="ph-duotone ph-${c.ic}"></i>${esc(c.l)}<small></small></button>`).join('')}</div>`:''}
/* رفوف القسم: كل صنف إله رف، وشكل الرف يتغير حسب نوع القسم */
const rowB=(b,i)=>`<button class="lrow" data-open="${esc(b.id)}"><em>${ar(i+1)}</em><span class="lcv">${cover(b)}</span><span class="ltx"><b>${esc(b.t)}</b><small>${esc(b.a||(srcOf(b.src)||{}).n||'')}</small></span><i class="ph-bold ph-caret-left"></i></button>`;
const spineB=(b,i)=>{const c=b.c||pal(b.t);return `<button class="bspn" data-open="${esc(b.id)}" style="--c1:${c[0]};--c2:${c[1]};--h:${86+(b.t.length*7)%15}%" aria-label="${esc(b.t)}"><b>${esc(b.t.length>34?b.t.slice(0,32)+'…':b.t)}</b></button>`};
function shelvesDraw(r,pending){const el=$('#secsh');if(!el||!curSec)return;const C=secCats(curSec),show=secTab==='all'&&!secCat&&!q&&fSrc==='all'&&fLang==='all'&&fSort==='rel';el.hidden=!show;
 const n=C.map(c=>0);const L=C.map(()=>[]);const used=new Set();
 r.forEach(b=>{let first=-1;C.forEach((c,i)=>{if(catHit(b,c)){n[i]++;if(first<0)first=i}});if(first>=0&&L[first].length<12){L[first].push(b)}});
 document.querySelectorAll('#seccat button[data-l]:not(.tmp)').forEach((b,i)=>{const s=b.querySelector('small');if(s&&s.textContent!==(n[i]?ar(n[i]):''))s.textContent=n[i]?ar(n[i]):''});
 if(!show)return;const sig=L.map(x=>Math.min(4,x.length)>=4?x.length:0).join();if(el.dataset.sig===sig)return;
 /* ما نغيّر الرفوف واللي يقرا نازل تحت، حتى ما تقفز الصفحة */
 if(el.childElementCount&&(pending||$('#view').scrollTop>260))return;if(!el.childElementCount&&(r.length<12||$('#view').scrollTop>420))return;
 el.dataset.sig=sig;const sh=SX[curSec.k].sh;
 el.innerHTML=C.map((c,i)=>[c,L[i],i]).filter(x=>x[1].length>=4).slice(0,5).map(([c,B,i],k)=>`<section class="ssh s-${sh}" style="--cc:${curSec.c}"><header><h3><i class="ph-duotone ph-${c.ic}"></i>${esc(c.l)}</h3><button data-sx="cat" data-v="${i}" data-top="1">الكل${n[i]>B.length?' '+ar(n[i]):''}<i class="ph-bold ph-caret-left"></i></button></header>${sh==='list'?`<div class="lrows1">${B.slice(0,4).map(rowB).join('')}</div>`:sh==='spine'?`<div class="spns">${B.map(spineB).join('')}</div>`:`<div class="rail${sh==='big'?' bigr':''}">${B.map(b=>card(b,null)).join('')}</div>`}</section>`).join('')}
/* ---------- الأوامر ---------- */
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.sxi){if(t.id==='sxnm'){fxSet(t.value);document.querySelectorAll('.sxscr b').forEach(b=>b.textContent=fxShort(t.value));fxFit()}else if(t.id==='sxhn'){S.habit.n=t.value;save()}else sxOut()}else if(t.dataset.sxr&&TL_cur){SXS[TL_cur.k][t.dataset.sxr]=+t.value;$('#sxpat').innerHTML=patSvg(SXS[TL_cur.k])}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='sxsq'){e.preventDefault();e.target.blur();const f=tfFind(e.target.value)[0];if(f)tfOpen(f)}});
document.addEventListener('click',e=>{const t=e.target.closest('[data-sx]');if(!t||!curSec)return;const a=t.dataset.sx,v=t.dataset.v;
 if(a==='cat'){const c=v==='-1'?null:secCats(curSec)[+v];buzz();if(c&&secCat&&secCat.l===c.l&&t.dataset.top)return;secTabAll();sxCat(c);if(t.dataset.top)catTop();return}
 if(a==='q'){sxGo(v,v,null);return}
 if(!TL_cur)return;const st=SXS[TL_cur.k],D=(SX[TL_cur.k].tl[2]||{}).it;const tm=()=>{clearInterval(sxT);const on=!st.on;if(on){st.on=1;if(TL_cur.run)TL_cur.run(st)}else TL_cur.stop?TL_cur.stop(st):st.on=0;sxDraw();if(on&&TL_cur.k==='psych'){clearInterval(sxT);TL_cur.run(st)}};
 if(a==='go'){const x=D[+v];TL_cur.k==='novels'?sxGo(x[0],x[3],x[4]):sxGo(x[0],x[3],typeof x[4]==='string'?x[4]:null);return}
 if(a==='pick')st.i=+v;else if(a==='step')st.i=Math.max(0,Math.min(D.length-1,st.i+ +v));else if(a==='nx'){st.i=(st.i+1)%+v;st.w=0;st.o=0}else if(a==='open')st.o=1;else if(a==='w')st.w=+v;
 else if(a==='copy'||a==='cpout'){const x=a==='copy'?v:$('#sxout').textContent;(navigator.clipboard?navigator.clipboard.writeText(x):Promise.reject()).then(()=>toast('انتسخ ✓'),()=>toast('تعذّر النسخ'));return}
 else if(a==='irn'){st.k+=977;irabAyah(st,st.k)}
 else if(a==='tas'){st.n++;if(st.n%st.g===0&&navigator.vibrate)navigator.vibrate(60);else buzz()}else if(a==='goal'){st.g=+v;st.n=0}else if(a==='chk')st.c[+v]=st.c[+v]?0:1;
 else if(a==='zero'){clearInterval(sxT);SXS[TL_cur.k]=TL_cur.init()}else if(a==='tog'){tm();return}else if(a==='pm'){clearInterval(sxT);st.on=0;st.m=+v;st.left=st.m*60}else if(a==='lap'){st.l.push(st.a+Date.now()-st.t)}
 else if(a==='fm')st.k=v;else if(a==='pt'){st.h=st.h||[];st.h.push(v);st[v[0]]+=+v[1]}else if(a==='undo'){const x=(st.h||[]).pop();if(x)st[x[0]]-=+x[1]}
 else if(a==='ch')st.s=Math.max(0,Math.min(OPEN[st.i][1].split(' ').length,st.s+ +v));else if(a==='co'){st.i=+v;st.s=0}
 else if(a==='tn'){const k=+v,o=1-k,P=st.p;P[k]++;if(P[k]>=4&&P[k]-P[o]>=2){st.p=[0,0];st.g[k]++;if((st.g[k]>=6&&st.g[k]-st.g[o]>=2)||st.g[k]===7){st.g=[0,0];st.s[k]++;toast('مجموعة للاعب '+ar(k+1))}}}
 else if(a==='beat'){const n=Date.now();if(st.t.length&&n-st.t[st.t.length-1]>3000)st.t=[];st.t.push(n);if(st.t.length>12)st.t.shift()}
 else if(a==='an'){if(!st.on)return;if(+v===st.q.v)st.ok++;else toast('الجواب '+ar(st.q.v));st.q=qzNew()}
 else if(a==='un')st.u=v;else if(a==='pn')st.n=+v;else if(a==='pc')st.c++;
 else if(a==='rnd'||a==='wv'){let L=sxR;if(a==='wv'&&v){const re=new RegExp(v,'i');const f=L.filter(b=>re.test(norm(b.t+' '+(b.d||''))));if(f.length)L=f}if(!L.length)return;st.b=L[Math.floor(Math.random()*Math.min(L.length,80))].id}
 else if(a==='al'){st.l=st.l===v?'':v;sxDraw();if(!st.l){sxCat(null);return}const f=b=>AN(b.t).replace(/^(معجم|موسوعه|قاموس|كتاب)\s+/,'').replace(/^ال/,'').charAt(0)===st.l;secTabAll();secCat=null;sxCat({l:'حرف '+st.l,re:{test:()=>false},fn:f});catTop();return}
 else if(a==='hab'){const H=S.habit;if(H.d[v])delete H.d[v];else H.d[v]=1;save()}
 else if(a==='hw'){const c={l:t.dataset.l,re:{test:()=>false},done:1,busy:1},tk=stoken;secTabAll();secCat=null;sxCat(c);runJob({src:'hw',q:'',o:{cat:v}},1).then(L=>{if(tk!==stoken)return;const by=new Map(results.map(b=>[dkey(b),b]));L.forEach(b=>{const o=by.get(dkey(b))||b;if(o===b)results.push(b);cxAdd(o,c.l)})}).catch(()=>toast('تعذّر جلب الرف')).finally(()=>{c.busy=0;if(tk===stoken)drawResultsNow()});catTop();return}
 buzz();sxDraw()});
function explore(){
 const ch=(v,c,lab,attr)=>`<button class="chip ${c===v?'on':''}" data-${attr}="${esc(v)}">${lab}</button>`;
 const sec=curTitle&&!q?curSec:null,nf=(fLang!=='all')+(fSrc!=='all')+(fSort!=='rel');
 const head=sec?`<section class="sechero${SX[sec.k]?' w-'+SX[sec.k].w:''}" style="--cc:${sec.c}">${SCENE[sec.k]?`<div class="hsc" aria-hidden="true"><svg viewBox="0 0 200 140">${SCENE[sec.k]()}</svg></div>`:''}<div class="shtop"><button class="shback" data-act="secback" aria-label="رجوع"><i class="ph-bold ph-arrow-right"></i><span>رجوع</span></button><span class="shg">${sec.g==='عام'?'الأقسام':esc(sec.g)}</span></div><div class="shbody"><em><i class="ph-duotone ph-${sec.ic}"></i></em><div><h1>${esc(sec.t)}</h1><p>${esc(sec.d||'')}</p></div></div><div class="shmeta" id="secmeta"><span><i class="ph-fill ph-circle-notch"></i> جارٍ جمع الكتب من المصادر…</span></div></section>`
  :curTitle&&!q?`<div class="shtop plain"><button class="shback" data-act="${secFrom?'secback':'clrsec'}" aria-label="رجوع"><i class="ph-bold ph-arrow-right"></i><span>رجوع</span></button></div><header class="phd"><h1><span>${esc(curTitle)}</span></h1></header>`
  :`<header class="phd"><h1><em><i class="ph-fill ph-compass"></i></em><span>استكشف</span></h1><p>ابحث في كل المصادر المفتوحة مرة وحدة</p></header>`;
 return `${head}
 <div class="sbrow"><label class="sbar"><i class="ph-duotone ph-magnifying-glass"></i><input id="q" type="search" placeholder="${sec?'ابحث عن أي كتاب…':'عنوان، مؤلف، موضوع…'}" value="${esc(q)}" autocomplete="off" enterkeyhint="search"></label><button class="fbtn ${fOpen?'on':''}" data-act="ftog" aria-label="الفلاتر" aria-expanded="${fOpen}"><i class="ph-bold ph-sliders-horizontal"></i>${nf?`<b>${ar(nf)}</b>`:''}</button></div>
 <div class="fpanel ${fOpen?'on':''}"><div><div class="fsec"><span class="flab"><i class="ph-duotone ph-translate"></i> اللغة</span><div class="chips">${ch('all',fLang,'كل اللغات','fl')}${ch('ar',fLang,'العربية','fl')}${ch('en',fLang,'الإنجليزية','fl')}</div></div>
 <div class="fsec"><span class="flab"><i class="ph-duotone ph-stack"></i> المصدر</span><div class="chips">${ch('all',fSrc,'كل المصادر','fs')}${enabled().map(s=>ch(s.id,fSrc,esc(srcMeta(s).n),'fs')).join('')}</div></div>
 <div class="fsec sortc" style="${q||curTitle?'':'display:none'}"><span class="flab"><i class="ph-duotone ph-sort-ascending"></i> الترتيب</span><div class="chips">${ch('rel',fSort,'الأقرب للبحث','fso')}${ch('title',fSort,'العنوان','fso')}${ch('new',fSort,'الأحدث نشراً','fso')}${ch('old',fSort,'الأقدم','fso')}</div></div>
 <div id="fstat"></div></div></div>
 ${sec?`${SX[sec.k]?catsHTML(sec):''}${sxHTML(sec)}<div id="secfeat"></div><div class="stabs" id="stabs">${[['all','squares-four','الكل'],['pop','fire','الأكثر قراءة'],['new','sparkle','الأحدث'],...(sec.au?[]:[['auth','users-three','المؤلفون']])].map(([k,ic,t])=>`<button class="${secTab===k?'on':''}" data-stab="${k}"><i class="ph-${secTab===k?'fill':'duotone'} ph-${ic}"></i>${t}</button>`).join('')}</div><div id="secsh"></div>`:''}
 <div id="res">${q||curTitle?'':`${S.recent.length?`<p class="flab" style="margin:18px 0 0"><i class="ph-duotone ph-clock-counter-clockwise"></i> عمليات البحث الأخيرة</p><div class="shelf" style="margin-top:8px">${S.recent.map(r=>`<button class="chip" data-rq="${esc(r)}"><i class="ph ph-clock-counter-clockwise"></i>${esc(r)}</button>`).join('')}</div>`:''}
  <p class="flab" style="margin:20px 0 0"><i class="ph-duotone ph-sparkle"></i> اقتراحات</p><div class="shelf" style="margin-top:8px">${['المتنبي','ألف ليلة وليلة','ابن خلدون','الجاحظ','المعلقات','طه حسين','Shakespeare','Dostoevsky'].map(r=>`<button class="chip" data-rq="${r}">${r}</button>`).join('')}</div>${xHist()}${xCats()}`}</div>`;
}
function xHist(){const ids=[];for(const h of S.hist||[]){if(S.books[h.id]&&!ids.includes(h.id))ids.push(h.id);if(ids.length>=10)break}
 return ids.length?`<section class="xsec"><h2><span><i class="ph-duotone ph-clock-counter-clockwise" style="color:var(--gold)"></i> فتحتها مؤخراً</span></h2><div class="rail">${ids.map(id=>card(S.books[id])).join('')}</div></section>`:''}
function xCats(){return `<section class="xsec"><h2><span><i class="ph-duotone ph-squares-four" style="color:var(--gold)"></i> تصفّح الأقسام</span></h2><div class="xcats">${SECTIONS.map((c,i)=>`<button data-sec="${c.k}" style="--cc:${c.c};--i:${i}"><em><i class="ph-duotone ph-${c.ic}"></i></em><span>${c.t}</span></button>`).join('')}</div>${SECTIONS.length>10?`<button class="xmore" data-act="xall" data-lab="كل الأقسام (${ar(SECTIONS.length)})"><span>كل الأقسام (${ar(SECTIONS.length)})</span><i class="ph-bold ph-caret-down"></i></button>`:''}</section>`}
/* ===== رفع كتاب PDF من الجهاز ===== */
function pickPdf(){const inp=document.createElement('input');inp.type='file';inp.accept='application/pdf,.pdf';inp.multiple=true;inp.onchange=async()=>{const fs=[...(inp.files||[])];let last=null;for(const f of fs){const id=await addPdf(f,fs.length===1);if(id)last=id}if(fs.length>1&&last){toast(`انضافت ${ar(fs.length)} كتب لمكتبتك ✓`);libTab='dl';if(tab==='library')render()}};inp.click()}
async function addPdf(f,open){if(!/pdf/i.test(f.type||'')&&!/\.pdf$/i.test(f.name||'')){toast('«'+(f.name||'الملف')+'» مو ملف PDF');return null}
 try{const head=new Uint8Array(await f.slice(0,5).arrayBuffer());if(String.fromCharCode(...head)!=='%PDF-'){toast('الملف تالف أو مو PDF');return null}}catch(e){}
 const key=Date.now().toString(36)+Math.random().toString(36).slice(2,6),t=(f.name||'كتاب').replace(/\.pdf$/i,'').replace(/[_]+/g,' ').replace(/\s+/g,' ').trim().slice(0,120)||'كتاب';
 const b=mkB({src:'up',key,t,a:'',kind:'upload',up:1,d:'كتاب رفعته من جهازك',link:''});
 try{await IDB.set('pdf:'+b.id,f)}catch(e){toast('ما في مساحة كافية بالجهاز');return null}
 S.books[b.id]=b;S.dl[b.id]={kind:'pdf',at:Date.now(),size:f.size};ensureEntry(b);if(S.lib[b.id])S.lib[b.id].s='reading';save();
 if(open){toast('انضاف الكتاب لمكتبتك ✓');openPDF(b.id)}return b.id}
/* غلاف الكتاب المرفوع: صورة صغيرة من أول صفحة */
async function pdfCover(doc,b){try{const pg=await doc.getPage(1);const v=pg.getViewport({scale:1});const sc=160/v.width,vp=pg.getViewport({scale:sc});const c=document.createElement('canvas');c.width=Math.round(vp.width);c.height=Math.round(vp.height);await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;b.cover=c.toDataURL('image/jpeg',.62);c.width=c.height=0;S.books[b.id]=b;MEM[b.id]=b;save()}catch(e){}}
document.addEventListener('click',e=>{if(e.target.closest('[data-uppdf]'))pickPdf()});
/* بدون نت: نبلّغ مرة وحدة ونوجّه للمحمّل */
addEventListener('offline',()=>toast('انقطع النت — تگدر تقرأ الكتب والسور المحمّلة بجهازك'));addEventListener('online',()=>toast('رجع النت ✓'));
/* ===================== دفتر المصادر: عدة كتب تصير مصادر لعمل واحد، بنفس فكرة نوت بوك =====================
   S.sb = [{id,t,u,src:[معرّفات الكتب],off:{معرّف:1},out:[{id,k,t,at}],g:{id,m:{معرّف:{n,st}}}}]. نصوص النتائج بـIDB: sb:{id}
   نص الكتب من askBookText (محفوظ بالجهاز)، والوسم [2.14] = الكتاب الثاني، صفحة أو مقطع ١٤ */
const SBK={sum:['ملخص جامع','article','الأفكار من كل المصادر'],guide:['دليل دراسة','graduation-cap','مفاهيم وخطة قراءة ونقاش'],cmp:['مقارنة','scales','الاتفاق والاختلاف'],quiz:['اختبار','exam','عشرة أسئلة بخيارات'],cards:['بطاقات مراجعة','cards','تقلبها وتحفظ']};
let sbId='',sbOut='',sbPick=null,sbTx={},sbRun=null,sbD=null,sbCard=0;const sbSel=new Set();
const sbAll=()=>{if(!Array.isArray(S.sb))S.sb=[];return S.sb},sbCur=()=>sbAll().find(x=>x.id===sbId),sbOn=n=>n.src.filter(i=>!n.off[i]&&S.books[i]);
const sbN=n=>n===0?'بدون مصادر':n===1?'مصدر واحد':n===2?'مصدران':n<11?ar(n)+' مصادر':ar(n)+' مصدر';
const sbBk=n=>n===1?'كتاب واحد':n===2?'كتابين':n<11?ar(n)+' كتب':ar(n)+' كتاب';
function sbNew(t){const n={id:'s'+Date.now().toString(36),t:t||'',u:Date.now(),src:[],off:{},out:[]};sbAll().push(n);save();return n}
function sbAdd(n,ids){let c=0;ids.forEach(i=>{const b=getB(i);if(!b||n.src.includes(i))return;remember(b);n.src.push(i);c++});if(!n.t&&n.src.length)n.t=n.src.length===1?S.books[n.src[0]].t.slice(0,50):'دفتر '+S.books[n.src[0]].t.slice(0,34);n.u=Date.now();save();return c}
let sbDP=null;/* نسخة وحدة بالذاكرة لكل دفتر: القراءات المتزامنة تشترك بنفس الطلب حتى ما تضيع نتيجة */
const sbData=()=>{const id=sbId;if(sbD&&sbD.id===id)return Promise.resolve(sbD);if(sbDP&&sbDP.id===id)return sbDP.p;const p=IDB.get('sb:'+id).catch(()=>null).then(d=>{const D={id,o:(d&&d.o)||{},chat:(d&&d.chat)||[]};if(sbId===id)sbD=D;if(sbDP&&sbDP.p===p)sbDP=null;return D});sbDP={id,p};return p};
const sbSave=(D=sbD)=>D&&IDB.set('sb:'+D.id,{o:D.o,chat:D.chat.slice(-30)}).catch(()=>{});
/* ---------- اختيار الكتب من أي مكان بالتطبيق: الضغط على الكتاب يحدده بدل ما يفتحه ---------- */
function sbPickOn(to){sbPick={to:to||''};sbSel.clear();document.body.classList.add('sbpk');sbBar();closeSheet();if(!['library','explore','home'].includes(tab)||tab==='srcbook')go(Object.keys(S.books||{}).length>2?'library':'explore')}
function sbPickOff(){sbPick=null;sbSel.clear();document.body.classList.remove('sbpk');const b=$('#sbbar');if(b)b.remove();const st=$('#sbpks');if(st)st.textContent=''}
function sbBar(){let b=$('#sbbar');if(!b){b=document.createElement('div');b.id='sbbar';b.setAttribute('role','region');b.setAttribute('aria-label','اختيار المصادر');$('#app').appendChild(b)}const n=sbSel.size,to=sbAll().find(x=>x.id===(sbPick||{}).to);
 b.innerHTML=`<button class="sbx" data-sbpx="1" aria-label="إلغاء الاختيار"><i class="ph-bold ph-x"></i></button><span class="sbst">${[...sbSel].slice(-4).map(i=>getB(i)?`<i>${cover(getB(i))}</i>`:'').join('')}</span><b>${n?sbBk(n):'اضغط على الكتب اللي تريدها'}</b><button class="sbgo" data-sbok="1" ${n?'':'disabled'}>${to?'أضف للدفتر':'إضافة كمصادر'}</button>`;
 let st=$('#sbpks');if(!st){st=document.createElement('style');st.id='sbpks';document.head.appendChild(st)}const E=[...sbSel].map(i=>`[data-open="${CSS.escape(i)}"]`);st.textContent=E.length?`body.sbpk #view :is(${E.join(',')}){outline-color:var(--gold)!important;background:color-mix(in srgb,var(--gold) 12%,transparent)}body.sbpk #view :is(${E.join(',')})::after{background:var(--gold);color:#241500;border-color:transparent;content:"✓"}`:''}
document.addEventListener('click',e=>{if(!sbPick)return;const t=e.target.closest('#view [data-open]');if(!t)return;e.stopImmediatePropagation();e.preventDefault();buzz();const i=t.dataset.open;if(sbSel.has(i))sbSel.delete(i);else sbSel.add(i);sbBar()},true);
function sbChoose(ids){const L=[...sbAll()].sort((a,b)=>b.u-a.u);if(!L.length){const n=sbNew();sbAdd(n,ids);sbGo(n.id);return}
 sheetOn(`<h3 class="sbsh">${ids.length>1?'أضف '+sbBk(ids.length):'أضف كمصدر'}</h3><button class="sbrow" data-sbput="new"><i class="ph-bold ph-plus"></i><span><b>دفتر جديد</b></span></button>${L.map(n=>`<button class="sbrow" data-sbput="${n.id}"><i class="ph-duotone ph-notebook"></i><span><b>${esc(n.t||'دفتر')}</b><small>${sbN(n.src.length)}</small></span>${ids.every(i=>n.src.includes(i))?'<em>مضاف</em>':''}</button>`).join('')}`);$('#sheet')._sb=ids}
function sbGo(id){closeSheet();sbId=id;sbOut='';sbD=null;if(tab==='srcbook'){render();$('#view').scrollTop=0}else go('srcbook')}
/* ---------- الصفحات ---------- */
const sbFan=(n,k)=>`<span class="sbfan" aria-hidden="true">${n.src.filter(i=>S.books[i]).slice(0,k||5).map((i,x,A)=>`<i style="--r:${((x-(A.length-1)/2)*7).toFixed(1)}deg;--x:${((x-(A.length-1)/2)*(k>4?44:26)).toFixed(0)}%">${cover(S.books[i])}</i>`).join('')}</span>`;
function srcbook(){const n=sbCur();if(n)return sbOut?sbOutP(n):sbPage(n);sbId='';const L=[...sbAll()].sort((a,b)=>b.u-a.u);
 return mgTop('مكتبتي','data-tab="library"')+`<header class="sbhd"><h1>دفتر المصادر</h1><p>اجمع عدة كتب بدفتر واحد، واطلب منها ملخص ومقارنة واختبار، أو اسألها كلها سوية. كل جواب وياه موضعه بالكتاب.</p></header>
 <button class="btn full sbnew" data-sbpick="1"><i class="ph-bold ph-books"></i> اختر كتب لدفتر جديد</button>
 ${L.length?`<div class="sbgrid">${L.map(n=>`<button class="sbcard" data-sbopen="${n.id}">${sbFan(n,3)}<b>${esc(n.t||'دفتر')}</b><small>${sbN(n.src.length)}</small></button>`).join('')}</div>`:`<ol class="sbhow"><li><b>حدد الكتب</b><span>من مكتبتك أو من نتائج البحث</span></li><li><b>اطلب</b><span>ملخص، مقارنة، دليل دراسة، اختبار، أو سؤال</span></li><li><b>تحقق</b><span>اضغط رقم الموضع ويفتح الكتاب عليه</span></li></ol>`}`}
const sbStat=i=>{const x=sbTx[i];if(!x)return ['','يتجهز'];if(x.st)return ['w',x.st];if(x.scanned)return ['no',GC?'صور بدون نص، ينرسل لنوت بوك فقط':'صور بدون نص، ما ينقرا هنا'];const tn=t=>t?({tr:'تراث',ia:'أرشيف الإنترنت',wiki:'ويكي مصدر',hw:'هنداوي',aco:'المجموعات العربية',af:'الفكر'})[t.src]||'مصدر ثاني':'';if(x.none)return ['no',x.alt?'صور بدون نص، ينرسل لنوت بوك من '+tn(x.alt):'مصدره يعرضه بقارئه فقط، وما لگينا نسخة مفتوحة منه'];return ['ok','جاهز، '+ar(x.n)+' '+(x.seg?'مقطع':'صفحة')+(x.tw?'، نصه من '+tn(x.tw):'')]};
const sbSrcRow=(n,i)=>{const b=S.books[i],s=sbStat(i),g=n.g&&n.g.m&&n.g.m[i];return `<div class="sbsrc ${n.off[i]?'off':''}" data-sbs="${esc(i)}"><button class="sbck" role="switch" aria-checked="${!n.off[i]}" data-sbtg="${esc(i)}" aria-label="استخدم ${esc(b.t)}"><i class="ph-bold ph-check"></i></button><button class="sbbk" data-open="${esc(i)}">${cover(b)}<span><b>${esc(b.t)}</b><small class="${s[0]}">${esc(s[1])}</small>${gUp[i]?`<small class="g"><span class="spin">◌</span> ${esc(gUp[i])}</small>`:g?`<small class="g ${g.st==='ACTIVE'?'ok':g.st==='FAILED'?'no':''}">${g.st==='ACTIVE'?'موجود بنوت بوك':g.st==='FAILED'?'ما وصل لنوت بوك'+(g.er?': '+esc(g.er):''):'نوت بوك يعالجه'}</small>`:''}</span></button><button class="sbrm" data-sbrm="${esc(i)}" aria-label="شيل ${esc(b.t)}"><i class="ph-bold ph-x"></i></button></div>`};
function sbPage(n){setTimeout(()=>sbPrep(n),30);const on=sbOn(n).length;
 return mgTop('دفتر المصادر','data-sbback="1"')+`<header class="sbtop">${sbFan(n,5)}<input id="sbt" value="${esc(n.t)}" maxlength="70" placeholder="اسم الدفتر" aria-label="اسم الدفتر" enterkeyhint="done"></header>
 <section id="sbg">${sbGP(n)}</section>
 <form class="sbask" data-sbask="1"><textarea id="sbq" rows="1" placeholder="اسأل كل المصادر سوية" aria-label="سؤالك" enterkeyhint="send"></textarea><button aria-label="اسأل"><i class="ph-fill ph-paper-plane-tilt"></i></button></form>
 <div id="sbchat"></div>
 <section><h2>اطلب من المصادر</h2><div class="sbacts">${Object.entries(SBK).map(([k,v])=>`<button data-sbk="${k}" ${k==='cmp'&&on<2?'disabled':''}><i class="ph-duotone ph-${v[1]}"></i><span><b>${v[0]}</b><small>${k==='cmp'&&on<2?'تحتاج كتابين أو أكثر':v[2]}</small></span></button>`).join('')}</div></section>
 ${n.out.length||sbQ.some(j=>j.nb===n.id)?`<section><h2>نتائجك</h2>${sbQ.filter(j=>j.nb===n.id&&j.k!=='ask').map(j=>`<div class="sbres run"><button data-sbo="${j.id}">${sbRing(j.pc||0)}<span><b>${SBK[j.k][0]}</b><small>${esc(sbStatOf(j).st)}</small></span></button></div>`).join('')}${[...n.out].reverse().map(o=>`<div class="sbres"><button data-sbo="${o.id}"><i class="ph-duotone ph-${SBK[o.k][1]}"></i><span><b>${esc(o.t)}</b><small>${ago(o.at)}</small></span></button><button class="sbrm" data-sbod="${o.id}" aria-label="حذف ${esc(o.t)}"><i class="ph-bold ph-trash"></i></button></div>`).join('')}</section>`:''}
 <section><h2>المصادر <small>${ar(on)} من ${ar(n.src.length)} مستخدم</small></h2><div id="sbsl">${n.src.filter(i=>S.books[i]).map(i=>sbSrcRow(n,i)).join('')||'<p class="mut">الدفتر فارغ.</p>'}</div><button class="sbmore" data-sbpick="${n.id}" ><i class="ph-bold ph-plus"></i> أضف كتب</button></section>
 <section class="sbkeyb"><button class="sbdel" data-sbdel="${n.id}">حذف الدفتر</button></section>`}
/* ---------- نص المصادر ---------- */
let sbPr=0;async function sbPrep(n){const my=++sbPr;sbData().then(sbChat);gnbCfg().then(()=>{const g=$('#sbg');if(g&&sbId===n.id)g.innerHTML=sbGP(n);gCheck(n)});const W=n.src.filter(i=>!n.off[i]&&S.books[i]&&!(sbTx[i]&&!sbTx[i].st));await Promise.all(Array.from({length:4},async()=>{while(W.length){if(my!==sbPr||sbId!==n.id)return;await sbText(W.shift())}}))}
const sbPaint=i=>{const n=sbCur(),e=document.querySelector(`[data-sbs="${CSS.escape(i)}"]`);if(n&&e)e.outerHTML=sbSrcRow(n,i)};
const sbJobs={};function sbText(i){return sbJobs[i]=sbJobs[i]||(async()=>{let r;const no=await IDB.get('askno2:'+i).catch(()=>null);if(no&&Date.now()-no.at<(no.none?2:14)*864e5&&!no.net){sbTx[i]=no.none?{none:1,alt:no.alt}:{scanned:1,z:no.z,alt:no.alt};sbPaint(i);delete sbJobs[i];return no.none?{none:true,alt:no.alt}:{scanned:true,alt:no.alt}}sbTx[i]={st:'يقرأ الكتاب'};sbPaint(i);try{r=await askBookText(S.books[i],t=>{sbTx[i]={st:t.replace('…','')};sbPaint(i)})}catch(e){r={none:true,er:1}}if(r&&r.chunks&&r.chunks.length)sbTx[i]={n:r.chunks.length,seg:!!r.chunks[0].seg,tw:r.tw};else{const z=r&&r.scanned?(pdfZ.get((S.books[i]||{}).link)||0):0,alt=r&&r.alt||null;sbTx[i]=r&&r.scanned?{scanned:1,z,alt}:{none:1,alt};if(r&&!r.er&&navigator.onLine!==false)IDB.set('askno2:'+i,{at:Date.now(),z,alt,none:!r.scanned}).catch(()=>{})}sbPaint(i);delete sbJobs[i];return r})()}
/* نقسم مساحة النص بالتساوي على الكتب. إذا الكتاب أطول من حصته: للسؤال أقرب المقاطع، وللملخص مقاطع موزعة من أوله لآخره */
const sbBooks=n=>n.src.map(i=>S.books[i]?`${S.books[i].t}${S.books[i].a?'، '+S.books[i].a:''}`:'-');
async function sbTexts(n,on){const ids=sbOn(n),R={},W=[...ids];let d=0;on&&on(0,ids.length);await Promise.all(Array.from({length:4},async()=>{while(W.length){const i=W.shift();let r=null;try{r=await sbText(i)}catch(e){}if(r&&r.chunks&&r.chunks.length)R[i]=r.chunks;on&&on(++d,ids.length)}}));return {L:ids.filter(i=>R[i]).map(i=>({i,c:R[i]})),skip:ids.filter(i=>!R[i])}}
/* كل النص بدون استثناء، مقسّم أجزاء بحجم يقراه المساعد كامل */
const SBU=225000,sbHash=t=>{let a=2166136261,b=5381;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b,33)^c}return (a>>>0).toString(36)+(b>>>0).toString(36)};
function sbUnits(L){const U=[];let u=null,len=0,tot=0,pg=0;L.forEach(({i,c})=>{pg+=c.length;c.forEach(y=>{for(let o=0;o<y.t.length;o+=3900){const t=y.t.slice(o,o+3900);if(!u||len+t.length>SBU){u={b:[],x:[]};U.push(u);len=0}let k=u.b.indexOf(i);if(k<0)k=u.b.push(i)-1;u.x.push([k+1,y.p,t]);len+=t.length+12;tot+=t.length}})});const max=Math.max(1500,Math.min(13000,Math.floor(225000/U.length)));U.forEach(v=>v.key='sbn:'+max+':'+sbHash(v.b.join('|')+v.x.map(z=>z[0]+'.'+z[1]+':'+z[2].length+z[2].slice(0,12)).join('|')));return {U,tot,pg,max}}
/* وسوم الملاحظات برقم الكتاب داخل الجزء، فنحولها لرقمه بهذا الدفتر */
const sbTag=(t,b,src)=>t.replace(/\[((?:\d{1,3}\.\d{1,5}[،,;\s]*)+)\]/g,(m,a)=>{const R=a.split(/[،,;\s]+/).filter(Boolean).map(r=>{const [k,p]=r.split('.'),z=src.indexOf(b[k-1]);return z<0?'':(z+1)+'.'+p}).filter(Boolean);return R.length?'['+R.join('، ')+']':''});
/* السؤال: ندوّر بكل نص الكتب وناخذ أقرب المقاطع، وإذا أكو ملاحظات قراءة كاملة نضيفها */
async function sbCtx(n,kind,q){const {L}=await sbTexts(n);if(!L.length)return null;const G=sbUnits(L);let left=215000,notes='';if(G.tot>left){const N=await Promise.all(G.U.map(u=>IDB.get(u.key).catch(()=>null)));if(N.every(Boolean)){notes=N.map((t,i)=>sbTag(t,G.U[i].b,n.src)).join('\n').slice(0,110000);left=130000}}
 const B=L.map(x=>({...x,k:n.src.indexOf(x.i)+1})),ctx=[],T=q?askTerms(q):[],ln=c=>c.reduce((s,x)=>s+x.t.length,0);B.sort((a,b)=>ln(a.c)-ln(b.c));
 B.forEach((x,z)=>{const share=left/(B.length-z),len=ln(x.c);let pick=x.c;if(len>share){const avg=len/x.c.length,m=Math.max(3,Math.floor(share/avg));let idx=[];if(T.length)idx=x.c.map((y,j)=>[askScore(askN(y.t),T),j]).filter(y=>y[0]>0).sort((a,b)=>b[0]-a[0]).slice(0,Math.ceil(m*.8)).map(y=>y[1]);const set=new Set(idx),st=x.c.length/Math.max(1,m-set.size);for(let j=0;j<x.c.length&&set.size<m;j+=st)set.add(Math.floor(j));pick=[...set].sort((a,b)=>a-b).map(j=>x.c[j])}
  let u=0;pick.forEach(y=>{const t=y.t.slice(0,4000);if(u+t.length>share*1.05)return;ctx.push({r:x.k+'.'+y.p,t});u+=t.length});left-=u});
 return {ctx,notes,all:G.tot<=215000,books:sbBooks(n)}}
async function sbCall(body,onT){const r=await fetch('/api/sb',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});if(!r.ok||/json/.test(r.headers.get('content-type')||'')){const j=await r.json().catch(()=>({}));if(!r.ok||j.error){const e=new Error(j.message||'تعذّر الاتصال، جرّب مرة ثانية.');e.code=j.error;e.wait=j.wait;throw e}return j}
 const rd=r.body.getReader(),dc=new TextDecoder();let t='';for(;;){const {done,value}=await rd.read();if(done)break;t+=dc.decode(value,{stream:true});onT&&onT(t)}if(!t.trim())throw new Error('وصل الجواب فارغ، جرّب مرة ثانية.');return {text:t}}
/* الوسوم [2.14] تصير أزرار، والوسم اللي ما يقابل كتاب موجود ينشال */
const sbRef=(n,r)=>{const m=String(r||'').match(/^\[?(\d{1,3})\.(\d{1,5})\]?$/);if(!m)return '';const i=n.src[+m[1]-1];return i&&S.books[i]?`<button class="sbref" data-sbj="${esc(i)}" data-p="${+m[2]}" aria-label="افتح ${esc(S.books[i].t)}">${ar(+m[1])}<i>${ary(+m[2])}</i></button>`:''};
const sbFmt=(n,t)=>{const L=esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\*/g,'').split('\n');let h='',ul=0;const cl=()=>{if(ul){h+='</ul>';ul=0}};L.forEach(l=>{l=l.trim();if(!l){cl();return}let m;if(m=l.match(/^#{1,5}\s*(.+)/)){cl();h+=`<h3>${m[1]}</h3>`}else if(m=l.match(/^(?:[-•]|\d+[.)])\s+(.+)/)){if(!ul){h+='<ul>';ul=1}h+=`<li>${m[1]}</li>`}else{cl();h+=`<p>${l}</p>`}});cl();return h.replace(/\[((?:\d{1,3}\.\d{1,5}[،,;\s]*)+)\]/g,(m,a)=>a.split(/[،,;\s]+/).filter(Boolean).map(r=>sbRef(n,r)).join(''))};
async function sbJump(i,p){const c=await IDB.get('askbk:'+i).catch(()=>null),x=c&&c.chunks&&c.chunks.find(y=>y.p===p);let b=S.books[i];if(!b)return;if(c&&c.tw){const w=(c.tws||[])[x&&x.v||0]||c.tw;MEM[w.id]=w;remember(w);i=w.id}ASKJ={id:i,snip:x?x.t.slice(0,120):'',p,seg:!!(x&&x.seg)};openReader(i)}
const sbCov=(c,o)=>o&&o.full?`<p class="sbcov"><i class="ph-duotone ph-check-circle"></i> قرأ النص كامل ١٠٠٪${o.pg?'، '+ar(o.pg)+' '+(o.pg>10?'صفحة ومقطع':'صفحات ومقاطع'):''}.${o.skip&&o.skip.length?` ما انقرا لأنه صور بدون نص: ${o.skip.map(i=>esc((S.books[i]||{t:'كتاب'}).t.slice(0,40))).join('، ')}.`:''}</p>`:c==='ask'?'<p class="sbcov"><i class="ph-duotone ph-info"></i> دوّر بكل نص الكتب، وجاوب من أقرب المقاطع لسؤالك.</p>':c<96?`<p class="sbcov"><i class="ph-duotone ph-info"></i> هذي النتيجة قديمة وقرأت ${ar(c)}٪ من النص.</p>${o?`<button class="btn alt full" data-sbk="${o.k}"><i class="ph-bold ph-arrows-clockwise"></i> أعدها بقراءة كاملة</button>`:''}`:'';
/* ---------- العمليات بالخلفية: طابور واحد، كل جزء ينقرا ينحفظ، فإذا انسد التطبيق يكمل من وين وصل ---------- */
const sbQ=[];let sbDone=null,sbTk=0,sbHide='';const sbJob=id=>sbQ.find(j=>j.id===id),sbNB=id=>sbAll().find(x=>x.id===id);
let sbWake=[];const sbZz=ms=>new Promise(r=>{const h=setTimeout(r,ms);sbWake.push(()=>{clearTimeout(h);r()})});['visibilitychange','online'].forEach(v=>(v==='online'?window:document).addEventListener(v,()=>{if(document.visibilityState==='visible'&&navigator.onLine!==false){const w=sbWake;sbWake=[];w.forEach(f=>f())}}));
/* إعادة المحاولة: ضغط الخادم أو انقطاع النت ما يضيّع اللي انقرا */
async function sbTry(J,f){for(let k=0;;k++){if(J.x)throw new Error('off');try{return await f()}catch(e){if(J.x)throw e;if(e.code==='login'||e.code==='origin'||e.code==='no_text'||k>8||(e.code==='short'&&k>1))throw e;const net=!e.code;if(!net&&!e.wait&&k>2)throw e;const ms=net?4000+k*3000:Math.min(65000,12000+k*14000);J.wt=Date.now()+ms;sbShow();await sbZz(ms);J.wt=0}}}
function sbStatOf(J){const now=Date.now(),av=S.sbAv||{u:30,w:22},U=J.tot||0,P=2;let pct,left;
 if(J.ph==='q')return {pct:0,left:0,st:'بالدور، يبدي بعد اللي قبله'};
 if(J.ph==='read'){pct=J.rn?8*J.rd/J.rn:0;left=0;return {pct,left,st:J.rn>1?`يفتح الكتب ${ar(J.rd)} من ${ar(J.rn)}`:'يفتح الكتاب'}}
 const w=J.dir?70:18,un=92-w,el=J.ph==='map'?Math.min(.92,J.act.reduce((s,t)=>s+Math.min(.92,(now-t)/1000/av.u),0)/Math.max(1,U)):0;
 if(J.ph==='map'){const part=Math.min(1,(J.dn/U)+Math.max(0,el));pct=8+un*part;left=(U-J.dn)*av.u/Math.min(P,U)-J.act.reduce((s,t)=>s+Math.min(av.u*.95,(now-t)/1000),0)/Math.max(1,J.act.length)+av.w;return {pct,left:Math.max(left,av.w),st:`يقرأ الجزء ${ar(Math.min(U,J.dn+1))} من ${ar(U)}`}}
 const ew=J.dir?av.u:av.w,t=(now-J.tw)/1000;pct=(100-w)+w*Math.min(.96,t/ew);return {pct,left:Math.max(3,ew-t),st:'يكتب '+(J.k==='ask'?'الجواب':SBK[J.k][0])}}
const sbTm=x=>{x=Math.max(1,Math.round(x));return x<60?ar(x)+' ثانية':ar(Math.floor(x/60))+':'+ar(String(x%60).padStart(2,'0'))+' دقيقة'};
const sbLeft=(J,x)=>J.err?'توقف':J.wt>Date.now()?`الخادم مشغول، يكمل بعد ${sbTm((J.wt-Date.now())/1000)}`:x.left?`باقي ${sbTm(x.left)} تقريباً`:'';
const sbRing=(p,c='')=>`<svg class="sbring ${c}" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19"/><circle class="v" cx="22" cy="22" r="19" pathLength="100" stroke-dasharray="${Math.max(0,p).toFixed(1)} 100"/></svg>`;
/* العداد: داخل صفحة العملية، وبسطرها بالدفتر، وكبسولة صغيرة ببقية الصفحات */
function sbShow(){const J=sbQ[0],mine=J&&tab==='srcbook'&&sbOut===J.id,e=$('#sbbody');
 sbQ.forEach(j=>{const x=sbStatOf(j);j.pc=Math.max(j.pc||0,j.ph==='q'?0:x.pct);const row=document.querySelector(`[data-sbo="${j.id}"]`);if(row&&tab==='srcbook'&&!sbOut){const a=row.querySelector('.v'),t=row.querySelector('small');if(a)a.setAttribute('stroke-dasharray',j.pc.toFixed(1)+' 100');if(t)t.textContent=j.err||[x.st,sbLeft(j,x)].filter(Boolean).join('، ')}
  if(e&&tab==='srcbook'&&sbOut===j.id){const n=sbNB(j.nb);let b=e.querySelector('.sbprog');if(!b){e.innerHTML='<div class="sbprog"></div><div class="sbpre"></div>';b=e.firstChild}if(j.err)b.innerHTML=`<p class="sbpst">${esc(j.err)}</p><button class="btn ink" data-sbgo2="${j.id}">كمّل من وين وصل</button><button class="sbmore" data-sbstop="${j.id}">إلغاء</button>`;else{if(!b.querySelector('.sbbig'))b.innerHTML=`<div class="sbbig" role="progressbar" aria-valuemin="0" aria-valuemax="100">${sbRing(j.pc,'big')}<b></b></div><p class="sbpst"></p><p class="sbplf"></p><p class="mut">تكدر تتصفح وتقرأ، والنتيجة تنحفظ بالدفتر وحدها.</p><button class="sbmore" data-sbstop="${j.id}">إلغاء</button>`;b.querySelector('.v').setAttribute('stroke-dasharray',j.pc.toFixed(1)+' 100');b.querySelector('.sbbig').setAttribute('aria-valuenow',Math.round(j.pc));b.querySelector('.sbbig b').textContent=ar(Math.round(j.pc))+'٪';b.querySelector('.sbpst').textContent=x.st;b.querySelector('.sbplf').textContent=sbLeft(j,x)}if(j.t&&n&&!j.err&&j.tp!==j.t.length){j.tp=j.t.length;e.lastChild.innerHTML=`<article class="sbart">${sbFmt({...n,src:j.src},j.t)}</article>`}}});
 let p=$('#sbpill');const D=sbDone,vis=(J&&!mine&&sbHide!==J.id)||(!J&&D&&!(tab==='srcbook'&&sbOut===D.id));if(!vis){if(p)p.remove();if(!J&&D&&tab==='srcbook'&&sbOut===D.id)sbDone=null}
 else{if(!p){p=document.createElement('div');p.id='sbpill';$('#app').appendChild(p)}const id=J?J.id:D.id,x=J?sbStatOf(J):null,k=(J||D).k,t1=J?(k==='ask'?'سؤالك':SBK[k][0]):(k==='ask'?'وصل جواب سؤالك':SBK[k][0]+' جاهز'),t2=J?(J.err?'توقف، اضغط حتى يكمل':sbLeft(J,x)||x.st)+(sbQ.length>1?`، وبعده ${ar(sbQ.length-1)}`:''):'اضغط حتى تفتحه',key=id+(J?'r':'d');if(p.dataset.k!==key){p.dataset.k=key;p.innerHTML=`<button class="sbpo" data-sbpo="${id}">${J?`<span class="sbpr">${sbRing(J.pc)}<i></i></span>`:'<span class="sbpr ok"><i class="ph-bold ph-check"></i></span>'}<span><b></b><small></small></span></button><button class="sbpx2" data-sbph="${id}" aria-label="إخفاء"><i class="ph-bold ph-x"></i></button>`}p.querySelector('b').textContent=t1;p.querySelector('small').textContent=t2;if(J){p.querySelector('.v').setAttribute('stroke-dasharray',J.pc.toFixed(1)+' 100');p.querySelector('.sbpr i').textContent=ar(Math.round(J.pc))}}
 if((sbQ.length||sbDone)&&!sbTk)sbTk=setInterval(()=>{if(!sbQ.length&&!sbDone){clearInterval(sbTk);sbTk=0}if(document.visibilityState==='visible')sbShow()},1000)}
async function sbMake(k){const n=sbCur();if(!n)return;await gnbCfg();if(gNeed(n.id,k))return;if(!sbOn(n).length){toast('شغّل مصدر واحد على الأقل');return}const had=sbQ.find(j=>j.nb===n.id&&j.k===k);if(had){sbOut=had.id;render();$('#view').scrollTop=0;sbShow();return}
 const J={id:'o'+Date.now().toString(36),k,nb:n.id,src:[...n.src],off:{...n.off},at:Date.now()};(n.jobs=n.jobs||[]).push({...J});save();sbOut=J.id;sbCard=0;sbHide='';sbPush(J);render();$('#view').scrollTop=0;sbShow()}
function sbPush(J){Object.assign(J,{ph:'q',dn:0,tot:0,act:[],pc:0,wt:0,rd:0,rn:0,err:''});sbQ.push(J);if(sbQ.length===1)sbPump()}
let sbPu=false;async function sbPump(){if(sbPu)return;sbPu=true;while(sbQ.length&&!sbQ[0].err){const J=sbQ[0];try{await sbWork(J);sbDrop(J);sbDone={id:J.id,k:J.k,nb:J.nb};if(tab==='srcbook'&&sbId===J.nb&&(sbOut===J.id||!sbOut)){const y=$('#view').scrollTop;render();if(!sbOut)$('#view').scrollTop=y}}catch(e){if(J.x){sbDrop(J);continue}J.err=String(e.message||e);J.act=[];console.warn(e)}sbShow()}sbPu=false;sbShow()}
function sbDrop(J){const i=sbQ.indexOf(J);if(i>=0)sbQ.splice(i,1);const n=sbNB(J.nb);if(n&&n.jobs){n.jobs=n.jobs.filter(x=>x.id!==J.id);if(!n.jobs.length)delete n.jobs;save()}}
function sbStop(id){const J=sbJob(id);if(!J)return;J.x=1;const w=sbWake;sbWake=[];w.forEach(f=>f());sbDrop(J);sbPump();if(sbOut===id){sbOut='';render()}sbShow()}
async function sbWork(J){const n0=sbNB(J.nb);if(!n0){J.x=1;throw new Error('off')}const n={...n0,src:J.src,off:J.off||{}};J.ph='read';sbShow();
 const {L,skip}=await sbTexts(n,(d,t)=>{J.rd=d;J.rn=t;sbShow()});if(J.x)throw new Error('off');if(!L.length)throw new Error('ولا كتاب من المختارة بيه نص ينقرا. ضيف كتاب نصي'+(GC?'، أو أرسلها لنوت بوك.':'.'));
 const G=sbUnits(L),av=S.sbAv=S.sbAv||{u:30,w:22},body={kind:J.k,books:sbBooks(n)};
 if(G.U.length===1){J.dir=1;body.ctx=G.U[0].x.map(([k,p,t])=>({r:(n.src.indexOf(G.U[0].b[k-1])+1)+'.'+p,t}))}
 else{J.ph='map';J.tot=G.U.length;const N=await Promise.all(G.U.map(u=>IDB.get(u.key).catch(()=>null))),W=G.U.map((u,i)=>i).filter(i=>!N[i]);J.dn=G.U.length-W.length;sbShow();let bad=null;
  await Promise.all(Array.from({length:2},async()=>{while(W.length&&!bad&&!J.x){const i=W.shift(),u=G.U[i];let t0=Date.now();J.act.push(t0);try{const t=await sbTry(J,async()=>{const z=J.act.indexOf(t0);t0=Date.now();if(z>=0)J.act[z]=t0;else J.act.push(t0);const r=await sbCall({kind:'notes',max:G.max,books:u.b.map(b=>S.books[b]?S.books[b].t:'-'),ctx:u.x.map(([k,p,t])=>({r:k+'.'+p,t}))});if(r.text.trim().length<120)throw Object.assign(new Error('جواب ناقص'),{code:'short',wait:1});return r.text});N[i]=t.slice(0,Math.ceil(G.max*1.6));await IDB.set(u.key,N[i]).catch(()=>{});J.dn++;av.u=Math.round((av.u*2+(Date.now()-t0)/1000)/3)}catch(e){bad=bad||e}J.act=J.act.filter(x=>x!==t0);sbShow()}}));
  if(J.x)throw new Error('off');if(bad)throw bad;body.notes=N.map((t,i)=>sbTag(t,G.U[i].b,n.src)).join('\n\n').slice(0,255000)}
 J.ph='write';J.tw=Date.now();sbShow();const r=await sbTry(J,()=>{J.tw=Date.now();J.t='';J.tp=0;return sbCall(body,t=>{J.t=t})});if(J.x)throw new Error('off');if(!J.dir)av.w=Math.round((av.w*2+(Date.now()-J.tw)/1000)/3);
 const o={k:J.k,cov:100,full:1,pg:G.pg,skip,src:J.src,...(r.items?{items:r.items.slice(0,20)}:{t:r.text})},m=sbNB(J.nb);if(!m)return;
 let D=sbD&&sbD.id===J.nb?sbD:await IDB.get('sb:'+J.nb).catch(()=>null);D=D&&D.o?D:{o:{},chat:[]};D.id=J.nb;D.chat=D.chat||[];D.o[J.id]=o;if(sbD&&sbD.id===J.nb&&sbD!==D)sbD.o[J.id]=o;await sbSave(sbD&&sbD.id===J.nb?sbD:D);m.out.push({id:J.id,k:J.k,t:SBK[J.k][0],at:Date.now()});m.u=Date.now();save()}
/* اللي ما كمل قبل ما ينسد التطبيق يكمل وحده */
setTimeout(async()=>{const L=sbAll().flatMap(n=>(n.jobs||[]).map(j=>({...j,nb:n.id}))).filter(j=>SBK[j.k]&&Date.now()-j.at<3*864e5&&!sbJob(j.id));if(!L.length)return;await gnbCfg();if(GC&&!GU)return;L.forEach(sbPush);sbShow()},3500);
document.addEventListener('click',e=>{const b=e.target.closest('[data-sbpo],[data-sbph],[data-sbstop],[data-sbgo2]');if(!b)return;const d=b.dataset;if(d.sbph){sbHide=d.sbph;if(sbDone&&sbDone.id===d.sbph)sbDone=null;sbShow();return}if(d.sbstop){if(confirm('توقف العملية؟ الأجزاء اللي انقرت تبقى محفوظة.'))sbStop(d.sbstop);return}
 const id=d.sbpo||d.sbgo2,J=sbJob(id),x=J||sbDone;if(!x)return;if(J&&J.err){J.err='';J.ph='q';J.wt=0;sbPump()}if(d.sbpo){sbGo(x.nb);if(x.k!=='ask'){sbOut=id;sbCard=0;render();$('#view').scrollTop=0}sbDone=null}sbShow()});
const sbErr=e=>{const c=$('#sbchat');if(c){c.querySelectorAll('.sberr').forEach(x=>x.remove());c.insertAdjacentHTML('afterbegin',`<div class="sberr${e.help?' hlp':''}" role="alert"><i class="ph-duotone ph-warning"></i><span>${esc(e.message)}${e.tech?`<small dir="ltr">${esc(e.tech)}</small>`:''}</span>${e.help?'<div class="sbhlp"><a class="btn ink" href="https://notebook.google.com/'+(GU&&GU.e?'?authuser='+enc(GU.e):'')+'" target="_blank" rel="noopener">افتح نوت بوك</a><button data-gsend="1">أرسل مرة ثانية</button></div>':''}${e.code==='login'||e.st===401?'<button data-gin="1">دخول</button>':''}</div>`);c.scrollIntoView({block:'center'})}else toast(e.message)};
function sbOutP(n){const m=n.out.find(o=>o.id===sbOut),jb=sbJob(sbOut),k=m?m.k:jb&&jb.k;if(!k){sbOut='';return sbPage(n)}
 if(m)sbData().then(D=>{const e=$('#sbbody'),o=D.o[m.id];if(!e||sbOut!==m.id)return;if(!o){e.innerHTML='<p class="mut">نص هذي النتيجة ما موجود بالجهاز.</p>';return}const N={...n,src:o.src||n.src};e.innerHTML=o.k==='quiz'?sbQuiz(N,o):o.k==='cards'?sbCards(N,o):`<article class="sbart">${sbFmt(N,o.t)}</article>`;e.insertAdjacentHTML('beforeend',sbCov(o.cov,o)+(o.t?`<div class="sbtools"><button class="btn alt" data-sbcp="1"><i class="ph-bold ph-copy"></i> نسخ</button><button class="btn alt" data-sbsh="1"><i class="ph-bold ph-share-network"></i> مشاركة</button></div>`:'')+'<p class="sbai">كتبه الذكاء الاصطناعي من مصادرك وممكن يغلط، فتحقق من الموضع قبل ما تعتمد عليه.</p>')});else setTimeout(sbShow,0);
 return mgTop(esc(n.t||'الدفتر'),'data-sbback="1"')+`<header class="sbohd"><h1>${SBK[k][0]}</h1><p>من ${sbN(m?((sbD&&sbD.o[m.id]&&sbD.o[m.id].src)||n.src).length:jb.src.filter(i=>!(jb.off||{})[i]).length).replace('مصدران','مصدرين')}</p></header><div id="sbbody"></div>`}
const sbQuiz=(n,o)=>{const A=o.ans||{},d=Object.keys(A).length,ok=o.items.filter((x,i)=>A[i]===x.a).length;return `<p class="sbscore" id="sbscore">${d?`${ar(ok)} صح من ${ar(d)}`:ar(o.items.length)+' أسئلة'}</p>`+o.items.map((x,i)=>{const h=A[i]!=null;return `<fieldset class="sbqz" data-qi="${i}"><legend>${ar(i+1)}. ${esc(x.q)}</legend>${(x.o||[]).slice(0,4).map((t,j)=>`<button data-sba="${i}.${j}" ${h?'disabled':''} class="${h?(j===x.a?'ok':j===A[i]?'no':''):''}">${esc(t)}${h&&j===x.a?'<i class="ph-bold ph-check"></i>':h&&j===A[i]?'<i class="ph-bold ph-x"></i>':''}</button>`).join('')}${h?`<p>${esc(x.w||'')} ${sbRef(n,x.r)}</p>`:''}</fieldset>`}).join('')+(d?'<button class="sbmore" data-sbre="1">أعد الاختبار</button>':'')};
const sbCards=(n,o)=>{const x=o.items[sbCard]||o.items[0];return `<div class="sbflip"><button class="sbfc" data-sbf="1" aria-label="اقلب البطاقة"><span class="a">${esc(x.f)}</span><span class="b">${esc(x.b)}</span></button><div class="sbfr">${sbRef(n,x.r)}</div><div class="sbfn"><button data-sbfn="-1" aria-label="السابقة" ${sbCard?'':'disabled'}><i class="ph-bold ph-arrow-right"></i></button><b>${ar(sbCard+1)} من ${ar(o.items.length)}</b><button data-sbfn="1" aria-label="التالية" ${sbCard<o.items.length-1?'':'disabled'}><i class="ph-bold ph-arrow-right" style="transform:scaleX(-1)"></i></button></div></div>`};
/* ---------- الحوار ---------- */
function sbChat(){const e=$('#sbchat'),n=sbCur();if(!e||!n||!sbD||sbD.id!==n.id)return;const er=e.querySelector('.sberr');e.innerHTML=(er?er.outerHTML:'')+[...sbD.chat].reverse().slice(0,8).map((m,i)=>`<details class="sbqa" ${i===0?'open':''}><summary>${esc(m.q)}</summary>${m.a?`<article class="sbart">${sbFmt({...n,src:m.src||n.src},m.a)}</article>`:''}${m.st?`<p class="sbwait"><span class="spin">◌</span> ${esc(m.st)}</p>`:m.cov!=null?sbCov(m.cov):''}</details>`).join('')}
async function sbAsk(q){const n=sbCur();q=q.trim();if(!n||!q||sbRun)return;await gnbCfg();if(gNeed(n.id,'q:'+q)){$('#sbq').value=q;return}if(!sbOn(n).length){toast('شغّل مصدر واحد على الأقل');return}const D=await sbData(),m={q,a:'',st:'يدوّر بالمصادر',src:[...n.src]};sbRun={ask:1};const hist=D.chat.filter(x=>x.a).slice(-3).map(x=>({q:x.q,a:x.a}));D.chat.push(m);sbChat();let T=0;
 try{const c=await sbCtx(n,'ask',q);if(!c)throw new Error('ولا كتاب من المختارة بيه نص ينقرا.');const r=await sbCall({kind:'ask',q,hist,ctx:c.ctx,notes:c.notes,books:c.books},t=>{m.a=t;m.st='يكتب';if(!T)T=setTimeout(()=>{T=0;if(m.st)sbChat()},160)});m.a=r.text;m.cov=c.all?100:'ask';delete m.st;n.u=Date.now();save();sbRun=null;sbSave(D);sbChat();if(!(tab==='srcbook'&&sbId===n.id&&!sbOut)&&!sbQ.length){sbDone={id:'q'+Date.now(),k:'ask',nb:n.id};sbShow()}else if(tab!=='srcbook')toast('وصل جواب سؤالك بالدفتر')}
 catch(e){sbRun=null;D.chat.splice(D.chat.indexOf(m),1);sbChat();sbErr(e);const i=$('#sbq');if(i&&!i.value)i.value=q}}
/* ---------- نوت بوك: كل مستخدم بحسابه. رمز الدخول بذاكرة الجلسة فقط ---------- */
let GC,GU=null,gCP=null;/* طلب واحد مشترك، حتى قراءة قديمة ما تمسح دخول جديد */
const gnbCfg=()=>GC!==undefined?Promise.resolve(GC):(gCP=gCP||getJSON('/api/gnb/config',8000).then(j=>{GC=j.client||null;GU=j.user||null;return GC}).catch(()=>null).finally(()=>{gCP=null}));
const gFirst=()=>GU?(GU.n||GU.e||'').split(/[\s@]/)[0]:'';
const G_LOGO='<i class="ph-bold ph-google-logo"></i>';let gBusy='';
const gUp={};let gBn='';/* الكتب اللي تنرسل هسة، ودفترها */
function sbGP(n){if(!GC)return '';/* الربط يظهر بس من يتفعّل تسجيل Google */const ids=n.src.filter(i=>S.books[i]);if(!ids.length)return '';const oth=n.g&&n.g.e&&GU&&GU.e!==n.g.e,g=oth?null:n.g,by=s=>g?ids.filter(i=>g.m[i]&&g.m[i].st===s).length:0,ok=by('ACTIVE'),wt=by('PROCESSING'),left=ids.length-ok-wt,busy=gBusy&&gBn===n.id;
 const st=busy?`<p class="sbwait" role="status"><span class="spin">◌</span> ${esc(gBusy)}</p>`:wt?`<p class="sbwait" role="status"><span class="spin">◌</span> وصل ${sbBk(ok+wt)}، ونوت بوك يجهّزه</p>`:'';
 return `${busy||!left||ids.every(i=>g&&g.m[i]&&(g.m[i].dr||g.m[i].st!=='FAILED'))?'':`<button class="btn ink full" data-gsend="1">${G_LOGO} ${ids.length>1||g?`أرسل ${sbBk(left)} لنوت بوك`:'أرسل لنوت بوك'}</button>`}${st}${busy?'':gDw(n,g,ids)}${g&&!(ids.length===1&&g.m[ids[0]]&&g.m[ids[0]].dr)?`<a class="btn ${left&&!busy?'alt':'ink'} full" href="https://notebook.google.com/notebook/${esc(g.id)}${g.e?'?authuser='+enc(g.e):''}" target="_blank" rel="noopener"><i class="ph-bold ph-arrow-square-out"></i> افتح الدفتر بنوت بوك</a>`:''}
 <p class="sbgn">${oth?`هذا الدفتر مرسل قبل لحساب <bdi>${esc(n.g.e)}</bdi>. الإرسال يسوي نسخة بحسابك الحالي <bdi>${esc(GU.e)}</bdi>.`:g&&g.e?`محفوظ بحساب <bdi>${esc(g.e)}</bdi>. إذا نوت بوك كال «المشروع غير موجود»، اضغط صورتك داخله وبدّل لهذا الحساب.`:'سوي من كتبك بودكاست وعرض وخرائط ذهنية بنوت بوك.'}</p>`}
/* نتأكد إن الدفتر بعده موجود بالحساب، ونحدّث حالة كتبه. دفتر محذوف أو بحساب ثاني = نرجع نعرض الإرسال من جديد */
async function gCheck(n){if(!n||!n.g||!n.g.id||!GU||!GU.nb||gBusy)return;if(n.g.e&&n.g.e!==GU.e)return;const g=n.g;try{const j=await gReq(`v1/notebooks/${g.id}/sources`);if(n.g!==g)return;g.e=GU.e;const A=j.sources||[],by=new Map(A.map(s=>[s.name,s]));
 if(A.length&&A.every(gJk)){/* وصلت رسالة رفض Drive بدل الكتاب: نبدي بدفتر جديد */delete n.g;save();if(sbCur()===n){n.src.forEach(sbPaint);gPaint('');toast('نوت بوك استلم رسالة رفض بدل الكتاب. أرسله مرة ثانية',4000)}return}
 Object.keys(g.m).forEach(i=>{const x=g.m[i],s=x.n&&by.get(x.n);if(s&&gJk(s))g.m[i]={st:'FAILED',er:'وصلت رسالة رفض بدل الكتاب، احذفها من الدفتر',dr:1,f:Date.now(),at:Date.now(),q:0}});
 const kn=new Set(Object.values(g.m).map(x=>x.n)),W=Object.values(g.m).filter(x=>x.dr&&!x.n);if(W.length===1){/* القارئ لصق الرابط بنفسه داخل الدفتر */const s=A.find(s=>!kn.has(s.name)&&!gJk(s)&&s.state!=='FAILED'&&Date.parse(s.createTime)>W[0].f);if(s){const x=W[0];['dr','er','q','w','f','rd'].forEach(k=>delete x[k]);x.n=s.name;x.at=Date.now();gSt(x,s)}}
Object.values(g.m).forEach(x=>{if(!x.n)return;const s=by.get(x.n);if(s)gSt(x,s);else if(!x.at||Date.now()-x.at>12e4){x.st='FAILED';x.er='مو موجود بالدفتر'}})}catch(e){if(e.st!==404&&e.st!==403)return;if(n.g===g)delete n.g}save();if(sbCur()===n){n.src.forEach(sbPaint);gPaint(gBusy)}}
const gEr=m=>{m=String(m||'');return /[\u0600-\u06ff]/.test(m)?m:/maximum allowed length|too large|exceeds/i.test(m)?'الكتاب أكبر من حد نوت بوك':/empty|no content/i.test(m)?'ما بيه نص ينقرا':/safety|blocked/i.test(m)?'نوت بوك ما يسمح بمحتواه':/source limit/i.test(m)?'الدفتر وصل حد خطتك بنوت بوك':/unreachable|paywall/i.test(m)?'ملف المصدر ما ينفتح':'خطأ من نوت بوك'+(m?' ('+m.slice(0,60)+')':'')};
const gSt=(x,s)=>{x.st=s.state||x.st;if(x.st==='FAILED')x.er=gEr(s.error&&s.error.message);else delete x.er};
const gPaint=t=>{gBusy=t||'';const n=sbCur(),e=$('#sbg');if(n&&e)e.innerHTML=sbGP(n)};
const b64u=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');
/* do: الطلب اللي يكمل وحده بعد الدخول: gs = إرسال لنوت بوك، أو نوع من SBK، أو q:السؤال */
async function gLogin(nb,todo){const c=await gnbCfg();if(!c){toast('الدخول بـGoogle بعده ما مفعّل على هذا الرابط');return false}const v=b64u(crypto.getRandomValues(new Uint8Array(48))),s=b64u(crypto.getRandomValues(new Uint8Array(18))),ch=b64u(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)));localStorage.setItem('md:go',JSON.stringify({v,s,nb:nb||'',todo:todo||'',at:Date.now()}));saveNow();
 location.href='https://accounts.google.com/o/oauth2/v2/auth?'+new URLSearchParams({client_id:c,redirect_uri:location.origin+'/',response_type:'code',scope:'openid email profile https://www.googleapis.com/auth/notebook',state:s,code_challenge:ch,code_challenge_method:'S256',access_type:'offline',prompt:'consent select_account'});return true}
function gAskIn(nb,todo){sheetOn(`<div class="gin">${G_LOGO}<h3>ادخل بحساب Google</h3><p>مرة وحدة، وبعدها تلخص كتبك وتسألها وترسلها لدفترك بنوت بوك.</p><button class="btn ink full" data-gin="1">${G_LOGO} المتابعة بحساب Google</button><ul><li>مداد ياخذ من حسابك اسمك وإيميلك، وما يخزنهن عنده.</li><li>صلاحية نوت بوك تستخدم بس من تضغط «أرسل».</li><li>تطلع من الحساب بأي وقت من صفحة حسابي.</li></ul><p><a href="/privacy" target="_blank" rel="noopener">سياسة الخصوصية</a></p></div>`);$('#sheet')._gin=[nb,todo]}
const gNeed=(nb,todo)=>{if(!GC||GU)return false;gAskIn(nb,todo);return true};
async function gBack(){const u=new URLSearchParams(location.search);if(!u.get('state')||!(u.get('code')||u.get('error')))return;history.replaceState(history.state,'',location.pathname);let o=null;try{o=JSON.parse(localStorage.getItem('md:go')||'null')}catch(e){}localStorage.removeItem('md:go');if(!o||o.s!==u.get('state')||Date.now()-o.at>9e5){toast('انتهت محاولة الدخول، جرّب مرة ثانية');return}
 if(o.nb&&sbAll().some(x=>x.id===o.nb))sbGo(o.nb);else go('profile');if(u.get('error')){toast('ما كمل الدخول بـGoogle');return}toast('يكمل الدخول');try{const r=await fetch('/api/gnb/token',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({code:u.get('code'),verifier:o.v})}),j=await r.json();if(!j.ok)throw 0;await gnbCfg();GU=j.user;toast('أهلاً '+gFirst());gAcc();gPaint('');
  if(o.todo==='gs'){if(GU.nb)gSend();else toast('لازم تأشر على صلاحية نوت بوك بصفحة Google')}else if(SBK[o.todo])sbMake(o.todo);else if(/^q:/.test(o.todo))sbAsk(o.todo.slice(2))}catch(e){toast('تعذّر الدخول بـGoogle، جرّب مرة ثانية')}}
/* بطاقة الحساب بصفحة حسابي */
const gCard=()=>GU?`<span class="gav">${esc((gFirst()||'م').slice(0,1))}</span><span><b>${esc(GU.n||'حساب Google')}</b><small dir="ltr">${esc(GU.e)}</small></span><button data-gout="1">خروج</button>`:`<span class="gav">${G_LOGO}</span><span><b>ادخل بحساب Google</b><small>${GC===null?'يتفعّل بعد تسجيل مداد عند Google':'لدفتر المصادر ونوت بوك'}</small></span>${GC?'<button data-gin="1">دخول</button>':''}`;
const gAcc=()=>{const e=$('#gacc');if(e){e.hidden=!GC;e.innerHTML=gCard()}};
async function gReq(p,o={}){const r=await fetch('/api/gnb/'+p,o),j=await r.json().catch(()=>({}));if(r.ok&&!j.error)return j;const m=(j.error&&j.error.message)||j.message||'',e=new Error(r.status===401?'انتهى الدخول بـGoogle، سجّل مرة ثانية.':/WORKSPACE/i.test(JSON.stringify(j))?'هذا حساب عمل أو جامعة، ونوت بوك يسمح بالربط للحساب الشخصي فقط.':r.status===404&&p==='v1/notebooks'?'افتح notebook.google.com مرة وحدة بنفس الحساب، وبعدها أرسل.':r.status===429&&!/source limit/i.test(m)?'نوت بوك طلب ننتظر دقيقة. جرّب بعد شوية.':m||'نوت بوك ما استجاب.');e.st=r.status;e.j=j.error&&typeof j.error==='object'?j.error:{};if(r.status===401)GU=null;throw e}
/* إنشاء الدفتر انرفض: نقرا دفاتر الحساب حتى نعرف السبب بدل رسالة Google العامة */
async function gWhy(e){if(![400,403,404,412].includes(e.st)||/حساب عمل/.test(e.message))return e;let L=null,s=0;try{const j=await gReq('v1/notebooks');L=(j.notebooks||[]).length}catch(x){if(x.st===401)return x;s=x.st||0}
 const w=new Error(L>=100?'دفاترك بنوت بوك وصلت الحد (١٠٠ بالحساب المجاني). احذف دفتر قديم وأرسل مرة ثانية.':L===0||L===null?'على الأغلب حسابك بعده ما مفعّل بنوت بوك. افتحه بنفس الإيميل'+(GU&&GU.e?' ('+GU.e+')':'')+'، وافق على الشروط وسوي دفتر تجريبي هناك، وارجع أرسل.':'نوت بوك رفض ينشئ الدفتر رغم إن حسابك مفعّل. افتحه مرة وجرّب بعد شوية.');
 const why=[].concat(e.j&&e.j.details||[]).map(d=>d.reason||(d.violations||[]).map(v=>v.type||v.description).join(',')).filter(Boolean).join(' ');w.st=e.st;w.help=1;w.tech=[e.st,(e.j&&e.j.status)||'',why,'list:'+(L===null?s:L)].filter(Boolean).join(' ').slice(0,160);return w}
/* رابط ملف PDF الأصلي للكتاب المصوّر */
async function sbPdf(b){if(b.src==='af'&&S.dl[b.id]&&S.dl[b.id].kind==='pdf'){const x=await IDB.get('pdf:'+b.id).catch(()=>null);if(x&&x.size<95e6)return {blob:x}}const u=await sbPdfU(b).catch(()=>null);if(u)return u;if(S.dl[b.id]&&S.dl[b.id].kind==='pdf'){const x=await IDB.get('pdf:'+b.id).catch(()=>null);if(x)return {blob:x}}return null}
const sbPU=new Map();/* رابط الملف ينحسب مرة وحدة */
async function sbPdfU(b){if(sbPU.has(b.id))return sbPU.get(b.id);const r=await sbPdfR(b);if(r)sbPU.set(b.id,r);return r}
const acoLo=id=>`https://mc.dlib.nyu.edu/files/books/${id}/${id}_lo.pdf`;
/* نسخة أخف من ملف الأرشيف: أصغر PDF غير مقفول */
async function iaPdf(ref){const m=await iaMeta(ref),f=(m.files||[]).filter(x=>/\.pdf$/i.test(x.name)&&!/encrypted/i.test(x.format||'')&&+x.size>2e4).sort((a,z)=>a.size-z.size)[0];return f?{z:+f.size,u:`https://archive.org/download/${enc(ref)}/${f.name.split('/').map(enc).join('/')}`}:null}
/* كومنز ينقل كتبه من مكتبات أصلية ويذكر مصدرها: ناخذ نفس الكتاب من مصدره الأصلي بحجم أخف */
async function cmOrig(b){const j=await getJSON('https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&pageids='+enc(b.key)+'&prop=imageinfo&iiprop=extmetadata&iiextmetadatafilter=Credit',12000),x=((((Object.values((j.query||{}).pages||{})[0]||{}).imageinfo||[])[0]||{}).extmetadata||{}).Credit,c=String(x&&x.value||'');
 let m=c.match(/dlib\.nyu\.edu\/aco\/book\/([a-z]+_aco\d+)/i);if(m){const u=acoLo(m[1]),z=await pdfSize(u);if(z)return {u,z}}
 m=c.match(/archive\.org\/(?:details|download)\/([^\/"'<>?#\s]+)/i);if(m)return iaPdf(decodeURIComponent(m[1]));return null}
async function sbPdfR(b){if(b.kind==='upload')return null;if(b.kind==='aco'){const u=acoLo(b.ref);return {u,z:await pdfSize(u)}}
 if(b.src==='cm'){const z=await pdfSize(b.link);if(z>6e7){const o=await cmOrig(b).catch(()=>null);if(o&&o.z<z)return {...o,or:1}}return {u:b.link,z}}if(b.kind==='ia'||b.src==='ia'){const f=await iaPdf(b.ref);if(f)return f}if(b.src==='af'){const P=await afParts(b),x=(P.parts.find(p=>p.u)||{}).u;if(x)return {u:x}}if(b.src==='who'||PDFSRC.has(b.src)||/\.pdf($|\?)/i.test(b.link||''))return {u:b.link};return null}
/* ملف الكتاب على Google Drive وموقف مؤقتاً: واجهة نوت بوك ما تقبل روابط Drive، ورابط التنزيل يوصلها رسالة الرفض بدل الكتاب. فنأجل الإرسال ونعيده وحده، ونعطي القارئ رابط المعاينة من المصدر يلصقه داخل الدفتر */
const gJk=s=>/\/\/drive\.(?:usercontent\.)?google\.com/.test(s.originalUrl||'')&&/html/i.test(s.mimeType||'html');
function gDw(n,g,ids){const i=g&&ids.find(x=>g.m[x]&&g.m[x].dr);if(!i)return '';const b=S.books[i],x=g.m[i],t=b.t2&&getB(b.t2);
 return `<div class="gdw"><p><i class="ph-bold ph-clock-clockwise"></i><span>Google موقف ملف «${esc(String(b.t).slice(0,40))}» مؤقتاً. ينرسل وحده أول ما يسمح.</span></p><p><i class="ph-bold ph-copy"></i><span>مستعجل؟ انسخ رابط المعاينة من المصدر، وبنوت بوك اضغط المصادر، إضافة، موقع إلكتروني، والصقه.</span></p><a class="btn ink full" data-gcp="${esc(x.rd||extUrl(b))}" href="https://notebook.google.com/notebook/${esc(g.id)}${g.e?'?authuser='+enc(g.e):''}" target="_blank" rel="noopener"><i class="ph-bold ph-copy"></i> انسخ الرابط وافتح الدفتر</a>${t?`<button class="btn alt full" data-gone="${esc(t.id)}">${G_LOGO} أرسل نسخة ${t2Nm(t)}</button>`:''}</div>`}
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('[data-gcp]');if(!a)return;const u=a.dataset.gcp;try{navigator.clipboard.writeText(u).then(()=>toast('انّسخ الرابط، الصقه بنوت بوك',3000),()=>prompt('انسخ الرابط:',u))}catch(x){prompt('انسخ الرابط:',u)}},true);
/* نعيد إرسال المؤجل من يجي وقته */
let gDrB=0;async function gDrR(){if(gDrB||gBusy||document.hidden||!navigator.onLine)return;const du=n=>n.g&&Object.keys(n.g.m).some(i=>{const x=n.g.m[i];return x.dr&&n.src.includes(i)&&!(x.q>Date.now())&&Date.now()-(x.f||0)<4*864e5}),L=sbAll().filter(du);if(!L.length)return;gDrB=1;
 try{await gnbCfg();if(GU&&GU.nb)for(const n of L){if(n.g.e&&n.g.e!==GU.e)continue;await gCheck(n);if(du(n)&&!gBusy)await gSend(n,1)}}catch(e){}finally{gDrB=0}}
setInterval(gDrR,9e4);setTimeout(gDrR,9000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(()=>{const n=sbCur();if(n&&n.g&&Object.values(n.g.m).some(x=>x.dr))gCheck(n).finally(gDrR);else gDrR()},900)});
/* كتاب واحد: النص الجاهز بالجهاز أولاً، والمصوّر ملفه ينتقل من المصدر لنوت بوك مباشرة بدون إعادة قراءته */
async function gOne(n,i){const b=S.books[i],H={'x-name':enc((b.t+(b.a?' - '+b.a:'')).slice(0,90))},to='upload/'+n.g.id,say=t=>{gUp[i]=t;sbPaint(i)};
 const text=async()=>{say('يجيب نص الكتاب');const x=await sbText(i);if(!x||!x.chunks||!x.chunks.length)return null;say('يرسل النص');return gReq(to,{method:'POST',headers:{...H,'content-type':'text/markdown'},body:new Blob([`# ${b.t}\n${b.a||''}\n\n`+x.chunks.map(c=>`## ${c.seg?'مقطع':'صفحة'} ${c.p}\n\n${c.t}`).join('\n\n')])})};
 let f=isTxtKind(b)?null:await sbPdf(b).catch(()=>null);if(!f&&!isTxtKind(b)){const x=await sbText(i);const t=x&&x.alt;if(t&&!(x.chunks&&x.chunks.length)){say('يجيبه من مصدر ثاني');f=await sbPdf(t).catch(()=>null)}}if(f&&f.u&&!f.z)f.z=await pdfSize(f.u);const big=f&&f.z>GMAX;/* النص الجاهز يكفي إذا الملف ثقيل، وغيره الملف الأصلي أكمل وأدق */const rdy=!f||f.z>6e7?isTxtKind(b)||await IDB.get('askbk:'+i).catch(()=>null):null;if(rdy){const x=await text();if(x)return x}
 if(big){/* ماكو نسخة أخف: نعطي نوت بوك رابط الكتاب بموقعه ويحاول يجيبه هو */say('يعطي نوت بوك رابط الكتاب');try{return await gReq(to+'?link=1&u='+enc(f.u),{method:'POST',headers:H})}catch(e){if([401,404,429].includes(e.st))throw e;throw new Error(`حجمه ${mbs(f.z)} وحد نوت بوك ٢٠٠ ميغا، دوّر نسخة أصغر`)}}const drv=f&&f.u&&isDrv(f.u);
 if(f)try{if(f.blob){say('يرفع '+mbs(f.blob.size));return await gReq(to,{method:'POST',headers:{...H,'content-type':'application/pdf'},body:f.blob})}say((f.z?'ينقل '+mbs(f.z):'ينقل الكتاب')+(f.or?' من مصدره الأصلي':''));return await gReq(to+'?u='+enc(f.u),{method:'POST',headers:H})}catch(e){if([401,404,429].includes(e.st))throw e;if(rdy)throw e;const x=await text().catch(()=>null);if(x)return x;if(drv&&[422,502].includes(e.st)){const P=await afParts(b).catch(()=>null),w=new Error('Google موقف الملف مؤقتاً');w.dr=1;w.rd=(P&&P.rd)||drvPg(f.u);throw w}throw e}
 const x=rdy?null:await text();if(x)return x;throw new Error('مصدره يعرضه بقارئه فقط، وما لگينا نسخة مفتوحة منه')}
const GMAX=200*1048576,mbs=z=>z>1048576?ar(z>2e7?Math.round(z/1048576):(z/1048576).toFixed(1).replace(/\.0$/,''))+' ميغا':ar(Math.max(1,Math.round(z/1024)))+' كيلو';
const gWait=e=>{const d=[].concat(e.j&&e.j.details||[]).map(x=>parseFloat(x.retryDelay)).find(x=>x>0);return Math.min(90,Math.max(3,d||20))*1000+500};
async function gSend(n=sbCur(),qt){if(!n||gBusy)return;document.querySelectorAll('#sbchat .sberr').forEach(x=>x.remove());await gnbCfg();if(!GU||!GU.nb){if(!qt)gAskIn(n.id,'gs');return}gBn=n.id;try{gPaint('يجهّز الدفتر');if(n.g&&n.g.e&&n.g.e!==GU.e)delete n.g;if(n.g){try{await gReq('v1/notebooks/'+n.g.id)}catch(e){if(e.st!==404&&e.st!==403)throw e;delete n.g}}if(!n.g){const r=await gReq('v1/notebooks',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:n.t||'دفتر من مداد'})}).catch(async e=>{throw await gWhy(e)});n.g={id:String(r.name||'').split('/').pop(),e:GU.e,m:{}};save()}n.g.e=GU.e;
  let bad=0,dn=0,stop=null,wt=0,hold=0;const L=n.src.filter(i=>S.books[i]&&!(n.g.m[i]&&n.g.m[i].st!=='FAILED')),Q=[...L],tell=()=>gPaint(L.length>1?`وصل ${ar(dn)} من ${ar(L.length)}، تكدر تكمل تصفحك`:'يرسل الكتاب، تكدر تكمل تصفحك');tell();
  await Promise.all(Array.from({length:5},async()=>{while(Q.length&&!stop){const z=hold-Date.now();if(z>0){await new Promise(r=>setTimeout(r,Math.min(z,1500)));continue}const i=Q.shift();try{const x=await gOne(n,i),o=x.source||x;n.g.m[i]={n:o.name||'',at:Date.now(),st:o.state||'PROCESSING'};if(o.state==='FAILED'){gSt(n.g.m[i],o);bad++}else dn++;wt=0}catch(e){const full=/source limit/i.test(e.message);if(e.st===429&&!full&&wt<8){/* نوت بوك يسمح بعدد محدد بالدقيقة */if(hold<Date.now()){wt++;hold=Date.now()+gWait(e)}Q.unshift(i);delete gUp[i];sbPaint(i);gPaint(`وصل ${ar(dn)} من ${ar(L.length)}، نوت بوك طلب ننتظر شوية ويكمل وحده`);continue}if([401,404].includes(e.st)||e.st===429&&!full)stop=e;else{const o=n.g.m[i]||{};n.g.m[i]={st:'FAILED',er:gEr(e.message),...(e.dr?{dr:1,rd:e.rd,at:Date.now(),f:o.f||Date.now(),w:(o.w||0)+1,q:Date.now()+[15,30,60,120][Math.min(3,o.w||0)]*6e4}:{})};bad++;if(e.dr)t2Find(S.books[i],true).then(t=>{if(t)gPaint(gBusy)}).catch(()=>{})}}delete gUp[i];save();sbPaint(i);if(!stop)tell()}}));if(stop)throw stop;
  gPaint('');if(!qt||dn)toast(bad?(bad===L.length?Object.values(n.g.m).some(x=>x.dr)?'Google موقف ملف الكتاب مؤقتاً، ينرسل وحده أول ما يسمح':'الدفتر انخلق بس الكتاب ما وصل، السبب مكتوب يمه':`${sbBk(bad)} ما وصل، والباقي وصل`):'وصل لنوت بوك');gPoll(n)}catch(e){gPaint('');if(!qt)sbErr(e)}}
async function gPoll(n){for(let k=0;k<26;k++){if(!n.g||!GU||!Object.values(n.g.m).some(x=>x.st==='PROCESSING'))return;await new Promise(r=>setTimeout(r,k<8?5000:10000));if(!n.g||!GU)return;try{const j=await gReq(`v1/notebooks/${n.g.id}/sources`);(j.sources||[]).forEach(s=>{const i=Object.keys(n.g.m).find(x=>n.g.m[x].n===s.name);if(i&&n.g.m[i].st!==s.state){gSt(n.g.m[i],s);sbPaint(i);gPaint(gBusy)}});save()}catch(e){return}}}
document.addEventListener('submit',e=>{if(e.target.matches('[data-sbask]')){e.preventDefault();const i=$('#sbq'),v=i.value;i.value='';i.style.height='';i.blur();sbAsk(v)}});
document.addEventListener('keydown',e=>{if(e.target.id==='sbq'&&e.key==='Enter'&&!e.shiftKey){e.preventDefault();e.target.form.requestSubmit()}else if(e.target.id==='sbt'&&e.key==='Enter')e.target.blur()});
document.addEventListener('input',e=>{if(e.target.id==='sbq'){e.target.style.height='auto';e.target.style.height=Math.min(140,e.target.scrollHeight)+'px'}else if(e.target.id==='sbt'){const n=sbCur();if(n){n.t=e.target.value.trim();save()}}});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-sbpick],[data-sbpx],[data-sbok],[data-sbput],[data-sbopen],[data-sbback],[data-sbk],[data-sbo],[data-sbod],[data-sbtg],[data-sbrm],[data-gin],[data-sbdel],[data-sbj],[data-sbcp],[data-sbsh],[data-sba],[data-sbre],[data-sbf],[data-sbfn],[data-gsend],[data-gout],[data-sbadd],[data-gone]');if(!b||b.disabled)return;const d=b.dataset,n=sbCur(),V=$('#view');
 if(d.sbpick)sbPickOn(d.sbpick==='1'?'':d.sbpick);else if(d.sbpx){const to=sbPick&&sbPick.to;sbPickOff();if(to)sbGo(to)}
 else if(d.sbok){const ids=[...sbSel],to=sbAll().find(x=>x.id===sbPick.to);sbPickOff();if(to){sbAdd(to,ids);sbGo(to.id)}else sbChoose(ids)}
 else if(d.sbadd){sbChoose([d.sbadd])}
 else if(d.gone){const i=d.gone;let m=sbAll().find(x=>x.src.length===1&&x.src[0]===i);if(!m){m=sbNew();sbAdd(m,[i])}sbGo(m.id);if(m.g&&m.g.m&&m.g.m[i]&&m.g.m[i].st!=='FAILED'&&(!m.g.e||!GU||GU.e===m.g.e))return;gSend(m)}
 else if(d.sbput){const ids=$('#sheet')._sb||[];const x=d.sbput==='new'?sbNew():sbAll().find(y=>y.id===d.sbput);sbAdd(x,ids);sbGo(x.id)}
 else if(d.sbopen){sbGo(d.sbopen)}
 else if(d.sbback){if(sbOut)sbOut='';else{sbId='';sbD=null}render();V.scrollTop=0;sbShow()}
 else if(d.sbk){buzz();sbMake(d.sbk)}else if(d.sbo){sbOut=d.sbo;sbCard=0;render();V.scrollTop=0;sbShow()}
 else if(d.sbod){if(!confirm('تحذف هذي النتيجة؟'))return;n.out=n.out.filter(o=>o.id!==d.sbod);const D=await sbData();delete D.o[d.sbod];sbSave();save();const y=V.scrollTop;render();V.scrollTop=y}
 else if(d.sbtg||d.sbrm){const i=d.sbtg||d.sbrm;if(d.sbtg){if(n.off[i])delete n.off[i];else n.off[i]=1}else{if(!confirm('تشيل هذا الكتاب من الدفتر؟ يبقى بمكتبتك.'))return;n.src=n.src.filter(x=>x!==i);delete n.off[i];if(n.g&&n.g.m)delete n.g.m[i]}save();const y=V.scrollTop;render();V.scrollTop=y}
 else if(d.sbdel){if(!confirm('تحذف الدفتر ونتائجه؟ الكتب تبقى بمكتبتك'+(n&&n.g?'، ودفتر نوت بوك يبقى بحسابك':'')+'.'))return;S.sb=sbAll().filter(x=>x.id!==d.sbdel);IDB.del('sb:'+d.sbdel).catch(()=>{});sbQ.filter(j=>j.nb===d.sbdel).forEach(j=>sbStop(j.id));sbId='';sbD=null;save();render();V.scrollTop=0}
 else if(d.gin){const x=$('#sheet')._gin||[];$('#sheet')._gin=null;b.disabled=true;gLogin(x[0],x[1]).then(ok=>{if(!ok)b.disabled=false})}
 else if(d.sbj)sbJump(d.sbj,+d.p);
 else if(d.sbcp||d.sbsh){const o=sbD&&sbD.o[sbOut];if(!o)return;const t=`${SBK[o.k][0]}: ${n.t}\n\n${o.t.replace(/\*\*|^#+\s*/gm,'').replace(/\s*\[(\d+)\.(\d+)\]/g,(m,a,p)=>` (${(S.books[(o.src||n.src)[a-1]]||{t:''}).t.slice(0,30)}، ${p})`)}`;if(d.sbsh&&navigator.share)navigator.share({text:t}).catch(()=>{});else navigator.clipboard.writeText(t).then(()=>toast('انتسخ النص')).catch(()=>toast('تعذّر النسخ'))}
 else if(d.sba||d.sbre){const o=sbD.o[sbOut],y=V.scrollTop;if(d.sbre)o.ans={};else{const [i,j]=d.sba.split('.').map(Number);o.ans={...(o.ans||{}),[i]:j};buzz()}sbSave();const N={...n,src:o.src||n.src};if(d.sbre){render();V.scrollTop=0}else{const t=document.createElement('div');t.innerHTML=sbQuiz(N,o);const i=d.sba.split('.')[0];document.querySelector(`[data-qi="${i}"]`).replaceWith(t.querySelector(`[data-qi="${i}"]`));$('#sbscore').innerHTML=t.querySelector('#sbscore').innerHTML;V.scrollTop=y}}
 else if(d.sbf)b.classList.toggle('on');else if(d.sbfn){const o=sbD.o[sbOut];sbCard=Math.max(0,Math.min(o.items.length-1,sbCard+ +d.sbfn));document.querySelector('.sbflip').outerHTML=sbCards({...n,src:o.src||n.src},o)}
 else if(d.gsend)gSend();else if(d.gout){if(!confirm('تطلع من حساب Google؟ دفاترك تبقى بالجهاز.'))return;await fetch('/api/gnb/logout',{method:'POST'}).catch(()=>{});GU=null;gAcc();toast('طلعت من الحساب')}});
setTimeout(gBack,300);
function library(){
 const ents=Object.entries(S.lib).filter(([id])=>S.books[id]);
 const lab={reading:'أقرأ الآن',want:'أريد قراءتها',done:'قرأتها',fav:'المفضلة',lists:'قوائمي',hl:'ملاحظاتي',hist:'السجل',dl:'التحميلات'};
 const annList=Object.entries(ANN()).flatMap(([id,m])=>Object.entries(m).map(([k,a])=>({id,k,a}))).filter(x=>S.books[x.id]).sort((x,y)=>(y.a.at||0)-(x.a.at||0));
 const dlList=Object.entries(S.dl).filter(([id])=>S.books[id]).sort((x,y)=>(y[1].at||0)-(x[1].at||0));
 const favList=Object.entries(S.fav).filter(([id])=>S.books[id]).sort((a,b)=>b[1]-a[1]).map(([id])=>id),histList=S.hist.filter(h=>S.books[h.id]);
 const cnt=k=>k==='hl'?annList.length:k==='dl'?dlList.length:k==='fav'?favList.length:k==='lists'?S.lists.length:k==='hist'?histList.length:ents.filter(([,e])=>k==='want'?(e.want||e.s==='want'):e.s===k).length;
 const brow=(id,extra)=>{const b=S.books[id];return `<button class="row" data-open="${esc(id)}">${cover(b)}<div><h4>${esc(b.t)}</h4><div class="mut">${esc(b.a||'')}</div>${sbadge(b)}${extra||''}</div><span class="mut">${S.lib[id]&&S.lib[id].s==='reading'&&S.lib[id].pages?ar(pctOf(id))+'٪':''}</span></button>`};
 let body;
 const CL={y:'#f5d76e',g:'#8fd19e',b:'#8cc4f0',p:'#f3a3c4'};
 if(libTab==='fav')body=favList.length?favList.map(id=>brow(id)).join(''):`<div class="empty"><i class="ph-duotone ph-heart"></i><b>لا توجد كتب مفضلة</b>اضغط ♥ «المفضلة» بصفحة أي كتاب</div>`;
 else if(libTab==='lists')body=`<button class="addsrc" data-lnew="-" style="margin-top:0"><i><i class="ph-bold ph-plus"></i></i><span><b>قائمة قراءة جديدة</b><br><span class="mut">رتّب كتبك بقوائم تسمّيها بنفسك</span></span></button>`+(S.lists.length?S.lists.map(L=>{const bs=L.books.filter(x=>S.books[x]);const open=libList===L.id;return `<div class="lcard${open?' open':''}"><button class="lhead" data-lopen="${L.id}"><span class="lcov">${bs.slice(0,3).map(x=>cover(S.books[x])).join('')||'<i class="ph-duotone ph-list-bullets"></i>'}</span><span><b>${esc(L.n)}</b><small class="mut">${ar(bs.length)} كتاب · ${ago(L.at)}</small></span><i class="ph-bold ph-caret-down"></i></button>${open?`<div class="lbody">${bs.map(x=>`<div class="lbk">${brow(x)}<button class="ib" data-lrm="${L.id}|${esc(x)}" aria-label="إزالة"><i class="ph-bold ph-x"></i></button></div>`).join('')||'<p class="mut">القائمة فارغة. افتح أي كتاب واضغط «أضف لقائمة».</p>'}<div class="lacts"><button class="chip" data-lren="${L.id}"><i class="ph-bold ph-pencil-simple"></i> إعادة تسمية</button><button class="chip" data-ldel="${L.id}" style="color:var(--bad)"><i class="ph-bold ph-trash"></i> حذف</button></div></div>`:''}</div>`}).join(''):'');
 else if(libTab==='hist')body=histList.length?histList.slice(0,80).map(h=>brow(h.id,`<div class="mut" style="font-size:12px"><i class="ph-duotone ph-clock-counter-clockwise"></i> ${ago(h.at)}</div>`)).join('')+`<button class="chip" data-hclr="1" style="margin:14px auto;display:flex"><i class="ph-bold ph-trash"></i> مسح السجل</button>`:`<div class="empty"><i class="ph-duotone ph-clock-counter-clockwise"></i><b>السجل فارغ</b>الكتب اللي تفتحها تظهر هنا</div>`;
 else if(libTab==='hl')body=annList.length?annList.map(({id,k,a})=>{const b=S.books[id];const [pt,pp]=k.split(':');return `<button class="row" style="grid-template-columns:1fr" data-annj="${esc(id)}|${pt}|${pp}"><div><p style="margin:0;font:16px/1.8 eKalem,Amiri;border-radius:8px;padding:6px 10px;background:${a.c?`color-mix(in srgb,${CL[a.c]} 45%,transparent)`:'var(--soft)'}">${esc(a.s||'')}</p>${a.note?`<p style="margin:6px 0 0;font-size:14px"><i class="ph-fill ph-note" style="color:var(--gold)"></i> ${esc(a.note)}</p>`:''}${a.add?`<p style="margin:6px 0 0;font-size:14px;color:var(--plum)">✎ ${esc(a.add.slice(0,160))}</p>`:''}<div class="mut" style="margin-top:6px">${esc(b.t)} · صفحة ${ar(pp)}${a.text!=null?' · نص معدّل':''}</div></div></button>`}).join(''):`<div class="empty"><i class="ph-duotone ph-note-pencil"></i><b>لا توجد ملاحظات</b>افتح كتاباً واضغط زر القلم، وبعدها اضغط على أي فقرة لتظليلها أو كتابة ملاحظة أو تعديلها</div>`;
 else if(libTab==='dl')body=dlList.length?dlList.map(([id,d])=>{const b=S.books[id];const hasPdf=d.kind==='pdf'||d.pdf;return `<div class="row dlr">${cover(b)}<div><div class="dlt"><div><h4>${esc(b.t)}</h4><div class="mut">${d.kind==='pages'?`${ar(d.n)} صفحة أصلية · ${fmtSize(d.size||0)}`:d.kind==='pdf'?(b.kind==='upload'?'رفعته من جهازك · ':'PDF من المصدر · ')+fmtSize(d.size||0):'نص كامل بدون نت'+(d.pdf?' · PDF '+fmtSize(d.pdfSize||0):'')}</div></div><button class="dlrm" data-dlx="${esc(id)}" aria-label="حذف التحميل"><i class="ph-bold ph-trash"></i></button></div>
  <div class="dlrow">${d.kind==='pages'?`<button class="btn" data-pgo="${esc(id)}"><i class="ph-fill ph-book-open-text"></i> اقرأ</button><button class="btn alt" data-${d.pdf?'pdfs':'pgpdf'}="${esc(id)}"><i class="ph-bold ph-file-pdf"></i> حفظ PDF</button>`:''}${d.kind==='text'?`<button class="btn" data-read="${esc(id)}"><i class="ph-fill ph-book-open-text"></i> اقرأ</button>`:''}${hasPdf&&d.kind!=='pages'?`<button class="btn ${d.kind==='text'?'alt':''}" data-pdfo="${esc(id)}"><i class="ph-bold ph-file-pdf"></i> فتح PDF</button><button class="btn alt" data-pdfs="${esc(id)}"><i class="ph-bold ph-share-network"></i> حفظ/مشاركة</button>`:''}${b.kind==='audio'||b.media==='audio'?'':`<button class="btn alt" data-sbadd="${esc(id)}"><i class="ph-bold ph-notebook"></i> أضف كمصدر</button>${gnbCfg()&&GC===null?'':`<button class="btn alt" data-gone="${esc(id)}">${G_LOGO} لنوت بوك</button>`}`}</div></div></div>`}).join(''):`<div class="empty"><i class="ph-duotone ph-download-simple"></i><b>لا توجد تحميلات</b>من صفحة أي كتاب اضغط «تحميل» حتى تقرأه بدون إنترنت أو تحفظه PDF</div>`;
 else{const list=ents.filter(([,e])=>(libTab==='want'?(e.want||e.s==='want'):e.s===libTab)).sort((a,b)=>(b[1].last||0)-(a[1].last||0));
 body=list.length?list.map(([id,e])=>{const b=S.books[id];return `<button class="row" data-open="${esc(id)}">${cover(b)}<div><h4>${esc(b.t)}</h4><div class="mut">${esc(b.a)}</div>${sbadge(b)}
 ${e.s==='reading'?(e.pages?`<div class="bar"><b style="width:${pctOf(id)}%"></b></div><div class="mut">وصلت إلى صفحة ${ar(e.p)} من ${ar(e.pages)}${e.parts>1?` · الجزء ${ar((e.part||0)+1)}/${ar(e.parts)}`:''}</div>`:'<div class="mut">بقارئ المصدر</div>'):e.s==='done'?'<span class="tag">✓ مكتمل</span>':''}</div>
 <span class="mut">${e.s==='reading'&&e.pages?ar(pctOf(id))+'٪':''}</span></button>`}).join(''):`<div class="empty"><i class="ph-duotone ph-books"></i><b>الرف فارغ</b>ابحث عن كتاب وأضفه لمكتبتك</div>`}
 const done=ents.filter(([,e])=>e.s==='done').length;
 const fresh=!ents.length&&!favList.length&&!histList.length&&!dlList.length&&!annList.length&&!S.lists.length;
 if(fresh)return `<header class="phd"><h1><em><i class="ph-fill ph-books"></i></em><span>مكتبتي</span></h1><p>كتبك وقوائمك وملاحظاتك وتحميلاتك بمكان واحد</p></header>
 <button class="sblib" data-tab="srcbook"><i class="ph-duotone ph-notebook"></i><span><b>دفتر المصادر</b><small>${sbAll().length?ar(sbAll().length)+(sbAll().length<3?' دفتر':' دفاتر'):'لخّص وقارن واسأل عدة كتب سوية'}</small></span><i class="ph-bold ph-caret-left"></i></button>
 <section class="lwel"><div class="lwhd"><span><i class="ph-duotone ph-books"></i></span><div><b>ابدأ مكتبتك</b><small>ثلاث خطوات وتصير عندك مكتبة خاصة بيك</small></div></div>
 <ol class="lwst">${[['magnifying-glass','ابحث','عن أي كتاب بكل المصادر مرة وحدة'],['bookmark-simple','أضف','للقراءة أو المفضلة أو قائمة تسمّيها'],['book-open-text','اقرأ','ومداد يحفظ مكانك وتقدّمك تلقائياً']].map(([ic,t,d],i)=>`<li style="--i:${i}"><em><i class="ph-duotone ph-${ic}"></i></em><span><b>${t}</b><small>${d}</small></span></li>`).join('')}</ol>
 <p class="lwlab"><i class="ph-duotone ph-sparkle"></i> جرّب واحد من هذني</p>
 <div class="lwbk">${[['كليلة ودمنة','ابن المقفع'],['البخلاء','الجاحظ'],['مقدمة ابن خلدون','ابن خلدون'],['الأيام','طه حسين'],['ديوان المتنبي','المتنبي'],['ألف ليلة وليلة','حكايات']].map(([t,a])=>`<button data-rq="${t}"><b>${t}</b><small>${a}</small><i class="ph-bold ph-magnifying-glass"></i></button>`).join('')}</div>
 <div class="lwact"><button class="btn" data-tab="explore" data-focus="1"><i class="ph-bold ph-magnifying-glass"></i> ابحث عن كتاب</button><button class="btn alt" data-uppdf="1"><i class="ph-bold ph-file-pdf"></i> ارفع PDF</button></div></section>`;
 return `<header class="phd"><h1><em><i class="ph-fill ph-books"></i></em><span>مكتبتي</span></h1><p>كتبك وقوائمك وملاحظاتك وتحميلاتك بمكان واحد</p></header>
 <div class="stats"><div class="stat"><i class="ph-fill ph-seal-check"></i><b data-count="${done}">٠</b><span>كتب أنهيتها</span></div><div class="stat"><i class="ph-fill ph-files"></i><b data-count="${S.stat.pages||0}">٠</b><span>صفحة مقروءة</span></div><div class="stat"><i class="ph-fill ph-fire"></i><b data-count="${streak()}">٠</b><span>أيام متتالية</span></div></div>
 <button class="upbtn" data-uppdf="1"><i class="ph-duotone ph-file-pdf"></i><span><b>ارفع كتاب PDF من جهازك</b><small>ينحفظ بمكتبتك وتقرأه بقارئ مداد بدون نت</small></span><i class="ph-bold ph-plus"></i></button>
 <button class="sblib" data-tab="srcbook"><i class="ph-duotone ph-notebook"></i><span><b>دفتر المصادر</b><small>${sbAll().length?ar(sbAll().length)+(sbAll().length<3?' دفتر':' دفاتر'):'لخّص وقارن واسأل عدة كتب سوية'}</small></span><i class="ph-bold ph-caret-left"></i></button>
 <div class="seg s5 sscroll">${Object.keys(lab).map(k=>`<button class="${libTab===k?'on':''}" data-lt="${k}">${lab[k]}<br><small>${ar(cnt(k))}</small></button>`).join('')}</div>${['reading','want','done','fav','hist'].includes(libTab)&&!/class="empty"/.test(body)?`<div class="lrows">${body}</div>`:body}`;
}
/* ===== تذكير القراءة اليومي ===== */
const rmdFmt=()=>{const r=S.set.rmd||{},h=r.h??21,m=r.m??0;return ((((h+11)%12)+1)+':'+String(m).padStart(2,'0')).replace(/\d/g,x=>'٠١٢٣٤٥٦٧٨٩'[x])+(h<12?' صباحاً':' مساءً')};
const rmdKey=k=>{const p='='.repeat((4-k.length%4)%4),b=atob((k+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(b,c=>c.charCodeAt(0))};
async function rmdSub(create){if(!('serviceWorker' in navigator)||!('PushManager' in window))return null;const reg=await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();
 if(!sub&&create){const r=await fetch('/api/push/key');const j=await r.json().catch(()=>({}));if(!j.key)throw new Error(j.error||'key');sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:rmdKey(j.key)})}return sub}
async function rmdSync(){try{const sub=await rmdSub(true);if(!sub)return false;const r=S.set.rmd||{};const res=await fetch('/api/push/sub',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({sub:sub.toJSON(),h:r.h??21,m:r.m??0,tz:Intl.DateTimeFormat().resolvedOptions().timeZone})});
 if(res.status===503){toast('التذكير بعده يحتاج تفعيل بالسيرفر');return false}return res.ok}catch(e){toast(/nokv/.test(e.message)?'التذكير بعده يحتاج تفعيل بالسيرفر':'تعذّر تفعيل التذكير، جرّب مرة ثانية');return false}}
async function rmdDone(){try{if(!(S.set.rmd||{}).on)return;const sub=await rmdSub(false);if(!sub)return;fetch('/api/push/done',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({sub:sub.toJSON(),day:today()})}).catch(()=>{})}catch(e){}}
async function rmdToggle(btn){buzz();const r=S.set.rmd||{};
 if(r.on){S.set.rmd={...r,on:false};save();try{const sub=await rmdSub(false);if(sub){fetch('/api/push/unsub',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({sub:sub.toJSON()})}).catch(()=>{});await sub.unsubscribe()}}catch(e){}toast('انطفى التذكير');render();return}
 if(!('Notification' in window)||!('PushManager' in window)){toast(isIOS&&!standalone()?'على الآيفون: ضيف مداد للشاشة الرئيسية من زر المشاركة، وافتحه منها وفعّل التذكير':'هذا المتصفح ما يدعم الإشعارات');return}
 const perm=await Notification.requestPermission();if(perm!=='granted'){toast('لازم تسمح لمداد بالإشعارات من إعدادات التلفون');return}
 btn.classList.add('on');const ok=await rmdSync();if(!ok){btn.classList.remove('on');return}
 S.set.rmd={h:21,m:0,...r,on:true};save();render();toast('تمام! راح أذكّرك كل يوم الساعة '+rmdFmt())}
const SRCX=new Set();
function sources(){
 return `<header class="phd"><h1><em><i class="ph-fill ph-plugs-connected"></i></em><span>المصادر</span></h1><p>مداد يبحث في كل المصادر المفعّلة بنفس الوقت. أضف مكتبة رقمية برابطها، وإذا كانت تسمح بالاتصال المباشر تُجلب كتبها فوراً.</p></header>
 <button class="addsrc" data-act="addsrc"><i><i class="ph-bold ph-plus"></i></i><span><b>إضافة مصدر جديد</b><br><span class="mut">رابط OPDS أو JSON أو API</span></span></button>
 <h2>المصادر <small>${ar(enabled().length)} نشط</small></h2>
 ${(n=>n?`<p class="mut">لحد الآن ظهر لك ${bookN(n)} بالأقسام اللي فتحتها، بدون تكرار. العدد يكبر كل ما تتصفح أكثر.</p>`:'')(cntAll())}
 <div class="srcs">${S.src.map(x=>{const s=srcMeta(x);const n=s.id==='libiq'?ar(Object.keys(LQ().b).length):BUILTIN[s.id]?'∞':ar((S.cust[s.id]||[]).length);const wait=s.custom&&(s.wait||!(S.cust[s.id]||[]).length);return `<div class="src${SRCX.has(s.id)||wait?' open':''}" data-sid="${s.id}"><header><em style="background:${s.c}"><i class="ph-duotone ph-${{af:'lightbulb',who:'heartbeat',pc:'palette',hw:'book-open-text',aco:'bank',wiki:'scroll',ia:'archive',ol:'book-bookmark',gut:'books',libiq:'tree-palm',gb:'google-logo',sw:'balloon',lv:'headphones',tr:'book-bookmark'}[s.id]||'link'}"></i></em><button class="sxp" data-act="srcx" aria-expanded="${SRCX.has(s.id)||wait}"><h4>${esc(s.n)}</h4><div class="u"><i class="sdot"></i>${esc((s.u||'').replace(/^https?:\/\/(www\.)?/,'').replace(/\/.*$/,''))}</div><i class="ph-bold ph-caret-down sxc"></i></button><button class="sw ${s.on?'on':''}" data-tog="${s.id}" role="switch" aria-checked="${s.on}" aria-label="تفعيل ${esc(s.n)}"></button></header>
 <footer><span class="live ${!s.on?'off':wait?'wait':''}" id="lv-${s.id}">${!s.on?'متوقف':wait?(s.wait?'غير متصل':'بلا فهرس'):'متصل'}</span><span>·</span><span>${s.id==='libiq'?n+' كتاب محفوظ':BUILTIN[s.id]?'بحث مباشر':n+' كتاب'}</span><span>·</span><span class="tag" style="margin:0">${esc(s.type)}</span><span class="sp"></span><span id="sy-${s.id}">${BUILTIN[s.id]&&!s.sync?'':ago(s.sync)}</span>
 <button data-sync="${s.id}"><i class="ph-bold ph-arrows-clockwise"></i> فحص</button>${s.custom?`<button data-del="${s.id}" style="color:var(--bad)">حذف</button>`:''}</footer>${wait?`<p class="hint">${s.wait?'تعذّر الوصول للمصدر. اضغط «فحص» للمحاولة مرة ثانية.':'الموقع اشتغل بس ما بيه فهرس كتب يقرأه التطبيق (OPDS أو JSON). جرّب رابط الفهرس بدل الصفحة الرئيسية.'}</p>`:''}</div>`}).join('')}</div>`;
}
function profile(){
 const days=[...Array(7)].map((_,i)=>6-i).map(o=>({k:dayKey(o),m:S.days[dayKey(o)]||0,o}));
 const mx=Math.max(S.set.goal,...days.map(d=>d.m));const dn=['أحد','اثنين','ثلاثاء','أربعاء','خميس','جمعة','سبت'];
 const tot=days.reduce((s,d)=>s+d.m,0);
 const ents=Object.entries(S.lib).filter(([id])=>S.books[id]);const done=ents.filter(([,e])=>e.s==='done');
 const srcs=new Set(ents.map(([id])=>S.books[id].src));
 const BD=[['book-open','أول كتاب',done.length>=1],['calendar-check','أسبوع متواصل',streak()>=7],['files','٥٠٠ صفحة',(S.stat.pages||0)>=500],['feather','قارئ الشعر',ents.some(([id])=>/ديوان|معلق/.test(S.books[id].t))],['highlighter-circle','٥ ملاحظات',Object.values(ANN()).reduce((n,m)=>n+Object.keys(m).length,0)>=5],['compass','مستكشف المصادر',S.src.some(s=>s.custom)],['stack','ثلاثة مصادر',srcs.size>=3],['trophy','خمسة كتب',done.length>=5]];
 return `<header class="phd"><h1><em><i class="ph-fill ph-user-circle"></i></em><span>حسابي</span></h1><p>تقدّمك اليومي، أوسمتك، وإعدادات التطبيق</p></header>
 <div class="gacc" id="gacc" ${GC?'':'hidden'}>${(gnbCfg().then(gAcc),gCard())}</div>
 <div class="chal"><div class="mut" style="color:#cdbfe0"><i class="ph-fill ph-trophy" style="color:var(--gold)"></i> تحدي قراءة ${ary(new Date().getFullYear())}</div>${done.length?`<b>${ar(done.length)}</b> <span>من ${ar(S.set.yearGoal)} كتاباً</span>`:`<span style="font:700 20px Amiri">هدفك ${ar(S.set.yearGoal)} كتاباً هذه السنة</span>`}<div class="bar"><b style="width:${Math.min(100,done.length/S.set.yearGoal*100)}%"></b></div></div>
 <h2>هذا الأسبوع <small>${ar(tot)} دقيقة</small></h2>
 <div class="week${tot?'':' wempty'}">${days.map(d=>`<div class="${d.o===0?'td':''}"><i style="height:${Math.round(d.m/mx*85)}%"></i>${dn[new Date(d.k).getDay()]}</div>`).join('')}${tot?'':`<div class="wnote"><span><i class="ph-duotone ph-book-open-text"></i></span><b>أسبوعك يبدأ بصفحة</b><small>خمس دقايق قراءة باليوم تكفي حتى تبني سلسلة أيام متتالية</small>${S.lastOpen&&S.books[S.lastOpen.id]?`<button class="btn" data-open="${esc(S.lastOpen.id)}"><i class="ph-fill ph-play"></i> كمّل «${esc(S.books[S.lastOpen.id].t.slice(0,22))}»</button>`:`<button class="btn" data-tab="explore"><i class="ph-bold ph-magnifying-glass"></i> ابدأ القراءة</button>`}</div>`}</div>
 <h2>الأوسمة <small>${ar(BD.filter(b=>b[2]).length)} من ${ar(BD.length)}</small></h2>
 <div class="badges">${BD.map(b=>`<div class="bdg ${b[2]?'on':''}"><span><i class="${b[2]?'ph-fill':'ph'} ph-${b[0]}"></i></span>${b[1]}</div>`).join('')}</div>
 <h2>الإعدادات</h2>
 <div class="set"><div><label>العربية أولاً</label><div class="mut">قدّم الكتب العربية في كل النتائج</div></div><button class="sw ${S.set.arFirst?'on':''}" data-act="arFirst" role="switch" aria-checked="${S.set.arFirst}" aria-label="العربية أولاً"></button></div>
 <div class="set"><div><label for="goal">الهدف اليومي</label><div class="mut" id="gv">${ar(S.set.goal)} دقيقة</div></div><input type="range" id="goal" min="5" max="120" step="5" value="${S.set.goal}"></div>
 <div class="set rmdset"><div><label for="rmdt">تذكير القراءة اليومي</label><div class="mut" id="rmdv">${(S.set.rmd||{}).on?'إشعار كل يوم بالوقت اللي تختاره، وما يوصلك إذا خلّصت هدفك':'إشعار يذكّرك تقرأ إذا ما وصلت هدف اليوم'}</div></div><div class="rmdc"><input type="time" id="rmdt" value="${String((S.set.rmd||{}).h??21).padStart(2,'0')}:${String((S.set.rmd||{}).m??0).padStart(2,'0')}" ${(S.set.rmd||{}).on?'':'disabled'} aria-label="وقت التذكير"><button class="sw ${(S.set.rmd||{}).on?'on':''}" data-act="rmd" role="switch" aria-checked="${!!(S.set.rmd||{}).on}" aria-label="تذكير القراءة اليومي"></button></div></div>
 <div class="set"><div><label for="yg">هدف السنة</label><div class="mut" id="ygv">${ar(S.set.yearGoal)} كتاباً</div></div><input type="range" id="yg" min="4" max="100" step="2" value="${S.set.yearGoal}"></div>
 <div class="set uiset"><div><label>شكل الواجهة</label><div class="mut">الأصلية أو العصرية بمربعات وكبسولات وأيقونات جديدة، وتگدر ترجع بأي وقت</div></div><div class="uiopts"><button class="uio ${uiM()?'':'on'}" data-ui="c"><span class="uipv c"><i></i><i></i><i></i></span>الأصلية</button><button class="uio ${uiM()?'on':''}" data-ui="m"><span class="uipv m"><i></i><i></i><i></i></span>العصرية</button></div></div>
 <div class="set afset"><div><label>خط التطبيق</label><div class="mut">يتغيّر بكل التطبيق مباشرة، وتگدر ترجع للأصلي بأي وقت</div></div><div class="afopts">${Object.entries(window.AF_LIST||{}).map(([k,v])=>`<button class="afo ${(S.set.af||'ekalem')===k?'on':''}" data-af="${k}" style="--aff:url(${v[1][0][0]})"><b class="afp" data-afp="${k}">مداد</b><small>${v[0]}</small></button>`).join('')}</div></div>
 <div class="set"><div><label>مظهر القارئ</label><div class="mut">فاتح، سيبيا، أو ليلي</div></div><div class="thm">${thm()}</div></div>
 <div class="set" style="border:0"><div><label>مسح بياناتي</label><div class="mut">يمسح المكتبة والتقدم من هذا الجهاز</div></div><button class="btn alt" data-act="reset">مسح</button></div><div class="set" style="border:0"><div><label>سجل الصوت</label><div class="mut">إذا وقفت التلاوة وحدها، انسخه وابعثه حتى نعرف السبب</div></div><button class="btn alt" data-act="alog">نسخ</button></div><p class="mut" style="margin:14px 0 0"><a href="/privacy" target="_blank" rel="noopener" style="text-decoration:underline;text-underline-offset:4px">سياسة الخصوصية</a></p><details class="credits"><summary>مصادر النصوص</summary><p>محاضرات الشيخ الوائلي وكتبه: al-waeli.com وal-waely.net وبودكاست Al Waeli Archive وarchive.org، وسيرته: al-waely.net · نهج البلاغة: OpenITI (CC BY-NC-SA 4.0) · مفاتيح الجنان: WWGTX/mafatih · منهاج الصالحين: sistani.org</p></details>`;
}
const TH={light:'#fff',sepia:'#f4ecd8',night:'#0f0c13'},THN={light:'فاتح',sepia:'سيبيا',night:'ليلي'};
const thm=()=>Object.keys(TH).map(k=>`<button class="${S.set.theme===k?'on':''}" style="background:${TH[k]}" data-th="${k}" aria-label="${THN[k]}"></button>`).join('');
const FONTS=[['eKalem','كالم'],['Amiri','أميري'],['Noto Naskh Arabic','نسخ'],['IBM Plex Sans Arabic','حديث']];

let deferred=null;const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent);
const installCard=()=>{let dis=false;try{dis=localStorage.getItem('midad-inst')==='x'}catch(e){}if(standalone()||dis||!(deferred||isIOS))return '';return `<div class="inst on"><img src="icons/icon-192.png?v=2" alt=""><div><b>ثبّت مداد على شاشتك</b><br>${deferred?'يفتح مثل التطبيق':'اضغط زر المشاركة ⬆︎ ثم «إضافة إلى الشاشة الرئيسية»'}</div>${deferred?'<button class="btn" data-act="install" style="min-height:38px;padding:0 14px">تثبيت</button>':''}<button class="x" data-act="instx" aria-label="إغلاق">✕</button></div>`};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;if(tab==='home')render()});
addEventListener('appinstalled',()=>{deferred=null;toast('تم تثبيت مداد ✓');render()});

let qt=0;
/* الأرقام تظهر بقيمتها مباشرة (العدّ المتحرك كان يعيد ترتيب الصفحة كل إطار) */
function countUp(){document.querySelectorAll('[data-count]').forEach(el=>{el.textContent=ar(+el.dataset.count);el.removeAttribute('data-count')})}
const buzz=()=>{try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}};
let lastTab=null;
/* مؤشر الشريط: موضعه يُحسب بالـCSS من ترتيب الزر فقط، فما ينفصل عنه مهما تغيّر حجم الشاشة */
function movePill(){const bs=[...document.querySelectorAll('.nav .nmain button')],i=bs.findIndex(b=>b.classList.contains('on')),nv=$('#nav');if(!nv)return;nv.style.setProperty('--i',Math.max(0,i));nv.classList.toggle('nopill',i<0)}
addEventListener('resize',movePill);
$('#nav').addEventListener('transitionend',movePill);
/* إبقاء الرئيسية حيّة: عند مغادرتها تُحفظ عناصرها كما هي، وعند الرجوع تُعاد فوراً بدل إعادة بنائها، ما لم تتغير بياناتها */
const tabStore={};
/* ===================== الشيخ أحمد الوائلي: محاضراته بالشهر والسنة، كتبه، شعره، سيرته ===================== */
let WLX=null,WLU=null,wlT='lec',wlM='',wlY='',wlQ='',wlC=null,wlEr=0,wlDrag=false,wlRel=null,wlDl='',wlLd=0;
const WL_MO=[['ramadan','رمضان'],['moharam','محرم'],['safar','صفر'],['rabee_awal','ربيع الأول'],['jamada2','جمادى الثانية'],['rajab','رجب'],['shaaban','شعبان'],['thi-alhiggah','ذي الحجة'],['undated','متنوعة']],WL_MN=Object.fromEntries(WL_MO);
const wlS=()=>S.wl||(S.wl={cur:null,r:1,fav:[],pos:{},dl:{}}),wlU=id=>{const X=WLX&&WLX.by.get(id);if(X&&X.u)return X.u;const [m,y,n]=id.split(':'),p=String(n).padStart(3,'0');return id==='poem'?'https://archive.org/download/AyohaAlramla_ahmadAlwaeli-.mp3/AyohaAlramla_ahmadAlwaeli-.mp3':`https://al-waeli.com/files/audio/lectures/${m==='undated'?'undated':y+'/'+m}/${p}.mp3`};
/* المصادر الثانية: كل واحد مجموعة لوحدها، والسيرفر يجمعها ويحدّثها وحده */
const WL_CO=[['pod','بودكاست منبر الوائلي','تسجيلات أصلية، وحلقات جديدة باستمرار','https://podcasters.spotify.com/pod/show/al-waeli-archive'],['fam','موقع أسرة الشيخ الرسمي','محاضرات منشورة بموقع مؤسسة الأسرة','https://al-waely.net/'],['arc','أرشيف الإنترنت','تسجيلات رفعها محبو الشيخ','https://archive.org/']];
let WLM=null,wlSt=false;
const wlHs=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)};
const wlBld=j=>{const all=[],by=new Map(),P={id:'poem',m:'poem',y:'',n:0,t:'قصيدة أيها الرملة، بصوته',l:'شعر'};by.set('poem',P);WL_MO.forEach(([m,l])=>{const o=j.m[m]||{};Object.keys(o).sort().forEach(y=>o[y].forEach(([n,t])=>{const x={id:`${m}:${y}:${n}`,m,y,n,t:t||'محاضرة '+ar(n),l:y?`${l} ${ary(y)}`:'محاضرات متنوعة'};all.push(x);by.set(x.id,x)}))});const X={all,xs:[],by,m:j.m,at:j.at};wlMix(X);return X};
/* نضيف مجموعات المواقع الثانية فوق الأرشيف الأساسي */
function wlMix(X){if(!X||!WLM)return;X.xs=[];WL_CO.forEach(([k,l])=>((WLM.o||{})[k]||[]).forEach(([t,u,d,s],i)=>{const x={id:'x:'+k+':'+wlHs(u),m:'x:'+k,y:'',n:i+1,t,l,u,d,s};X.xs.push(x);X.by.set(x.id,x)}))}
const wlRe=()=>{if(tab!=='waeli')return;const v=$('#view'),y=v.scrollTop,k=document.activeElement&&document.activeElement.id==='wlsr';if(k&&wlQ){$('#wlls').innerHTML=wlList();wlPt();return}render();v.scrollTop=y};
/* تحديث تلقائي: كل ٦ ساعات من تفتح القسم، وإذا موقع ما رد نبقى على نسخته السابقة */
let wlMB=0;
async function wlMore(){if(wlMB)return;wlMB=1;try{if(!WLM){WLM=await IDB.get('wl:x1').catch(()=>null);if(WLM){wlMix(WLX);wlRe()}}
 if(!WLM||Date.now()-WLM.t>6*36e5){const j=await getJSON('/api/waeli-more',45000);if(j.ok){const old=WLM&&WLM.o||{};WLM={t:j.bad&&j.bad.length?Date.now()-5*36e5:Date.now(),at:j.at,o:{...old,...j.o}};IDB.set('wl:x1',WLM).catch(()=>{});wlRel=null;wlMix(WLX);wlRe()}}}catch(e){}finally{wlMB=0}}
async function wlX(){if(WLX)return WLX;const c=await IDB.get('wl:v1').catch(()=>null),get=async()=>{const j=await getJSON('/api/waeli',30000);if(!j.ok)throw new Error('net');await IDB.set('wl:v1',j).catch(()=>{});return j};
 if(c&&c.m){WLX=wlBld(c);if(Date.now()-c.at>12*36e5)get().then(j=>{WLX=wlBld(j);wlRe()}).catch(()=>{});return WLX}return WLX=wlBld(await get())}
const openWaeli=()=>{tab='waeli';wlM='';wlQ='';$('#view').scrollTop=0;render()};
/* ---- المشغّل ---- */
function wlEl(){if(WLU)return WLU;const a=WLU=document.createElement('audio');a.id='wlau';a.preload='none';a.setAttribute('playsinline','');let h=$('#audhold');if(!h){h=document.createElement('div');h.id='audhold';h.hidden=true;document.body.appendChild(h)}h.appendChild(a);let last=0;
 a.addEventListener('play',()=>{if(R&&R.audio&&!R.audio.paused)R.audio.pause();if(MFDA&&MFDA!==a&&!MFDA.paused)MFDA.pause();const q=$('#qaudio');if(q&&!q.paused){qWantPlay=false;q.pause()}MFDA=a;wlMS();qMini();wlPt()});
 a.addEventListener('pause',()=>{if(!a.ended){wlKeep();qMini()}wlPt()});['playing','waiting'].forEach(v=>a.addEventListener(v,()=>{if(v==='playing')wlEr=0;wlPt()}));
 a.addEventListener('timeupdate',()=>{if(MSA===a&&kaNeed())kaOn();wlTk();if(!!$('#qmini')===(tab==='waeli'&&wlT==='lec'&&!$('#reader.on')))qMini();if(Date.now()-last>5000){last=Date.now();wlKeep()}});
 a.addEventListener('ended',()=>{if(wlC)wlS().pos[wlC.id]=[0,100];save();const n=wlNx(1);if(n)wlLoad(n,0,true);else wlPt()});
 a.addEventListener('error',()=>{if(!a.getAttribute('src')||a._up||!wlC)return;if(wlEr++<3)setTimeout(()=>{if(wlC)wlLoad(wlC,(wlS().pos[wlC.id]||[0])[0],true)},[1000,3000,8000][wlEr-1]);else{toast('هذي المحاضرة ما تشتغل من المصدر هسة، جرّب غيرها');wlPt()}});return a}
const wlKeep=()=>{const a=WLU;if(!wlC||!a||!a.readyState)return;const P=wlS().pos,t=Math.floor(a.currentTime);P[wlC.id]=[t,a.duration>0?Math.min(100,Math.round(t/a.duration*100)):0];const k=Object.keys(P);if(k.length>400)delete P[k[0]];save()};
/* التالية: بنفس الشهر والسنة، وبعدها السنة اللي وراها */
const wlNx=d=>{if(!wlC||!WLX||wlC.id==='poem')return null;const A=wlC.u?WLX.xs:WLX.all,i=A.findIndex(x=>x.id===wlC.id),x=i<0?null:A[i+d];return x&&x.m===wlC.m?x:null};
function wlMS(){const x=wlC;if(!x)return;MFDT={t:x.t,n:x.l,al:'الشيخ أحمد الوائلي',ic:'microphone-stage',go:()=>{wlT=x.id==='poem'?'poe':'lec';wlQ='';wlM='';tab='waeli';if($('#reader').classList.contains('on'))closeReader();render();$('#view').scrollTop=0;qMini()}};msOn(WLU,{title:x.t,artist:'الشيخ أحمد الوائلي، '+x.l,album:'مداد',art:'/icons/art/waeli.jpg',prev:()=>{if(WLU.currentTime>8)msSeek(WLU,0);else{const p=wlNx(-1);if(p)wlLoad(p,0,true)}},next:wlNx(1)?()=>wlLoad(wlNx(1),0,true):null})}
async function wlLoad(x,t,go){const a=wlEl(),o=wlS(),ch=wlC!==x;wlC=x;o.cur=x.id;save();a._up=0;let u=wlU(x.id);if(o.dl[x.id]){const b=await IDB.get('wla:'+x.id).catch(()=>null);if(b){if(a._b)URL.revokeObjectURL(a._b);u=a._b=URL.createObjectURL(b)}}
 a.src=u;a.playbackRate=a.defaultPlaybackRate=o.r||1;a.onloadedmetadata=()=>{a.playbackRate=o.r||1;if(t>2&&t<a.duration-5)a.currentTime=t};a._more=!!wlNx(1);if(MFDA===a)wlMS();if(go){kaOn();a.play().catch(()=>{})}if(ch)wlPaint();else wlPt()}
async function wlPlay(id){const x=WLX&&WLX.by.get(id);if(!x)return;const a=wlEl();if(wlC===x&&a.getAttribute('src')){if(a.paused){a._up=0;kaOn();a.play().catch(()=>{})}else{a._up=1;a.pause()}return}const p=wlS().pos[id];wlLoad(x,p&&p[1]<97?p[0]:0,true)}
function wlTk(){const k=$('#wlsk');if(!k||!wlC||wlDrag)return;const a=WLU,p=wlS().pos[wlC.id]||[0,0],D=a&&a.duration>0&&isFinite(a.duration)?a.duration:0,t=a&&a.readyState?a.currentTime:p[0],f=D?t/D*100:p[1];k.value=f*10;k.style.setProperty('--fill',f+'%');$('#wlt0').textContent=auFmt(t);$('#wlt1').textContent=D?'باقي '+auFmt(D-t):''}
function wlPt(){const on=!!WLU&&!WLU.paused,p=$('#wlnp');if(p){const b=p.querySelector('.njgo');if(b){b.innerHTML=`<i class="ph-fill ph-${on?'pause':'play'}"></i>`;b.setAttribute('aria-label',on?'إيقاف':'تشغيل')}p.classList.toggle('ld',on&&WLU.readyState<3)}
 document.querySelectorAll('[data-wlp]').forEach(b=>{const c=!!wlC&&b.dataset.wlp===wlC.id;b.classList.toggle('cur',c);b.classList.toggle('pl',c&&on)});wlTk()}
function wlNow(){const x=wlC||(WLX&&WLX.by.get(wlS().cur));if(!x||x.id==='poem')return '';wlC=x;const o=wlS(),dl=o.dl[x.id],fv=o.fav.includes(x.id);return `<div class="njh1"><small>${esc(x.l)}${x.u?(x.d?'، '+wlDt(x.d):''):x.m==='undated'?'':'، المحاضرة '+ar(x.n)}</small><h2>${esc(x.t)}</h2></div><input type="range" id="wlsk" min="0" max="1000" value="0" aria-label="موضع التشغيل"><div class="audtm"><span id="wlt0"></span><span id="wlt1"></span></div>
 <div class="njbt"><button data-wls="-15" aria-label="رجوع ١٥ ثانية"><i class="ph-bold ph-clock-counter-clockwise"></i><small>١٥</small></button><button data-wln="-1" aria-label="السابقة" ${wlNx(-1)?'':'disabled'}><i class="ph-bold ph-caret-right"></i></button><button class="njgo" data-wlgo="1" aria-label="تشغيل"><i class="ph-fill ph-play"></i></button><button data-wln="1" aria-label="التالية" ${wlNx(1)?'':'disabled'}><i class="ph-bold ph-caret-left"></i></button><button data-wls="30" aria-label="تقديم ٣٠ ثانية"><i class="ph-bold ph-clock-clockwise"></i><small>٣٠</small></button></div>
 <div class="wlxt"><button data-wlr="1" aria-label="سرعة الصوت">${ar(o.r||1)}×</button><button data-wlf="${x.id}" aria-pressed="${fv}"><i class="ph-${fv?'fill':'bold'} ph-heart"></i> ${fv?'بالمفضلة':'المفضلة'}</button><button data-wld="${x.id}" ${wlDl?'disabled':''}><i class="ph-bold ph-${dl?'check-circle':'download-simple'}"></i> <span id="wldl">${wlDl===x.id?'ينزل':dl?'محفوظة':'حفظ بدون نت'}</span></button></div>`}
/* ---- القوائم ---- */
const wlDt=d=>{const [y,m,k]=d.split('-').map(Number);return `${ar(k)} ${['كانون الثاني','شباط','آذار','نيسان','أيار','حزيران','تموز','آب','أيلول','تشرين الأول','تشرين الثاني','كانون الأول'][m-1]} ${ary(y)}`};
const wlRow=(x,s)=>{const p=wlS().pos[x.id];return `<button data-wlp="${x.id}"><span class="n">${ar(x.n)}</span><span class="t">${esc(x.t)}${s?`<small>${esc(x.l)}${s===2&&x.d?'، '+wlDt(x.d):''}</small>`:x.s?`<small>${ar(Math.round(x.s/60))} دقيقة${x.m==='x:pod'&&x.d?'، '+wlDt(x.d):''}</small>`:''}${p&&p[1]>1?`<i class="wlpg" style="--p:${p[1]}%"></i>`:''}</span><span class="d">${wlS().dl[x.id]?'<i class="ph-fill ph-check-circle" aria-label="محفوظة"></i>':''}<i class="ph-fill ph-play wlpi"></i></span></button>`};
const wlFind=()=>{const T=norm(wlQ).replace(/[^\p{L}\p{N}\s]/gu,' ').split(/\s+/).filter(Boolean).map(toLat);return WLX.all.concat(WLX.xs).filter(x=>{const h=norm(x.t+' '+(WL_MN[x.m]||x.l)+' '+x.y);return T.every(w=>h.includes(w))})};
function wlList(){const o=wlS();
 if(wlQ.trim().length>1){const H=wlFind();return `<p class="mut wlct">${H.length?ar(H.length)+' نتيجة':'ماكو محاضرة بهذا العنوان. جرّب كلمة من الآية أو اسم الشهر أو السنة.'}</p><div class="njal">${H.slice(0,150).map(x=>wlRow(x,1)).join('')}</div>`}
 if(wlM==='fav'||wlM==='dl'){const I=wlM==='fav'?o.fav:Object.keys(o.dl),L=I.map(i=>WLX.by.get(i)).filter(Boolean);return `<div class="wlbk"><button data-wlm=""><i class="ph-bold ph-arrow-right"></i> كل الشهور</button><b>${wlM==='fav'?'المفضلة':'محفوظة بدون نت'}</b></div><div class="njal">${L.map(x=>wlRow(x,1)).join('')||'<p class="mut njno">بعدها فارغة. افتح محاضرة واضغط زرها تحت المشغّل.</p>'}</div>`}
 if(wlM.startsWith('x:')){const c=WL_CO.find(z=>'x:'+z[0]===wlM),L=WLX.xs.filter(x=>x.m===wlM);return `<div class="wlbk"><button data-wlm=""><i class="ph-bold ph-arrow-right"></i> الرئيسية</button><b>${c[1]}</b></div><p class="mut wlct">${wlC1(L.length)}، من <a href="${c[3]}" target="_blank" rel="noopener">المصدر</a></p><div class="njal">${L.map(x=>wlRow(x)).join('')}</div>`}
 if(wlM){const M=WLX.m[wlM]||{},Y=Object.keys(M).sort();if(!Y.includes(wlY))wlY=Y[Y.length-1];return `<div class="wlbk"><button data-wlm=""><i class="ph-bold ph-arrow-right"></i> كل الشهور</button><b>${wlM==='undated'?'محاضرات متنوعة':'محاضرات '+WL_MN[wlM]}</b></div>${Y.length>1?`<div class="chips wlyr">${Y.map(y=>`<button class="chip ${y===wlY?'on':''}" data-wly="${y}">${ary(y)}</button>`).join('')}</div>`:''}<div class="njal">${WLX.all.filter(x=>x.m===wlM&&x.y===wlY).map(x=>wlRow(x)).join('')}</div>`}
 const cnt=m=>WLX.all.filter(x=>x.m===m).length,yr=m=>Object.keys(WLX.m[m]||{}).filter(Boolean).length,D=WLX.all[Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5)*131%WLX.all.length],nw=WLX.xs.filter(x=>x.d&&Date.now()-Date.parse(x.d)<40*864e5).sort((a,b)=>a.d<b.d?1:-1).slice(0,3),rec=Object.keys(o.pos).filter(i=>i!==(wlC&&wlC.id)&&o.pos[i][1]>1&&o.pos[i][1]<97).slice(-4).reverse().map(i=>WLX.by.get(i)).filter(x=>x&&x.id!=='poem');
 return `<button class="wlday" data-wlp="${D.id}"><small>محاضرة اليوم</small><b>${esc(D.t)}</b><span>${esc(D.l)}</span><i class="ph-fill ph-play"></i></button>
 ${rec.length?`<h2>كمّلها</h2><div class="njal">${rec.map(x=>wlRow(x,1)).join('')}</div>`:''}
 ${nw.length?`<h2>وصل حديثاً</h2><div class="njal">${nw.map(x=>wlRow(x,2)).join('')}</div>`:''}
 <h2>حسب الشهر</h2><div class="wlmo">${WL_MO.filter(([m])=>WLX.m[m]).map(([m,l])=>`<button data-wlm="${m}"><b>${l}</b><small>${wlC1(cnt(m))}${yr(m)>1?`، ${yr(m)===2?'سنتين':ar(yr(m))+(yr(m)>10?' سنة':' سنوات')}`:''}</small></button>`).join('')}</div>
 ${WLX.xs.length?`<h2>من مواقع ثانية</h2><div class="wlco">${WL_CO.map(([k,l,d])=>{const n=WLX.xs.filter(x=>x.m==='x:'+k).length;return n?`<button data-wlm="x:${k}"><span><b>${l}</b><small>${d}</small></span><em>${ar(n)}</em><i class="ph-bold ph-caret-left"></i></button>`:''}).join('')}</div>`:''}
 <div class="wllk"><a href="https://shiavoice.com/cat-1486" target="_blank" rel="noopener"><i class="ph-duotone ph-headphones"></i> أسئلة وأجوبة مع الشيخ، بموقع صوت الشيعة</a><a href="https://shiavoice.com/cat-8370" target="_blank" rel="noopener"><i class="ph-duotone ph-book-open-text"></i> دروسه بالتفسير، بموقع صوت الشيعة</a></div>
 <div class="wlqk"><button data-wlm="fav"><i class="ph-duotone ph-heart"></i> المفضلة <small>${ar(o.fav.length)}</small></button><button data-wlm="dl"><i class="ph-duotone ph-cloud-arrow-down"></i> بدون نت <small>${ar(Object.keys(o.dl).length)}</small></button></div>`}
const wlBook=x=>{const b=wlB(x);MEM[b.id]=b;return `<button class="wlb" data-open="${esc(b.id)}">${cover(b)}<b>${esc(x[1])}</b>${x[3]?`<small>${esc(x[3])}</small>`:''}</button>`};
const wlC1=n=>n===1?'محاضرة وحدة':n===2?'محاضرتين':ar(n)+(n<11?' محاضرات':' محاضرة');
/* كتب من أرشيف الإنترنت يجمعها السيرفر وحده */
const wlXB=()=>((WLM&&WLM.o.bk)||[]).map(([i,t,a])=>mkB({src:'ia',media:'texts',key:i,t,a:a||'أرشيف الإنترنت',lang:'ar',kind:'ia',ref:i,cover:`https://archive.org/services/img/${enc(i)}`}));
const wlSB=x=>mkB({src:'wl',key:'s'+wlHs(x[1]),t:x[0],a:'مجموعة دراسات الوائلي',lang:'ar',kind:'link',link:x[1],ltype:'pdf',d:'من مجموعة بحوث ومقالات عن الشيخ بأرشيف الإنترنت'});
const wlSR=x=>{const b=wlSB(x);MEM[b.id]=b;return `<button data-open="${esc(b.id)}"><b>${esc(x[0])}</b><small>${x[2]>1048576?ar(Math.round(x[2]/1048576))+' ميگا':ar(Math.max(1,Math.round(x[2]/1024)))+' كيلو'}</small></button>`};
const wlStL=()=>((WLM&&WLM.o.st)||[]).filter(x=>!/سيرة اهل البيت/.test(x[0]));
function wlStH(){const L=wlStL();if(!L.length)return '';return `<h2>دراسات عن شعره وفكره <small>${ar(L.length)}</small></h2><div class="wlst">${(wlSt?L:L.slice(0,8)).map(wlSR).join('')}</div>${L.length>8&&!wlSt?`<button class="btn alt full" data-wlst="1">كل الدراسات</button>`:''}`}
const wlG=g=>WL_BK.filter(x=>x[2]===g);
const WL_LIFE=[['1928','النجف الأشرف','ولد بالنجف يوم ٣ أيلول، ١٧ ربيع الأول ١٣٤٧هـ'],['1952','منتدى النشر','تخرج من ثانوية منتدى النشر بالنجف'],['1962','كلية الفقه','بكالوريوس بالعربية والعلوم الإسلامية'],['1968','جامعة بغداد','ماجستير، ورسالته «أحكام السجون بين الشريعة والقانون»'],['1972','جامعة القاهرة','دكتوراه من دار العلوم، وأطروحته «استغلال الأجير وموقف الإسلام منه»'],['1975','القاهرة','دبلوم بالاقتصاد من معهد البحوث والدراسات العربية'],['1979','دمشق','ترك العراق، وبقى بالمهجر ٢٤ سنة، يقرأ بالكويت والخليج ولبنان ولندن'],['2003','الكاظمية','رجع للعراق يوم ٤ تموز، وتوفي يوم ١٤ تموز، ودفن بالنجف قرب مرقد كميل بن زياد']];
function wlPoe(){const x=WLX?WLX.by.get('poem'):null;return `<h2>دواوينه للقراءة</h2><div class="wlshf two">${wlG('dw').map(wlBook).join('')}</div>
 ${x?`<h2>بصوته</h2><button class="wlday" data-wlp="poem"><small>قصيدة مسموعة، ٥:٤٩</small><b>أيها الرملة</b><span>من مراثيه بالإمام الحسين عليه السلام</span><i class="ph-fill ph-play"></i></button>`:''}
 ${(()=>{const p=WLX?WLX.xs.concat(WLX.all).filter(x=>/قصيد|أبيات|ابيات|شعر/.test(x.t)).slice(0,20):[];return p.length?`<h2>محاضرات بيها شعر</h2><div class="njal">${p.map(x=>wlRow(x,1)).join('')}</div>`:''})()}
 <h2>عن شعره</h2><p class="wlp">إله أربعة دواوين مطبوعة: الأول والثاني بدون عنوان خاص، والثالث «إيقاع الفكر»، والرابع «الشعر الواله في النبي وآله». ديوانه الجامع فوق يضم أغلبها.</p>${wlStH()}`}
function wlLib(){return `<h2>مؤلفاته</h2><div class="wlshf">${wlG('own').map(wlBook).join('')}</div><h2>محاضراته مكتوبة</h2><div class="wlshf">${wlG('lec').map(wlBook).join('')}</div>
 <h2>محاضرات الوائلي <small>${ar(15)} جزء</small></h2><div class="wlvol">${wlG('vol').map((x,i)=>{const b=wlB(x);MEM[b.id]=b;return `<button data-open="${esc(b.id)}"><span>الجزء</span><b>${ar(i+1)}</b></button>`}).join('')}</div>
 ${(()=>{const p=((WLM&&WLM.o.st)||[]).filter(x=>/سيرة اهل البيت/.test(x[0]));return p.length?`<h2>سيرة أهل البيت من محاضراته</h2><div class="wlst">${p.map(wlSR).join('')}</div>`:''})()}
 <section id="wlrel" ${wlRel&&!wlRel.length?'hidden':''}><h2>عنه وبمكتبات ثانية</h2><div class="rail" id="wlrl">${wlRel?wlRel.map((b,i)=>card(b,i)).join(''):'<div class="skel"></div>'.repeat(3)}</div></section>`}
function wlBio(){return `<h2>من سيرته</h2><ol class="wltl">${WL_LIFE.map(x=>`<li><b>${ary(x[0])}</b><div><h3>${x[1]}</h3><p>${x[2]}</p></div></li>`).join('')}</ol><p class="wlp">عُرف بعميد المنبر الحسيني، ومؤسسة عائلته تذكر إن محفوظ منه أكثر من ١٥٠٠ محاضرة مسموعة. أسلوبه يبدأ بآية، ويفسرها، ويربطها بحياة الناس، ويختم بمصيبة كربلاء.</p>
 <div class="wllk"><a href="https://al-waely.net/waely-life/" target="_blank" rel="noopener"><i class="ph-duotone ph-user"></i> سيرته المفصلة بالموقع الرسمي</a><a href="https://al-waeli.com/video/" target="_blank" rel="noopener"><i class="ph-duotone ph-play"></i> محاضراته المرئية</a></div>${WLM&&WLM.o.nw?`<h2>من أخبار مؤسسة الأسرة</h2><div class="wlst">${WLM.o.nw.slice(0,8).map(x=>`<a href="${esc(x[1])}" target="_blank" rel="noopener"><b>${esc(x[0])}</b><small>${wlDt(x[2])}</small></a>`).join('')}</div>`:''}`}
const WL_ART=`<svg viewBox="0 0 200 170" aria-hidden="true"><defs><radialGradient id="wlg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffc56b" stop-opacity=".75"/><stop offset="1" stop-color="#ffc56b" stop-opacity="0"/></radialGradient></defs><circle class="wlgl" cx="46" cy="58" r="56" fill="url(#wlg)"/><g fill="none" stroke="#f0b45f" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M46 0v36M38 36h16l5 10v22l-5 9H38l-5-9V46zM46 77v8"/><path fill="#ffd48f" stroke="none" d="M46 48c5 6 6 9 6 12a6 6 0 0 1-12 0c0-3 1-6 6-12z"/><path fill="#6f4424" d="M70 160v-14h16v-14h16v-14h16v-14h16V90h46v70z"/><path fill="#4c2c16" d="M138 160v-34c0-10 7-15 14-20 7 5 14 10 14 20v34z"/><path fill="#6f4424" d="M134 90V48h46v42"/><path fill="#2a160b" d="M142 90V68c0-8 7-13 15-19 8 6 15 11 15 19v22z"/><path fill="#8a5730" d="M130 48h54M136 48c0-14 10-20 21-30 11 10 21 16 21 30z"/><path d="M157 18V8M154 4a4 4 0 1 0 5 5"/><path d="M66 128l60-54M74 120v26M90 106v26M106 92v26M122 78v26"/><path d="M56 160h136"/></g></svg>`;
function waeli(){const tb=[['lec','المحاضرات','headphones'],['lib','الكتب','books'],['poe','الشعر','feather'],['bio','السيرة','user']];
 const body=wlT==='lib'?wlLib():wlT==='poe'?wlPoe():wlT==='bio'?wlBio():WLX?`<div id="wlnp" ${(wlC||wlS().cur)&&wlNow()?'':'hidden'}>${wlNow()}</div><label class="njsr"><i class="ph-bold ph-magnifying-glass"></i><input id="wlsr" type="search" value="${esc(wlQ)}" placeholder="كلمة من العنوان، شهر، أو سنة" enterkeyhint="search" autocomplete="off"></label><div id="wlls">${wlList()}</div><p class="mut njcr">المصادر: <a href="https://al-waeli.com/" target="_blank" rel="noopener">موقع الشيخ الوائلي</a>، <a href="https://al-waely.net/" target="_blank" rel="noopener">موقع أسرته</a>، <a href="https://podcasters.spotify.com/pod/show/al-waeli-archive" target="_blank" rel="noopener">بودكاست منبره</a>، <a href="https://archive.org/" target="_blank" rel="noopener">أرشيف الإنترنت</a></p>`:wlLd===2?'<div class="lstate"><b>ما وصلنا لفهرس المحاضرات</b><span>تأكد من النت وجرّب مرة ثانية.</span><button class="btn" data-wlre="1">إعادة المحاولة</button></div>':'<div class="lstate"><span class="spin">◌</span><b>يجهّز المحاضرات</b></div>';
 return mgTop('المكتبة الإسلامية',wlT==='lec'&&(wlM||wlQ)?'data-wlm=""':'data-act="nhome"')+`<header class="wlhero">${WL_ART}<div><h1>الشيخ أحمد الوائلي</h1><p>عميد المنبر الحسيني<br>${ary(1928)} إلى ${ary(2003)}</p></div></header><div class="wltb" role="tablist">${tb.map(([k,l,i])=>`<button role="tab" aria-selected="${wlT===k}" data-wlt="${k}"><i class="ph-${wlT===k?'fill':'duotone'} ph-${i}"></i>${l}</button>`).join('')}</div><div class="wlbd">${body}</div>`}
function wlHook(){wlMore();if(!WLX&&wlLd!==2&&wlLd!==1){wlLd=1;wlX().then(()=>{wlLd=0;const c=WLX.by.get(wlS().cur);if(c&&!wlC)wlC=c;if(tab==='waeli')wlPaint(1)}).catch(()=>{wlLd=2;if(tab==='waeli')wlPaint(1)})}
 if(wlT==='lib'&&!wlRel)Promise.allSettled([A.ia.search('أحمد الوائلي',{}),A.af.search('الوائلي',{})]).then(r=>{const seen=new Set(),ok=/احمد ?الوايلي|احمد ?الوائلي|الشيخ الوائلي|محاضرات الوائلي|كشكول الوائلي|الوائلي تراث|الدكتور الوائلي/;wlRel=[...wlXB(),...r.flatMap(x=>x.status==='fulfilled'?x.value:[])].filter(b=>{const t=norm(b.t+' '+(b.a||'')),k=norm(b.t);if(!ok.test(t)||b.kind==='audio'||b.media==='audio'||seen.has(k))return false;seen.add(k);MEM[b.id]=b;return true}).slice(0,24);const e=$('#wlrl');if(e){e.innerHTML=wlRel.map((b,i)=>card(b,i)).join('');$('#wlrel').hidden=!wlRel.length}});
 wlBind();wlPt();if($('#qmini'))qMini()}
function wlPaint(f){if(tab!=='waeli')return;const v=$('#view'),y=v.scrollTop;if(f||wlT!=='lec'||!$('#wlnp')){const k=document.activeElement&&document.activeElement.id==='wlsr';render();v.scrollTop=y;if(k)$('#wlsr')?.focus();return}const p=$('#wlnp');p.innerHTML=wlNow();p.hidden=!p.innerHTML;wlBind();wlPt()}
function wlBind(){const k=$('#wlsk');if(k){k.oninput=()=>{wlDrag=true;k.style.setProperty('--fill',k.value/10+'%');if(WLU&&WLU.duration)$('#wlt0').textContent=auFmt(WLU.duration*k.value/1000)};k.onchange=()=>{wlDrag=false;if(WLU&&WLU.readyState&&WLU.duration){msSeek(WLU,WLU.duration*k.value/1000);wlKeep()}wlTk()}}
 const i=$('#wlsr');if(i)i.oninput=()=>{wlQ=i.value;$('#wlls').innerHTML=wlList();wlPt()}}
async function wlSave(id){const o=wlS();if(o.dl[id]){if(!confirm('تحذف نسخة المحاضرة المحفوظة بجهازك؟'))return;await IDB.del('wla:'+id).catch(()=>{});delete o.dl[id];save();wlPaint();return}
 wlDl=id;wlPaint();try{const b=await fetchProg(wlU(id),(g,t)=>{const e=$('#wldl');if(e&&wlC&&wlC.id===id)e.textContent=t?ar(Math.floor(g/t*100))+'٪':mbs(g)});if(b.size<2e4)throw 0;await IDB.set('wla:'+id,b.type&&/audio/.test(b.type)?b:new Blob([b],{type:'audio/mpeg'}));o.dl[id]=b.size;save();toast('انحفظت، تشتغل بدون نت')}catch(e){toast('ما كمل الحفظ. تأكد من النت والمساحة وجرّب مرة ثانية')}wlDl='';wlPaint()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-wlp],[data-wlt],[data-wlm],[data-wly],[data-wls],[data-wln],[data-wlgo],[data-wlr],[data-wlf],[data-wld],[data-wlre],[data-wlst]');if(!b||b.disabled)return;const d=b.dataset,o=wlS(),V=$('#view');
 if(d.wlp){buzz();wlPlay(d.wlp)}else if(d.wlt){wlT=d.wlt;wlM='';wlQ='';const y=V.scrollTop;render();V.scrollTop=Math.min(y,170);if(WLU&&!WLU.paused)qMini()}
 else if('wlm' in d){wlM=d.wlm;wlQ='';render();const t=$('#wlls');V.scrollTop=d.wlm&&t?Math.max(0,t.offsetTop-V.offsetTop-70):0;const c=document.querySelector('.wlyr .on');if(c)c.parentElement.scrollLeft=c.offsetLeft-c.parentElement.clientWidth/2}
 else if(d.wly){wlY=d.wly;const c=document.querySelector('.wlyr'),x=c.scrollLeft;$('#wlls').innerHTML=wlList();document.querySelector('.wlyr').scrollLeft=x;wlPt()}
 else if(d.wls&&WLU&&WLU.readyState){msSeek(WLU,Math.max(0,Math.min(WLU.duration-1,WLU.currentTime+ +d.wls)));wlTk()}
 else if(d.wln){const x=wlNx(+d.wln);if(x)wlLoad(x,0,true)}else if(d.wlgo&&wlC)wlPlay(wlC.id);
 else if(d.wlr){const Q=[1,1.25,1.5,1.75,.85];o.r=Q[(Q.indexOf(o.r||1)+1)%Q.length];save();if(WLU)WLU.playbackRate=WLU.defaultPlaybackRate=o.r;b.textContent=ar(o.r)+'×'}
 else if(d.wlf){o.fav=o.fav.includes(d.wlf)?o.fav.filter(x=>x!==d.wlf):[d.wlf,...o.fav];save();wlPaint()}else if(d.wld)wlSave(d.wld);else if(d.wlst){wlSt=true;const y=V.scrollTop;render();V.scrollTop=y}else if(d.wlre){wlLd=0;render()}});
/* ===================== شبكة الفكر: المكتبة كاملة بفهرسها (أقسام، موضوعات، مؤلفون) ===================== */
let FK=null,fkEr=0,fkB=0,fkT='sec',fkQ='',fkF='',fkL=null,fkSt=[],fkFrom='home',fkOp='',fkN=0,fkQt=0,fkY=0,fkAll=false;
const fkKey=()=>[FK&&FK.at,fkEr,fkT,fkQ,fkF,fkOp,fkAll,S.set.theme,fkL&&[fkL.k,fkL.v,fkL.s,fkL.i.length,fkL.b,fkL.e,fkL.m,fkL.f],fkL&&fkL.k==='q'?FC&&FC.rows.length:(S.fkh||[]).join()].join('|');
const fkBook=x=>{const b=mkB({src:'af',key:x.id,t:x.t,a:x.a||'',lang:'ar',kind:'link',link:`https://alfeker.net/b/${x.id}/`,ltype:'pdf',afdl:x.dl||'',cover:x.cover||''});MEM[b.id]=afCv(b);return b};
const fkC=n=>n===1?'كتاب واحد':n===2?'كتابين':ar(n)+(n>2&&n<11?' كتب':' كتاب');
const openFikr=()=>{fkFrom=tab==='fikr'?fkFrom:tab;tabY[tab]=$('#view').scrollTop;tab='fikr';fkL=null;fkSt=[];fkQ='';$('#view').scrollTop=0;render()};
/* الفهرس محفوظ بالجهاز ويتحدث من الموقع كل ١٢ ساعة */
async function fkIdx(){if(fkB)return;fkB=1;try{if(!FK){FK=await IDB.get('fk:v2').catch(()=>null);if(FK&&tab==='fikr'&&!fkL)render()}
 if(!FK||Date.now()-FK.t>12*36e5){const j=await getJSON('/api/alfeker?idx=1&v=2',45000);if(!j.ok)throw new Error('net');j.t=Date.now();const first=!FK;FK=j;IDB.set('fk:v2',j).catch(()=>{});if(tab==='fikr'&&!fkL){const v=$('#view'),y=v.scrollTop;if(!fkF){render();v.scrollTop=first?0:y}}}fkEr=0}catch(e){if(!FK){fkEr=1;if(tab==='fikr'&&!fkL)render()}}finally{fkB=0}}
/* ===== محرك البحث: فهرس كل الكتب بالجهاز، والبحث يفهم الأسماء والألقاب والأخطاء الإملائية ===== */
let FC=null,fcB=0,fcPr=0,fcX=null;
const fcBook=r=>fkBook({id:String(r[0]),t:r[1],a:r[2],cover:r[3]?(r[3].startsWith('http')?r[3]:'https://alfeker.net/uploads/pictures/'+r[3]):'',dl:r[4]===1?String(r[0]):r[4]?String(r[4]):''});
async function fcReady(){if(FC)return FC;const d=await IDB.get('fc:v1').catch(()=>null);if(d&&d.rows&&d.rows.length>200&&!FC)FC=d;return FC}
/* أول مرة ينزل الفهرس على دفعات والبحث يشتغل على اللي وصل، وبعدها الكتب الجديدة تنضاف وحدها */
async function fcLoad(){if(fcB)return;fcB=1;try{await fcReady();const n=FK&&FK.n||5800;
 if(FC&&FC.done){const have=new Set(FC.rows.map(r=>r[0])),add=((FK&&FK.new)||[]).filter(x=>x.t&&!have.has(+x.id)).map(x=>[+x.id,x.t,x.a||'',(x.cover||'').replace('https://alfeker.net/uploads/pictures/',''),x.dl===x.id?1:+x.dl||0]);if(add.length){FC.rows=[...add,...FC.rows];fcX=null;IDB.set('fc:v1',FC).catch(()=>{})}
  if(Date.now()-FC.at<14*864e5&&n-FC.rows.length<25)return}
 const N=Math.ceil(n/24/8)+1,out=[],Q=Array.from({length:N},(_,i)=>i),old=FC&&FC.done?FC:null;let dn=0,ms=0;const get=async p=>{for(let k=0;;k++){try{const j=await getJSON(`/api/alfeker?cat=1&page=${p}&n=8`,45000);if(j.ok)return j.rows;throw 0}catch(e){if(k>2)throw new Error('net');await new Promise(z=>setTimeout(z,1500*(k+1)))}}};
 const flat=()=>{const s=new Set(),o=[];out.forEach(l=>l&&l.forEach(r=>{if(!s.has(r[0])){s.add(r[0]);o.push(r)}}));return o};
 await Promise.all([0,1,2].map(async()=>{while(Q.length){const i=Q.shift();try{out[i]=await get(i*8+1)}catch(e){if(++ms>2)throw e}dn++;fcPr=Math.round(dn/N*100);if(!old){FC={at:Date.now(),rows:flat(),done:false};fcX=null;clearTimeout(fcLoad.t);fcLoad.t=setTimeout(fkQr,700)}}}));
 const rows=flat();if(rows.length<200)throw new Error('few');FC={at:ms?Date.now()-13*864e5:Date.now(),rows,done:true};fcX=null;IDB.set('fc:v1',FC).catch(()=>{});fcPr=100;clearTimeout(fcLoad.t);fkQr()}catch(e){if(FC&&!FC.done&&!FC.rows.length)FC=null;fcPr=-1;fkQr()}finally{fcB=0}}
/* توحيد الكتابة: همزات، تاء مربوطة، حروف فارسية، أرقام، و«عبد الله» و«عبدالله» */
const fcN=t=>norm(t).replace(/[\u0670\u06D6-\u06ED]/g,'').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/ء/g,'').replace(/ی/g,'ي').replace(/[کگ]/g,'ك').replace(/پ/g,'ب').replace(/چ/g,'ج').replace(/ژ/g,'ز').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\p{L}\p{N}]+/gu,' ').replace(/(^| )عبد (?=\S)/g,'$1عبد').replace(/(^| )ابي (?=\S)/g,'$1ابو ').replace(/ {2,}/g,' ').trim();
const FC_ST=new Set('شيخ سيد دكتور علامه حجه اسلام مسلمين ميرزا ملا حاج حاجي استاذ محقق فقيه مرجع مولي مير ايه اللهالعظمي عظمي ع ص قدس سره رحمه ره دام ظله عليه عليهم عليها عليهما سلام كتاب كتب مولف مولفات تاليف في من عن الي مع بن ابن بنت و او هو هي ما هذا جزء ج مجلد اجزا مجلدات'.split(' '));
const fcSt=w=>{let x=w;if(/^(?:وال|بال|كال|فال)./.test(x)&&x.length>5)x=x.slice(3);else if(/^لل./.test(x)&&x.length>4)x=x.slice(2);else if(/^ال./.test(x)&&x.length>3)x=x.slice(2);return x};
/* هيكل الكلمة: الحروف المتشابهة بالصوت وحدة، وبدون حروف المد بالوسط */
const fcSk=w=>{const x=w.replace(/[ظ]/g,'ض').replace(/ذ/g,'ز').replace(/[ثص]/g,'س').replace(/ط/g,'ت').replace(/غ/g,'ق');return x[0]+x.slice(1).replace(/[اوي]/g,'').replace(/(.)\1/g,'$1')};
function fcEd(a,b,m){const n=a.length,k=b.length;if(Math.abs(n-k)>m)return 9;let p=Array.from({length:k+1},(_,i)=>i),pp=null;for(let i=1;i<=n;i++){const c=[i];let lo=i;for(let j=1;j<=k;j++){let v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));if(pp&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,pp[j-2]+1);c[j]=v;if(v<lo)lo=v}if(lo>m)return 9;pp=p;p=c}return p[k]}
const fcIdx=()=>fcX&&fcX.src===FC?fcX:(fcX=fcMk(FC.rows),fcX.src=FC,fcX);
function fcMk(rows){const V=new Map(),D=[],AU=new Map(),put=(w,raw,i,f)=>{let e=V.get(w);if(!e)V.set(w,e={w,raw,c:0,t:[],a:[],k:fcSk(w)});e.c++;if(e[f][e[f].length-1]!==i)e[f].push(i)};
 rows.forEach((r,i)=>{const nt=fcN(r[1]),na=fcN(r[2]);const d={r,nt,na,st:nt.split(' ').map(fcSt),sa:na.split(' ').map(fcSt)};D.push(d);nt.split(' ').forEach(w=>w&&put(fcSt(w),w,i,'t'));na.split(' ').forEach(w=>w&&put(fcSt(w),w,i,'a'));
  String(r[2]||'').split(/\s*[،,؛]\s*/).forEach(n=>{if(n.length<4)return;const s=fcN(n).split(' ').map(fcSt),k=s.filter(w=>!FC_ST.has(w)).join(' ');if(!k)return;const a=AU.get(k)||{k,n,s:new Set(s),b:[]};a.b.push(i);AU.set(k,a)})});
 return {V,L:[...V.values()],D,AU:[...AU.values()].sort((a,b)=>b.b.length-a.b.length)}}
const FC_SY=[['امير المومنين','الامام علي','علي ابو طالب','حيدر الكرار'],['سيد الشهداء','الامام الحسين','ابو عبدالله الحسين'],['صاحب الزمان','الامام المهدي','المهدي المنتظر','الامام الحجه','القايم'],['فاطمه الزهراء','الصديقه الطاهره','سيده النساء'],['باب الحوايج','موسي الكاظم','موسي جعفر'],['الامام الصادق','جعفر الصادق'],['الامام الرضا','علي موسي الرضا'],['زين العابدين','الامام السجاد'],['النبي الاعظم','رسول الله','النبي محمد'],['عاشوراء','كربلاء','الطف','مقتل الحسين'],['الدعاء','ادعيه'],['الزياره','الزيارات'],['السيستاني','المرجع الاعلي'],['الصلاه','صلوات'],['الشيعه','التشيع'],['تفسير القران','علوم القران'],['العقايد','العقيده','اصول الدين'],['الاخلاق','تهذيب النفس'],['الغيبه','الظهور','علامات الظهور'],['ابو الفضل','العباس علي','قمر بني هاشم']].map(g=>g.map(fcN));
/* الكلمات المطابقة من مفردات المكتبة: نفسها، بدايتها، جزء منها، أو قريبة منها إملائياً */
function fcW(X,q){const o=[],sk=fcSk(q),m=q.length>=7?2:q.length>=4?1:0;for(const e of X.L){const w=e.w;let v=0;if(w===q)v=1;else if(q.length>=2&&w.startsWith(q))v=w.length-q.length<=2?.86:.74;else if(q.length>=4&&w.includes(q))v=.62;else if(q.length>=3){if(m&&Math.abs(w.length-q.length)<=m){const d=fcEd(q,w,m);if(d<=m)v=d===1?.46:.34}if(!v&&sk.length>=3&&e.k===sk)v=.42}if(v)o.push([e,v])}return o}
function fcRun(X,T,mode){const n=X.n||X.D.length,S=new Map(),I=T.map(q=>{const W=fcW(X,q),bt=new Map(),ba=new Map();let df=0;for(const [e,v] of W){if(v>=.6)df+=e.c;e.t.forEach(i=>{if((bt.get(i)||0)<v)bt.set(i,v)});e.a.forEach(i=>{if((ba.get(i)||0)<v)ba.set(i,v)})}return {bt,ba,w:Math.log(1+n/(1+df)),best:W.reduce((a,x)=>x[1]>a?x[1]:a,0),W}});
 I.forEach((x,t)=>{const seen=new Set([...x.bt.keys(),...x.ba.keys()]);seen.forEach(i=>{const a=x.bt.get(i)||0,b=x.ba.get(i)||0;let s=S.get(i);if(!s)S.set(i,s={t:Array(T.length).fill(0),a:Array(T.length).fill(0)});s.t[t]=a;s.a[t]=b})});
 const W=I.reduce((a,x)=>a+x.w,0)||1,ph=T.join(' '),out=[];S.forEach((s,i)=>{const d=X.g?X.g(i):X.D[i],b=T.map((_,t)=>mode==='a'?s.a[t]:Math.max(s.t[t],s.a[t])),mn=Math.min(...b),hit=b.filter(v=>v>0).length;if(!hit)return;let sc=b.reduce((a,v,t)=>a+v*I[t].w,0)/W;const at=Math.min(...s.t),aa=Math.min(...s.a);let f='m';if(aa>0&&aa>=at-.01){f='a';sc+=.35*aa}else if(at>0){f='t';sc+=.3*at}if(at>0&&T.length>1&&d.st.join(' ').includes(ph))sc+=.35;if(aa>0&&T.length>1&&d.sa.join(' ').includes(ph))sc+=.3;if(d.st[0]===T[0]&&at>.6)sc+=.2;if(d.st.join(' ')===ph)sc+=.8;if(at>.6)sc+=.12*Math.min(1,T.length/Math.max(1,d.st.length));out.push({i,r:d.r,s:sc+(d.r[5]||0),f,mn,hit})});return {out,I}}
function fcFind(q,X=fcIdx(),sc=FK&&[['sec',FK.sec],['top',FK.top]]){let n=fcN(q),mode='';if(/^(?:مولفات|تاليف|كتب (?:ال)?(?:شيخ|سيد|دكتور|علامه|ميرزا|مرجع))(?: |$)/.test(n))mode='a';n=n.replace(/^كتب (?:عن|في) /,'');/* كلمتين ملزوقات مثل «شرفالدين» */
 n=n.split(' ').map(w=>{if(w.length<6||X.V.has(fcSt(w)))return w;let b=w,m=0;for(let i=3;i<=w.length-3;i++){const x=X.V.get(fcSt(w.slice(0,i))),y=X.V.get(fcSt(w.slice(i)));if(x&&y&&Math.min(x.c,y.c)>m){m=Math.min(x.c,y.c);b=w.slice(0,i)+' '+w.slice(i)}}return b}).join(' ');
 let T=[...new Set(n.split(' ').map(fcSt))].filter(Boolean),U=T.filter(w=>!FC_ST.has(w));if(U.length)T=U;T=T.slice(0,8);const R={main:[],near:[],au:[],sc:[],fix:'',q:n,T};if(!T.length)return R;
 const by=(a,b)=>b.s-a.s||a.i-b.i;let G=fcRun(X,T,mode);if(T.length>1&&T.includes('امام')&&!G.out.some(x=>x.mn>=.6)){T=R.T=T.filter(w=>w!=='امام');G=fcRun(X,T,mode)}const A=G.out;R.main=A.filter(x=>x.mn>=.6).sort(by);let mx=[];
 /* حرف زايد أو ناقص بالكلمة: نصححها ونعرض التصحيح */
 const bad=G.I.map((x,t)=>x.best<.6&&x.W.length?x.W.reduce((a,z)=>z[1]>a[1]+.02||(Math.abs(z[1]-a[1])<=.02&&z[0].c>a[0].c)?z:a):null);
 if(!R.main.length&&bad.some(Boolean)&&G.I.every((x,t)=>x.best>=.6||bad[t])){const T2=T.map((w,t)=>bad[t]?bad[t][0].w:w),g=fcRun(X,T2,mode).out.filter(x=>x.mn>=.6).sort(by);if(g.length){R.main=g;R.fix=T.map((w,t)=>bad[t]?bad[t][0].raw:(fcN(q).split(' ').find(z=>fcSt(z)===w)||w)).join(' ');T=T2;R.T=T2}}
 /* كلمة بالعنوان وكلمة بالمؤلف: نتيجة أساسية بس إذا ماكو أدق منها */
 if(R.main.some(x=>x.f!=='m')){mx=R.main.filter(x=>x.f==='m');R.main=R.main.filter(x=>x.f!=='m')}
 const S=new Set(R.main.map(x=>x.i)),N=[];const add=l=>l.forEach(x=>{if(!S.has(x.i)){S.add(x.i);N.push(x)}});
 add(mx.slice(0,10));
 for(const g of FC_SY){const h=g.find(p=>(' '+n+' ').includes(' '+p+' ')||(' '+n+' ').includes(' '+p.replace(/^ال/,'')+' '));if(h)g.filter(p=>p!==h).forEach(p=>add(fcRun(X,p.split(' ').map(fcSt).filter(w=>!FC_ST.has(w)),'').out.filter(x=>x.mn>=.8&&x.f!=='a').sort(by).slice(0,14)))}
 if(R.main.length<10)add(A.filter(x=>x.mn>0).sort(by).slice(0,12));
 if(!R.main.length&&!N.length&&T.length>1)add(A.filter(x=>x.hit>=T.length-1).sort(by).slice(0,18));
 if(!R.main.length&&!N.length&&T.length>1)add(A.filter(x=>x.s>.3).sort(by).slice(0,12));R.near=N.slice(0,24);
 const all=(set,m)=>T.every(w=>[...set].some(z=>z===w||(w.length>=3&&z.startsWith(w)&&z.length-w.length<=m)));R.au=X.AU.filter(a=>all(a.s,4)).sort((a,b)=>(T.every(w=>b.s.has(w))-T.every(w=>a.s.has(w)))||b.b.length-a.b.length).slice(0,4);
 R.sc=(sc||[]).flatMap(([k,l])=>l.filter(x=>all(new Set(fcN(x[1]).split(' ').map(fcSt)),2)).map(x=>[k,...x])).slice(0,6);return R}
/* ---- صفحة نتائج البحث ---- */
const fcSv=(v,k)=>{v=v.trim();if(v.length<2)return;const n=fcN(v);S[k]=[v,...(S[k]||[]).filter(x=>fcN(x)!==n&&!n.startsWith(fcN(x)))].slice(0,8);save()};
function fkQh(){const L=fkL,v=L.v;if(!FC)return fcPr<0?'<div class="lstate"><b>ما وصلنا لفهرس الكتب</b><span>تأكد من النت وجرّب مرة ثانية.</span><button class="btn" data-fcre="1">إعادة المحاولة</button></div>':'<div class="lstate"><span class="spin">◌</span><b>يجهّز البحث أول مرة</b></div>';
 const pr=FC.done?'':`<div class="fcpr"><i style="width:${Math.max(3,fcPr)}%"></i></div><p class="mut">يجهّز فهرس الكتب أول مرة، وصل ${ar(Math.max(0,fcPr))}٪. هذي نتائج اللي وصل.</p>`;
 if(v.length<2)return pr+'<p class="mut fcno">اكتب اسم كتاب أو مؤلف أو موضوع.</p>';
 if(L.Rk!==v+FC.rows.length){L.Rk=v+FC.rows.length;L.R=fcFind(v)}
 return pr+fcView(L,L.m,'fko','fcft',fkC,x=>card(fcBook(x.r)))+`<a class="ahfx" href="https://alfeker.net/?s=${enc(v)}" target="_blank" rel="noopener"><i class="ph-duotone ph-article"></i> دوّر عن «${esc(v)}» بموقع شبكة الفكر</a>`}
const fcMn=L=>L.f==='a'?L.R.main.filter(x=>x.f==='a'):L.f==='t'?L.R.main.filter(x=>x.f!=='a'):L.R.main;
/* عرض النتائج، مشترك بين شبكة الفكر ومكتبة أهل البيت */
function fcView(L,m,at,fid,C,mk){const R=L.R,na=R.main.filter(x=>x.f==='a').length,nt=R.main.length-na;if(L.f==='a'&&!na||L.f==='t'&&!nt)L.f='';const M=fcMn(L);
 return (R.fix?`<p class="fcfx">عرضنا نتائج <button data-fcq="${esc(R.fix)}">${esc(R.fix)}</button></p>`:'')+
 (R.au.length?`<div class="fcau">${R.au.map(a=>`<button data-${at}="${a.a||'la'}" data-v="${esc(a.k)}" data-t="${esc(a.n)}" data-n="${a.b.length}"><i class="ph-duotone ph-user"></i><span><b>${esc(a.n)}</b><small>${a.s||C(a.b.length)}</small></span><i class="ph-bold ph-caret-left"></i></button>`).join('')}</div>`:'')+
 (R.sc.length?`<div class="fktg fcsc">${R.sc.map(x=>`<button data-${at}="${x[0]}" data-v="${esc(x[1])}" data-t="${esc(x[2])}" data-n="${x[3]}">${x[0]==='sec'?'قسم':'موضوع'} ${esc(x[2])} <small>${x[3]?ar(x[3]):''}</small></button>`).join('')}</div>`:'')+
 (na&&nt?`<div class="fksg fcfl" role="group" aria-label="نوع المطابقة">${[['','الكل',R.main.length],['t','بالعنوان',nt],['a','بالمؤلف',na]].map(([k,l,n])=>`<button data-fcf="${k}" aria-pressed="${(L.f||'')===k}">${l} <small>${ar(n)}</small></button>`).join('')}</div>`:R.main.length?`<p class="mut fcct">${C(R.main.length)}</p>`:'')+
 (M.length?`<div class="grid fkg" id="fkg">${M.slice(0,m).map(mk).join('')}</div>${M.length>m?`<div id="${fid}"><span class="spin">◌</span></div>`:''}`:'')+
 (!R.main.length&&!R.hush?`<p class="mut fcno">${R.near.length?'ماكو كتاب مطابق تماماً، وهذني الأقرب لبحثك.':R.sc.length||R.au.length?'ماكو كتاب بهذا العنوان، افتح القسم اللي فوق.':'ماكو نتيجة. جرّب كلمة وحدة، أو اسم المؤلف بدون لقب.'}</p>`:'')+
 (R.near.length&&!L.f?`${R.main.length?'<h2>قريبة من بحثك</h2>':''}<div class="grid fkg">${R.near.map(mk).join('')}</div>`:'')}
function fkQr(){const e=$('#fkqr');if(!e||!fkL||fkL.k!=='q'||tab!=='fikr')return;e.innerHTML=fkQh();fcIO()}
function fcIO(){const ft=$('#fcft');if(!ft||!window.IntersectionObserver||!fkL)return;const L=fkL,o=new IntersectionObserver(e=>{if(!e[0].isIntersecting||fkL!==L||!ft.isConnected)return;const M=L.k==='la'?L.A:fcMn(L),a=L.m;L.m+=30;ft.previousElementSibling.insertAdjacentHTML('beforeend',M.slice(a,L.m).map(x=>card(fcBook(x.r))).join(''));if(L.m>=M.length){o.disconnect();ft.remove()}else{o.unobserve(ft);o.observe(ft)}},{root:$('#view'),rootMargin:'700px'});o.observe(ft)}
/* كل كتب المؤلف من الفهرس */
function fkLa(){const L=fkL,X=fcIdx(),a=X.AU.find(z=>z.k===L.v),l=(a?a.b:[]).map(i=>({r:X.D[i].r}));if(L.s)l.sort((x,y)=>x.r[1].localeCompare(y.r[1],'ar'));L.A=l;return `<div class="grid fkg" id="fkg">${l.slice(0,L.m).map(x=>card(fcBook(x.r))).join('')}</div>${l.length>L.m?'<div id="fcft"><span class="spin">◌</span></div>':''}`}
const fcRc=k=>(S[k]||[]).length?`<div class="fcrc"><small>آخر بحث</small>${S[k].slice(0,6).map(x=>`<button data-fcq="${esc(x)}">${esc(x)}</button>`).join('')}<button data-fcx="1" aria-label="مسح آخر بحث"><i class="ph-bold ph-x"></i></button></div>`:'';
document.addEventListener('click',e=>{const b=e.target.closest('[data-fcq],[data-fcf],[data-fcx],#fkqr [data-open],#ahli [data-open]');if(!b||tab==='ktb'||tab==='noor')return;const d=b.dataset,V=$('#view'),A=tab==='ahl',L=A?ahL:fkL;
 if(d.open){if(L&&L.k==='q')fcSv(L.v,A?'abh':'fkh');return}
 if(d.fcx){S[A?'abh':'fkh']=[];save();b.parentElement.remove();return}
 if(d.fcq!=null){const q=d.fcq;if(A)ahQ=q;else fkQ=q;if(L&&L.k==='q'){L.v=L.t=q;L.m=L.n=30;L.f='';render();V.scrollTop=0}else A?ahOpen('q',q,q):fkOpen('q',q,q,0);return}
 if(L&&d.fcf!=null){L.f=d.fcf;if(A){L.n=30;$('#ahli').innerHTML=ahLs();ahIO()}else{L.m=30;fkQr()}}});
/* قائمة كتب: قسم أو موضوع أو مؤلف */
async function fkLoad(){const L=fkL;if(!L||L.b||L.end||L.k==='q'||L.k==='la')return;L.b=1;L.e=0;fkFoot();const me=++fkN,p=L.p+1;try{const j=await getJSON(`/api/alfeker?${L.k}=${enc(L.v)}&page=${p}${L.s?'&sort=title':''}&v=2`,35000);if(!j.ok)throw new Error('net');if(fkL!==L||me!==fkN)return;L.p=p;const seen=new Set(L.i.map(b=>b.id)),add=(j.books||[]).filter(x=>x.t).map(fkBook).filter(b=>!seen.has(b.id));L.i.push(...add);L.end=!j.more;L.b=0;
  const g=$('#fkg');if(g){if(p===1)g.innerHTML='';g.insertAdjacentHTML('beforeend',add.map(b=>card(b)).join(''))}}catch(e){if(fkL===L){L.b=0;L.e=1}}if(fkL===L)fkFoot()}
function fkFoot(){const f=$('#fkft'),L=fkL;if(!f||!L||L.k==='q'||L.k==='la')return;f.innerHTML=L.e?`<p class="mut">الموقع ما رد. تأكد من النت.</p><button class="btn alt full" data-fkmore="1">إعادة المحاولة</button>`:L.b?(L.i.length?'<p class="mut"><span class="spin">◌</span> يجيب كتب أكثر</p>':''):!L.i.length?`<p class="mut">ماكو كتب بهذا القسم هسة.</p>`:L.end?`<p class="mut">هذني كل الكتب، ${ar(L.i.length)}</p>`:'<button class="btn alt full" data-fkmore="1">كتب أكثر</button>'}
const fkOpen=(k,v,t,n)=>{if(fkL)fkSt.push([fkL,$('#view').scrollTop]);else fkY=$('#view').scrollTop;fkL={k,v,t,n:+n||0,s:0,p:0,i:[],b:0,end:false,e:0,m:30,f:''};render();$('#view').scrollTop=0;fkLoad()};
const fkBack=()=>{if(fkL){const p=fkSt.pop();fkN++;if(p){fkL=p[0];render();$('#view').scrollTop=p[1]}else{fkL=null;if(fkQ)fkQ='';render();$('#view').scrollTop=fkY}return}const t=fkFrom==='fikr'?'home':fkFrom;tab=t;render();$('#view').scrollTop=tabY[t]||0};
/* الأقسام مثل فهرس كتاب: الاسم، نقاط، والعدد. القسم اللي بيه فروع ينفتح مكانه */
function fkSecs(){const P=FK.sec.filter(x=>!x[0].includes('/')),K=p=>FK.sec.filter(x=>x[0].startsWith(p+'/'));return `<div class="fkix">${P.map(x=>{const c=K(x[0]),o=fkOp===x[0];return `<div class="${o?'op':''}"><button ${c.length?`data-fkop="${esc(x[0])}" aria-expanded="${o}"`:`data-fko="sec" data-v="${esc(x[0])}" data-t="${esc(x[1])}" data-n="${x[2]}"`}><b>${esc(x[1])}</b><i></i><em>${x[2]?ar(x[2]):''}</em><span class="ph-bold ph-caret-${o?'down':'left'}"></span></button>${o?`<div class="fksb"><button data-fko="sec" data-v="${esc(x[0])}" data-t="${esc(x[1])}" data-n="${x[2]}">كل كتب القسم</button>${c.map(y=>`<button data-fko="sec" data-v="${esc(y[0])}" data-t="${esc(y[1])}" data-n="${y[2]}">${esc(y[1])}${y[2]?` <small>${ar(y[2])}</small>`:''}</button>`).join('')}</div>`:''}</div>`}).join('')}</div>`}
const fkHit=(l)=>{const w=norm(fkF).trim();return w?l.filter(x=>norm(x[1]).includes(w)):l};
function fkTops(){const L=fkHit(FK.top),m=fkF||fkAll?300:48;return (L.length?`<div class="fktg">${L.slice(0,m).map(x=>`<button data-fko="top" data-v="${esc(x[0])}" data-t="${esc(x[1])}" data-n="${x[2]}">${esc(x[1])} <small>${ar(x[2])}</small></button>`).join('')}</div>`:'<p class="mut">ماكو موضوع بهذا الاسم.</p>')+(L.length>m&&!fkAll?`<button class="btn alt full" data-fkall="1">كل الموضوعات (${ar(L.length)})</button>`:'')}
function fkWrs(){const L=fkHit(FK.wr),m=fkF||fkAll?700:40;return (L.length?`<div class="fkix fkwr">${L.slice(0,m).map(x=>`<div><button data-fko="wr" data-v="${esc(x[0])}" data-t="${esc(x[1])}" data-n="${x[2]}"><b>${esc(x[1])}</b><i></i><em>${ar(x[2])}</em></button></div>`).join('')}</div>`:'<p class="mut">ماكو مؤلف بهذا الاسم بالقائمة. جرّب اسمه بالبحث فوق.</p>')+(L.length>m&&!fkAll?`<button class="btn alt full" data-fkall="1">كل المؤلفين (${ar(L.length)})</button>`:'')}
const fkBody=()=>fkT==='sec'?fkSecs():fkT==='top'?fkTops():fkWrs();
const FK_ART=(()=>{const N=[[34,96],[78,44],[88,120],[132,78],[176,34],[178,122],[222,84]],E=[[0,1],[0,2],[1,3],[2,3],[1,4],[3,4],[3,5],[2,5],[4,6],[5,6],[3,6]];return `<svg viewBox="0 0 256 160" aria-hidden="true"><g stroke="#d9c58a" stroke-opacity=".45" stroke-width="1.5">${E.map(([a,b])=>`<path d="M${N[a]}L${N[b]}"/>`).join('')}</g>${N.map(([x,y],i)=>{const z=i===3?1.5:[.9,1.05,.8,1,1.15,.95,1][i];return `<g transform="translate(${x} ${y}) scale(${z})"><path fill="#1d3027" d="M-17-9C-11-13-5-12 0-8 5-12 11-13 17-9V11C11 8 5 8 0 12-5 8-11 8-17 11Z"/><path fill="${i===3?'#e6cf8f':'#f2ead6'}" d="M-15-10C-10-13-4-12-1-8V9C-5 6-10 6-15 8ZM15-10C10-13 4-12 1-8V9C5 6 10 6 15 8Z"/></g>`}).join('')}</svg>`})();
const fkSr=()=>`<label class="njsr"><i class="ph-bold ph-magnifying-glass"></i><input id="fkq" type="search" value="${esc(fkQ)}" placeholder="كتاب، مؤلف، أو موضوع" enterkeyhint="search" autocomplete="off"></label>`;
function fikr(){if(fkL&&fkL.k==='q')return mgTop('شبكة الفكر','data-fkbk="1"')+fkSr()+`<div id="fkqr">${fkQh()}</div>`;
 if(fkL&&fkL.k==='la'&&FC){const L=fkL;return mgTop('شبكة الفكر','data-fkbk="1"')+`<div class="fkhd"><h1>${esc(L.t)}</h1><p>مؤلف، ${fkC(L.n)}</p></div><div class="fksg" role="group" aria-label="الترتيب"><button data-fks="0" aria-pressed="${!L.s}">الأحدث</button><button data-fks="1" aria-pressed="${!!L.s}">أبجدي</button></div>${fkLa()}`}
 if(fkL){const L=fkL;return mgTop('شبكة الفكر','data-fkbk="1"')+`<div class="fkhd"><h1>${esc(L.t)}</h1><p>${[L.k==='wr'?'مؤلف':L.k==='top'?'موضوع':L.k==='all'?'الأحدث أولاً':'قسم',L.n?fkC(L.n):''].filter(Boolean).join('، ')}</p></div><div class="fksg" role="group" aria-label="الترتيب"><button data-fks="0" aria-pressed="${!L.s}">الأحدث</button><button data-fks="1" aria-pressed="${!!L.s}">أبجدي</button></div><div class="grid fkg" id="fkg">${L.i.length?L.i.map(b=>card(b)).join(''):L.b||!L.p&&!L.e?'<div class="skel"></div>'.repeat(6):''}</div><div id="fkft"></div>`}
 const h=mgTop('المكتبة الإسلامية','data-fkbk="1"')+`<header class="fkhero">${FK_ART}<div><h1>شبكة الفكر</h1><p>${FK&&FK.n?fkC(FK.n)+' مرتبة بفهرسها':'مكتبة إلكترونية كاملة'}</p></div></header>${fkSr()}${fcRc('fkh')}`;
 if(!FK)return h+(fkEr?'<div class="lstate"><b>ما وصلنا لفهرس المكتبة</b><span>تأكد من النت وجرّب مرة ثانية. البحث فوق يشتغل لوحده.</span><button class="btn" data-fkre="1">إعادة المحاولة</button></div>':'<div class="lstate"><span class="spin">◌</span><b>يجهّز فهرس المكتبة</b></div>');
 const nw=(FK.new||[]).filter(x=>x.t).map(fkBook);
 return h+`${nw.length?`<div class="fknw"><h2>أحدث ما وصل</h2><button data-fko="all" data-v="1" data-t="أحدث الكتب">الكل</button></div><div class="rail">${nw.map(b=>card(b)).join('')}</div>`:''}
 <div class="fktb" role="tablist">${[['sec','الأقسام'],['top','الموضوعات'],['wr','المؤلفون']].map(([k,l])=>`<button role="tab" aria-selected="${fkT===k}" data-fkt="${k}">${l}</button>`).join('')}</div>
 ${fkT==='sec'?'':`<label class="njsr fkfl"><i class="ph-bold ph-magnifying-glass"></i><input id="fkf" type="search" value="${esc(fkF)}" placeholder="${fkT==='top'?'دوّر بالموضوعات':'دوّر باسم المؤلف'}" autocomplete="off"></label>`}<div id="fkbd">${fkBody()}</div>
 <p class="mut njcr">المصدر: <a href="https://alfeker.net/" target="_blank" rel="noopener">شبكة الفكر، alfeker.net</a></p>`}
function fkHook(){fkIdx().then(()=>{if(tab==='fikr')fcLoad()});fkFoot();fcIO();const go=()=>{const v=fkQ.trim();clearTimeout(fkQt);if(fkL&&fkL.k==='q'){if(fkL.v===v)return;fkL.v=fkL.t=v;fkL.m=30;fkL.f='';fkQr();return}if(v.length<2)return;fkOpen('q',v,v,0);const i=$('#fkq');if(i){i.focus({preventScroll:true});i.setSelectionRange(i.value.length,i.value.length)}};
 const i=$('#fkq');if(i){i.oninput=()=>{fkQ=i.value;clearTimeout(fkQt);fkQt=setTimeout(go,140)};i.onkeydown=e=>{if(e.key==='Enter'){fkQ=i.value;go();fcSv(fkQ,'fkh');i.blur()}}}
 const f=$('#fkf');if(f)f.oninput=()=>{fkF=f.value;$('#fkbd').innerHTML=fkBody()};
 const ft=$('#fkft');if(ft&&window.IntersectionObserver)new IntersectionObserver(e=>{if(e[0].isIntersecting&&fkL&&fkL.p&&fkL.p%5&&!fkL.e)fkLoad()},{root:$('#view'),rootMargin:'500px'}).observe(ft)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-fko],[data-fkop],[data-fkt],[data-fkbk],[data-fks],[data-fkmore],[data-fkall],[data-fkre],[data-fcre]');if(!b)return;const d=b.dataset,V=$('#view');
 if(fkL&&fkL.k==='q'&&d.fko)fcSv(fkL.v,'fkh');
 if(d.fcre){fcPr=0;fkQr();fcLoad()}
 else if(d.fko)fkOpen(d.fko,d.v,d.t,d.n);else if(d.fkbk)fkBack();
 else if(d.fkop!=null){fkOp=fkOp===d.fkop?'':d.fkop;const y=b.getBoundingClientRect().top;$('#fkbd').innerHTML=fkBody();const n=[...document.querySelectorAll('[data-fkop]')].find(x=>x.dataset.fkop===d.fkop);if(n)V.scrollTop+=n.getBoundingClientRect().top-y}
 else if(d.fkt){fkT=d.fkt;fkF='';fkAll=false;const y=V.scrollTop;render();V.scrollTop=y}else if(d.fkall){fkAll=true;$('#fkbd').innerHTML=fkBody()}
 else if(d.fks!=null&&fkL){const s=+d.fks;if(s===fkL.s)return;fkN++;fkL={...fkL,s,p:0,i:[],b:0,end:false,e:0};render();fkLoad()}
 else if(d.fkmore)fkLoad();else if(d.fkre){fkEr=0;render()}});
/* ===================== مكتبة أهل البيت (ع): آلاف الكتب بنصها، فهرسها محفوظ بالجهاز فالبحث والتصفح فوري ===================== */
let AHL=null,ahB=0,ahPr=0,ahEr=0,ahT='sec',ahQ='',ahF='',ahL=null,ahSt=[],ahFrom='home',ahY=0,ahSd=0,ahAll=false,ahQt=0;
const AH_S=[['ah','النبي وأهل البيت','#0f6d70'],['qr','القرآن والتفسير','#1f6b4a'],['hd','الحديث ونهج البلاغة','#8a5a1e'],['fq','الفقه والفتاوى','#2b5a8c'],['us','أصول الفقه','#5b4a9c'],['aq','العقائد والكلام','#8c3b4a'],['du','الأدعية والزيارات','#7a3f82'],['rj','الرجال والتراجم','#5f6b2b'],['tr','التاريخ والبلدان','#9a4f22'],['ak','الأخلاق والعرفان','#3f7a6a'],['fl','الفلسفة والمنطق والعلوم','#4a5a78'],['lg','اللغة والأدب والشعر','#a33f5e'],['fa','كتب بالفارسية','#6b5a3a'],['ot','كتب متنوعة','#5a5560']];
/* نرتب الكتاب بقسمه من كلمات عنوانه (الموقع ما ينشر التصنيف بفهرسه العام) */
const AH_R=[['fa',/فارسي|[پچژگ]|(^| )(در|هاي|است|براي|زندگاني|زندگي|گزيده|ايين|پژوهش|فرهنگ|ترجمه و|شعراي)( |$)|نامه( |$)|هاي( |$)/],['hd',/نهج البلاغه/],['du',/دعاء|ادعيه|الدعوات|صحيفه السجاديه|زياره|الزيارات|المزار|مصباح المتهجد|مفتاح الفلاح|اقبال الاعمال|عمل اليوم|زيارت|مفاتيح الجنان|ال ياسين/],['us',/اصول الفقه|علم الاصول|كفايه الاصول|فرائد الاصول|الاستصحاب|مباحث الاصول|في الاصول|القواعد الفقهيه|البراءه|تعارض الادله/],['rj',/تهذيب التهذيب|تهذيب الكمال|تقريب التهذيب|تعجيل المنفعه|ميزان الاعتدال|لسان الميزان|منهج المقال|ال اعين|صحابي مختلق|تنقيح المقال|جامع الرواه|بن اسحاق|الموتلف|المشتبه/],['fq',/الدر المختار|رد المحتار|البحر الرائق|المدونه|^الخلاف|قواعد العلامه|قواعد الاحكام|مختصر خليل|المختصر الجليل|عوائد الايام|الخيارات|المتاجر|ولايه الفقيه|تحرير الوسيله|كشف اللثام|كشف الرموز|مستمسك|^السرائر|^المحلي|بدايه المجتهد|عمده السالك|^الام$|مستند الشيعه|مدارك|رياض المسائل|الروضه البهيه|تحرير المجله|^الوصايا/],['lg',/البيان والتبيين|الحماسه|العقد الفريد|علم البديع|علم البيان|علم المعاني|^العين$|الاوزان|علي الشافيه|ابن المقفع|مغني اللبيب|البرده|المعلقات|شذور الذهب|قطر الندي/],['fl',/الجراحه|الاغذيه|طبيه|تغذيه|تهافت|الفارابي|^المحصل|هياكل النور/],['qr',/قران|تفسير|^ايه |الكتاب العزيز|تيسير الكريم|الدر المنثور|مجمع البيان|^الكشاف|(^| )سوره|الايات|تجويد|القراءات|الناسخ والمنسوخ|التنزيل|اسباب النزول|البيان في تفسير|المصحف/],['fq',/فقه|طهاره|الصلاه|صلاه|الصوم|الصيام|الحج|الزكاه|الخمس|النكاح|الطلاق|احكام|المكاسب|الفتاو|فتاو|المسائل|مسائل|منهاج الصالحين|العروه الوثقي|جواهر الكلام|شرائع|الحدائق الناضره|المبسوط|اللمعه|الوسيله|المجموع|المغني|(^| )البيع|الارث|القضاء|الديات|استفتاء|مناسك|الرضاع|الاجتهاد|التقليد|القصاص|الحدود/],['rj',/رجال|تراجم|ترجمه|طبقات|معجم المولفين|الاعلام|اعيان|الجرح والتعديل|الثقات|الضعفاء|فهرس|وفيات|سير اعلام|تذكره|الانساب|انساب|الاصابه|اسد الغابه|الذريعه|الاكمال|من روي عن|مشيخه|اجازه|الاجازات|علماء/],['hd',/حديث|احاديث|الكافي|بحار الانوار|وسائل الشيعه|الاستبصار|تهذيب الاحكام|صحيح|سنن|مسند|مستدرك|امالي|الجامع الصغير|كنز العمال|المعجم (الكبير|الصغير|الاوسط)|روايات|الخصال|الاخبار|المصنف|الموطا|لا يحضره|الاربعون|اربعون|الاربعين|علل الشرائع|جزء فيه|الدرايه|المرويات/],['ah',/الامام|امام|الحسين|كربلا|عاشورا|الزهراء|فاطمه|امير المومنين|اهل البيت|الائمه|النبي|الرسول|رسول الله|السيره|سيره|المغازي|مقتل|المهدي|الغيبه|الغدير|زينب|مناقب|فضائل|ال محمد|العتره|الشمائل|ابي طالب|الصحابه|العباس/],['aq',/عقايد|عقائد|عقيده|توحيد|الكلام|الامامه|الشيعه|التشيع|شيعه|السقيفه|الاعتقاد|الملل|الفرق|المذاهب|الرد علي|شبهات|البداء|عصمه|اصول الدين|الاحتجاج|مناظر|الوهابي|الايمان|الاسلام|المعاد|الالهيات|الشفاعه|الرجعه|التوسل|الولايه|عبقات|البدعه|البرهان|الصواعق|المراجعات|اعرف الحق|الهدايه الي/],['tr',/تاريخ|الفتوح|فتوح|البدايه|الدوله|البلدان|رحله|اخبار|حرب|ثوره|الخلفاء|الخلافه|العراق|مدينه|النجف|الكوفه|بغداد|دمشق|مكه|الملوك|وقعه|الغارات|الحضاره|الجزيره|الوزراء|التواريخ|الحروب|المدائن|البلاد|السيراء/],['ak',/اخلاق|السعادات|عرفان|تصوف|السلوك|الزهد|اداب|مواعظ|المواعظ|احياء علوم|النفس|القلوب|التوبه|الصمت|السير والسلوك|عين الحياه|الهم والحزن|الصوفي/],['fl',/فلسف|منطق|الاشارات|الشفاء|الاسفار|الحكمه|الطب|النجوم|الهيئه|الرياضي|الحيوان|الادويه|العقل|الاقتصاد|المجتمع|السياس/],['lg',/لغه|اللغه|ادب|الادب|ديوان|شعر|الشعر|النحو|الصرف|لسان العرب|القاموس|تاج العروس|الصحاح|قصائد|قصيده|البلاغه|معجم|العروض|غريب|الفيه|كتاب العين|ابن عقيل|القصص|الامثال|مقامات|الاغاني/]];
const ahKey=()=>[AHL&&AHL.at,ahEr,ahT,ahF,ahAll,S.set.theme,ahL&&[ahL.k,ahL.v,ahL.s,ahL.n,ahL.f],ahL?'':(S.abh||[]).join()+ahRd().map(b=>b.id+':'+(S.lib[b.id]||{}).p).join()].join('|');
const ahRd=()=>Object.keys(S.lib).filter(i=>i.startsWith('ab:')&&S.lib[i].last&&S.lib[i].s!=='done').sort((a,b)=>S.lib[b].last-S.lib[a].last).slice(0,3).map(getB).filter(Boolean);
const ahBook=w=>{const id='ab:'+w.v[0][0];return MEM[id]&&MEM[id].kind==='ab'?MEM[id]:mkB({src:'ab',key:String(w.v[0][0]),t:w.t,a:w.a,lang:'ar',kind:'ab',ref:w.v.map(x=>x[0]+':'+x[1]).join(','),d:[w.p,w.v.length>1?ar(w.v.length)+' أجزاء':'',ar(w.n)+' صفحة'].filter(Boolean).join('، ')})};
/* الأجزاء بنفس العنوان والمؤلف والناشر تصير كتاب واحد */
function ahBld(d){const m=new Map();d.rows.forEach(([id,t,a,p,n])=>{if(!t)return;const k=t+'\u0001'+a+'\u0001'+p;let w=m.get(k);if(!w)m.set(k,w={t,a,p,v:[],n:0});w.v.push([id,n||1]);w.n+=n||1});const L=[...m.values()],by={};L.forEach(w=>{w.v.sort((x,y)=>x[0]-y[0]);w.h=norm(w.t+' '+w.a).replace(/ى/g,'ي');const T=norm(w.t).replace(/ى/g,'ي').replace(/ؤ/g,'و');w.s=(AH_R.find(r=>r[1].test(T))||(!/^ال|^شرح/.test(T)&&/انتشارات|پژوهش|دانشگاه|فرهنگ/.test(w.p)?['fa']:['ot']))[0];(by[w.s]=by[w.s]||[]).push(w);const c=T.replace(/^[^ء-ي]+/,'').replace(/^(?:ال|كتاب )/,'')[0]||'#';w.c=/[ء-ي]/.test(c)?c:'#'});
 const au=new Map();L.forEach(w=>{if(!w.a||/مولف مجهول|مجهول/.test(norm(w.a)))return;const k=norm(w.a);const x=au.get(k)||{n:w.a,c:0,h:k};x.c++;au.set(k,x)});return {at:d.at,L,by,vol:d.rows.length,au:[...au.values()].sort((x,y)=>y.c-x.c)}}
async function ahReady(){if(AHL)return AHL;const d=await IDB.get('abx:v1').catch(()=>null);if(d&&d.rows&&d.rows.length>500)return AHL=ahBld(d);return null}
/* نجيب الفهرس على دفعات أول مرة، وبعدها كل أسبوع يتحدث وحده بدون ما ينتظر */
async function ahLoad(){if(ahB)return;ahB=1;ahEr=0;try{await ahReady();if(AHL&&tab==='ahl'&&!ahL&&!$('#ahbd'))render();if(AHL&&Date.now()-AHL.at<7*864e5)return;
 const rows=[],get=async p=>{for(let k=0;;k++){try{const j=await getJSON(`/api/ablib?l=${p}&n=8`,45000);if(j.ok)return j;throw new Error('x')}catch(e){if(k>2)throw e;await new Promise(z=>setTimeout(z,1500*(k+1)))}}};
 const f=await get(1),N=Math.max(1,Math.ceil((f.total||96)/8)),out=[f.rows];let dn=1;const Q=Array.from({length:N-1},(_,i)=>i+1);const sh=()=>{ahPr=Math.round(dn/N*100);const e=$('#ahpr');if(e){e.firstElementChild.style.width=ahPr+'%';e.nextElementSibling.textContent='يجهّز فهرس المكتبة أول مرة، '+ar(ahPr)+'٪'}};sh();
 await Promise.all([0,1,2].map(async()=>{while(Q.length){const i=Q.shift();out[i]=(await get(i*8+1)).rows;dn++;sh()}}));const seen=new Set();out.flat().forEach(x=>{if(!seen.has(x[0])){seen.add(x[0]);rows.push(x)}});if(rows.length<500)throw new Error('few');
 const d={at:Date.now(),rows};IDB.set('abx:v1',d).catch(()=>{});AHL=ahBld(d);if(tab==='ahl'&&!ahL&&!ahQ){const v=$('#view'),y=v.scrollTop;render();v.scrollTop=y}}catch(e){if(!AHL){ahEr=1;if(tab==='ahl'&&!ahL)render()}}finally{ahB=0}}
const ahX=()=>AHL.X||(AHL.X=fcMk(AHL.L.map(w=>[w,w.t,/مجهول/.test(w.a)?'':w.a,0,0,Math.min(.06,w.v.length*.002)])));
const ahFR=q=>fcFind(q,ahX(),[['sec',AH_S.filter(x=>(AHL.by[x[0]]||[]).length).map(x=>[x[0],x[1],AHL.by[x[0]].length])]]);
const ahFind=q=>{if(!AHL||!q)return [];const R=ahFR(q);return [...R.main,...R.near].map(x=>x.r[0])};
const ahRs=L=>{const k=L.v+AHL.at;if(L.Rk!==k){L.Rk=k;L.R=ahFR(L.v)}return L.R};
const ahC=n=>n===1?'كتاب واحد':n===2?'كتابين':ar(n)+(n>2&&n<11?' كتب':' كتاب');
const openAhl=()=>{ahFrom=tab==='ahl'?ahFrom:tab;tabY[tab]=$('#view').scrollTop;tab='ahl';ahL=null;ahSt=[];ahQ='';$('#view').scrollTop=0;render()};
const ahGet=L=>{let l=L.k==='sec'?AHL.by[L.v]||[]:L.k==='au'?AHL.L.filter(w=>norm(w.a)===L.v):L.k==='c'?AHL.L.filter(w=>w.c===L.v&&w.s!=='fa'):L.k==='la'?((ahX().AU.find(a=>a.k===L.v)||{b:[]}).b.map(i=>AHL.L[i])):(ahRs(L),fcMn(L).map(x=>x.r[0]));if(L.s===1)l=[...l].sort((a,b)=>b.v.length-a.v.length||b.n-a.n);else if(L.k!=='q')l=[...l].sort((a,b)=>a.t.localeCompare(b.t,'ar'));return l};
const ahOpen=(k,v,t)=>{if(ahL)ahSt.push([ahL,$('#view').scrollTop]);else ahY=$('#view').scrollTop;ahL={k,v,t,s:0,n:30};render();$('#view').scrollTop=0};
const ahBack=()=>{if(ahL){const p=ahSt.pop();if(p){ahL=p[0];render();$('#view').scrollTop=p[1]}else{ahL=null;ahQ='';render();const V=$('#view'),y=ahY;V.scrollTop=y;requestAnimationFrame(()=>{if(!ahL&&tab==='ahl'&&V.scrollTop<y)V.scrollTop=y});setTimeout(()=>{if(!ahL&&tab==='ahl'&&V.scrollTop<y-4&&V.scrollTop>y-400)V.scrollTop=y},90)}return}const t=ahFrom==='ahl'?'home':ahFrom;tab=t;render();$('#view').scrollTop=tabY[t]||0};
/* الأقسام بطاقات كبيرة تنسحب بالإصبع، وكتب القسم اللي بالنص تطلع تحتها وتتبدل وياه */
let ahCi=1;
const ahSL=()=>AH_S.filter(x=>(AHL.by[x[0]]||[]).length),ahTop={};
const ahTp=k=>ahTop[k+AHL.at]=ahTop[k+AHL.at]||[...AHL.by[k]].filter(w=>w.t.length<46).sort((a,b)=>b.v.length-a.v.length||b.n-a.n).slice(0,3);
function ahPk(k,m){const L=AHL.by[k],o=new Set();let r=(Math.floor(Date.now()/864e5)*7919+ahSd*104729+k.charCodeAt(0)*31+k.charCodeAt(1))>>>0;for(let i=0;i<m*4&&o.size<Math.min(m,L.length);i++){r=(r*1103515245+12345)>>>0;o.add(L[(r>>>8)%L.length])}return [...o]}
const ahUn=()=>{const x=ahSL()[ahCi]||ahSL()[0],n=AHL.by[x[0]].length;return `<div class="ahuh"><h2>من ${esc(x[1])}</h2><button data-ahnx="1"><i class="ph-bold ph-arrows-clockwise"></i> غيرها</button></div><div class="grid fkg">${ahPk(x[0],innerWidth>=700?8:6).map(w=>card(ahBook(w))).join('')}</div><button class="btn full ahal" style="--c:${x[2]}" data-aho="sec" data-v="${x[0]}" data-t="${esc(x[1])}">كل كتب القسم (${ar(n)})</button>`};
const ahSecs=()=>`<div class="ahcf" id="ahcf">${ahSL().map(([k,t,c],i)=>{const T=ahTp(k);return `<button class="ahcd" data-ahc="${i}" style="--c:${c}" aria-label="${esc(t)}، ${ahC(AHL.by[k].length)}"><span class="ahfn">${T.map((w,j)=>`<span class="f${T.length>1?j:0}">${cover(ahBook(w))}</span>`).join('')}</span><b>${esc(t)}</b><small>${ahC(AHL.by[k].length)}</small></button>`}).join('')}</div>
 <div class="ahch" id="ahch">${ahSL().map(([k,t,c],i)=>`<button data-ahgo="${i}" style="--c:${c}" aria-pressed="${i===ahCi}">${esc(t)}</button>`).join('')}</div><div id="ahun">${ahUn()}</div>`;
const ahCx=()=>{const w=$('#ahcf');if(!w)return null;const b=w.getBoundingClientRect();return {w,m:b.left+b.width/2,W:b.width}};
/* البطاقة اللي بالنص تكبر، واللي بالجوانب تميل وتبعد */
function ahFx(){const x=ahCx();if(!x||!x.W)return;const C=[...x.w.children],still=matchMedia('(prefers-reduced-motion:reduce)').matches;const R=C.map(c=>c.offsetLeft+c.offsetWidth/2),vis=x.w.scrollLeft+x.W/2;let bi=0,bd=1e9;C.forEach((c,i)=>{const d=(R[i]-vis)/c.offsetWidth,a=Math.abs(d);if(a<bd){bd=a;bi=i}if(still)return;const q=Math.max(-1.4,Math.min(1.4,d));c.style.transform=`perspective(900px) translateX(${(q*-14).toFixed(1)}px) rotateY(${(q*-24).toFixed(1)}deg) scale(${(1-Math.min(1,a)*.13).toFixed(3)})`;c.style.opacity=(1-Math.min(1,a)*.18).toFixed(2)});
 if(bi!==ahCi&&bd<.5){ahCi=bi;clearTimeout(ahFx.t);ahFx.t=setTimeout(()=>{const u=$('#ahun');if(!u)return;u.innerHTML=ahUn();document.querySelectorAll('[data-ahgo]').forEach((b,i)=>b.setAttribute('aria-pressed',i===ahCi));const h=$('#ahch'),o=h&&h.children[ahCi];if(o)h.scrollTo({left:o.offsetLeft-h.clientWidth/2+o.offsetWidth/2,behavior:'smooth'})},130)}}
const ahGo=(i,sm)=>{const w=$('#ahcf'),c=w&&w.children[i];if(c)w.scrollTo({left:c.offsetLeft+c.offsetWidth/2-w.clientWidth/2,behavior:sm?'smooth':'auto'})};
function ahCf(){const w=$('#ahcf');if(!w||w._b)return;w._b=1;let f=0;w.addEventListener('scroll',()=>{if(!f)f=requestAnimationFrame(()=>{f=0;ahFx()})},{passive:true});ahGo(ahCi);ahFx();const h=$('#ahch'),o=h&&h.children[ahCi];if(o)h.scrollLeft=o.offsetLeft-h.clientWidth/2+o.offsetWidth/2;if(window.ResizeObserver){let W=w.clientWidth;new ResizeObserver(()=>{if(w.clientWidth&&w.clientWidth!==W){W=w.clientWidth;ahGo(ahCi);ahFx()}}).observe(w)}}
const ahAus=()=>{const w=norm(ahF).trim(),L=w?AHL.au.filter(x=>x.h.includes(w)):AHL.au,m=w||ahAll?600:40;return (L.length?`<div class="fkix fkwr ahau">${L.slice(0,m).map(x=>`<div><button data-aho="au" data-v="${esc(x.h)}" data-t="${esc(x.n)}"><b>${esc(x.n)}</b><i></i><em>${ar(x.c)}</em></button></div>`).join('')}</div>`:'<p class="mut">ماكو مؤلف بهذا الاسم.</p>')+(L.length>m&&!w?`<button class="btn alt full" data-ahall="1">مؤلفين أكثر</button>`:'')};
const ahLts=()=>{const m={};AHL.L.forEach(w=>{if(w.s!=='fa')m[w.c]=(m[w.c]||0)+1});return `<div class="ahlt">${[...'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'].filter(c=>m[c]).map(c=>`<button data-aho="c" data-v="${c}" data-t="حرف ${c}"><b>${c}</b><small>${ar(m[c])}</small></button>`).join('')}</div>`};
const ahBody=()=>ahT==='sec'?ahSecs():ahT==='au'?ahAus():ahLts();
const ahSr=()=>`<label class="njsr"><i class="ph-bold ph-magnifying-glass"></i><input id="ahq" type="search" value="${esc(ahQ)}" placeholder="كتاب، مؤلف، أو موضوع" enterkeyhint="search" autocomplete="off"></label>`;
const ahRow=w=>card(ahBook(w));
function ahLs(){const L=ahL;if(L.k==='q')return L.v.length<2?'<p class="mut fcno">اكتب اسم كتاب أو مؤلف أو موضوع.</p>':(ahRs(L),fcView(L,L.n,'aho','ahft',ahC,x=>ahRow(x.r[0])))+`<a class="ahfx" href="https://ablibrary.net/search?query=${enc(L.v)}" target="_blank" rel="noopener"><i class="ph-duotone ph-article"></i> دوّر عن «${esc(L.v)}» داخل نصوص الكتب، بموقع المكتبة</a>`;const l=ahGet(L);L.c=l.length;return (l.length?`<div class="grid fkg">${l.slice(0,L.n).map(ahRow).join('')}</div>`:`<p class="mut">ماكو كتب هنا.</p>`)+(l.length>L.n?'<div id="ahft"><span class="spin">◌</span></div>':'')}
function ahl(){if(ahL&&ahL.k==='q'&&AHL)return mgTop('مكتبة أهل البيت','data-ahbk="1"')+ahSr()+`<div id="ahli">${ahLs()}</div>`;
 if(ahL&&AHL){const L=ahL,n=ahGet(L).length;return mgTop('مكتبة أهل البيت','data-ahbk="1"')+`<div class="fkhd"><h1>${esc(L.t)}</h1><p id="ahn">${ahC(n)}</p></div><div class="fksg ahsg" role="group" aria-label="الترتيب"><button data-ahs="0" aria-pressed="${!L.s}">أبجدي</button><button data-ahs="1" aria-pressed="${!!L.s}">الأكبر أولاً</button></div><div id="ahli">${ahLs()}</div>`}
 const h=mgTop('المكتبة الإسلامية','data-ahbk="1"')+`<header class="ahhero"><h1>مكتبة أهل البيت <small>عليهم السلام</small></h1><p>${AHL?`${ahC(AHL.L.length)} بنصها الكامل، ${ar(AHL.vol)} مجلد`:'آلاف الكتب بنصها الكامل'}</p></header>`;
 if(!AHL)return h+(ahEr?'<div class="lstate"><b>ما وصلنا لفهرس المكتبة</b><span>تأكد من النت وجرّب مرة ثانية.</span><button class="btn" data-ahre="1">إعادة المحاولة</button></div>':`<div class="ahld"><div id="ahpr"><i style="width:${ahPr}%"></i></div><p class="mut">يجهّز فهرس المكتبة أول مرة</p></div>`);
 const rd=ahRd();return h+ahSr()+fcRc('abh')+(rd.length?`<h2>كمّل قراءتك</h2><div class="ahls">${rd.map(b=>{const e=S.lib[b.id];return `<button class="ahr" data-read="${esc(b.id)}" style="--c:#0f6d70"><span class="ahbk"></span><span><b>${esc(b.t)}</b><small>${abLb(b,e.p||1)}</small></span></button>`}).join('')}</div>`:'')+`
 <div class="fktb ahtb" role="tablist">${[['sec','الأقسام'],['au','المؤلفون'],['lt','الحروف']].map(([k,l])=>`<button role="tab" aria-selected="${ahT===k}" data-aht="${k}">${l}</button>`).join('')}</div>
 ${ahT==='au'?`<label class="njsr fkfl"><i class="ph-bold ph-magnifying-glass"></i><input id="ahf" type="search" value="${esc(ahF)}" placeholder="دوّر باسم المؤلف" autocomplete="off"></label>`:''}<div id="ahbd">${ahBody()}</div>
 <p class="mut njcr">المصدر: <a href="https://ablibrary.net/" target="_blank" rel="noopener">مكتبة أهل البيت (ع)، ablibrary.net</a></p>`}
function ahHook(){ahLoad();const go=()=>{const v=ahQ.trim();if(!AHL)return;if(ahL&&ahL.k==='q'){if(ahL.v===v)return;ahL.v=ahL.t=v;ahL.n=30;ahL.f='';$('#ahli').innerHTML=ahLs();ahIO();return}if(v.length<2)return;ahOpen('q',v,v);const i=$('#ahq');if(i){i.focus({preventScroll:true});i.setSelectionRange(i.value.length,i.value.length)}};
 const i=$('#ahq');if(i){i.oninput=()=>{ahQ=i.value;clearTimeout(ahQt);ahQt=setTimeout(go,140)};i.onkeydown=e=>{if(e.key==='Enter'){ahQ=i.value;clearTimeout(ahQt);go();fcSv(ahQ,'abh');i.blur()}}}
 const f=$('#ahf');if(f)f.oninput=()=>{ahF=f.value;$('#ahbd').innerHTML=ahBody()};ahIO();ahCf()}
function ahIO(){const ft=$('#ahft');if(!ft||!window.IntersectionObserver)return;const o=new IntersectionObserver(e=>{if(!e[0].isIntersecting||!ahL||!ft.isConnected)return;const l=ahGet(ahL),a=ahL.n;ahL.n+=30;ft.previousElementSibling.insertAdjacentHTML('beforeend',l.slice(a,ahL.n).map(ahRow).join(''));if(ahL.n>=l.length){o.disconnect();ft.remove()}else{o.unobserve(ft);o.observe(ft)}},{root:$('#view'),rootMargin:'700px'});o.observe(ft)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-aho],[data-aht],[data-ahbk],[data-ahs],[data-ahall],[data-ahre],[data-ahnx],[data-ahgo],[data-ahc]');if(!b)return;const d=b.dataset,V=$('#view');
 if(d.aho&&ahL&&ahL.k==='q')fcSv(ahL.v,'abh');if(d.aho)ahOpen(d.aho,d.v,d.t);else if(d.ahbk)ahBack();else if(d.aht){ahT=d.aht;ahF='';ahAll=false;const y=V.scrollTop;render();V.scrollTop=y}
 else if(d.ahs!=null&&ahL){ahL.s=+d.ahs;ahL.n=30;const y=V.scrollTop;render();V.scrollTop=y}else if(d.ahall){ahAll=true;$('#ahbd').innerHTML=ahBody()}
 else if(d.ahre){ahEr=0;render()}else if(d.ahnx){buzz();ahSd++;$('#ahun').innerHTML=ahUn()}
 else if(d.ahgo!=null)ahGo(+d.ahgo,true);else if(d.ahc!=null){const x=ahSL()[+d.ahc];if(+d.ahc===ahCi)ahOpen('sec',x[0],x[1]);else ahGo(+d.ahc,true)}});
const homeKey=()=>{try{return JSON.stringify([S.set.ui||'',(S.nbs||[]).length,S.lib,S.days[today()]||0,S.set.goal,S.set.theme,new Date().getHours(),Object.keys(S.books).length,Object.keys(S.fav||{}).length,(S.lists||[]).length,Object.keys(S.empty||{}).length,(S.src||[]).map(x=>x.on?1:0).join('')])}catch(e){return String(Math.random())}};
/* ===================== كتوباتي: الأقسام والموضوعات والمؤلفون من صفحاته العامة، والقراءة بموقعه ===================== */
let KT=null,ktE=0,ktB=0,ktL=null,ktSt=[],ktQ='',ktQt=0,ktN=0,ktY=0,ktFrom='home',KX=null,KAu=null,ktXB=0,ktXP=0,ktEn=0;const ktDn=new Set();
const KT_C=['#6d2140','#1f4d5c','#7a4a1c','#33406e','#8a3b2a','#2f5a43','#5a3472','#54452f','#a0522d','#3a4756','#245a6e','#4d5a22','#8a2f55','#6a4a3a','#1d5548'];
const ktT=t=>String(t||'').replace(/^كتاب (?=\S+ \S|\S{4})/,'');
const ktBook=(s,t,a,c)=>{const o=MEM['kt:'+s];if(o&&(o.cover||!c)&&(o.a||!a))return o;const b=mkB({src:'kt',key:s,t:ktT(t||s.replace(/-/g,' ')),a:a||(o&&o.a)||'',kind:'web',link:'https://www.ktobati.com/book/'+s,cover:c||(o&&o.cover)||''});if(o){b.tw=o.tw;b.d=o.d;b.pg=o.pg;b.paid=o.paid;b.year=o.year;b.dt=o.dt}return b};
const ktRow=x=>ktBook(x[0],x[1],x[2],x[3]);
const ktKey=()=>[KT&&KT.t,ktE,S.set.theme,ktL&&[ktL.k,ktL.v,ktL.i.length,ktL.b,ktL.e,ktL.m],ktL&&ktL.k==='q'?!!KX:(S.kth||[]).join()].join('|');
const openKtb=()=>{ktFrom=tab==='ktb'?ktFrom:tab;tabY[tab]=$('#view').scrollTop;tab='ktb';ktL=null;ktSt=[];ktQ='';$('#view').scrollTop=0;render()};
async function ktIdx(){if(ktB)return;ktB=1;try{if(!KT){KT=await IDB.get('kt:v1').catch(()=>null);if(KT&&tab==='ktb'&&!ktL)render()}
 if(!KT||Date.now()-KT.t>12*36e5){const j=await getJSON('/api/ktobati?idx=1',45000);if(!j.ok)throw new Error('net');j.t=Date.now();KT=j;IDB.set('kt:v1',j).catch(()=>{});if(tab==='ktb'&&!ktL){const v=$('#view'),y=v.scrollTop;render();v.scrollTop=y}}ktE=0}catch(e){if(!KT){ktE=1;if(tab==='ktb'&&!ktL)render()}}finally{ktB=0}}
/* فهرس العناوين والمؤلفين كله: ينزل أول ما تبحث، ويتبني على دفعات حتى الشاشة ما توقف */
async function ktMk(names,onp){const V=new Map(),put=(w,raw,i)=>{const x=fcSt(w);if(!x||FC_ST.has(x))return;let e=V.get(x);if(!e)V.set(x,e={w:x,raw,c:0,t:[],a:[],k:fcSk(x)});e.c++;if(e.t[e.t.length-1]!==i)e.t.push(i)};
 for(let i=0;i<names.length;i++){fcN(names[i].replace(/-/g,' ')).split(' ').forEach(w=>w&&put(w,w,i));if(i%2500===2499){onp&&onp(i/names.length);await new Promise(z=>setTimeout(z,0))}}
 return {V,L:[...V.values()],AU:[],n:names.length,g:i=>({r:[names[i]],st:fcN(names[i].replace(/-/g,' ')).replace(/^(?:كتاب|روايه|قصه|ديوان) (?=\S)/,'').split(' ').map(fcSt),sa:['']})}}
const ktPr=(p,t)=>{ktXP=p;const e=$('#ktpr');if(e){e.firstElementChild.style.width=Math.max(3,p)+'%';e.nextElementSibling.textContent=t||`يجهّز عناوين المكتبة أول مرة، ${ar(Math.round(p))}٪`}};
let ktXw=null;const ktLoadX=()=>KX?Promise.resolve():ktXw||(ktXw=ktLoadX0().finally(()=>{ktXw=null}));
async function ktLoadX0(){if(KX||ktXB)return;ktXB=1;ktXP=0;try{let d=await IDB.get('ktx:v1').catch(()=>null);const dec=t=>t.split('\n').map(x=>{try{return decodeURIComponent(x)}catch(e){return ''}}).filter(Boolean);
 const pull=async onp=>{const [nb,na]=(await Promise.all(['books','authors'].map(k=>getJSON('/api/ktobati?sm='+k,45000)))).map(x=>{if(!x.ok||!x.n)throw new Error('net');return x.n});const Q=[...Array.from({length:nb},(_,i)=>['books',i+1]),...Array.from({length:na},(_,i)=>['authors',i+1])],o={books:[],authors:[]},N=Q.length;let dn=0;
  await Promise.all([0,1,2].map(async()=>{while(Q.length){const [k,p]=Q.shift();for(let z=0;;z++){try{const r=await fetch(`/api/ktobati?sm=${k}&p=${p}`),t=await r.text();if(!r.ok||t[0]==='{'||!t)throw 0;o[k][p-1]=dec(t).join('\n');break}catch(e){if(z>2)throw new Error('net');await new Promise(y=>setTimeout(y,1500*(z+1)))}}dn++;onp&&onp(dn/N)}}));
  const x={at:Date.now(),b:[...new Set(o.books.join('\n').split('\n'))].join('\n'),a:[...new Set(o.authors.join('\n').split('\n'))].join('\n')};IDB.set('ktx:v1',x).catch(()=>{});return x};
 const had=!!d;if(!d)d=await pull(p=>ktPr(p*80));const B=await ktMk(d.b.split('\n'),p=>ktPr(had?p*90:80+p*17,had?'يفتح فهرس البحث':''));KAu=await ktMk(d.a.split('\n'));KX=B;ktQr();if(had&&Date.now()-d.at>10*864e5)pull().catch(()=>{})}catch(e){ktXP=-1;ktQr()}finally{ktXB=0}}
function ktFind(q){const n=fcN(q),q2=n.replace(/^(?:روايه|كتاب|قصه|ديوان) (?=\S)/,'');const R=fcFind(q2,KX,KT&&[['sec',KT.sec.map(x=>[x[0],x[1],x[2]])],['top',[...new Map(KT.sec.flatMap(x=>x[3]).map(x=>[x[0],[x[0],x[1],0]])).values()]]]);
 if(KAu){const a=fcFind(q2,KAu,null);R.au=a.fix&&R.main.length&&!R.fix?[]:a.main.slice(0,4).map(x=>({k:x.r[0],n:x.r[0].replace(/-/g,' '),b:[],a:'au',s:'مؤلف'}));R.hush=!R.main.length&&R.au.length>0;if(a.fix&&!R.main.length)R.fix=a.fix}return R}
const ktCd=x=>card(ktBook(x.r[0]));
function ktQh(){const L=ktL,v=L.v;if(v.length<2)return '<p class="mut fcno">اكتب اسم كتاب أو مؤلف أو موضوع.</p>';if(!KX)return ktXP<0?'<div class="lstate"><b>ما وصلنا لعناوين المكتبة</b><span>تأكد من النت وجرّب مرة ثانية.</span><button class="btn" data-ktxr="1">إعادة المحاولة</button></div>':`<div class="ahld"><div id="ktpr" class="fcpr"><i style="width:${Math.max(3,ktXP)}%"></i></div><p class="mut">يجهّز عناوين المكتبة أول مرة، ${ar(Math.round(ktXP))}٪</p></div>`;
 if(L.Rk!==v){L.Rk=v;L.R=ktFind(v)}return fcView(L,L.m,'kto','ktsf',fkC,ktCd)+(L.R.hush?`<div id="ktab"><h2>كتب ${esc(L.R.au[0].n)}</h2><div class="grid fkg"></div><p class="mut"><span class="spin">◌</span></p></div>`:'')}
/* إذا البحث اسم مؤلف: كتبه تطلع بنفس الصفحة */
async function ktAb(){const L=ktL,e=$('#ktab');if(!e||!L.R)return;const a=L.R.au[0],v=L.v;try{const j=L.R.ab||await getJSON('/api/ktobati?k=au&v='+enc(a.k)+'&page=1',30000);if(!j.ok)throw 0;if(L.R)L.R.ab=j;if(!e.isConnected||L.v!==v)return;e.children[1].innerHTML=j.rows.map(x=>card(ktBook(x[0],x[1],x[2]||a.n,x[3]))).join('');e.lastElementChild.innerHTML=j.more?`<button class="btn alt full" data-kto="au" data-v="${esc(a.k)}" data-t="${esc(a.n)}">كل كتبه</button>`:''}catch(x){if(e.isConnected)e.remove()}}
/* أول النتائج تاخذ غلافها ومؤلفها من صفحة الكتاب */
async function ktRich(){const me=++ktEn;await new Promise(z=>setTimeout(z,650));if(me!==ktEn||tab!=='ktb'||!ktL||ktL.k!=='q'||!ktL.R)return;const L=fcMn(ktL).slice(0,9).map(x=>x.r[0]).filter(s=>{const b=MEM['kt:'+s]||{};return !ktDn.has(s)&&!(b.cover&&b.a)});for(let i=0;i<L.length;i+=3){if(me!==ktEn)return;const g=L.slice(i,i+3);try{const j=await getJSON('/api/ktobati?bs='+enc(g.join('|')),30000);g.forEach(s=>ktDn.add(s));(j.rows||[]).forEach(x=>{const b=ktRow(x);document.querySelectorAll('#view [data-open]').forEach(e=>{if(e.dataset.open===b.id)e.outerHTML=card(b)})})}catch(e){}}}
function ktQr(){const e=$('#ktli');if(!e||!ktL||ktL.k!=='q'||tab!=='ktb')return;e.innerHTML=ktQh();ktIO();if(KX){ktRich();ktAb()}}
async function ktLoad(){const L=ktL;if(!L||L.b||L.end||L.k==='q')return;L.b=1;L.e=0;ktFt();const p=L.p+1;try{const j=await getJSON(`/api/ktobati?k=${L.k}&v=${enc(L.v)}&page=${p}`,35000);if(!j.ok)throw new Error('net');const h=new Set(L.i),N=(j.rows||[]).map(x=>ktBook(x[0],x[1],x[2]||(L.k==='au'?L.t:''),x[3])).filter(b=>!h.has(b.id));L.p=p;N.forEach(b=>L.i.push(b.id));L.end=!j.more||!N.length;L.b=0;if(ktL!==L||tab!=='ktb')return;const g=$('#ktg');if(g)g.insertAdjacentHTML('beforeend',N.map(b=>card(b)).join(''))}catch(e){L.b=0;L.e=1}if(ktL===L&&tab==='ktb')ktFt()}
function ktFt(){const f=$('#ktft'),L=ktL;if(!f||!L||L.k==='q')return;f.innerHTML=L.b?'<span class="spin">◌</span>':L.e?'<p class="mut">ما وصلت الكتب، تأكد من النت.</p><button class="btn alt" data-ktre="1">إعادة المحاولة</button>':L.end?`<p class="mut">${L.i.length?'وصلت لآخر القائمة':'ماكو كتب هنا.'}</p>`:'<button class="btn alt full" data-ktre="1">كتب أكثر</button>';
 if(!L.b&&!L.e&&!L.end&&window.IntersectionObserver){const o=new IntersectionObserver(e=>{if(!f.isConnected||ktL!==L){o.disconnect();return}if(e[0].isIntersecting){o.disconnect();ktLoad()}},{root:$('#view'),rootMargin:'700px'});o.observe(f)}}
function ktIO(){const ft=$('#ktsf');if(!ft||!window.IntersectionObserver||!ktL)return;const L=ktL,o=new IntersectionObserver(e=>{if(!e[0].isIntersecting||ktL!==L||!ft.isConnected)return;const M=fcMn(L),a=L.m;L.m+=30;ft.previousElementSibling.insertAdjacentHTML('beforeend',M.slice(a,L.m).map(ktCd).join(''));if(L.m>=M.length){o.disconnect();ft.remove()}else{o.unobserve(ft);o.observe(ft)}},{root:$('#view'),rootMargin:'700px'});o.observe(ft)}
const ktOpen=(k,v,t,n)=>{const V=$('#view');if(ktL)ktSt.push([ktL,V.scrollTop]);else ktY=V.scrollTop;ktL={k,v,t,n:+n||0,p:0,i:[],b:0,end:false,e:0,m:30,f:''};render();V.scrollTop=0;ktLoad()};
const ktBack=()=>{const V=$('#view');if(ktL){const p=ktSt.pop();if(p){ktL=p[0];render();V.scrollTop=p[1]}else{ktL=null;ktQ='';render();V.scrollTop=ktY}return}const t=ktFrom==='ktb'?'home':ktFrom;tab=t;render();V.scrollTop=tabY[t]||0};
const ktSr=()=>`<label class="njsr"><i class="ph-bold ph-magnifying-glass"></i><input id="ktq" type="search" value="${esc(ktQ)}" placeholder="كتاب، مؤلف، أو موضوع" enterkeyhint="search" autocomplete="off"></label>`;
function ktb(){if(ktL&&ktL.k==='q')return mgTop('كتوباتي','data-ktbk="1"')+ktSr()+`<div id="ktli">${ktQh()}</div>`;
 if(ktL){const L=ktL,s=L.k==='sec'&&KT&&KT.sec.find(x=>x[0]===L.v);return mgTop('كتوباتي','data-ktbk="1"')+`<div class="fkhd"><h1>${esc(L.t)}</h1>${L.k==='best'?'':`<p>${{au:'مؤلف',top:'موضوع',sec:'قسم'}[L.k]}${L.n?'، '+fkC(L.n):''}</p>`}</div>${s&&s[3].length?`<div class="kttp">${s[3].map(x=>`<button data-kto="top" data-v="${esc(x[0])}" data-t="${esc(x[1])}">${esc(x[1])}</button>`).join('')}</div>`:''}<div class="grid fkg" id="ktg">${L.i.map(id=>getB(id)).filter(Boolean).map(b=>card(b)).join('')}</div><div id="ktft"></div>`}
 const T=KT?KT.top.map(ktRow):[],F=T.filter(b=>b.cover).slice(0,3),n=KT?KT.sec.reduce((a,x)=>a+x[2],0):0;
 return mgTop('الأدب واللغة','data-ktbk="1"')+`<header class="kthero"><div><h1>كتوباتي</h1><p>كتب وروايات بكل المجالات</p></div><span class="ktfn" aria-hidden="true">${F.map((b,i)=>`<span class="f${i}">${cover(b)}</span>`).join('')}</span></header>${ktSr()}${fcRc('kth')}`+
 (!KT?(ktE?'<div class="lstate"><b>ما وصلنا للمكتبة</b><span>تأكد من النت وجرّب مرة ثانية.</span><button class="btn" data-ktir="1">إعادة المحاولة</button></div>':'<div class="lstate"><span class="spin">◌</span><b>يجيب أقسام المكتبة</b></div>'):
 (T.length?`<div class="ktuh"><h2>الأشهر</h2><button data-kto="best" data-v="1" data-t="الأشهر">الكل</button></div><div class="rail">${T.map(b=>card(b)).join('')}</div>`:'')+
 `<h2>الأقسام</h2><div class="kttl">${KT.sec.map((x,i)=>`<button data-kto="sec" data-v="${esc(x[0])}" data-t="${esc(x[1])}" data-n="${x[2]}" style="--c:${KT_C[i%KT_C.length]}"><b>${esc(x[1])}</b><small>${x[2]?fkC(x[2]):''}</small>${x[4]?`<img src="${esc(x[4])}" alt="" loading="lazy" decoding="async" onerror="this.remove()">`:''}</button>`).join('')}</div>`)+
 `<p class="mut njcr">المصدر: <a href="https://www.ktobati.com/" target="_blank" rel="noopener">كتوباتي، ktobati.com</a></p>`}
function ktHook(){ktIdx();ktFt();ktIO();if(ktL&&ktL.k==='q'){ktLoadX();if(KX){ktRich();ktAb()}}else if(ktL&&!ktL.p&&!ktL.b)ktLoad();
 const go=()=>{const v=ktQ.trim();clearTimeout(ktQt);if(ktL&&ktL.k==='q'){if(ktL.v===v)return;ktL.v=ktL.t=v;ktL.m=30;ktL.f='';ktQr();return}if(v.length<2)return;ktOpen('q',v,v);const i=$('#ktq');if(i){i.focus({preventScroll:true});i.setSelectionRange(i.value.length,i.value.length)}};
 const i=$('#ktq');if(i){i.onfocus=()=>ktLoadX();i.oninput=()=>{ktQ=i.value;clearTimeout(ktQt);ktQt=setTimeout(go,180)};i.onkeydown=e=>{if(e.key==='Enter'){ktQ=i.value;go();fcSv(ktQ,'kth');i.blur()}}}}
document.addEventListener('click',e=>{if(tab!=='ktb')return;const b=e.target.closest('[data-kto],[data-ktbk],[data-ktre],[data-ktir],[data-ktxr],[data-fcq],[data-fcf],[data-fcx],#ktli [data-open]');if(!b)return;const d=b.dataset,L=ktL;
 if(d.open||d.kto){if(L&&L.k==='q')fcSv(L.v,'kth');if(d.kto)ktOpen(d.kto,d.v,d.t,d.n)}
 else if(d.ktbk)ktBack();else if(d.ktre)ktLoad();else if(d.ktir){ktE=0;render()}else if(d.ktxr){ktXP=0;ktQr();ktLoadX()}
 else if(d.fcx){S.kth=[];save();b.parentElement.remove()}
 else if(d.fcq!=null){ktQ=d.fcq;if(L&&L.k==='q'){L.v=L.t=ktQ;L.m=30;L.f='';render();$('#view').scrollTop=0}else ktOpen('q',ktQ,ktQ)}
 else if(d.fcf!=null&&L){L.f=d.fcf;L.m=30;ktQr()}});
/* نفس الكتاب بمصادر مداد المفتوحة (هنداوي، ويكي مصدر، المجموعات العربية، تراث، شبكة الفكر، كومنز): ينقرئ وينزل داخل التطبيق. ملفات كتوباتي نفسها ما نلمسها */
/* أرشيف الإنترنت: بس الكتب المعلنة برخصة مشاع إبداعي أو ملكية عامة */
const licN=u=>/publicdomain\/(?:mark|zero)|publicdomain/i.test(u||'')?'ملكية عامة':/creativecommons/i.test(u||'')?'رخصة المشاع الإبداعي':'';
async function iaOpen(q,rows=30){const T=fcN(q).split(' ').filter(w=>w.length>1&&!FC_ST.has(fcSt(w))),W=q.replace(/[\u064B-\u0652\u0640"():*?~^\[\]{}\/\\!+-]/g,' ').split(/\s+/).filter(w=>w.length>1).slice(0,7);if(!T.length||!W.length)return [];
 const j=await getJSON(`https://archive.org/advancedsearch.php?q=${enc('title:('+W.join(' AND ')+') AND mediatype:texts AND licenseurl:(*creativecommons* OR *publicdomain*) AND NOT collection:(inlibrary OR printdisabled OR lendinglibrary)')}${['identifier','title','creator','licenseurl'].map(f=>'&fl%5B%5D='+f).join('')}&rows=${rows}&sort%5B%5D=downloads+desc&output=json`,14000);
 return ((j.response||{}).docs||[]).filter(x=>licN(x.licenseurl)).map(x=>{const b=mkB({src:'ia',key:x.identifier,t:String([].concat(x.title||'')[0]||'').replace(/[_]+/g,' ').replace(/\.pdf$/i,''),a:[].concat(x.creator||[]).join('، '),lang:'ar',kind:'ia',ref:x.identifier,cover:`https://archive.org/services/img/${enc(x.identifier)}`});b.lic=x.licenseurl;return b})}
const KT_CN=new Set('محمد احمد علي حسن حسين محمود مصطفي ابو عبدالله عبدالرحمن ابراهيم يوسف بن ابن خالد عمر سعيد'.split(' '));
const ktTk=t=>fcN(twMain(t)).replace(/^(?:كتاب|روايه|قصه|ديوان|مسرحيه) (?=\S)/,'').split(' ').map(fcSt).filter(Boolean),ktNr=(a,b)=>a===b||(Math.min(a.length,b.length)>=4&&fcEd(a,b,a.length>7?2:1)<=(a.length>7?2:1));
function ktSame(b,c){const T=ktTk(b.t);let C=ktTk(c.t);
 /* عناوين الأرشيف مرات بيها اسم المؤلف وكلمات زايدة */
 if(c.src==='ia'){const n=fcN((b.a||'')+' '+(c.a||'')).split(' ').map(fcSt).filter(x=>x.length>2),K=C.filter(w=>!/^(?:pdf|\d+|ط|تحقيق|نسخه|كامل|كامله|تصوير|مصور)$/.test(w)&&!(n.includes(w)&&!T.includes(w)));if(K.length)C=K;
  if(!c.a&&b.a){const A=fcN(b.a).split(' ').map(fcSt).filter(x=>x.length>2&&!FC_ST.has(x)&&!KT_CN.has(x));if(A.some(x=>ktTk(c.t).some(z=>ktNr(x,z)))&&T.every(w=>C.some(z=>ktNr(w,z)))&&C.length<=T.length+1)return 1.4}
  if(b.src==='nr'&&!b.a&&T.length<2)return 0}
 /* عناوين نور ما وياها مؤلف، بس مرات اسمه مكتوب بآخر العنوان */
 if(b.src==='nr'&&!b.a){const D=fcN(c.a||'').split(' ').map(fcSt).filter(x=>x.length>2&&!FC_ST.has(x)),R=T.filter(x=>!D.some(z=>ktNr(x,z))),h=R.length&&T.length-R.length>0&&T.some(x=>!R.includes(x)&&!KT_CN.has(x)),U=h?R:T;if(!U.length||!C.length||!U.every(w=>C.some(z=>ktNr(w,z)))||C.length>U.length+(h?1:0))return 0;return h?1.5:.5}
 if(!T.length||!T.every(w=>C.some(z=>ktNr(w,z)))||C.length>T.length+(T.length>1?1:0))return 0;const w=t=>fcN(t||'').split(' ').map(fcSt).filter(x=>x.length>2&&!FC_ST.has(x)),A=w(b.a),D=w(c.a);if(!A.length||!D.length)return T.length>2&&C.length===T.length?.5:0;const m=A.filter(x=>D.some(z=>ktNr(x,z))),u=m.filter(x=>!KT_CN.has(x)).length;return u||m.length>=Math.min(2,A.length,D.length)&&m.length>1?1+m.length/A.length+(C.length===T.length?.4:0):0}
const ktTB=new Map();
function ktTwin(b){if(b.twf&&Date.now()-b.twf>2e4){b.twf=0;b.tw=null}if(b.tw&&!getB(b.tw))b.tw=null;if(b.tw!=null)return Promise.resolve();if(!ktTB.has(b.id))ktTB.set(b.id,ktTw1(b).catch(()=>{b.tw=''}).finally(()=>ktTB.delete(b.id)));return ktTB.get(b.id)}
async function ktTw1(b){const k='kttw2:'+(b.src==='nr'?'nr:':'')+b.key,c=await IDB.get(k).catch(()=>null);if(c&&Date.now()-c.at<(c.b?60:7)*864e5){if(c.b)MEM[c.b.id]=MEM[c.b.id]||c.b;b.tw=c.b?c.b.id:'';return}
 const Q=ktT(twMain(b.t)).replace(/^(?:رواية|كتاب|قصة|ديوان|مسرحية)\s+(?=\S)/,'').replace(/[\u064B-\u0652\u0640]/g,''),F=[],P={hw:.6,wiki:.5,tr:.4,aco:.2,af:.3,cm:.1};let fail=0;
 const lim=p=>Promise.race([p.catch(()=>{fail++;return []}),new Promise(z=>setTimeout(()=>{fail++;z([])},14000))]).then(l=>(l||[]).forEach(c=>{const v=c&&c.src!=='kt'&&c.src!=='nr'&&c.media!=='audio'?ktSame(b,c):0;if(v)F.push([v+(P[c.src]||0),c])}));
 await Promise.all([...['hw','wiki','aco','af','cm'].filter(x=>A[x]).map(x=>lim(A[x].search(Q,{ar:true}))),...(b.paid||!A.ia?[]:[lim(iaOpen(Q))]),lim(trCat().then(l=>{const T=ktTk(b.t);return l.filter(x=>{const m=fcN(x[1]);return T.every(w=>m.includes(w))}).slice(0,30).map(x=>mkB({src:'tr',key:String(x[0]),t:x[1],a:x[2],lang:'ar',kind:'tr',ref:x[0]}))}))]);
 const t=F.sort((x,y)=>y[0]-x[0])[0];b.tw=t?t[1].id:'';b.twf=!t&&fail>1?Date.now():0;if(t||fail<2){const {txtCache,...m}=t?t[1]:{};IDB.set(k,{at:Date.now(),b:t?m:null}).catch(()=>{})}}
function ktActs(b){const id=b.id,nr=b.src==='nr',N=nr?'مكتبة نور':'كتوباتي',go=(c,l)=>`<a class="btn ${c}" data-ktgo="${esc(id)}" href="${esc(b.link)}" target="_blank" rel="noopener"><i class="ph-${c==='full'?'fill':'bold'} ph-${c==='full'?'book-open-text':'arrow-square-out'}"></i>${l}</a>`,X=`<button class="btn alt" data-act="close" aria-label="إغلاق"><i class="ph-bold ph-x"></i></button>`,t=b.tw?getB(b.tw):null;
 if(t){const txt=isTxtKind(t),pdf=t.kind==='aco'||t.kind==='link'||t.kind==='ia';return `<div class="acts"><button class="btn full" data-read="${esc(t.id)}"><i class="ph-fill ph-book-open-text"></i>اقرأ داخل مداد</button>${X}</div><div class="kt2">${S.dl[t.id]?`<button class="btn alt" data-open="${esc(t.id)}"><i class="ph-fill ph-check-circle"></i> محفوظ بدون نت</button>`:txt||pdf?`<button class="btn alt" data-${txt?'pdfx':'dl'}="${esc(t.id)}"><i class="ph-bold ph-download-simple"></i> تحميل PDF</button>`:''}${go('alt',N)}</div><p class="mut ktsr">النسخة من ${esc((srcOf(t.src)||{}).n||'')}${ktTk(t.t).join()===ktTk(b.t).join()?'':'، '+esc(t.t)}${nr&&t.a?'، '+esc(t.a):''}${licN(t.lic)?'، '+licN(t.lic):''}</p>`}
 return `<div class="acts">${go('full',nr?'اقرأ بموقع مكتبة نور':b.paid?'شوف الكتاب بكتوباتي':'اقرأ بموقع كتوباتي')}${X}</div><p class="mut ktsr">${b.twf?'ما وصلنا لكل المصادر هسة. افتح الكتاب بعد شوي ويرجع يدوّر.':b.tw===''?'ماكو نسخة مفتوحة منه تنقرئ أو تنزل داخل مداد.':'<span class="spin">◌</span> يدوّر على نسخة تنقرئ وتنزل داخل مداد'}</p>`}
/* شبكة الفكر: نسخة ثانية من نفس الكتاب بباقي المصادر، تنفع إذا Google مانع تنزيل الملف */
const t2Cl=t=>String(t||'').replace(/\([^)]{1,4}\)/g,' ').replace(/[،,–ـ-]?\s*(?:\S+\s+)?(?:جزئين|جزءين|جزآن|أجزاء|اجزاء|مجلدات|مجلدين|مجلدا)(?=\s|$).*$/,'').replace(/[،,:–\-\s]+$/,'').trim(),t2B=new Map();
function t2Find(b,full){if(b.t2&&!getB(b.t2))b.t2=null;if(b.t2!=null&&!(full&&b.t2===''&&!b.t2f))return Promise.resolve(b.t2?getB(b.t2):null);const k=b.id+(full?'+':'');if(!t2B.has(k))t2B.set(k,t2Go(b,full).catch(()=>null).finally(()=>t2B.delete(k)));return t2B.get(k)}
async function t2Go(b,full){const k='t2:'+b.key,c=await IDB.get(k).catch(()=>null);if(c&&Date.now()-c.at<(c.b?60:5)*864e5&&(c.b||c.f||!full)){if(c.b)MEM[c.b.id]=MEM[c.b.id]||c.b;b.t2=c.b?c.b.id:'';b.t2f=c.f;return c.b?getB(c.b.id):null}
 const t=t2Cl(b.t),vs=[t],h=t.split(/\s*[،,]\s*/)[0];if(h!==t&&ktTk(h).length>1)vs.push(h);const P={ab:.6,hw:.5,tr:.45,wiki:.4,aco:.2,cm:.1,ia:0},F=[];let fail=0;
 const put=l=>(l||[]).forEach(c=>{if(!c||c.src==='af'||c.src==='kt'||c.src==='nr'||c.media==='audio')return;const m={src:c.src,t:t2Cl(c.t),a:c.a};let v=0;vs.forEach((x,i)=>{const y=ktSame({src:'af',t:x,a:b.a},m);if(y)v=Math.max(v,y-i*.3)});if(v)F.push([v+(P[c.src]||0),c])});
 const lim=p=>Promise.race([p.catch(()=>{fail++;return []}),new Promise(z=>setTimeout(()=>{fail++;z([])},12000))]).then(put);
 const ab=async()=>{await ahReady();if(!AHL&&full)await ahLoad();if(!AHL){fail+=2;return []}const T=ktTk(vs[vs.length-1]);return AHL.L.filter(w=>{const m=w.h||fcN(w.t+' '+w.a),n=fcN(w.t);return T.every(z=>n.includes(z))}).slice(0,40).map(ahBook)};
 const Q=twMain(vs[vs.length-1]).replace(/^كتاب\s+/,'').replace(/[\u064B-\u0652\u0640]/g,'');
 await Promise.all([lim(ab()),...['hw','wiki','aco','cm'].filter(x=>A[x]).map(x=>lim(A[x].search(Q,{ar:true}))),lim(iaOpen(Q)),lim(trCat().then(l=>{const T=ktTk(vs[vs.length-1]);return l.filter(x=>{const m=fcN(x[1]);return T.every(w=>m.includes(w))}).slice(0,30).map(x=>mkB({src:'tr',key:String(x[0]),t:x[1],a:x[2],lang:'ar',kind:'tr',ref:x[0]}))}))]);
 const g=F.sort((x,y)=>y[0]-x[0])[0],o=g&&g[1];b.t2=o?o.id:'';b.t2f=fail<2;const {txtCache,...m}=o||{};if(o||fail<2)IDB.set(k,{at:Date.now(),b:o?m:null,f:fail<2}).catch(()=>{});return o||null}
const t2Nm=t=>`${esc((srcOf(t.src)||{}).n||'')}`;
const t2H=t=>`<p class="mut ktsr">نسخة ثانية من ${t2Nm(t)}</p><div class="kt2"><button class="btn alt" data-read="${esc(t.id)}"><i class="ph-bold ph-book-open-text"></i> اقرأها</button>${gnbCfg()&&GC===null?'':`<button class="btn alt" data-gone="${esc(t.id)}">${G_LOGO} لنوت بوك</button>`}</div>`;
function t2Sh(b){t2Find(b).then(t=>{const e=$('#aft2');if(t&&e&&e.dataset.b===b.id)e.innerHTML=t2H(t)})}
const ktRe=b=>{const o=$('#sheet [data-ktgo]');if(o&&o.dataset.ktgo===b.id&&$('#sheet').classList.contains('on'))openBook(b.id,true)};
/* تفاصيل الكتاب توصل من صفحته أول ما تنفتح بطاقته */
async function ktDet(b){if(b.tw&&!getB(b.tw))b.tw=null;if(b.dt){if(b.tw==null||b.twf&&Date.now()-b.twf>2e4)ktTwin(b).then(()=>ktRe(b));return}b.dt=1;try{const j=await getJSON('/api/ktobati?b='+enc(b.key),25000);if(!j.ok)throw 0;const x=j.b;b.t=ktT(x.t)||b.t;b.a=x.a||b.a;b.cover=b.cover||x.c;b.pg=x.pg;b.year=x.y;b.paid=x.paid;b.d=x.d||b.d||'';if(S.books[b.id]){remember(b);save()}ktRe(b)}catch(e){b.dt=0}
 if(b.tw==null){await ktTwin(b);ktRe(b)}}
document.addEventListener('click',e=>{const a=e.target.closest('[data-ktgo]');if(!a)return;const b=getB(a.dataset.ktgo);if(b){ensureEntry(b);logHist(b.id)}});
/* ===================== مكتبة نور: المجالات والعناوين، والقراءة من النسخ المفتوحة داخل مداد ===================== */
const NR_G=[['إسلاميات','mosque',[['quran-sciences','القرآن وعلومه',37930,'القرآن'],['hadith-sunnah','الحديث والسنة',41215,'الحديث'],['islamic-jurisprudence','الفقه وأصوله',67030,'الفقه'],['islamic-creed','العقيدة',58107,'العقيدة'],['prophetic-biography','السيرة النبوية',14392,'النبي'],['islamic-history','التاريخ الإسلامي',36092,'الإسلام'],['dawah-islamic-thought','الفكر الإسلامي',47102,'الإسلام'],['sufism-spirituality','التصوف',25533,'التصوف'],['comparative-religions','مقارنة الأديان',31768,'الدين']]],
['أدب ولغة','feather',[['novels-stories','الروايات والقصص',110665,'رواية'],['literature-criticism','الأدب والنقد',97210,'الأدب'],['poetry','الشعر',44391,'ديوان'],['arabic-language','اللغة العربية',28280,'اللغة'],['theater-drama','المسرح',11646,'مسرحية'],['children-youth-literature','أدب الأطفال والناشئة',33640,'حكايات'],['dictionaries-lexicons','المعاجم',16356,'معجم'],['languages-linguistics','اللغات واللسانيات',25274,'اللغة'],['paranormal-mysteries','الغموض وما وراء الطبيعة',6863,'أسرار']]],
['تاريخ وبلدان','compass',[['history','التاريخ',126826,'تاريخ'],['biographies','السير والتراجم',80746,'حياة'],['geography-travel-literature','الجغرافيا والرحلات',26022,'رحلة'],['regional-area-studies','البلدان والأقاليم',20129,'العراق'],['archaeology-museums','الآثار والمتاحف',11494,'آثار'],['folk-heritage-folklore','التراث الشعبي',12949,'التراث'],['manuscripts-rarities','المخطوطات والنوادر',7852,'مخطوطات']]],
['فكر ومجتمع','brain',[['philosophy-logic','الفلسفة والمنطق',57192,'فلسفة'],['political-sciences','السياسة',71511,'السياسة'],['psychology','علم النفس',35357,'النفس'],['self-development','تطوير الذات',32081,'النجاح'],['sociology','علم الاجتماع',27690,'المجتمع'],['education-pedagogy','التربية والتعليم',34727,'التربية'],['family-parenting','الأسرة',17023,'الزواج'],['anthropology','الأنثروبولوجيا',7932,'الإنسان'],['media-communication','الإعلام',11335,'الصحافة']]],
['علوم وطب','atom',[['medicine-health-sciences','الطب والصحة',22659,'الطب'],['biology-life-sciences','الأحياء',13982,'الحياة'],['computer-science','الحاسوب',10085,'الحاسوب'],['engineering','الهندسة',9693,'الهندسة'],['agriculture-veterinary','الزراعة والبيطرة',9551,'الزراعة'],['mathematics-statistics','الرياضيات',8914,'الرياضيات'],['geology-environmental-sciences','الأرض والبيئة',8679,'الأرض'],['popular-science','العلوم المبسطة',8637,'العلم'],['physics','الفيزياء',5729,'الفيزياء'],['chemistry','الكيمياء',4273,'الكيمياء'],['astronomy-space-sciences','الفلك والفضاء',3783,'الفلك'],['artificial-intelligence','الذكاء الاصطناعي',802,'الذكاء']]],
['مال وقانون','scales',[['law-judiciary','القانون والقضاء',36828,'القانون'],['economics-finance','الاقتصاد والمال',24205,'الاقتصاد'],['management-entrepreneurship','الإدارة والأعمال',17769,'الإدارة'],['military-strategic-sciences','العلوم العسكرية',15441,'الحرب'],['accounting-auditing','المحاسبة',3477,'المال'],['marketing-advertising','التسويق',2959,'التجارة']]],
['فنون وحياة','palette',[['visual-arts','الفنون التشكيلية',10564,'الفن'],['architecture-urban-planning','العمارة',8910,'العمارة'],['music-singing','الموسيقى والغناء',5273,'الموسيقى'],['sports-fitness','الرياضة واللياقة',4994,'الرياضة'],['cooking-homemaking','الطبخ والمنزل',3573,'الطبخ'],['arabic-calligraphy-islamic-arts','الخط والفنون الإسلامية',1989,'الخط'],['cinema-film','السينما',1904,'السينما']]],
['مراجع ودراسة','graduation-cap',[['academic-research-theses','الرسائل الجامعية',22356,'دراسات'],['textbooks-curricula','المناهج الدراسية',12237,'دروس'],['periodicals-magazines-newspapers','المجلات والصحف',12015,'مجلة'],['encyclopedias-general-knowledge','الموسوعات',11969,'موسوعة'],['archives-primary-sources','الوثائق',11643,'وثائق'],['library-information-sciences','علوم المكتبات',4548,'المكتبات']]]];
const NR_N=19;let nrGi=0,nrL=null,nrSt=[],nrQ='',nrQt=0,nrY=0,nrFrom='home',NRC=null,nrB=0,nrPr=0,nrF=0,nrSq=0;
const nrCt=n=>n>=1000?ar(Math.round(n/1000))+' ألف':ar(n);
const nrTi=l=>{let t=(l[0]==='/'?l.slice(1).replace(/^كتاب-/,'').replace(/-pdf(?:-\d+)?$/,''):l).replace(/[-_]+/g,' ').replace(/^\d{3,5} (?=\S)/,'').trim();return t||l};
const nrBook=l=>{const id='nr:'+l;if(MEM[id])return MEM[id];const f=nrTi(l),m=f.match(/^(.{3,}?) (?:لـ|ل|تأليف|تاليف|للكاتب|للكاتبة|للمؤلف|للدكتور) ([^\d]{5,40})$/);return mkB({src:'nr',key:l,t:m?m[1]:f,a:m?m[2]:'',kind:'web',link:'https://www.noor-book.com/'+(l[0]==='/'?l.slice(1):'كتاب-'+l+'-pdf'),cover:''})};
const nrKey=()=>[nrGi,S.set.theme,nrL&&[nrL.k,nrL.v,nrL.m,nrL.d,nrL.in&&nrL.in.length],(S.nrh||[]).join()].join('|');
const openNoor=()=>{nrFrom=tab==='noor'?nrFrom:tab;tabY[tab]=$('#view').scrollTop;tab='noor';nrL=null;nrSt=[];nrQ='';$('#view').scrollTop=0;render()};
/* العناوين: ١٩ دفعة من خريطة الموقع، تنحفظ بالجهاز، والبحث يشتغل على اللي وصل */
function nrPs(x){const L=x.split('<loc>https://www.noor-book.com/').slice(1).map(z=>z.slice(0,z.indexOf('<')));let j=L.join('\n');try{j=decodeURIComponent(j)}catch(e){j=L.map(z=>{try{return decodeURIComponent(z)}catch(e){return ''}}).join('\n')}return j.split('\n').filter(z=>z&&!z.startsWith('book/')&&/[\u0621-\u064A]/.test(z)).map(z=>z.startsWith('كتاب-')&&z.endsWith('-pdf')?z.slice(5,-4):'/'+z).join('\n').replace(/&amp;/g,'&')}
async function nrLoad(){if(nrB||NRC&&!nrF&&nrPr>=NR_N)return;nrB=1;nrF=0;NRC=NRC||[];const Q=Array.from({length:NR_N},(_,i)=>i+1).filter(p=>!NRC[p]);nrPr=NR_N-Q.length;
 try{await Promise.all([0,1].map(async()=>{while(Q.length){const p=Q.shift(),k='nrx:'+p;let t='';const c=await IDB.get(k).catch(()=>null);if(c&&c.t&&Date.now()-c.at<30*864e5)t=c.t;else{for(let z=0;z<3&&!t;z++){try{const r=await fetch('/api/noor?p='+p);if(!r.ok)throw 0;const w=await r.text();if(!w.includes('<loc>'))throw 0;t=nrPs(w)||'-'}catch(e){await new Promise(y=>setTimeout(y,1500*(z+1)))}}if(t)IDB.set(k,{at:Date.now(),t}).catch(()=>{});else if(c&&c.t)t=c.t}
  if(t)NRC[p]=t;else nrF++;nrPr++;nrBar();if(nrL&&nrL.k==='q')nrGo(nrL);await new Promise(y=>setTimeout(y,0))}}))}finally{nrB=0;nrBar();if(nrL&&nrL.k==='q')nrGo(nrL)}}
function nrBar(){const e=$('#nrpr');if(!e)return;const d=!nrB&&nrPr>=NR_N;e.hidden=d&&!nrF;e.innerHTML=d?'<p class="mut">قسم من العناوين ما وصل. <button data-nrre="1">إعادة المحاولة</button></p>':`<div class="fcpr"><i style="width:${Math.max(3,nrPr/NR_N*100)}%"></i></div><p class="mut">يجهّز عناوين المكتبة أول مرة، ${ar(Math.round(nrPr/NR_N*100))}٪. هذي نتائج اللي وصل.</p>`}
/* البحث: نمط يتحمل اختلاف الكتابة على النص كله، وبعده ترتيب، وإذا ماكو نتيجة نتحمل حرف غلط */
const NR_L={ا:'[اأإآٱ]',ه:'[هة]',ي:'[يىئی]',و:'[وؤ]',ك:'[كکگ]',ب:'[بپ]',ج:'[جچ]'},nrRx=w=>[...w].map(c=>NR_L[c]||(/[\p{L}\p{N}]/u.test(c)?c:'.')).join('ء?');
function nrTk(q){let T=[...new Set(fcN(q.replace(/^\s*(?:رواية|كتاب)\s+(?=\S)/,'')).split(' ').map(fcSt))].filter(Boolean);const U=T.filter(w=>!FC_ST.has(w));return (U.length?U:T).slice(0,7)}
function nrScan(c,T,fz){const w=T.reduce((a,x)=>x.length>a.length?x:a,''),P=[nrRx(w)];if(fz&&w.length>=4)for(let i=1;i<w.length;i++){P.push(nrRx(w.slice(0,i))+'.?'+nrRx(w.slice(i+1)));P.push(nrRx(w.slice(0,i))+'.'+nrRx(w.slice(i)))}
 const rx=new RegExp(P.join('|'),'g'),o=[];let m,n=0;while((m=rx.exec(c))&&n<4000){n++;const a=c.lastIndexOf('\n',m.index)+1;let b=c.indexOf('\n',m.index);if(b<0)b=c.length;rx.lastIndex=b+1;const l=c.slice(a,b),st=fcN(nrTi(l)).split(' ').map(fcSt);let s=0,ok=true;for(const t of T){let v=0;for(const x of st){const y=x===t?1:t.length>1&&x.startsWith(t)?.8:t.length>3&&x.includes(t)?.6:fz&&t.length>3&&fcEd(t,x,1)<=1?.45:0;if(y>v)v=y}if(!v){ok=false;break}s+=v}if(!ok)continue;const j=st.join(' '),p=T.join(' ');s=s/T.length+(j===p?1:j.startsWith(p)?.5:T.length>1&&j.includes(p)?.35:0)+.3*Math.min(1,T.length/st.length);o.push([s,l,j])}return o}
async function nrGo(L){if(L.run){L.ag=1;return}L.run=1;const v=L.v,T=nrTk(v);L.sc=L.sc||new Set();L.H=L.H||new Map();
 const add=o=>o.forEach(([s,l,j])=>{const x=L.H.get(j);if(!x||x[0]<s)L.H.set(j,[s,l])});
 if(T.length)for(let p=1;p<=NR_N;p++){if(!NRC||!NRC[p]||L.sc.has(p))continue;if(nrL!==L||L.v!==v)break;L.sc.add(p);add(nrScan(NRC[p],T,false));if(p%4===0)await new Promise(z=>setTimeout(z,0))}
 if(nrL===L&&L.v===v&&!L.H.size&&!nrB&&NRC&&!L.fz){L.fz=1;for(let p=1;p<=NR_N;p++){if(!NRC[p])continue;add(nrScan(NRC[p],T,true));await new Promise(z=>setTimeout(z,0));if(nrL!==L||L.v!==v)break}}
 L.run=0;if(nrL!==L)return;if(L.v!==v||L.ag){L.ag=0;return nrGo(L)}L.i=[...L.H.values()].sort((a,b)=>b[0]-a[0]).map(x=>x[1]);L.d=!nrB;nrQr()}
/* كتب نفس البحث أو الموضوع بمصادر مداد المفتوحة: هذي تنقرئ وتنزل داخل التطبيق */
async function nrIn(L,q,sub,isl){const k=L.v,S0=['hw','wiki','aco',...(isl||!sub?['af','tr']:[])].filter(x=>A[x]),R=await Promise.all([...S0,'ia'].map(s=>Promise.race([(s==='ia'?iaOpen(q,24):A[s].search(q,{ar:true})).catch(()=>[]),new Promise(z=>setTimeout(()=>z([]),13000))])));if(L.v!==k)return;let l=[];const sn=new Set();for(let i=0;i<30;i++)R.forEach(z=>{const b=z&&z[i];if(!b||b.media==='audio'||sn.has(b.id))return;sn.add(b.id);l.push(b)});
 if(!sub&&l.length){const X=fcMk(l.map((b,i)=>[i,b.t,b.a||'']));l=fcFind(q,X,null).main.map(x=>l[x.r[0]])}L.in=l.slice(0,sub?36:12);if(nrL===L){const e=$('#nrin');if(e)e.innerHTML=nrInH(L)}}
const nrInH=L=>L.in?L.in.length?`<h2>تنقرئ داخل مداد</h2>${L.k==='q'?`<div class="rail">${L.in.map(b=>card(b)).join('')}</div>`:`<div class="grid fkg">${L.in.map(b=>card(b)).join('')}</div>`}`:L.k==='q'?'':'<p class="mut fcno">ماكو كتب مفتوحة بهذا الموضوع هسة.</p>':`<p class="mut nrw"><span class="spin">◌</span> يدوّر على كتب تنقرئ داخل مداد</p>`;
function nrQh(){const L=nrL;if(L.v.length<2)return '<p class="mut fcno">اكتب كلمة من عنوان الكتاب.</p>';const l=L.i||[];return l.length?`<h2>بمكتبة نور</h2><p class="mut fcct">${fkC(l.length)}</p><div class="grid fkg">${l.slice(0,L.m).map(x=>card(nrBook(x))).join('')}</div>${l.length>L.m?'<div id="nrft"><span class="spin">◌</span></div>':''}`:L.d?'<p class="mut fcno">ماكو عنوان مطابق بمكتبة نور. جرّب كلمة وحدة من العنوان.</p>':''}
function nrQr(){const e=$('#nrli');if(!e||!nrL||nrL.k!=='q'||tab!=='noor')return;e.innerHTML=nrQh();nrIO()}
function nrIO(){const f=$('#nrft'),L=nrL;if(!f||!window.IntersectionObserver)return;const o=new IntersectionObserver(e=>{if(!e[0].isIntersecting||nrL!==L||!f.isConnected)return;const a=L.m;L.m+=30;f.previousElementSibling.insertAdjacentHTML('beforeend',L.i.slice(a,L.m).map(x=>card(nrBook(x))).join(''));if(L.m>=L.i.length){o.disconnect();f.remove()}else{o.unobserve(f);o.observe(f)}},{root:$('#view'),rootMargin:'700px'});o.observe(f)}
const nrNew=(k,v,t)=>({k,v,t,m:30,i:null,in:null,d:0});
const nrOpen=(k,v,t)=>{const V=$('#view');if(nrL)nrSt.push([nrL,V.scrollTop]);else nrY=V.scrollTop;nrL=nrNew(k,v,t);render();V.scrollTop=0};
const nrBack=()=>{const V=$('#view');if(nrL){const p=nrSt.pop();if(p){nrL=p[0];nrQ=nrL.k==='q'?nrL.v:'';render();V.scrollTop=p[1]}else{nrL=null;nrQ='';render();V.scrollTop=nrY}return}const t=nrFrom==='noor'?'home':nrFrom;tab=t;render();V.scrollTop=tabY[t]||0};
const nrSr=()=>`<label class="njsr"><i class="ph-bold ph-magnifying-glass"></i><input id="nrq" type="search" value="${esc(nrQ)}" placeholder="دوّر بعناوين المكتبة" enterkeyhint="search" autocomplete="off"></label>`;
const NR_ART=`<svg viewBox="0 0 220 180" aria-hidden="true"><g class="nrry" stroke="#f2c46a" stroke-width="2" stroke-linecap="round">${Array.from({length:13},(_,i)=>{const a=Math.PI*(i+.5)/13,r1=i%2?62:54,r2=i%2?84:102;return `<path style="--i:${Math.abs(i-6)}" d="M${(110+Math.cos(a)*r1).toFixed(1)} ${(128-Math.sin(a)*r1).toFixed(1)}L${(110+Math.cos(a)*r2).toFixed(1)} ${(128-Math.sin(a)*r2).toFixed(1)}"/>`}).join('')}</g><path fill="#f7dfa0" d="M110 92a26 26 0 0 1 26 26c0 4-1 8-3 11H87c-2-3-3-7-3-11a26 26 0 0 1 26-26z"/><path fill="#fdf6e4" d="M110 138c-16-12-40-15-62-12v34c22-3 46 0 62 12 16-12 40-15 62-12v-34c-22-3-46 0-62 12z"/><path fill="none" stroke="#0b3d44" stroke-width="2" stroke-linecap="round" d="M110 138v34M60 138c12-1 26 1 38 7M60 149c12-1 26 1 38 7M160 138c-12-1-26 1-38 7M160 149c-12-1-26 1-38 7"/></svg>`;
const nrCs=()=>{const g=NR_G[nrGi][2],M=Math.max(...g.map(x=>x[2]));return [...g].sort((a,b)=>b[2]-a[2]).map(x=>`<button data-nro="cat" data-v="${x[0]}" data-t="${esc(x[1])}" style="--w:${Math.max(6,Math.round(Math.sqrt(x[2]/M)*100))}%"><b>${esc(x[1])}</b><small>${nrCt(x[2])} كتاب</small></button>`).join('')};
function noor(){if(nrL&&nrL.k==='q')return mgTop('مكتبة نور','data-nrbk="1"')+nrSr()+`<div id="nrpr" hidden></div><div id="nrin">${nrL.v.length<2?'':nrInH(nrL)}</div><div id="nrli">${nrQh()}</div>`;
 if(nrL){const L=nrL,c=NR_G.flatMap(g=>g[2]).find(x=>x[0]===L.v)||[L.v,L.t,0,L.t];return mgTop('مكتبة نور','data-nrbk="1"')+`<div class="fkhd"><h1>${esc(L.t)}</h1></div><a class="nrgo" href="https://www.noor-book.com/category/${esc(L.v)}" target="_blank" rel="noopener"><span><b>تصفح القسم بموقع مكتبة نور</b><small>حوالي ${nrCt(c[2])} كتاب</small></span><i class="ph-bold ph-arrow-square-out"></i></a><div id="nrin">${nrInH(L)}</div>`}
 return mgTop('الأدب واللغة','data-nrbk="1"')+`<header class="nrhero">${NR_ART}<div><h1>مكتبة نور</h1><p>عناوين عربية بكل المجالات</p></div></header>${nrSr()}${fcRc('nrh')}<div class="nrg" role="tablist" aria-label="المجالات">${NR_G.map((g,i)=>`<button role="tab" data-nrg="${i}" aria-selected="${i===nrGi}"><i class="ph-duotone ph-${g[1]}"></i>${g[0]}</button>`).join('')}</div><div class="nrc" id="nrc">${nrCs()}</div><p class="mut njcr">المصدر: <a href="https://www.noor-book.com/" target="_blank" rel="noopener">مكتبة نور، noor-book.com</a></p>`}
function nrHook(){const L=nrL;if(L){if(L.k==='q'){nrLoad();nrBar();if(!L.i)nrGo(L);else nrIO();if(!L.in&&L.v.length>1&&!L.ib){L.ib=1;clearTimeout(nrHook.t);nrHook.t=setTimeout(()=>nrIn(L,L.v),500)}}else if(!L.in&&!L.ib){L.ib=1;const g=NR_G.find(g=>g[2].some(x=>x[0]===L.v)),c=g&&g[2].find(x=>x[0]===L.v);nrIn(L,c?c[3]:L.t,true,g===NR_G[0])}}
 const go=()=>{const v=nrQ.trim();clearTimeout(nrQt);if(nrL&&nrL.k==='q'){if(nrL.v===v)return;nrL=nrNew('q',v,v);$('#nrin').innerHTML=v.length<2?'':nrInH(nrL);nrQr();if(v.length>1){nrGo(nrL);const L=nrL;L.ib=1;clearTimeout(nrHook.t);nrHook.t=setTimeout(()=>{if(nrL===L)nrIn(L,v)},600)}return}if(v.length<2)return;nrOpen('q',v,v);const i=$('#nrq');if(i){i.focus({preventScroll:true});i.setSelectionRange(i.value.length,i.value.length)}};
 const i=$('#nrq');if(i){i.oninput=()=>{nrQ=i.value;clearTimeout(nrQt);nrQt=setTimeout(go,260)};i.onkeydown=e=>{if(e.key==='Enter'){nrQ=i.value;go();fcSv(nrQ,'nrh');i.blur()}}}}
document.addEventListener('click',e=>{if(tab!=='noor')return;const b=e.target.closest('[data-nro],[data-nrbk],[data-nrg],[data-nrre],[data-fcq],[data-fcx],#nrli [data-open],#nrin [data-open]');if(!b)return;const d=b.dataset;
 if(d.open){if(nrL&&nrL.k==='q')fcSv(nrL.v,'nrh')}else if(d.nrbk)nrBack();else if(d.nro)nrOpen(d.nro,d.v,d.t);else if(d.nrre)nrLoad();
 else if(d.nrg!=null){nrGi=+d.nrg;document.querySelectorAll('.nrg button').forEach((x,i)=>x.setAttribute('aria-selected',i===nrGi));const c=$('#nrc');c.innerHTML=nrCs();b.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'})}
 else if(d.fcx){S.nrh=[];save();b.parentElement.remove()}else if(d.fcq!=null){nrQ=d.fcq;nrOpen('q',nrQ,nrQ)}});
/* ===== مكتبة شغف (shaqhaf.com): الموقع ما يسمح بالقراءة الآلية، فما نجيب منه شي. الأقسام والبحث تنفتح عندهم، وكتب نفس القسم من مصادرنا تنقرأ داخل مداد ===== */
const SH_G=[
 ['الأدب','#9a3412',[['الروايات','book-open-text','hw:novels'],['الشعر العربي','feather','hw:poetry'],['شعر عالمي مترجم','globe-hemisphere-east','q:شعر مترجم'],['قصص قصيرة','book-bookmark','q:قصص'],['مسرح','magic-wand','hw:plays'],['أدب الرحلات','airplane-tilt','hw:travel.literature'],['الأدب الساخر','sparkle','q:ساخر'],['النقد الأدبي','magnifying-glass','hw:literary.criticism'],['نثر ومراسلات','scroll','q:رسائل'],['اللغة واللسانيات','translate','hw:linguistics']]],
 ['الفكر','#3b2f7a',[['فلسفة','lightbulb','hw:philosophy'],['فكر سياسي','bank','hw:politics'],['فكر ديني','book-open','hw:religions'],['علم الاجتماع','users-three','hw:social.sciences'],['ثقافة عامة','question','q:ثقافة'],['كتب قانون','scales','q:القانون']]],
 ['التاريخ','#1f4e5f',[['تاريخ قديم','compass','q:تاريخ قديم'],['تاريخ حديث ومعاصر','globe-hemisphere-east','hw:history'],['سير وتراجم','users-three','hw:biographies'],['مذكرات','pen-nib','q:مذكرات'],['تاريخ حضارات','bank','q:حضارة'],['الجغرافيا والبيئة','leaf','hw:geography']]],
 ['الذات','#8a2f55',[['علم النفس','brain','hw:psychology'],['تنمية الذات','chart-line-up','q:النجاح'],['الصوفية والروحانيات','heart','q:التصوف'],['فن الكتابة','pen-nib','q:الكتابة']]],
 ['العلوم والفنون','#2f5a43',[['علوم','atom','hw:science'],['الكون والفلك','planet','q:الفلك'],['اقتصاد','chart-line-up','hw:economics'],['تكنولوجيا','lightbulb','hw:technology'],['فنون ورسم','palette','hw:arts'],['موسيقى','sparkle','q:الموسيقى']]]];
const shTx='https://shaqhaf.com/books',shGo=t=>'https://www.google.com/search?q='+enc('site:shaqhaf.com '+t);
let shG=0,shL=null,shQ='',shFrom='home',shY=0,shT=0,shN=0;
const openShgf=()=>{shFrom=tab==='shgf'?shFrom:tab;tabY[tab]=$('#view').scrollTop;tab='shgf';shL=null;shQ='';$('#view').scrollTop=0;render()};
const shBack=()=>{const V=$('#view');if(shL){shL=null;shQ='';shN++;render();V.scrollTop=shY;return}const t=shFrom==='shgf'?'home':shFrom;tab=t;render();V.scrollTop=tabY[t]||0};
const shSr=()=>`<label class="njsr"><i class="ph-bold ph-magnifying-glass"></i><input id="shq" type="search" value="${esc(shQ)}" placeholder="اسم كتاب أو مؤلف" enterkeyhint="search" autocomplete="off"></label>`;
const shOut=(t,l)=>`<a class="shgo" href="${esc(shGo(t))}" target="_blank" rel="noopener"><i class="ph-duotone ph-fire"></i><span>${l}</span><i class="ph-bold ph-arrow-square-out"></i></a>`;
function shIn(){const L=shL;if(!L)return '';return `${shOut(L.v,L.k==='q'?`دوّر «${esc(L.v.slice(0,40))}» بمكتبة شغف`:`${esc(L.v)} بمكتبة شغف`)}<h2>تنقرأ داخل مداد</h2>${L.i.length?`<div class="grid fkg">${L.i.map(id=>getB(id)).filter(Boolean).map(b=>card(b)).join('')}</div>`:L.b?`<div class="grid fkg">${skel(6)}</div>`:`<p class="mut">${L.e?'ما وصلنا للمصادر، تأكد من النت.':'ما لگينا كتب مطابقة بمصادرنا.'}</p>`}${L.b&&L.i.length?'<p class="mut"><span class="spin">◌</span></p>':''}${!L.b&&(L.e||!L.end)?`<button class="btn alt full" data-shm="1">${L.e?'إعادة المحاولة':'المزيد'}</button>`:''}`}
const shUp=()=>{const e=$('#shin');if(e&&tab==='shgf')e.innerHTML=shIn()};
async function shLoad(){const L=shL;if(!L||L.b||L.end)return;L.b=1;L.e=0;shUp();const p=L.p+1,h=new Set(L.i),ks=new Set(L.i.map(id=>dkey(getB(id)||{}))),add=l=>{l.forEach(b=>{const k=dkey(b);if(!h.has(b.id)&&!ks.has(k)&&b.media!=='audio'){h.add(b.id);ks.add(k);MEM[b.id]=b;L.i.push(b.id)}})};
 try{const hc=L.s&&L.s.startsWith('hw:')?L.s.slice(3):'',q=hc?'':(L.s||'').slice(2)||L.v;
  if(hc){const l=await A.hw.search('',{page:p,cat:hc});add(l);L.end=!l.more||!l.length}
  else{let ok=0,more=0,all=[];await Promise.all((L.k==='q'?['hw','wiki','cm','tr','aco','ab']:['hw','wiki','cm']).filter(x=>BUILTIN[x]&&S.src.some(z=>z.id===x&&z.on)).map(x=>Promise.race([A[x].search(q,{page:p,ar:true}),new Promise((_,j)=>setTimeout(()=>j(0),15000))]).then(l=>{ok++;if(l.more&&l.length)more++;all.push(...l)}).catch(()=>{})));
   if(!ok)throw 0;rankRes(all,q);add(all.filter(b=>!b._weak&&b.lang==='ar'));L.end=!more||p>4}
  L.p=p}catch(e){L.e=1}
 L.b=0;if(shL===L)shUp()}
function shOpen(k,v,s){const V=$('#view');if(!shL)shY=V.scrollTop;shL={k,v,s:s||'',p:0,i:[],b:0,e:0,end:false};render();V.scrollTop=0;shLoad()}
const shTl=g=>SH_G[g][2].map((x,i)=>`<button data-shc="${g}.${i}"><i class="ph-duotone ph-${x[1]}"></i><b>${x[0]}</b></button>`).join('');
function shgf(){if(shL){const L=shL,g=L.k==='c'?SH_G.find(x=>x[2].some(y=>y[0]===L.v)):null;return mgTop('مكتبة شغف','data-shb="1"')+(L.k==='q'?shSr():`<div class="fkhd"><h1>${esc(L.v)}</h1><p>${g?g[0]:''}</p></div>`)+`<div id="shin" style="--c:${g?g[1]:'#9a3412'}">${shIn()}</div>`}
 return mgTop('الأدب واللغة','data-shb="1"')+`<header class="shhero"><svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="#ffd9a8" stroke-width="1.4">${Array.from({length:9},(_,i)=>`<path opacity="${(.5-i*.045).toFixed(2)}" d="M${96-i*7} 232C${40-i*9} ${150-i*12} ${100-i*2} ${120-i*14} ${92+i*1} ${52-i*9}C${150+i*8} ${96-i*10} ${160+i*9} ${160-i*8} ${118+i*8} 232"/>`).join('')}</g></svg><div><h1>شغف</h1><p>أقسام وبحث، والقراءة بموقع المكتبة</p><a href="${shTx}" target="_blank" rel="noopener">كل كتب شغف <i class="ph-bold ph-arrow-square-out"></i></a></div></header>${shSr()}<div class="shtb" role="tablist">${SH_G.map((x,i)=>`<button role="tab" aria-selected="${i===shG}" data-shg="${i}" style="--c:${x[1]}">${x[0]}</button>`).join('')}</div><div class="shpg" id="shpg">${SH_G.map((x,i)=>`<div class="shtl" style="--c:${x[1]}">${shTl(i)}</div>`).join('')}</div><p class="mut njcr">المصدر: <a href="https://shaqhaf.com/" target="_blank" rel="noopener">مكتبة شغف، shaqhaf.com</a></p>`}
const shMark=()=>{document.querySelectorAll('.shtb button').forEach((b,i)=>{const on=i===shG;b.setAttribute('aria-selected',on);if(on){const p=b.parentElement;p.scrollTo({left:b.offsetLeft-(p.clientWidth-b.offsetWidth)/2,behavior:'smooth'})}})};
const shFitH=()=>{const p=$('#shpg');if(p&&p.children[shG])p.style.height=p.children[shG].offsetHeight+'px'};
function shHook(){const p=$('#shpg');if(p){const w=p.clientWidth;p.scrollTo({left:-shG*w,behavior:'instant'});shFitH();let t;p.addEventListener('scroll',()=>{clearTimeout(t);t=setTimeout(()=>{const i=Math.max(0,Math.min(SH_G.length-1,Math.round(Math.abs(p.scrollLeft)/(p.clientWidth||1))));if(i!==shG){shG=i;shMark();shFitH()}},70)},{passive:true});if(window.ResizeObserver){let w0=w;new ResizeObserver(()=>{if(p.clientWidth===w0||!p.clientWidth)return;w0=p.clientWidth;p.scrollTo({left:-shG*w0,behavior:'instant'});shFitH()}).observe(p)}}
 const i=$('#shq');if(i){const go=()=>{const v=i.value.trim();clearTimeout(shT);if(v.length<2||(shL&&shL.v===v))return;shOpen('q',v);const n=$('#shq');if(n){n.focus({preventScroll:true});n.setSelectionRange(n.value.length,n.value.length)}};i.oninput=()=>{shQ=i.value;clearTimeout(shT);shT=setTimeout(go,650)};i.onkeydown=e=>{if(e.key==='Enter'){go();$('#shq').blur()}}}}
document.addEventListener('click',e=>{if(tab!=='shgf')return;const b=e.target.closest('[data-shb],[data-shg],[data-shc],[data-shm]');if(!b)return;const d=b.dataset;if(d.shb)shBack();else if(d.shm)shLoad();else if(d.shg!=null){shG=+d.shg;shMark();shFitH();const p=$('#shpg');p.scrollTo({left:-shG*p.clientWidth,behavior:'smooth'})}else{const [g,i]=d.shc.split('.'),x=SH_G[g][2][i];shOpen('c',x[0],x[2])}});
const KEEP={shgf:()=>[shG,S.set.theme,shL&&[shL.k,shL.v,shL.i.length,shL.b,shL.e]].join('|'),noor:()=>nrKey(),ktb:()=>ktKey(),fikr:()=>fkKey(),ahl:()=>ahKey(),explore:()=>[q,curTitle,curSec&&curSec.k,results.length,JSON.stringify(rstat),fLang,fSrc,fSort,fOpen,resN,Object.keys(S.empty||{}).length].join('|'),home:()=>homeKey(),nahj:()=>Object.keys(S.empty||{}).length+'|'+S.set.theme,minhaj:()=>mhB+'|'+mhG+'|'+!!MHT[mhB]+'|'+JSON.stringify(S.mh||{}),mafatih:()=>mfPart+'|'+mfSec+'|'+mfSub+'|'+mfDay+'|'+mfMo+'.'+mfMd+'|'+JSON.stringify(S.mf||{})+'|'+mfStamp()};
function render(){
 const v0=$('#view');let restored=false;
 if(KEEP[lastTab]&&tab!==lastTab&&v0.firstChild){const f=document.createDocumentFragment();while(v0.firstChild)f.appendChild(v0.firstChild);tabStore[lastTab]={f,key:KEEP[lastTab]()}}
 if(KEEP[tab]&&lastTab!==tab&&tabStore[tab]&&tabStore[tab].key===KEEP[tab]()){v0.textContent='';v0.appendChild(tabStore[tab].f);restored=true}
 if(KEEP[tab])delete tabStore[tab];
 wasRestored=restored;
 if(!restored)v0.innerHTML=({home,explore,library,sources,profile,nahj,mafatih,minhaj,notes,abraj,srcbook,waeli,fikr,ahl,ktb,noor,shgf})[tab]();
 const navTab=['nahj','mafatih','minhaj','notes','abraj','waeli','fikr','ahl','ktb','noor','shgf'].includes(tab)?'home':tab==='srcbook'?'library':tab;
 document.querySelectorAll('.nav button[data-tab]').forEach(b=>{const on=b.dataset.tab===navTab;b.classList.toggle('on',on);b.firstElementChild.className=(on?'ph-fill ph-':'ph ph-')+b.dataset.ic});countUp();requestAnimationFrame(movePill);
 if(lastTab!==tab){const v=$('#view');try{if(window.__va)window.__va.cancel()}catch(e){}window.__va=v.animate([{opacity:.4},{opacity:1}],{duration:160,easing:'cubic-bezier(.2,.8,.2,1)'});lastTab=tab}
 if(tab==='home'){if(restored){document.querySelectorAll('[data-shelf-k]').forEach(e=>{const k=e.dataset.shelfK,r=document.getElementById('sh-'+k);if(shelfCache[k]&&r&&!r.classList.contains('rail'))fillShelf(SECTIONS.find(x=>x.k===k))})}else observeShelves()}
 if(tab==='abraj'){const sc=SECTIONS.find(x=>x.k==='abraj');if(sc)loadShelf(sc)}
 if(tab==='nahj'){const sc=SECTIONS.find(x=>x.k==='nahj');if(sc&&(!restored||!$('#sh-nahj.rail')))loadShelf(sc)}
 if(tab==='waeli')wlHook();
 if(tab==='fikr'&&!restored)fkHook();
 if(tab==='ahl'&&!restored)ahHook();
 if(tab==='ktb'&&!restored)ktHook();
 if(tab==='shgf'&&!restored)shHook();
 if(tab==='noor'&&!restored)nrHook();
 if(tab==='mafatih'&&!restored)mfHook();
 if(tab==='minhaj'&&!restored)mhHook();
 {const so=document.querySelector('.sscroll .on');if(so){const p=so.parentElement;p.scrollLeft=so.offsetLeft-(p.clientWidth-so.offsetWidth)/2}}
 if(tab==='explore'&&!restored&&(q||curTitle)){if(results.length||Object.keys(rstat).length)drawResults();else if(q)searchAll(q)}
 const qi=$('#q');if(qi){qi.onfocus=()=>{if(!fOpen){fOpen=true;const fp=$('.fpanel');if(fp)fp.classList.add('on');const fb=$('.fbtn');if(fb)fb.classList.add('on')}};qi.oninput=()=>{q=qi.value;curTitle='';clearTimeout(qt);if(!q.trim()){render();return}{const sc=$('.sortc');if(sc)sc.style.display=''}if(SCRIBD_RE.test(q)){const u=q.trim();q='';qi.value='';openScribd(u);return}qt=setTimeout(()=>searchAll(q.trim()),500)};qi.onkeydown=e=>{if(e.key==='Enter'&&q.trim()){clearTimeout(qt);S.recent=[q.trim(),...S.recent.filter(x=>x!==q.trim())].slice(0,6);save();searchAll(q.trim());qi.blur()}}}
 const rt=$('#rmdt');if(rt)rt.onchange=()=>{const [h,m]=(rt.value||'21:00').split(':').map(Number);S.set.rmd={...(S.set.rmd||{}),h,m};save();if(S.set.rmd.on)rmdSync().then(ok=>ok&&toast('صار التذكير الساعة '+rmdFmt()))};
 const gi=$('#goal');if(gi)gi.oninput=()=>{S.set.goal=+gi.value;$('#gv').textContent=ar(gi.value)+' دقيقة';save()};
 const yi=$('#yg');if(yi)yi.oninput=()=>{S.set.yearGoal=+yi.value;$('#ygv').textContent=ar(yi.value)+' كتاباً';save()};
 const f=$('#feat');if(f)f.onscroll=()=>{const i=Math.round(Math.abs(f.scrollLeft)/f.clientWidth);document.querySelectorAll('.dots i').forEach((d,j)=>d.classList.toggle('on',i===j))};
}
const tabY={};let wasRestored=false;
function go(t,focus){tabY[tab]=$('#view').scrollTop;tab=t;$('#view').scrollTop=0;render();if(wasRestored&&t!=='explore')$('#view').scrollTop=tabY[t]||0;if(focus)setTimeout(()=>$('#q')?.focus(),60)}

/* ===== الرجوع: زر الرجوع بالنظام وسحب المتصفح وسحب الحافة بالتطبيق المثبّت. كل رجوع يغلق آخر شي مفتوح، وبالرئيسية ما يطلع من التطبيق ===== */
function qBackStep(){if($('.lqask')){$('.lqask').remove();return true}if(R&&R.b&&R.b.kind==='libiq'&&!R.lqSaved&&!R.lqAsked&&$('#reader.on')){R.lqAsked=1;lqAskUI();return true}if($('#qsd')){qSurahCardClose();return true}const v=$('#qview');if(v&&!v.classList.contains('qlx')&&$('#qview .qa,#qview .qbar')){quranList();const w=$('#qview');if(w)w.scrollTop=0;return true}return false}
function backAction(dry){
 if(sbPick&&!$('#sheet').classList.contains('on')&&!$('#reader').classList.contains('on')){if(dry)return true;const to=sbPick.to;sbPickOff();if(to)sbGo(to);return true}
 if(document.getElementById('ntv')?.classList.contains('on')){if(dry)return true;if($('#ntmenu')?.classList.contains('on'))$('#ntmenu').classList.remove('on');else ntClose();return true}
 const vis=el=>el&&el.offsetParent!==null;
 if($('#fxv')?.classList.contains('on')){if(dry)return true;fxClose();return true}
 if($('#tfv')?.classList.contains('on')){if(dry)return true;tfClose();return true}
 const rm=$('#rmodal');if(rm&&rm.classList.contains('on')){if(dry)return true;rm.classList.remove('on');return true}
 const pn=document.querySelectorAll('.pnl.on');if(pn.length){if(dry)return true;pn.forEach(x=>x.classList.remove('on'));return true}
 const fv=document.querySelector('[data-act=rfvclose]');if($('#reader')?.classList.contains('on')&&vis(fv)){if(dry)return true;closeFind();return true}
 if($('#reader')?.classList.contains('on')){if(dry)return true;if(!qBackStep())closeReader();return true}
 if($('#sheet')?.classList.contains('on')){if(dry)return true;closeSheet();return true}
 const mx=document.querySelector('#view [data-mffx]');if(vis(mx)&&mx.closest('.on')){if(dry)return true;mx.click();return true}
 const bb=document.querySelector('#view .njtop .ib')||document.querySelector('#view .shback');if(vis(bb)){if(dry)return true;bb.click();return true}
 if(tab==='explore'&&q){if(dry)return true;q='';curTitle='';curSec=null;curJobs=null;results=[];rstat={};render();return true}
 if(tab!=='home'){if(dry)return true;go('home');return true}
 return false}
/* سجل الرجوع: بالآيفون ما نخلي أي صفحة سابقة بالسجل ونحن بالرئيسية، فسحب الرجوع بالنظام ما يستجيب أبداً بالرئيسية (لا شاشة بيضاء)، ولما تفتح شي يرجع السحب يشتغل طبيعي. بغير الآيفون نبقي حارس يمنع الخروج */
const IOSH=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);let popSkip=0;
function syncHist(){if(!IOSH)return;try{const can=backAction(true),st=history.state&&history.state.md;if(can&&st!==1)history.pushState({md:1},'');else if(!can&&st===1){popSkip++;history.back()}}catch(e){}}
(()=>{try{history.replaceState({md:0},'');if(!IOSH)history.pushState({md:1},'')}catch(e){}
 addEventListener('popstate',()=>{if(popSkip>0){popSkip--;return}backAction();if(IOSH)setTimeout(syncHist,30);else try{history.pushState({md:1},'')}catch(e){}});
 const sy=()=>setTimeout(syncHist,80);document.addEventListener('click',sy,true);document.addEventListener('keyup',e=>{if(e.key==='Enter')sy()},true);
})();
/* Scribd: لا يوفّر فهرساً عاماً؛ أي مستند عام يُلصق رابطه يُفتح بالتضمين الرسمي داخل التطبيق */
const SCRIBD_RE=/scribd\.com\/(?:[a-z]{2}\/)?(document|doc|presentation|book|read|audiobook)\/(\d+)(?:\/([^/?#\s]+))?/i;
async function openScribd(url){const m=String(url).match(SCRIBD_RE);
 if(!m){toast('الصق رابط مستند محدّد من Scribd، مثل scribd.com/document/123456/…');return false}
 const [,ty,id,slug]=m;let t=slug?decodeURIComponent(slug).replace(/[-_]+/g,' ').trim():'مستند Scribd '+id,cover='',a='';
 const b=mkB({src:'scribd',key:id,t,a,lang:/[؀-ۿ]/.test(t)?'ar':'',kind:'scribd',ref:id,stype:ty.toLowerCase(),link:`https://www.scribd.com/${ty.toLowerCase()==='doc'?'document':ty.toLowerCase()}/${id}${slug?'/'+slug:''}`});
 remember(b);ensureEntry(b);save();closeSheet();openReader(b.id);
 getVia(`https://www.scribd.com/services/oembed/?url=${enc(b.link)}&format=json`,12000).then(x=>x.r.json()).then(j=>{if(j&&j.title){b.t=j.title;if(j.thumbnail_url)b.cover=j.thumbnail_url;if(j.author_name)b.a=j.author_name;S.books[b.id]=b;save();if(R&&R.id===b.id)$('#rtitle').textContent=b.t}}).catch(()=>{});
 return true}
function doSearch(term){if(SCRIBD_RE.test(term)){openScribd(term);return}q=term;curTitle='';curSec=null;tab='explore';S.recent=[term,...S.recent.filter(x=>x!==term)].slice(0,6);save();render();searchAll(term);$('#view').scrollTop=0}
const sheetOn=h=>{$('#sheet').innerHTML='<div class="grab"></div>'+h;$('#sheet').classList.add('on');$('#scrim').classList.add('on')};
const closeSheet=()=>{if($('#sheet').classList.contains('on'))setTimeout(askBackNow,250);$('#sheet').classList.remove('on');$('#scrim').classList.remove('on');add=null;setTimeout(()=>{if(!$('#sheet').classList.contains('on')){$('#sheet').classList.remove('shz');$('#scrim').classList.remove('shz')}},350)};

/* ---------- صفحة الكتاب ---------- */
function openBook(id,keep){
 const b=getB(id);if(!b)return;if(curSec&&!keep){S.secHit[curSec.k]=(S.secHit[curSec.k]||0)+1}const e=S.lib[id],s=srcOf(b.src);
 const sb=(st,l,ic)=>{const on=e&&(st==='want'?(e.want||e.s==='want'):e.s===st);return `<button class="chip ${on?'on':''}" data-shelf="${st}" data-id="${esc(id)}"><i class="ph${on?'-fill':''} ph-${ic}"></i>${st==='want'&&on?'بقائمة القراءة':l}</button>`};
 const sc=$('#sheet').scrollTop;
 const how=b.src==='kt'||b.src==='nr'?(b.tw?'داخل قارئ مداد':b.src==='nr'?'بموقع مكتبة نور':'بموقع كتوباتي'):b.kind==='ab'?`نص كامل داخل قارئ مداد، ${abV(b).length>1?ar(abV(b).length)+' أجزاء، ':''}${ar(abN(b))} صفحة`:b.kind==='tr'?'نص كامل داخل قارئ مداد، مع فهرس الأبواب':b.kind==='gb'?'قارئ كتب Google داخل التطبيق':b.kind==='sw'?'قصة مصوّرة بقارئ StoryWeaver':b.kind==='audio'||b.media==='audio'?'كتاب صوتي بمشغّل مداد، بكل أقسامه':b.kind==='libiq'?'قارئ المكتبة الرقمية العراقية الرسمي':b.kind==='wiki'?'نص كامل داخل قارئ مداد':b.kind==='gut'?'نص كامل، أو صفحة Gutenberg':b.kind==='hw'?'صفحات بقارئ PDF، مع الفهرس':b.kind==='ia'?'قارئ أرشيف الإنترنت داخل التطبيق':'من المصدر';
 sheetOn(`<div class="dhead">${cover(b)}<div>${sbadge(b)}<h3>${esc(b.t)}</h3><div class="mut">${esc(b.a)}</div></div></div>
 <div class="meta"><div><b>${b.lang==='ar'?'عربي':'أجنبي'}</b><span>اللغة</span></div><div><b>${b.year?esc(b.year):'—'}</b><span>السنة</span></div><div><b>${e&&e.pages?ar(e.pages):b.pg?ar(b.pg):'—'}</b><span>صفحة</span></div><div><b>${e&&e.s==='reading'&&e.pages?ar(pctOf(id))+'٪':'—'}</b><span>التقدم</span></div></div>
 ${b.d?`<p style="margin:0 0 14px">${esc(b.d)}</p>`:''}
 <p class="how"><i class="ph-duotone ph-book-open-text"></i><span>طريقة القراءة: ${how}</span></p>
 ${b.src==='kt'||b.src==='nr'?ktActs(b):`<div class="acts"><button class="btn full" data-read="${esc(id)}"><i class="ph-fill ph-book-open-text"></i>${e&&e.s==='reading'?'تابع القراءة':e&&e.s==='done'?'اقرأ مرة أخرى':'ابدأ القراءة'}</button><button class="btn alt" data-act="close" aria-label="إغلاق"><i class="ph-bold ph-x"></i></button></div>`}${b.src==='af'?`<div id="aft2" data-b="${esc(id)}">${b.t2&&getB(b.t2)?t2H(getB(b.t2)):''}</div>`:''}
 <div class="stseg">${sb('want','أريد قراءته','bookmark-simple')}${sb('reading','أقرأها','book-open')}${sb('done','قرأتها','check-circle')}</div><div class="shelf sh2"><button class="chip ${S.fav[id]?'on fav':''}" data-fav="${esc(id)}"><i class="ph-${S.fav[id]?'fill':'bold'} ph-heart"></i> ${S.fav[id]?'بالمفضلة':'المفضلة'}</button><button class="chip" data-tolist="${esc(id)}"><i class="ph-bold ph-list-plus"></i> ${(()=>{const n=S.lists.filter(l=>l.books.includes(id)).length;return n?`بـ${ar(n)} قائمة`:'أضف لقائمة'})()}</button>${(()=>{const n=b.src==='kt'||b.src==='nr'?(b.tw?getB(b.tw):null):b;if(!n)return '';return `<button class="chip" data-sbadd="${esc(n.id)}"><i class="ph-bold ph-notebook"></i> أضف كمصدر</button>${gnbCfg()&&GC===null||n.kind==='audio'||n.media==='audio'?'':`<button class="chip" data-gone="${esc(n.id)}">${G_LOGO} أرسل لنوت بوك</button>`}`})()}</div>
 ${(()=>{const d=S.dl[id],txt=isTxtKind(b),canPdf=(b.kind==='gb'&&b.pdf)||(b.kind==='ia'&&b.media!=='audio')||b.kind==='aco'||b.kind==='comic'||(b.kind==='link'&&(/pdf/i.test((b.ltype||'')+(b.link||''))||b.src==='af'||b.src==='who'));if(!txt&&!canPdf){const w=noDlWhy(b);return w?`<p class="mut" style="font-size:13px;margin:12px 0 0;line-height:1.7"><i class="ph-duotone ph-info"></i> ${w}</p>`:''}
  if(!busy[id]&&!d){const w=dqH(id,b);if(w)return w}
  return `<div class="dlrow">${busy[id]?`<span class="mut" style="flex:1"><span style="display:flex;justify-content:space-between"><span id="dlt-${cssId(id)}">${esc((dlProg[id]||{}).label||'جارٍ التحميل…')}</span><b>${ar(Math.round((dlProg[id]||{}).pct||0))}٪</b></span><div class="prog"><b id="dlp-${cssId(id)}" style="width:${(dlProg[id]||{}).pct||3}%"></b></div></span>`:
  d?`${d.kind==='pages'?`<button class="btn" data-pgo="${esc(id)}"><i class="ph-fill ph-book-open-text"></i> اقرأ بدون نت</button><button class="btn alt" data-${d.pdf?'pdfs':'pgpdf'}="${esc(id)}"><i class="ph-bold ph-file-pdf"></i> حفظ PDF</button>`:''}${d.kind==='text'?`<span class="tag" style="align-self:center"><i class="ph-fill ph-check-circle"></i> محفوظ بدون نت</span>`:''}${(d.kind==='pdf'||d.pdf)&&d.kind!=='pages'?`<button class="btn" data-pdfo="${esc(id)}"><i class="ph-bold ph-file-pdf"></i> فتح PDF</button><button class="btn alt" data-pdfs="${esc(id)}"><i class="ph-bold ph-share-network"></i> حفظ/مشاركة</button>`:''}${txt?`<button class="btn alt" data-pdfx="${esc(id)}"><i class="ph-bold ph-file-pdf"></i> ${d.pdf?'تحديث PDF':'إنشاء PDF بملاحظاتي'}</button>`:''}<button class="btn alt" data-dlx="${esc(id)}" aria-label="حذف التحميل"><i class="ph-bold ph-trash"></i></button>`:
  txt?`<button class="btn" data-pdfx="${esc(id)}"><i class="ph-bold ph-file-pdf"></i> تحميل PDF</button><button class="btn alt" data-dl="${esc(id)}"><i class="ph-bold ph-download-simple"></i> حفظ النص بدون نت</button>`:`<button class="btn" data-dl="${esc(id)}"><i class="ph-bold ph-file-pdf"></i> ${b.kind==='ia'?'تحميل PDF / بدون نت':'تحميل PDF'}</button>`}</div>`})()}
 ${e&&e.marks&&e.marks.length?`<h2 style="font-size:18px">العلامات</h2><div class="shelf">${marksOf(e).map(m=>{const [pt,p]=m.k.split(':');return `<button class="chip" data-hj="${esc(id)}" data-part="${pt}" data-p="${p}"><i class="ph-fill ph-bookmark-simple"></i> ${m.n?esc(m.n.slice(0,28))+' · ':''}${+pt?`ج${ar(+pt+1)} · `:''}ص ${ar(p)}</button>`}).join('')}</div>`:''}
 <div class="links">${b.a?`<button class="ext" data-rq2="${esc(b.a)}"><i class="ph-duotone ph-user-list"></i><span>المزيد من ${esc(b.a)}</span><i class="ph-bold ph-caret-left lgo"></i></button>`:''}
 <a class="ext" href="${esc(extUrl(b))}" target="_blank" rel="noopener"><i class="ph-duotone ph-arrow-square-out"></i><span>فتح في ${esc(s?s.n:'المصدر')}</span><i class="ph-bold ph-caret-left lgo"></i></a></div>`);
 $('#sheet').scrollTop=keep?sc:0;if(b.src==='kt')ktDet(b);
 if(b.src==='af')t2Sh(b);
 if(b.src==='nr'){if(b.tw&&!getB(b.tw))b.tw=null;if(b.tw==null||b.twf&&Date.now()-b.twf>2e4)ktTwin(b).then(()=>ktRe(b))}
}

/* ---------- إضافة مصدر (اتصال حقيقي) ---------- */
function addSheet(){
 const a=add;
 if(a.step==='form')sheetOn(`<h2 style="margin-top:0">إضافة مصدر</h2><p class="mut" style="margin:0">الصق رابط المكتبة أو فهرسها (OPDS، JSON، RSS، أو صفحة الموقع). مداد يتصل مباشرة، وإذا الموقع يمنع المتصفح يجلبه عبر خادمه.</p>
 <label class="field"><span>رابط المصدر</span><input class="url" id="su" type="url" inputmode="url" placeholder="https://example.org/opds" value="${esc(a.u||'')}" autocomplete="off"></label>
 <label class="field"><span>اسم يظهر في التطبيق (اختياري)</span><input id="sn" type="text" placeholder="مثلاً: مكتبة الجامعة" value="${esc(a.n||'')}"></label>
 <p class="mut" style="margin:14px 0 6px">فهارس مجانية وقانونية:</p><div class="shelf" style="margin:0">${SUGG.map(s=>`<button class="chip" data-sg="${esc(s[0])}">${esc(s[1])}</button>`).join('')}</div>
 <label class="check"><input type="checkbox" id="sok" ${a.ok?'checked':''}><span>أؤكد أن محتوى هذا المصدر مرخّص أو ملكية عامة، أو أن لدي حق الوصول إليه.</span></label>
 ${a.err?`<div class="alert bad">${a.err}</div>`:''}
 <div class="acts" style="margin-top:18px"><button class="btn full" data-act="scan"><i class="ph-fill ph-magic-wand"></i> اتصال ذكي</button><button class="btn alt" data-act="close">إلغاء</button></div>`);
 else{
  const st=['فحص الرابط','الاتصال بالمصدر','كشف النوع وقراءة الفهرس','مطابقة الحقول وترتيب الكتب'];
  sheetOn(`<h2 style="margin-top:0">${a.step==='done'?(a.res.books.length?'✓ تم ربط المصدر':'تم فحص المصدر'):'جارٍ الربط الذكي…'}</h2><div class="mut" style="direction:ltr;text-align:right">${esc(a.u)}</div>
  <ol class="steps">${st.map((t,i)=>`<li class="${i<a.i?'ok':i===a.i?'on':''}"><i>${i<a.i?'✓':i===a.i?'<span class="spin">◌</span>':ar(i+1)}</i>${t}${i===2&&a.res&&a.res.type?` — <b>${esc(a.res.type)}</b>`:''}</li>`).join('')}</ol>
  ${a.step==='done'?(a.res.books.length?`<div class="alert info">جُلب <b>${ar(a.res.books.length)}</b> كتاب من الفهرس.</div><div class="rail" style="margin-top:12px">${a.res.books.slice(0,10).map(b=>`<div class="bk">${cover(b)}<p>${esc(b.t)}</p></div>`).join('')}</div>`
   :`<div class="alert info">${esc(a.res.msg)}</div>`)+`<div class="acts" style="margin-top:16px"><button class="btn full" data-act="confirmsrc">إضافة إلى مداد</button><button class="btn alt" data-act="close">إلغاء</button></div>`:''}`);
 }
}
function parseFeed(text,ct,base,sid){
 const out=[];const abs=h=>{try{return new URL(h,base).href}catch(e){return h}};
 const t=text.trim();
 if(/^<!doctype html|<html[\s>]/i.test(t.slice(0,600))){
  const d=new DOMParser().parseFromString(t,'text/html');
  const alt=[...d.querySelectorAll('link[rel~="alternate"],a[href]')].map(l=>({type:(l.getAttribute('type')||'').toLowerCase(),href:l.getAttribute('href')||''})).find(l=>/opds|atom\+xml/.test(l.type)||/\.opds|\/opds(\/|$)/i.test(l.href));
  d.querySelectorAll('script[type="application/ld+json"]').forEach((sc,i)=>{try{[].concat(JSON.parse(sc.textContent)).flatMap(o=>o['@graph']||[o]).forEach((o,k)=>{const ty=[].concat(o['@type']||[]).join(' ');if(/Book/.test(ty)&&o.name)out.push(mkB({src:sid,key:i+'-'+k+'-'+String(o.name).slice(0,40),t:String(o.name),a:String(first(o.author)?.name||first(o.author)||''),kind:'link',link:abs(o.url||base),cover:first(o.image)?.url||first(o.image)||'',d:strip(o.description||'').slice(0,300)}))})}catch(e){}});
  return {type:alt?'صفحة ويب ← OPDS':'صفحة ويب (schema.org)',books:out,nav:alt?[abs(alt.href)]:[]};
 }
 if(t.startsWith('<')){
  const x=new DOMParser().parseFromString(t,'application/xml');
  const entries=[...x.getElementsByTagName('entry'),...x.getElementsByTagName('item')];
  const nav=[];
  entries.forEach((en,i)=>{
   const g=n=>{const el=en.getElementsByTagName(n)[0];return el?el.textContent.trim():''};
   const links=[...en.getElementsByTagName('link')].map(l=>({rel:l.getAttribute('rel')||'',type:l.getAttribute('type')||'',href:abs(l.getAttribute('href')||l.textContent||'')}));
   const acq=links.find(l=>/acquisition/.test(l.rel))||links.find(l=>/epub|pdf|html/.test(l.type)&&!/image/.test(l.rel));
   const img=links.find(l=>/image|thumbnail/.test(l.rel));
   const navl=links.find(l=>/navigation|subsection/.test(l.rel)||/kind=navigation/.test(l.type));
   const ttl=g('title');if(!ttl)return;
   if(acq)out.push(mkB({src:sid,key:String(i)+'-'+ttl.slice(0,40),t:ttl,a:(en.getElementsByTagName('author')[0]?.getElementsByTagName('name')[0]?.textContent||g('dc:creator')||'').trim(),kind:'link',link:acq.href,ltype:acq.type,cover:img?img.href:'',d:strip(g('summary')||g('content')||g('description')).slice(0,300)}));
   else if(navl)nav.push(navl.href);
  });
  return {type:x.getElementsByTagName('feed').length?'OPDS / Atom':'RSS',books:out,nav};
 }
 const j=JSON.parse(t);
 if(j.publications||j.groups){
  const pubs=[...(j.publications||[]),...(j.groups||[]).flatMap(g=>g.publications||[])];
  pubs.forEach((p,i)=>{const m=p.metadata||{};const acq=(p.links||[]).find(l=>/acquisition/.test(l.rel||''))||(p.links||[])[0];const im=(p.images||[])[0];if(m.title)out.push(mkB({src:sid,key:i+'-'+String(m.title).slice(0,40),t:m.title,a:first(m.author)?.name||first(m.author)||'',kind:'link',link:acq?abs(acq.href):'',ltype:acq?acq.type:'',cover:im?abs(im.href):'',d:strip(m.description).slice(0,300)}))});
  return {type:'OPDS 2.0',books:out,nav:(j.navigation||[]).map(n=>abs(n.href))};
 }
 const arr=Array.isArray(j)?j:(j.books||j.items||j.results||j.data||j.docs||[]);
 arr.forEach((o,i)=>{if(!o||typeof o!=='object')return;const tt=o.title||o.name;if(!tt)return;const link=o.url||o.link||o.download||o.file||o.pdf||o.epub||o.read||'';out.push(mkB({src:sid,key:i+'-'+String(tt).slice(0,40),t:String(tt),a:String(first(o.author)||first(o.authors)?.name||first(o.authors)||o.creator||''),kind:'link',link:link?abs(link):'',cover:o.cover||o.image||o.thumbnail||o.cover_url||'',d:strip(o.description||o.summary||'').slice(0,300)}))});
 return {type:'JSON',books:out,nav:[]};
}
async function runScan(){
 const a=add;a.step='scan';a.i=0;addSheet();
 const step=i=>new Promise(r=>setTimeout(()=>{if(add!==a)return;a.i=i;addSheet();r()},450));
 const sid='c'+Date.now();let res={books:[],type:'',msg:''};
 await step(1);
 let url=a.u.trim();if(!/^https?:/i.test(url))url='https://'+url;
 try{
  const g=await getVia(url);const base=g.final||url;const ct=g.r.headers.get('content-type')||'';const text=await g.r.text();
  await step(2);
  let p=parseFeed(text,ct,base,sid);
  for(let hop=0;hop<2&&!p.books.length&&p.nav.length;hop++){try{const g2=await getVia(p.nav[0]);const p2=parseFeed(await g2.r.text(),'',g2.final||p.nav[0],sid);p={...p2,type:p.type.includes('←')?p.type:p.type+(p2.books.length?'':'')}}catch(e){break}}
  res={...p,ok:true,via:g.via,msg:p.books.length?'':`تم الاتصال (${p.type}) لكن ما لگينا كتب بالصفحة الأولى. جرّب رابط قسم أو فهرس داخلي.`};
 }catch(e){
  await step(2);
  res={books:[],type:/opds|atom|\.xml/i.test(url)?'OPDS':/api|\.json/i.test(url)?'JSON':'صفحة ويب',wait:true,msg:/blocked/.test(e.message||'')?'هذا المصدر غير مدعوم.':'تعذّر الوصول للرابط حتى عبر خادم مداد. تأكد إن الرابط صحيح ويفتح بالمتصفح، أو جرّب رابط الفهرس (OPDS) بدل الصفحة الرئيسية.'};
 }
 await step(4);
 if(add!==a)return;
 a.res={...res,sid};a.step='done';addSheet();
}

/* ---------- القارئ ---------- */
function blocksFromHTML(html,root){
 const doc=new DOMParser().parseFromString(html,'text/html');
 doc.querySelectorAll('style,script,.mw-editsection,.noprint,.navbox,.reference,.mw-references-wrap,.reflist,#toc,.toc,.ws-noexport,.metadata,.mw-empty-elt,.ws-summary,.header_notes,#headertemplate,.headertemplate,.licenseContainer,.licenseBanner,table.licenseContainer').forEach(n=>n.remove());
 const parts=[];const seen=new Set();
 doc.querySelectorAll('a[href]').forEach(a=>{const h=a.getAttribute('href')||'';const m=h.match(/^\/wiki\/([^#?]+)/);if(!m)return;let t;try{t=decodeURIComponent(m[1]).replace(/_/g,' ')}catch(e){return}if(t.startsWith(root+'/')&&!seen.has(t)){seen.add(t);parts.push({t:a.textContent.trim()||t.slice(root.length+1),ref:t})}});
 doc.querySelectorAll('br').forEach(b=>b.replaceWith('\n'));
 const blocks=[];
 doc.querySelectorAll('h2,h3,h4,p,dd,.poem,table tr,li').forEach(el=>{
  if(el.parentElement&&el.parentElement.closest('p,dd,.poem,li')&&el.tagName!=='TR')return;
  if(el.tagName==='LI'&&el.querySelector('a')&&el.textContent.trim().length<60)return;
  if(el.tagName==='TR'){const cells=[...el.children].map(c=>c.textContent.replace(/\s+/g,' ').trim()).filter(Boolean);if(cells.length){const tx=cells.join('\t');if(tx.length>2)blocks.push({k:'v',t:tx})}return}
  const tx=el.tagName==='P'||el.tagName==='DD'||el.classList.contains('poem')?el.textContent.replace(/[ \t]+/g,' ').replace(/\n{2,}/g,'\n').trim():el.textContent.replace(/\s+/g,' ').trim();
  if(!tx)return;
  if(/^H[234]$/.test(el.tagName))blocks.push({k:'h',t:tx});
  else blocks.push({k:el.classList.contains('poem')||(tx.includes('\n')&&tx.length<900)?'v':'p',t:tx});
 });
 return {blocks,parts};
}
function paginate(blocks){
 const pages=[];let cur=[],n=0;
 blocks.forEach(b=>{const L=b.t.length;if(cur.length&&(n+L>1300||(/^[hn]$/.test(b.k)&&n>350)||b.k==='H')){pages.push(cur);cur=[];n=0}cur.push(b);n+=L});
 if(cur.length)pages.push(cur);return pages.length?pages:[[{k:'p',t:'لا يوجد نص في هذه الصفحة.'}]];
}
const wikiParseNet=async t0=>{const wb=t0.startsWith('wb:'),t=wb?t0.slice(3):t0;const j=await getJSON(`https://ar.${wb?'wikibooks':'wikisource'}.org/w/api.php?action=parse&page=${enc(t)}&prop=text&format=json&origin=*&redirects=1&disableeditsection=1&disablelimitreport=1`,20000);if(j.error)throw new Error(j.error.info);const d=blocksFromHTML(j.parse.text['*'],j.parse.title||t);if(wb&&d.parts)d.parts.forEach(p=>{if(p.ref&&!String(p.ref).startsWith('wb:'))p.ref='wb:'+p.ref});return d};
/* ---------- تخزين محلي كبير (IndexedDB): نص الكتب وملفات PDF ---------- */
const IDB=(()=>{let p;const db=()=>p||(p=new Promise((res,rej)=>{try{const r=indexedDB.open('midad',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}}));
 const tx=(m,f)=>db().then(d=>new Promise((res,rej)=>{const t=d.transaction('kv',m);const q=f(t.objectStore('kv'));t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error)}));
 return{get:k=>tx('readonly',s=>s.get(k)),set:(k,v)=>tx('readwrite',s=>s.put(v,k)),del:k=>tx('readwrite',s=>s.delete(k))}})();
const ldS={},loadScript=src=>ldS[src]=ldS[src]||new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>{delete ldS[src];s.remove();rej(new Error('script'))};document.head.appendChild(s)});
const ANN=()=>S.ann||(S.ann={});
if(S.hl&&S.hl.length&&!S.annMig){S.hl.forEach(h=>{const a=ANN();(a[h.id]=a[h.id]||{})[`${h.part}:${h.p}:${h.i}`]={c:'y',s:h.txt,at:Date.now()}});S.annMig=1}
if(!S.dl)S.dl={};
const fmtSize=n=>n>1048576?ar((n/1048576).toFixed(1))+' م.ب':ar(Math.max(1,Math.round(n/1024)))+' ك.ب';

/* ---------- تجميع نص الكتاب كاملاً (من الكاش أو الشبكة) ---------- */
const isTxtKind=b=>b&&(b.kind==='wiki'||b.kind==='hw'||b.kind==='tr'||(b.kind==='ab'&&abN(b)<=3000)||b.kind==='nahj'||(b.kind==='gut'&&!!b.txt));
/* ما ينزل لأسباب الترخيص أو لأنه صوتي */
const noDlWhy=b=>b.src==='nr'?(b.tw?'':'التنزيل بموقع مكتبة نور ويحتاج حساب عندهم.'):b.src==='kt'?(b.tw?'':b.paid?'هذا الكتاب مدفوع بموقع كتوباتي.':'التنزيل بموقع كتوباتي للمشتركين عندهم.'):b.kind==='ab'?'هذا الكتاب أجزاؤه هواي، فينقرأ صفحة صفحة من المكتبة بدون تنزيل.':b.kind==='libiq'?'كتب المكتبة الوطنية العراقية تُقرأ بقارئها الرسمي فقط، وهي ما تسمح بتنزيلها.':b.kind==='scribd'?'مستندات Scribd محمية بحقوق النشر وما تنزل خارج موقعهم.':b.kind==='gb'?'Google Books ما توفر ملف PDF إلا للكتب العامة، وهذا الكتاب محمي بحقوق النشر.':b.kind==='sw'?'قصص StoryWeaver تُقرأ وتنزل من موقعهم بعد تسجيل دخول مجاني.':b.kind==='audio'||b.media==='audio'?'هذا كتاب صوتي، مو PDF.':'';
async function bookParts(b,onp){
 if(b.kind==='nahj'){const d=await nahjData();return [{t:b.t,blocks:nahjBlocks(d).blocks}]}
 if(b.kind==='ab'){const V=abV(b),N=abN(b),blocks=[];let i=0,from=1;for(const v of V){if(V.length>1)blocks.push({k:'h',t:'الجزء '+ar(++i),ch:1});for(let p=1;p<=v.n;p+=16){const L=await Promise.all([p,p+8].filter(x=>x<=v.n).map(x=>abFetch(v.id,x,Math.min(8,v.n-x+1),onp&&onp.job)));L.flat().forEach(x=>{if(x[0]<=v.n)blocks.push(...x[1])});if(onp)onp(Math.min(N,from+p+15),N)}from+=v.n}if(!blocks.some(x=>x.t.length>3))throw new Error('empty');return [{t:b.t,blocks}]}
 if(b.kind==='tr'){/* تراث: نجيب كل الصفحات (٦ بنفس الوقت) ونحط عناوين الأبواب بمكانها */
  const g=await getVia(`${TRB}/book?id=${b.ref}&include=indexes&ver=3`,20000);const j=await g.r.json();const hs=((j.indexes||{}).headings||[]).filter(h=>h.page&&h.title);const byP={};hs.forEach(h=>{(byP[+h.page]=byP[+h.page]||[]).push(h.title)});
  const est=Math.max(20,...hs.map(h=>+h.page));const pages=[];let p=1,stop=false;
  while(!stop&&p<=5000){const batch=[];for(let k=0;k<6;k++)batch.push(trPage(b.ref,p+k).then(x=>x,e=>{if(e&&e.end)return null;throw e}));const res=await Promise.all(batch);
   res.forEach((bl,k)=>{if(stop)return;if(!bl||!bl.length){if(p+k>est)stop=true;return}pages[p+k]=bl});p+=6;if(onp)onp(Math.min(p,est),Math.max(est,p))}
  const blocks=[];pages.forEach((bl,i)=>{if(!bl)return;(byP[i]||[]).forEach(t=>blocks.push({k:'h',t}));blocks.push(...bl)});if(!blocks.length)throw new Error('empty');return [{t:b.t,blocks}]}
 if(b.kind==='hw')return [{t:b.t,blocks:await hwBook(b)}];
 if(b.kind==='gut'){let txt=await IDB.get('g:'+b.ref).catch(()=>null);if(!txt){const g=await getVia(b.txt,30000);txt=await g.r.text();IDB.set('g:'+b.ref,txt).catch(()=>{})}return [{t:b.t,blocks:gutText(txt)}]}
 const root=await wikiParse(b.key);const len=root.blocks.reduce((s,x)=>s+x.t.length,0);
 if(!(root.parts.length&&len<1500))return [{t:b.t,blocks:root.blocks}];
 const out=[];for(let i=0;i<root.parts.length;i++){onp&&onp(i,root.parts.length);const d=await wikiParse(root.parts[i].ref);out.push({t:root.parts[i].t,blocks:d.blocks})}
 return out;
}

/* ---------- تحميل للمكتبة: نص للقراءة بدون نت، أو PDF من المصدر ---------- */
let busy={},dlProg={};
/* مهمة التحميل/إنشاء PDF: ضغطة وحدة وتكمل وحدها. تنتظر إذا المصدر طلب استراحة أو انقطع النت، وإذا انسد التطبيق تكمل من وين وقفت أول ما ينفتح */
const JB={};let jbWl=null;
const jbLs=()=>{try{return JSON.parse(localStorage.getItem('midad-jb')||'{}')}catch(e){return {}}};
const jbPut=(id,v)=>{try{const o=jbLs();if(v)o[id]=v;else delete o[id];localStorage.setItem('midad-jb',JSON.stringify(o))}catch(e){}};
const jbWake=()=>{if(!Object.keys(JB).length||document.hidden||jbWl||!navigator.wakeLock)return;navigator.wakeLock.request('screen').then(w=>{if(!Object.keys(JB).length){w.release();return}jbWl=w;w.addEventListener('release',()=>{jbWl=null})}).catch(()=>{})};
function jbNew(id,k){const o=jbLs()[id],job=JB[id]={id,k,stop:0,i:-1,f:0,get:1,pct:1};jbPut(id,{k,n:o&&o.k===k?o.n||0:0,b:getB(id)});
 job.iv=setInterval(()=>{const s=Math.ceil((abGate-Date.now())/1000),b=getB(id);if(job.get&&!job.stop&&s>0&&b&&b.kind==='ab')showProg(id,job.pct,`المصدر يطلب استراحة، يكمل وحده بعد ${ar(s)} ث`)},1000);jbWake();return job}
/* done: خلص أو انلغى. غيرها نخليها محفوظة حتى ترجع تكمل */
function jbEnd(job,done){clearInterval(job.iv);delete JB[job.id];const o=jbLs()[job.id];if(done||!o||(o.n||0)>=8)jbPut(job.id);else jbPut(job.id,{...o,n:(o.n||0)+1});if(!Object.keys(JB).length&&jbWl){jbWl.release().catch(()=>{});jbWl=null}}
const jbPerm=e=>/^(stop|empty|quota|drive)$/.test(e&&e.message)||/quota/i.test(e&&e.name||'');
async function jbTill(job,fn){for(;;){try{return await fn()}catch(e){if(job.stop)throw new Error('stop');if(jbPerm(e))throw e;
 if(!navigator.onLine){showProg(job.id,job.pct,'ماكو نت، يكمل وحده من يرجع');while(!navigator.onLine)await nap(1000,job);job.f=0;continue}
 if(++job.f>10)throw new Error('net');showProg(job.id,job.pct,'الاتصال ضعيف، يعيد المحاولة…');await nap(Math.min(20,2*job.f)*1000,job,1)}}}
const jbParts=(b,job,onp)=>{const f=(i,n)=>{if(job.stop)throw new Error('stop');if(i>job.i){job.i=i;job.f=0}onp(job.i,Math.max(n,job.i))};f.job=job;return jbTill(job,()=>bookParts(b,f)).finally(()=>{job.get=0})};
const jbMsg=(e,t)=>e.message==='quota'||/quota/i.test(e.name||'')?'ما بقت مساحة كافية بالجهاز':e.message==='empty'?'هذا الكتاب ما بيه نص بالمصدر':e.message==='net'?'المصدر ما يستجيب هسة، التحميل محفوظ ويكمل وحده':t;
function jbResume(){if(document.hidden||!navigator.onLine)return;jbKick++;jbWake();const L=jbLs();Object.keys(L).forEach(id=>{if(JB[id]||busy[id])return;if(!getB(id)&&L[id].b)MEM[id]=L[id].b;if(L[id].k==='drv'){if(Date.now()-L[id].at>14*864e5){drvWipe(L[id].ps);jbPut(id)}else if(!(L[id].q>Date.now()))afDl(id,getB(id),L[id].ps,1);return}if(!getB(id)||!isTxtKind(getB(id))){jbPut(id);return}if(L[id].k==='pdf')exportPDF(id);else downloadBook(id)})}
addEventListener('online',()=>setTimeout(jbResume,800));document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(jbResume,600)});setInterval(jbResume,60000);setTimeout(jbResume,5000);
document.addEventListener('click',e=>{const x=e.target.closest&&e.target.closest('[data-jbx],[data-jbq]');if(!x)return;e.stopPropagation();e.preventDefault();if(x.dataset.jbq){const i=x.dataset.jbq,o=jbLs()[i];if(o)drvWipe(o.ps);jbPut(i);toast('انلغى التحميل');if(shOn(i))openBook(i,1);return}const job=JB[x.dataset.jbx];if(job){job.stop=1;(job.acs||new Set()).forEach(a=>a.abort());jbPut(job.id);hideProg(job.id);toast(job.k==='drv'?'انلغى التحميل':'انلغى التحميل، والصفحات الي وصلت تبقى محفوظة')}},true);
/* تنزيل ملف مع عداد: يجرب مباشرة، وإذا انمنع يمر عبر خادم مداد */
const volNo=f=>{const t=norm(f).replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632);let m=t.match(/(?:ج|جزء|الجزء|مجلد|المجلد|vol|part|v)\.?\s*_?(\d{1,3})/i);if(m)return +m[1];
 const W=['الاول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر'];for(let k=0;k<W.length;k++)if(t.includes(W[k]))return k+1;m=t.match(/(\d{1,3})(?!.*\d)/);return m?+m[1]:999};
async function fetchProg(url,onp){
 /* تنزيل قابل للاستئناف: عند الانقطاع يكمل من آخر بايت (Range) بالتبادل بين الاتصال المباشر والخادم، حتى ٥ محاولات */
 const chunks=[];let got=0,total=0,type='application/pdf',lt=0;
 const attempt=async(u,firstMs)=>{const ac=new AbortController();let tm=setTimeout(()=>ac.abort(),firstMs);
  try{const r=await fetch(u,{signal:ac.signal,headers:got?{Range:`bytes=${got}-`}:{}});if(!r.ok)throw new Error('http '+r.status);
   if(got&&r.status!==206){chunks.length=0;got=0}
   const cr=r.headers.get('content-range');const cl=+r.headers.get('content-length')||0;
   if(cr&&/\/(\d+)/.test(cr))total=+cr.match(/\/(\d+)/)[1];else if(!got&&cl)total=cl;
   type=r.headers.get('content-type')||type;
   if(!r.body||!r.body.getReader){clearTimeout(tm);const b=new Uint8Array(await r.arrayBuffer());chunks.push(b);got+=b.length;onp(got,total);return}
   const rd=r.body.getReader();
   for(;;){clearTimeout(tm);tm=setTimeout(()=>ac.abort(),40000);const {done,value}=await rd.read();if(done)break;chunks.push(value);got+=value.length;if(Date.now()-lt>150){lt=Date.now();onp(got,total)}}
   clearTimeout(tm)}finally{clearTimeout(tm)}};
 const plan=[[url,20000],[PROXY+enc(url),40000],[url,25000],[PROXY+enc(url),40000],[url,30000]];let last;
 for(const [u,ms] of plan){try{await attempt(u,ms);if(!total||got>=total){onp(got,total||got);return new Blob(chunks,{type})}}catch(e){last=e}
  await new Promise(r=>setTimeout(r,1200))}
 throw last||new Error('net')}
function showProg(id,pct,label){const jb=JB[id];if(jb){if(jb.stop)return;jb.pct=pct}dlProg[id]={pct,label};const b=getB(id)||{};
 const bar=$('#dlp-'+cssId(id));if(bar)bar.style.width=Math.max(3,pct)+'%';const tx=$('#dlt-'+cssId(id));if(tx)tx.textContent=label;
 let pill=$('#dlpill');if(!pill){pill=document.createElement('div');pill.id='dlpill';pill.className='dlpill';$('#app').appendChild(pill)}
 const pk=id+(jb?'|j':'');if(pill._k!==pk||!pill.querySelector('.jb1')){pill._k=pk;pill.innerHTML=`<i class="ph-bold ph-download-simple jb1"></i><span><b>${esc(String(b.t||'').slice(0,28))}</b><small></small></span><em></em>${jb?`<button class="dlb x" data-jbx="${esc(id)}" aria-label="إلغاء التحميل"><i class="ph-bold ph-x"></i></button>`:''}<i class="bar"></i>`}
 pill.querySelector('small').textContent=label;pill.querySelector('em').textContent=ar(Math.round(pct))+'٪';pill.querySelector('.bar').style.width=pct+'%';pill.classList.add('on')}
function hideProg(id){delete dlProg[id];if(!Object.keys(dlProg).length){const p=$('#dlpill');if(p)p.classList.remove('on')}}
async function downloadBook(id){
 const b0=getB(id);if(b0&&busy[id])return;const jq=jbLs()[id];if(b0&&jq&&jq.k==='drv'){afDl(id,b0,jq.ps);return}if(b0&&isDrv(b0.link)){afDl(id,b0,[{l:'الكتاب',u:b0.link}]);return}
 if(b0&&b0.src==='af'){let P=null;toast('جارٍ تجهيز الكتاب…');for(let k=0;k<3&&!P;k++){try{P=await afParts(b0)}catch(e){if(k<2)await nap(1500*(k+1))}}if(!P){toast('موقع شبكة الفكر ما استجاب، جرّب بعد شوية',3500);return}
  if(P.parts.some(p=>!p.u)){afExtCard(id,b0,P);return}afDl(id,b0,P.parts.map(p=>({l:p.l,u:p.u})));return}
 const b=getB(id);if(!b||busy[id])return;remember(b);busy[id]=1;const job=isTxtKind(b)?jbNew(id,'dl'):null;const pr=(p,l)=>showProg(id,p,l||'جارٍ التحميل…');
 if(shOn(id))openBook(id,1);pr(1,'جارٍ التحضير…');
 const fileProg=(got,tot)=>pr(tot?Math.min(99,got/tot*100):Math.min(95,got/1048576*4),tot?`${fmtSize(got)} من ${fmtSize(tot)}`:fmtSize(got));
 try{
  if(isTxtKind(b)){const pgs=b.kind==='ab'||b.kind==='tr';const parts=await jbParts(b,job,(i,n)=>pr(Math.min(99,i/n*100),pgs?`صفحة ${ar(i)} من ${ar(n)}`:`الجزء ${ar(Math.min(i+1,n))} من ${ar(n)}`));jbEnd(job,1);S.dl[id]={kind:'text',at:Date.now(),parts:parts.length,size:JSON.stringify(parts).length};toast('حُفظ الكتاب للقراءة بدون إنترنت ✓')}
  else if(b.kind==='ia'&&await (async()=>{pr(3,'قراءة معلومات الكتاب…');const m=await(await getVia(`https://archive.org/metadata/${enc(b.ref)}`,20000)).r.json();b._meta=m;const n=Math.min(1200,+((m.metadata||{}).imagecount)||0);if(n<2)return false;
    /* صور الصفحات الأصلية: الكتابة تطلع مثل الكتاب الحقيقي بالضبط */
    const url=i=>`https://archive.org/download/${enc(b.ref)}/page/n${i}_w800.jpg`;let direct=true;
    try{const r=await fetch(url(0));if(!r.ok)throw 0;await IDB.set(`pg:${id}:0`,await r.blob())}catch(e){direct=false;const r=await fetch(PROXY+enc(url(0)));if(!r.ok)throw new Error('net');await IDB.set(`pg:${id}:0`,await r.blob())}
    let done=1,size=0,next=1,fails=0;
    const worker=async()=>{while(next<n){const i=next++;for(let t=0;t<3;t++){try{const r=await fetch(direct?url(i):PROXY+enc(url(i)));if(!r.ok)throw 0;const bl=await r.blob();size+=bl.size;await IDB.set(`pg:${id}:${i}`,bl);break}catch(e){if(t===2)fails++}}done++;pr(done/n*100,`صفحة ${ar(done)} من ${ar(n)} · ${fmtSize(size)}`)}};
    await Promise.all([1,2,3,4,5,6].map(worker));
    if(fails>n*.1)throw new Error('net');
    S.dl[id]={kind:'pages',n,at:Date.now(),size};toast('حُمّل الكتاب بصفحاته الأصلية للقراءة بدون نت ✓');return true})()){}
  else if(b.kind==='ia'){pr(10);const m=b._meta||await(await getVia(`https://archive.org/metadata/${enc(b.ref)}`,20000)).r.json();const pdfs=(m.files||[]).filter(f=>/\.pdf$/i.test(f.name)).sort((x,y)=>((x.format==='Text PDF'?0:1)-(y.format==='Text PDF'?0:1))||((+x.size||9e9)-(+y.size||9e9)));
   if(!pdfs.length)throw new Error('nopdf');
   const stem=n=>n.replace(/\.pdf$/i,'').replace(/_text$/i,'');const byStem={};pdfs.forEach(f=>{const k=stem(f.name);if(!byStem[k]||(f.format==='Text PDF'&&byStem[k].format!=='Text PDF'))byStem[k]=f});
   let vols=Object.values(byStem).map((f,k)=>({f,no:volNo(f.name),k})).sort((a,c)=>a.no-c.no||a.k-c.k);if(vols.length>12)vols=vols.slice(0,12);
   const tot=vols.reduce((a,v)=>a+(+v.f.size||0),0)||1;let base=0,out=[];pr(2,'بدأ التنزيل…');
   for(let k=0;k<vols.length;k++){const f=vols[k].f,lbl=vols.length>1?(vols[k].no===0||(/cover|غلاف/i.test(f.name))?'الغلاف':vols[k].no<999?`الجزء ${ar(vols[k].no)}`:`الملف ${ar(k+1)}`):'';
    const blob=await fetchProg(`https://archive.org/download/${enc(b.ref)}/${f.name.split('/').map(enc).join('/')}`,(g,t)=>pr(Math.max(2,Math.min(99,(base+g)/tot*100)),`${lbl?lbl+' · ':''}${fmtSize(base+g)} من ${fmtSize(tot)}`));
    if(blob.size<1000)throw new Error('bad');await IDB.set(k?`pdf:${id}:${k}`:'pdf:'+id,blob);base+=+f.size||blob.size;out.push({l:lbl||'الكتاب',size:blob.size})}
   S.dl[id]={kind:'pdf',at:Date.now(),size:out.reduce((a,v)=>a+v.size,0),vols:out.length>1?out:undefined};toast(out.length>1?`حُمّلت ${ar(out.length)} أجزاء إلى مكتبتك ✓`:'حُمّل ملف PDF إلى مكتبتك ✓')}
  else if(b.kind==='aco'){const blob=await fetchProg(b.pdf,fileProg);if(blob.size<1000)throw new Error('bad');await IDB.set('pdf:'+id,blob);S.dl[id]={kind:'pdf',at:Date.now(),size:blob.size};toast('حُمّل ملف PDF إلى مكتبتك ✓')}
  else if(b.kind==='gb'&&b.pdf){const blob=await fetchProg(b.pdf,fileProg);if(blob.size<1000||!/pdf/i.test(blob.type||'pdf'))throw new Error('bad');await IDB.set('pdf:'+id,blob);S.dl[id]={kind:'pdf',at:Date.now(),size:blob.size};toast('حُمّل ملف PDF ✓')}
  else if(b.kind==='comic'){/* قصة مصوّرة: نجمع صفحاتها بملف PDF */
   await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');const slug=b.ref,n=b.n||(PC_EP.findIndex(x=>x[0]===slug)+1);let pdf=null,k=0;
   for(let pp=1;pp<=40;pp++){let bl=null;try{const r=await fetch(PROXY+encodeURIComponent(pcImg(slug,n,pp)));if(r.ok)bl=await r.blob()}catch(e){}if(!bl||bl.size<2000)break;
    const bm=await createImageBitmap(bl);const w=bm.width,h=bm.height,c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(bm,0,0);bm.close&&bm.close();const u=c.toDataURL('image/jpeg',.85);c.width=c.height=0;
    if(!pdf)pdf=new window.jspdf.jsPDF({unit:'pt',format:[w*.75,h*.75],compress:true});else pdf.addPage([w*.75,h*.75]);pdf.addImage(u,'JPEG',0,0,w*.75,h*.75);k++;pr(Math.min(95,k*6),`الصفحة ${ar(k)}`)}
   if(!pdf)throw new Error('empty');const blob=pdf.output('blob');await IDB.set('pdf:'+id,blob);S.dl[id]={kind:'pdf',at:Date.now(),size:blob.size};toast('حُملت القصة PDF إلى مكتبتك ✓')}
  else if(b.kind==='link'&&(/pdf/i.test((b.ltype||'')+b.link)||b.src==='af'||b.src==='who')){const blob=await fetchProg(b.link,fileProg);await IDB.set('pdf:'+id,blob);S.dl[id]={kind:'pdf',at:Date.now(),size:blob.size};toast('حُمّل ملف PDF ✓')}
  else throw new Error('na');
  pr(100,'اكتمل ✓');save();
 }catch(e){hideProg(id);if(job&&JB[id])jbEnd(job,jbPerm(e));if(e.message==='stop');else if(job)toast(jbMsg(e,'تعذّر التحميل، يعيد المحاولة وحده'),3500);else toast(e.message==='nopdf'?'هذا الكتاب ما عنده ملف PDF بالمصدر':e.message==='big'?'ملف PDF أكبر من ٦٠ م.ب، افتحه من المصدر':e.message==='na'?'التحميل غير متاح لهذا المصدر':'تعذّر التحميل، حاول مرة ثانية')}
 delete busy[id];setTimeout(()=>hideProg(id),900);if(shOn(id))openBook(id,1);if(tab==='library')render();
}
const cssId=id=>id.replace(/[^a-z0-9]/gi,'_');
async function removeDownload(id){const d=S.dl[id];if(!d)return;if(d.vols)for(let k=1;k<d.vols.length;k++)await IDB.del(`pdf:${id}:${k}`).catch(()=>{});if(d.kind==='pages'){for(let i=0;i<d.n;i++)await IDB.del(`pg:${id}:${i}`).catch(()=>{})}if(d.kind==='pdf'||d.pdf)await IDB.del('pdf:'+id).catch(()=>{});delete S.dl[id];{const ub=S.books[id];if(ub&&ub.kind==='upload'){delete S.books[id];delete S.lib[id];delete S.fav[id];S.hist=S.hist.filter(h=>h.id!==id);closeSheet();save();toast('حُذف الكتاب');if(tab==='library')render();return}}save();toast('حُذف التحميل');if(shOn(id))openBook(id,1);if(tab==='library')render()}

/* ---------- تصدير PDF مع تظليلاتك وملاحظاتك وتعديلاتك ---------- */
const HLC={y:'rgba(245,215,110,.55)',g:'rgba(143,209,158,.5)',b:'rgba(140,196,240,.5)',p:'rgba(243,163,196,.5)'};
async function exportPDF(id){
 const b=getB(id);if(!b||busy[id])return;remember(b);busy[id]=1;const job=jbNew(id,'pdf');
 const pr=p=>showProg(id,p,'إنشاء PDF…');
 if(shOn(id))openBook(id,1);
 try{
  pr(1);
  const parts=await jbParts(b,job,(i,n)=>showProg(id,Math.min(60,i/n*60),b.kind==='tr'||b.kind==='ab'?`يجيب الصفحات ${ar(i)} من ${ar(n)}`:'جلب النص…'));
  await jbTill(job,()=>loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'));
  const ann=ANN()[id]||{};
  try{await document.fonts.load('30px Amiri');await document.fonts.load('bold 30px Amiri')}catch(e){}
  const W=1000,H=1414,M=86,X=W-M,TW=W-2*M,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
  let pdf=new window.jspdf.jsPDF({unit:'pt',format:'a5',compress:true});let first=true,pno=0,inVol=0;const vols=[];
  /* الكتب الكبيرة تنقسم أجزاء (٣٠٠ صفحة لكل جزء) حتى ما تثقل ذاكرة الجهاز */
  const saveVol=async()=>{const blob=pdf.output('blob');const k=vols.length;await IDB.set(k?`pdf:${id}:${k}`:'pdf:'+id,blob);vols.push({l:'الجزء '+ar(k+1),size:blob.size});pdf=new window.jspdf.jsPDF({unit:'pt',format:'a5',compress:true});first=true;inVol=0};
  const isA=isAr(b.t);
  const start=()=>{g.setTransform(1,0,0,1,0,0);g.fillStyle='#fffdf8';g.fillRect(0,0,W,H);g.direction=isA?'rtl':'ltr';g.textBaseline='alphabetic'};
  const flush=async(num)=>{if(job.stop)throw new Error('stop');if(num){g.font='22px "eKalem","IBM Plex Sans Arabic", sans-serif';g.fillStyle='#9a8f80';g.textAlign='center';g.fillText(ar(num),W/2,H-44)}
   if(!first)pdf.addPage();first=false;pdf.addImage(cv.toDataURL('image/jpeg',.72),'JPEG',0,0,419.53,595.28);inVol++;if(inVol>=300)await saveVol();await new Promise(r=>setTimeout(r))};
  const wrap=(t,font,maxW)=>{g.font=font;const out=[];t.split('\n').forEach(par=>{let line='';par.split(/\s+/).forEach(w=>{const tr=line?line+' '+w:w;if(g.measureText(tr).width>maxW&&line){out.push(line);line=w}else line=tr});out.push(line)});return out};
  // صفحة العنوان
  start();g.textAlign='center';g.fillStyle='#3b2157';g.font='bold 64px eKalem,Amiri, serif';let ty=H*0.36;wrap(b.t,'bold 64px eKalem,Amiri, serif',TW).forEach(l=>{g.fillText(l,W/2,ty);ty+=86});
  g.fillStyle='#c79a2e';g.fillRect(W/2-60,ty,120,4);ty+=70;g.fillStyle='#555';g.font='34px eKalem,Amiri, serif';if(b.a)g.fillText(b.a,W/2,ty);
  g.font='24px "eKalem","IBM Plex Sans Arabic", sans-serif';g.fillStyle='#9a8f80';g.fillText('صُدّر من تطبيق مداد · '+new Date().toLocaleDateString('ar-EG'),W/2,H-90);await flush(0);
  let y=0;const LH=52,BODY='30px eKalem,Amiri, serif',total=parts.reduce((s,p)=>s+p.blocks.length,0);let done=0;
  const newPage=async()=>{if(y)await flush(++pno);start();y=M+20};
  await newPage();
  const ensure=async h=>{if(y+h>H-M-30)await newPage()};
  const align=t=>{g.textAlign=isAr(t)?'right':'left';return isAr(t)?X:M};
  for(let pi=0;pi<parts.length&&pno<6000;pi++){
   const P=parts[pi],pages=paginate(P.blocks);
   if(parts.length>1){await ensure(120);g.fillStyle='#c79a2e';g.font='bold 42px eKalem,Amiri, serif';g.textAlign='center';wrap(P.t,'bold 42px eKalem,Amiri, serif',TW).forEach(l=>{g.fillText(l,W/2,y+40);y+=60});y+=24}
   for(let pg=0;pg<pages.length;pg++){
    for(let i=0;i<pages[pg].length;i++){
     const bl=pages[pg][i],a=ann[`${pi}:${pg+1}:${i}`]||{};done++;
     if(bl.k==='h'){await ensure(90);g.fillStyle='#8a6a12';g.font='bold 36px eKalem,Amiri, serif';g.textAlign='center';wrap(bl.t,'bold 36px eKalem,Amiri, serif',TW).forEach(l=>{g.fillText(l,W/2,y+36);y+=52});y+=16;continue}
     const text=(a.text!=null?a.text:bl.t).replace(/\t/g,'    ');const verse=bl.k==='v';
     const lines=wrap(text,BODY,TW);
     for(const l of lines){await ensure(LH);if(a.c){g.fillStyle=HLC[a.c]||HLC.y;g.fillRect(M-8,y+10,TW+16,LH)}g.fillStyle='#2a2230';g.font=BODY;if(verse){g.textAlign='center';g.fillText(l,W/2,y+LH-6)}else{g.fillText(l,align(l),y+LH-6)}y+=LH}
     if(a.note){const nl=wrap('ملاحظة: '+a.note,'24px "eKalem","IBM Plex Sans Arabic", sans-serif',TW-40);await ensure(nl.length*38+24);g.fillStyle='#f3ecdc';g.fillRect(M,y+8,TW,nl.length*38+20);g.fillStyle='#c79a2e';g.fillRect(isA?X-6:M,y+8,6,nl.length*38+20);g.fillStyle='#6b5a3a';g.font='24px "eKalem","IBM Plex Sans Arabic", sans-serif';let ny=y+44;nl.forEach(l=>{g.textAlign=isA?'right':'left';g.fillText(l,isA?X-20:M+20,ny);ny+=38});y+=nl.length*38+30}
     if(a.add){const al=wrap('✎ '+a.add,'italic 28px eKalem,Amiri, serif',TW-20);for(const l of al){await ensure(48);g.fillStyle='#5a3a8a';g.font='italic 28px eKalem,Amiri, serif';g.fillText(l,align(l),y+42);y+=48}}
     y+=18;
     if(done%40===0)pr(60+done/total*38);
    }
   }
  }
  await flush(++pno);
  if(inVol)await saveVol();const old=(S.dl[id]||{}).vols;if(old)for(let k=vols.length;k<old.length;k++)IDB.del(`pdf:${id}:${k}`).catch(()=>{});
  S.dl[id]={...(S.dl[id]||{kind:'text'}),pdf:true,pdfAt:Date.now(),pdfSize:vols.reduce((a,v)=>a+v.size,0),pdfPages:pno+1,vols:vols.length>1?vols:undefined};save();pr(100);jbEnd(job,1);
  toast(vols.length>1?`تم إنشاء PDF بـ${ar(vols.length)} أجزاء وحفظه بمكتبتك ✓`:'تم إنشاء PDF وحفظه بمكتبتك ✓');setTimeout(()=>hideProg(id),900);
 }catch(e){console.warn(e);hideProg(id);if(JB[id])jbEnd(job,jbPerm(e));if(e.message!=='stop')toast(jbMsg(e,'تعذّر إنشاء PDF، يعيد المحاولة وحده'),3500)}
 delete busy[id];if(shOn(id))openBook(id,1);if(tab==='library')render();
}

/* ---------- عارض PDF داخل التطبيق (pdf.js) ---------- */
let pdfIO=null;
/* فتح سريع للكتب الكبيرة: نعرف حجم الملف من أول قطعة، ونعطي العارض قطع الصفحات اللي يحتاجها بس (Range) بدل تنزيل الملف كله */
let DRQ=0;const isDrv=u=>/^https:\/\/drive\.(?:usercontent\.)?google\.com\//.test(u||'');
async function pdfRangeSrc(src,LD){const DR=isDrv(src),U=location.origin+PROXY+encodeURIComponent(src),CH=DR?1048576:262144,TM=DR?45000:20000;
 const get=async(b,e,n=0)=>{const ac=new AbortController(),to=setTimeout(()=>ac.abort(),TM);try{const r=await fetch(U,{headers:{Range:`bytes=${b}-${e}`},signal:ac.signal});if(r.status!==206)throw new Error('s'+r.status);const ab=await r.arrayBuffer();clearTimeout(to);return ab}catch(x){clearTimeout(to);if(n<(DR?2:5)){await new Promise(z=>setTimeout(z,(DR?1800:700)*(n+1)));return get(b,e,n+1)}throw x}};
 let r;for(let k=0;;k++){r=null;try{const ac=new AbortController(),to=setTimeout(()=>ac.abort(),TM);r=await fetch(U,{headers:{Range:`bytes=0-${CH-1}`},signal:ac.signal});clearTimeout(to)}catch(e){}if(r&&r.status===206)break;if(!DR)return null;if(r&&r.ok)return null;if(k>0){DRQ=Date.now();throw new Error('drive')}await new Promise(z=>setTimeout(z,900))}const cr=r.headers.get('content-range')||'';const tot=+(cr.split('/')[1]||0);if(!tot)return null;
 const first=new Uint8Array(await r.arrayBuffer());if(tot<=first.length)return {data:first};
 let got=first.length;const tr=new pdfjsLib.PDFDataRangeTransport(tot,first);
 const out={range:tr,length:tot,fail:null,last:Date.now()};
 tr.requestDataRange=(b,e)=>{get(b,Math.min(e,tot)-1).then(ab=>{got+=ab.byteLength;out.last=Date.now();if(LD)LD.set(Math.min(96,8+got/Math.min(tot,8e6)*88));tr.onDataRange(b,new Uint8Array(ab))}).catch(()=>{if(out.fail)out.fail()})};
 return out}
/* إذا Google رفض ننزّل الملف (حصة التنزيل)، نفتحه بعارض Drive الرسمي داخل مداد، وشريط بس لاختيار الجزء */
function drvView(id,vk,src,rv,noT2){const g=(src.match(/[?&]id=([\w-]{15,})/)||src.match(/\/d\/([\w-]{15,})/)||[])[1],rk=(src.match(/#rk=([\w-]+)/)||[])[1];if(!g||!R||R.id!==id)return false;const B=getB(id);
 if(B&&B.src==='af'&&!noT2){$('#frame').innerHTML='<div class="lstate"><span class="spin">◌</span><b>جارٍ فتح الكتاب</b></div>';Promise.race([t2Find(B,true),new Promise(z=>setTimeout(z,9000))]).then(t=>{if(!R||R.id!==id||!$('#frame .lstate'))return;if(!t){drvView(id,vk,src,rv,1);return}
  $('#frame').innerHTML=`<div class="t2p"><b>Google مانع تنزيل هذا الملف هسة</b><p>لقينا الكتاب بمصدر ثاني: ${t2Nm(t)}${t.a?'، '+esc(t.a):''}</p><button class="btn full" id="t2r"><i class="ph-fill ph-book-open-text"></i>اقرأ داخل مداد</button><button class="btn alt full" id="t2g">افتح الأصلي بعارض Google</button></div>`;$('#t2r').onclick=()=>openReader(t.id);$('#t2g').onclick=()=>drvView(id,vk,src,rv,1)});return true}
 $('#frame').innerHTML=`<div class="drv">${rv?`<div class="drvb"><select id="drvv" aria-label="اختر الجزء">${rv.map((v,k)=>`<option value="${k}" ${k===vk?'selected':''}>${esc(v.l)}</option>`).join('')}</select></div>`:''}<iframe src="https://drive.google.com/file/d/${g}/preview${rk?'?resourcekey='+rk:''}" title="الكتاب" allow="fullscreen" allowfullscreen></iframe></div>`;
 const v=$('#drvv');if(v)v.onchange=()=>openPDF(id,+v.value,rv[+v.value].u);return true}
async function openPDF(id,vk,src){
 const b=S.books[id]||getB(id);const vols=src?null:(S.dl[id]||{}).vols,rv=src&&b&&b.rvols&&b.rvols.length>1&&b.rvols.some(v=>v.u===src)?b.rvols:null;if(vk==null&&S.lib[id]&&S.lib[id].pdfv!=null)vk=S.lib[id].pdfv;if(vk==null&&vols&&vols.length>1&&vols[0].l==='الغلاف')vk=1;vk=+vk||0;const blob=src?null:await IDB.get(vk?`pdf:${id}:${vk}`:'pdf:'+id).catch(()=>null);if(!blob&&!src){toast('ملف PDF غير موجود');return}
 closeSheet();R={id,b,pdf:true,parts:[],pages:null};ensureEntry(b);
 const rd=$('#reader');rd.classList.add('fr','on');applyR();rStart=Date.now();$('#rtitle').textContent=b.t;$('#rext').href=extUrl(b);
 $('#frame').innerHTML='<div class="pdfv" id="pdfv">'+ldHTML(src?'جارٍ تحميل الكتاب…':'جارٍ فتح الملف…',1)+'</div><div class="pdfbar" id="pdfbar"><span id="pdfpos"></span>'+(vols?`<select id="pdfvol" aria-label="اختر الجزء">${vols.map((v,k)=>`<option value="${k}" ${k===vk?'selected':''}>${esc(v.l)}</option>`).join('')}</select>`:rv?`<select id="pdfvol" aria-label="اختر الجزء">${rv.map((v,k)=>`<option value="${k}" ${k===vk?'selected':''}>${esc(v.l)}</option>`).join('')}</select>`:'')+'<button id="pdfff" class="'+(S.set.pdfFF==='face'?'':'on')+'" aria-label="'+(S.set.pdfFF==='face'?'إصلاح الحروف المكسّرة':'عرض أسرع')+'" title="'+(S.set.pdfFF==='face'?'الحروف مكسّرة؟ اضغط للإصلاح':'إصلاح الحروف مفعّل — اضغط للعرض الأسرع')+'"><i class="ph-bold ph-text-aa"></i></button></div>';
 {const fb=$('#pdfff');if(fb)fb.onclick=()=>{S.set.pdfFF=S.set.pdfFF==='face'?'path':'face';save();openPDF(id,vk,src)}}
 if(src&&isDrv(src)&&Date.now()-DRQ<6e5&&drvView(id,vk,src,rv))return;
 const pv=$('#pdfvol');if(pv)pv.onchange=()=>rv?openPDF(id,+pv.value,rv[+pv.value].u):openPDF(id,pv.value);
 try{
  await loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
  pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  const PJ='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';const LD=ldRun($('#pdfv'));const RS=src?await pdfRangeSrc(src,LD):null;const lt=pdfjsLib.getDocument({...(src?(RS?{range:RS.range,length:RS.length,data:RS.data,rangeChunkSize:isDrv(src)?1048576:262144,disableAutoFetch:true,disableStream:true}:{url:location.origin+PROXY+encodeURIComponent(src),rangeChunkSize:262144,disableAutoFetch:true,disableStream:true}):{data:new Uint8Array(await blob.arrayBuffer())}),cMapUrl:PJ+'cmaps/',cMapPacked:true,standardFontDataUrl:PJ+'standard_fonts/',useSystemFonts:false,disableFontFace:S.set.pdfFF!=='face'});if(!RS||!RS.range)lt.onProgress=x=>{if(x&&x.total>0)LD.set(Math.min(95,x.loaded/x.total*100))};let wd=0,failP=new Promise(()=>{});if(RS&&RS.range){failP=new Promise((_,rej)=>{RS.fail=()=>{rej(new Error('stall'));try{lt.destroy()}catch(e){}if(isDrv(src)){DRQ=Date.now();if($('#pdfv .pp'))drvView(id,vk,src,rv)}}});const t0=Date.now();wd=setInterval(()=>{const e=$('#pdfv .ldr');if(!e){clearInterval(wd);return}const idle=Date.now()-RS.last;let sm=e.querySelector('small');if(!sm){sm=document.createElement('small');e.appendChild(sm)}sm.textContent=idle>15000?'الاتصال بطيء… نكمّل المحاولة':Date.now()-t0>6000?'الكتاب كبير، لحظات ويفتح…':'';if(idle>60000){clearInterval(wd);RS.fail()}},1000)}
  const doc=await Promise.race([lt.promise,failP]).finally(()=>clearInterval(wd));LD.done();if(b&&b.up&&!b.cover)pdfCover(doc,b);if(R&&R.id===id){R.pdfDoc=doc;R.pdfN=doc.numPages;R.pdfTx={};R.pdfV=vk;rd.classList.add('pdfai')}
  const v=$('#pdfv');if(!v)return;v.innerHTML='';const p1=await doc.getPage(1);const vp1=p1.getViewport({scale:1});
  for(let i=1;i<=doc.numPages;i++){const d=document.createElement('div');d.className='pp';d.dataset.n=i;d.style.aspectRatio=`${vp1.width}/${vp1.height}`;d.innerHTML=`<span class="pn">${ar(i)}</span>`;v.appendChild(d)}
  const draw=async el=>{if(el.dataset.done)return;el.dataset.done=1;const pg=await doc.getPage(+el.dataset.n);const sc=el.clientWidth*(window.devicePixelRatio||1)/pg.getViewport({scale:1}).width;let vp=pg.getViewport({scale:Math.min(sc,2)});if(vp.width*vp.height>3e6)vp=pg.getViewport({scale:Math.min(sc,2)*Math.sqrt(3e6/(vp.width*vp.height))});const c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;keepPlace(v,el,()=>{el.style.aspectRatio=`${vp.width}/${vp.height}`;el.prepend(c)});try{await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise}catch(e){}finally{try{pg.cleanup()}catch(e){}}};
  if(pdfIO)pdfIO.disconnect();
  pdfIO=new IntersectionObserver(en=>en.forEach(x=>{if(x.isIntersecting)draw(x.target)}),{root:v,rootMargin:'600px 0px'});
  let ready=false,curp=0;const trk=()=>{const n=midPage(v)+1;if(n===curp)return;curp=n;if(R&&R.pdfDoc===doc)R.pdfP=n;const bar=$('#pdfpos');if(bar)bar.textContent=`${ar(n)} / ${ar(doc.numPages)}`;const e=S.lib[id];if(e&&ready){e.pdfp=n;e.pdfv=vk;e.pages=doc.numPages;e.p=n;e.pct=n/doc.numPages*100;save()}};v.addEventListener('scroll',()=>requestAnimationFrame(trk),{passive:true});
  memGuard(v);
  v.querySelectorAll('.pp').forEach(el=>pdfIO.observe(el));
  const E0=S.lib[id]||{},last=ASKJ&&ASKJ.id===id&&ASKJ.p?ASKJ.p:(E0.pdfv==null||E0.pdfv===vk)?E0.pdfp:1;if(ASKJ&&ASKJ.id===id)ASKJ=null;setTimeout(()=>{if(last>1)goPage(v,last-1);trk();setTimeout(()=>{if(last>1)goPage(v,last-1);ready=true;curp=0;trk()},400)},120);
 }catch(e){if(src&&isDrv(src)&&navigator.onLine!==false&&drvView(id,vk,src,rv)){console.warn(e);return}if(src){console.warn(e);$('#frame').innerHTML=`<div class="lstate" style="color:#666"><b style="color:#333">تعذّر فتح الكتاب</b><span>جرّب مرة ثانية أو افتحه من المصدر</span><div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center"><button class="btn" id="pdfretry">إعادة المحاولة</button><a class="btn" href="${esc(extUrl(b)||src)}" target="_blank" rel="noopener">فتح من المصدر ↗</a></div></div>`;const rb=$('#pdfretry');if(rb)rb.onclick=()=>openPDF(id,vk,src);return}const url=URL.createObjectURL(blob);$('#frame').innerHTML=`<iframe src="${url}" title="PDF"></iframe>`}
}
/* ---------- كتب هنداوي بقارئ الـ PDF ----------
   المصدر ينطي النص مفتوح للقراءة، وملف الـ PDF عنده يحتاج تسجيل دخول. فنرتّب النص على صفحات كتاب مطبوعة ونعرضها بنفس قارئ الـ PDF؛ الصفحة ترسم لما توصل إلها بس */
const HWP={W:720,H:1040,M:56,LH:54,FS:30,F:'Amiri, "Amiri Quran", serif'};
let hwForce='';
async function hwLayout(b,blocks,ann){
 const P=HWP,TW=P.W-2*P.M,TOP=104,BOT=P.H-84,g=document.createElement('canvas').getContext('2d');
 const pages=[],toc=[];let ops=null,tx=null,y=0;const fmap=new Map();
 const mw=(w,f)=>{let m=fmap.get(f);if(!m)fmap.set(f,m=new Map());let v=m.get(w);if(v==null){g.font=f;m.set(w,v=g.measureText(w).width)}return v};
 const np=()=>{ops=[];tx=[];pages.push({ops,tx});y=TOP};
 const wrap=(t,f,max)=>{const sp=mw(' ',f),out=[];String(t).split('\n').forEach(par=>{let L=[],w=0;par.split(/\s+/).filter(Boolean).forEach(x=>{let q=mw(x,f);if(L.length&&w+sp+q>max){out.push({L,w});L=[];w=0}w+=(L.length?sp:0)+q;L.push(x)});if(L.length)out.push({L,w,end:1})});return out};
 const need=h=>{if(!ops||y+h>BOT)np()};
 const BF=`${P.FS}px ${P.F}`,HF=`bold 36px ${P.F}`,CF=`bold 46px ${P.F}`,NF=`23px ${P.F}`;
 /* نفس ترقيم فقرات القارئ النصي حتى تظليلاتك وتعديلاتك تطلع هنا هم */
 const key=new Map();paginate(blocks).forEach((pg,pi)=>pg.forEach((x,i)=>key.set(x,`0:${pi+1}:${i}`)));
 for(let bi=0;bi<blocks.length;bi++){const x=blocks[bi];if(bi%150===149)await new Promise(r=>setTimeout(r));
  if(x.k==='h'){const f=x.ch?CF:HF,lh=x.ch?68:56,ls=wrap(x.t,f,TW);if(x.ch){np();y=TOP+70;toc.push({t:x.t,p:pages.length+1})}else need(ls.length*lh+P.LH*2+30);if(!x.ch&&y>TOP)y+=14;
   ls.forEach(l=>{ops.push(['c',l.L.join(' '),f,x.ch?'#5b3a12':'#8a6a12',y+lh-16]);y+=lh});if(x.ch){ops.push(['r','#c79a2e',P.W/2-46,y+14,92,3]);y+=56}else y+=10;tx.push(x.t);continue}
  const a=ann[key.get(x)]||{},t=a.text!=null?a.text:x.t;if(!t)continue;
  const ls=wrap(t,BF,TW-26);/* إزاحة بداية الفقرة بسيطة */
  ls.forEach((l,i)=>{/* ما نترك سطر واحد يتيم بآخر الصفحة */if(i===0&&ls.length>2)need(P.LH*2);else need(P.LH);if(a.c)ops.push(['r',HLC[a.c]||HLC.y,P.M-8,y+8,TW+16,P.LH]);ops.push(['l',l.L,BF,'#2a2230',y+P.LH-10,l.end?0:1,i===0?26:0]);y+=P.LH});
  tx.push(t);
  if(a.add)wrap('✎ '+a.add,NF,TW).forEach(l=>{need(42);ops.push(['l',l.L,NF,'#5a3a8a',y+30,0,0]);y+=42});
  if(a.note)wrap('ملاحظة: '+a.note,NF,TW-30).forEach(l=>{need(42);ops.push(['r','#f3ecdc',P.M,y+2,TW,42]);ops.push(['l',l.L,NF,'#6b5a3a',y+31,0,14]);y+=42});
  y+=16}
 return {pages,toc}}
function hwPaint(g,b,pg,n,k){const P=HWP;g.setTransform(k,0,0,k,0,0);g.fillStyle='#fffdf8';g.fillRect(0,0,P.W,P.H);const rtl=isAr(b.t)||b.lang==='ar';g.direction=rtl?'rtl':'ltr';g.textBaseline='alphabetic';
 if(n===1){g.strokeStyle='#c79a2e';g.lineWidth=2;g.strokeRect(34,34,P.W-68,P.H-68);g.lineWidth=1;g.strokeRect(42,42,P.W-84,P.H-84);g.textAlign='center';
  const line=(t,f,col,y,lh,mx)=>{g.font=f;g.fillStyle=col;let L='';String(t).split(/\s+/).forEach(w=>{const z=L?L+' '+w:w;if(g.measureText(z).width>mx&&L){g.fillText(L,P.W/2,y);y+=lh;L=w}else L=z});g.fillText(L,P.W/2,y);return y+lh};
  let y=line(b.t,`bold 58px ${P.F}`,'#3b2157',P.H*.34,84,P.W-170);g.fillStyle='#c79a2e';g.fillRect(P.W/2-55,y-30,110,3);if(b.a)line(b.a,`31px ${P.F}`,'#555',y+36,48,P.W-190);
  g.font=`25px ${P.F}`;g.fillStyle='#8a7f70';g.fillText('مؤسسة هنداوي',P.W/2,P.H-96);return}
 g.font=`21px ${P.F}`;g.fillStyle='#9a8f80';g.textAlign='center';g.fillText(b.t.length>52?b.t.slice(0,50)+'…':b.t,P.W/2,62);g.fillStyle='rgb(199 154 46/.45)';g.fillRect(P.M,76,P.W-2*P.M,1);
 g.fillStyle='#9a8f80';g.fillText(ary(n),P.W/2,P.H-38);
 pg.ops.forEach(o=>{if(o[0]==='r'){g.fillStyle=o[1];g.fillRect(o[2],o[3],o[4],o[5]);return}
  if(o[0]==='c'){g.font=o[2];g.fillStyle=o[3];g.textAlign='center';g.fillText(o[1],P.W/2,o[4]);return}
  const [,L,f,col,y,just,ind]=o;g.font=f;g.fillStyle=col;g.textAlign=rtl?'right':'left';const x0=rtl?P.W-P.M-ind:P.M+ind;
  if(!just||L.length<2){g.fillText(L.join(' '),x0,y);return}
  /* ضبط السطر على الجهتين مثل الكتاب المطبوع */
  const ws=L.map(w=>g.measureText(w).width),gap=(P.W-2*P.M-ind-ws.reduce((a,v)=>a+v,0))/(L.length-1);let x=x0;L.forEach((w,i)=>{g.fillText(w,x,y);x+=(rtl?-1:1)*(ws[i]+gap)})})}
async function openHwPdf(id){
 const b=S.books[id]||getB(id);closeSheet();R={id,b,pdf:true,parts:[],pages:null};const me=R;ensureEntry(b);
 const rd=$('#reader');rd.classList.add('fr','on');applyR();rStart=Date.now();$('#rtitle').textContent=b.t;$('#rext').href=extUrl(b);
 $('#frame').innerHTML='<div class="pdfv" id="pdfv">'+ldHTML('جارٍ فتح الكتاب…',1)+'</div>';
 try{const LD=ldRun($('#pdfv'));const [blocks]=await Promise.all([hwBook(b),Promise.race([Promise.all([document.fonts.load(`30px Amiri`,'كتاب'),document.fonts.load(`bold 30px Amiri`,'كتاب')]).catch(()=>{}),new Promise(r=>setTimeout(r,4000))])]);
  if(R!==me)return;const D=await hwLayout(b,blocks,ANN()[id]||{});if(R!==me)return;LD.done();const N=D.pages.length+1,P=HWP;
  /* واجهة مثل مستند pdf.js حتى يشتغل ويّاها المساعد الذكي */
  const doc={numPages:N,getPage:async n=>({getViewport:({scale})=>({width:P.W*scale,height:P.H*scale,scale}),render:({canvasContext,viewport})=>{hwPaint(canvasContext,b,D.pages[n-2],n,viewport.scale);return {promise:Promise.resolve()}},getTextContent:async()=>({items:[]}),cleanup(){}})};
  R.pdfDoc=doc;R.pdfN=N;R.pdfTx={1:b.t+' '+(b.a||'')};D.pages.forEach((p,i)=>R.pdfTx[i+2]=p.tx.join('\n'));rd.classList.add('pdfai');
  const fr=$('#frame'),v=$('#pdfv');v.innerHTML='';
  fr.insertAdjacentHTML('beforeend',`<div class="pdfbar" id="pdfbar"><span id="pdfpos"></span>${D.toc.length>1?`<select id="hwtoc" aria-label="الفهرس"><option value="1">الفهرس</option>${D.toc.map(t=>`<option value="${t.p}">${esc(t.t.slice(0,60))}</option>`).join('')}</select>`:''}<button id="hwtx" aria-label="اقرأ كنص" title="اقرأ كنص"><i class="ph-bold ph-text-aa"></i></button></div>`);
  const fg=document.createDocumentFragment();for(let i=1;i<=N;i++){const d=document.createElement('div');d.className='pp';d.dataset.n=i;d.style.aspectRatio=`${P.W}/${P.H}`;fg.appendChild(d)}v.appendChild(fg);
  const draw=el=>{if(el.dataset.done)return;el.dataset.done=1;const n=+el.dataset.n,cw=el.clientWidth||360,k=Math.min(2.4,Math.max(cw*(window.devicePixelRatio||1),P.W)/P.W),c=document.createElement('canvas');c.width=Math.round(P.W*k);c.height=Math.round(P.H*k);hwPaint(c.getContext('2d'),b,D.pages[n-2],n,k);el.prepend(c)};
  if(pdfIO)pdfIO.disconnect();pdfIO=new IntersectionObserver(en=>en.forEach(x=>{if(x.isIntersecting)draw(x.target)}),{root:v,rootMargin:'700px 0px'});
  let ready=false,curp=0;const trk=()=>{const n=midPage(v)+1;if(n===curp)return;curp=n;if(R&&R.pdfDoc===doc)R.pdfP=n;const bar=$('#pdfpos');if(bar)bar.textContent=`${ar(n)} / ${ar(N)}`;const ts=$('#hwtoc');if(ts){let cur=1;D.toc.forEach(t=>{if(t.p<=n)cur=t.p});ts.value=cur}const e=S.lib[id];if(e&&ready){e.hwp=1;e.pages=N;e.p=n;e.pct=n/N*100;save()}};
  v.addEventListener('scroll',()=>requestAnimationFrame(trk),{passive:true});memGuard(v);v.querySelectorAll('.pp').forEach(el=>pdfIO.observe(el));
  const ts=$('#hwtoc');if(ts)ts.onchange=()=>goPage(v,ts.value-1);$('#hwtx').onclick=()=>{hwForce=id;openReader(id)};
  /* النسبة المئوية مشتركة بين القارئ النصي وهذا، فمكانك يبقى نفسه */
  const E=S.lib[id]||{},jp=ASKJ&&ASKJ.id===id&&ASKJ.p,last=jp||Math.max(1,Math.min(N,Math.round((E.pct||0)/100*N)||1));if(ASKJ&&ASKJ.id===id)ASKJ=null;
  setTimeout(()=>{if(R!==me)return;if(last>1)goPage(v,last-1);trk();setTimeout(()=>{ready=true;curp=0;trk()},400)},60);
 }catch(e){console.warn(e);if(R!==me)return;$('#frame').innerHTML=`<div class="lstate" style="color:#666"><b style="color:#333">تعذّر فتح الكتاب</b><span>تأكد من الإنترنت وحاول مرة ثانية</span><div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center"><button class="btn" data-read="${esc(id)}">إعادة المحاولة</button><a class="btn" href="${esc(extUrl(b))}" target="_blank" rel="noopener">فتح من المصدر ↗</a></div></div>`}
}
async function openPages(id){
 const b=S.books[id]||getB(id),d=S.dl[id];closeSheet();R={id,b,pdf:true,parts:[],pages:null};ensureEntry(b);
 const rd=$('#reader');rd.classList.add('fr','on');applyR();rStart=Date.now();$('#rtitle').textContent=b.t;$('#rext').href=extUrl(b);
 $('#frame').innerHTML='<div class="pdfv" id="pdfv"></div><div class="pdfbar" id="pdfbar"></div>';const v=$('#pdfv');
 for(let i=0;i<d.n;i++){const el=document.createElement('div');el.className='pp';el.dataset.n=i;el.style.aspectRatio='0.68';el.innerHTML=`<span class="pn">${ar(i+1)}</span>`;v.appendChild(el)}
 const urls={};
 const show=async el=>{const i=+el.dataset.n;if(el.dataset.done)return;el.dataset.done=1;const bl=await IDB.get(`pg:${id}:${i}`).catch(()=>null);if(!bl){el.innerHTML='<span class="pn">صفحة غير محمّلة</span>';return}urls[i]=URL.createObjectURL(bl);const im=new Image();im.decoding='async';im.alt='';im.style.cssText='display:block;width:100%;height:auto';im.onload=()=>{keepPlace(v,el,()=>{el.style.aspectRatio=''})};im.src=urls[i];el.prepend(im)};
 if(pdfIO)pdfIO.disconnect();
 pdfIO=new IntersectionObserver(en=>en.forEach(x=>{if(x.isIntersecting)show(x.target)}),{root:v,rootMargin:'900px 0px'});
 let ready=false,curp=0;const trk=()=>{const n=midPage(v)+1;if(n===curp)return;curp=n;const bar=$('#pdfbar');if(bar)bar.textContent=`${ar(n)} / ${ar(d.n)}`;const e=S.lib[id];if(e&&ready){e.pdfp=n;e.pages=d.n;e.p=n;e.pct=n/d.n*100;save()}};v.addEventListener('scroll',()=>requestAnimationFrame(trk),{passive:true});
 memGuard(v);
 v.querySelectorAll('.pp').forEach(el=>pdfIO.observe(el));
 const last=(S.lib[id]||{}).pdfp;setTimeout(()=>{if(last>1)goPage(v,last-1);trk();setTimeout(()=>{if(last>1)goPage(v,last-1);ready=true;curp=0;trk()},400)},120);
}
/* عارض صفحات مصوّرة مباشر (IIIF): كل الصفحات بتمرير عمودي، تحميل كسول، شريط انتقال، تكبير بالنقر المزدوج */
/* ===== حماية الذاكرة في عارضات الصفحات: نفرّغ الصفحات البعيدة، وتكبير مضبوط بدل تكبير الصفحة كلها ===== */
let memIO=null;
/* تثبيت مكان القراءة: لما تكبر صفحة فوق مكانك (صورة تحمّلت) نزيح التمرير بنفس المقدار حتى ما ينحرف المكان */
function keepPlace(v,el,change){const above=el.offsetTop<v.scrollTop;const oh=el.offsetHeight;change();if(above){const d=el.offsetHeight-oh;if(d)v.scrollTop+=d}}
/* الصفحة الحالية = الصفحة اللي بنص الشاشة */
function midPage(v){const mid=v.scrollTop+v.clientHeight/2,k=v.querySelectorAll('.pp');let lo=0,hi=k.length-1;if(hi<0)return 0;while(lo<hi){const m=(lo+hi+1)>>1;if(k[m].offsetTop<=mid)lo=m;else hi=m-1}return lo}
function goPage(v,idx){const el=v.querySelectorAll('.pp')[idx];if(el)v.scrollTop=el.offsetTop-4}
function memGuard(v){if(memIO)memIO.disconnect();
 memIO=new IntersectionObserver(en=>en.forEach(x=>{if(x.isIntersecting)return;const el=x.target;if(!el.dataset.done)return;const m=el.querySelector('img,canvas');if(!m)return;
  const r=el.getBoundingClientRect();if(r.height>20)el.style.aspectRatio=`${r.width}/${r.height}`;
  el.querySelectorAll('canvas').forEach(c=>{c.width=c.height=0;c.remove()});el.querySelectorAll('img').forEach(i=>{if(i.src&&i.src.startsWith('blob:'))URL.revokeObjectURL(i.src);i.onload=i.onerror=null;i.removeAttribute('src');i.remove()});
  el.classList.remove('ok');el.dataset.done=''}),{root:v,rootMargin:'2400px 0px'});
 v.querySelectorAll('.pp').forEach(el=>memIO.observe(el));zoomable(v)}
/* تكبير: نقرتين أو قرص بإصبعين (١×–٣×) مع الحفاظ على مكان القراءة */
function zoomable(v){let z=1,base=1,lt=0;const set=(nz,cx,cy)=>{nz=Math.max(1,Math.min(3,nz));if(Math.abs(nz-z)<.01)return;const r=v.getBoundingClientRect();cx=cx??r.width/2;cy=cy??r.height/2;
  const fx=(v.scrollLeft+cx)/v.scrollWidth,fy=(v.scrollTop+cy)/v.scrollHeight;z=nz;v.style.setProperty('--zw',(z*100).toFixed(1)+'%');v.classList.toggle('zoom',z>1.01);
  v.scrollLeft=fx*v.scrollWidth-cx;v.scrollTop=fy*v.scrollHeight-cy;const zl=$('#zlv');if(zl)zl.textContent=Math.round(z*100)+'٪'};
 v._zoom=d=>set(d==='+'?z+.5:d==='-'?z-.5:1);
 v.addEventListener('gesturestart',e=>{e.preventDefault();base=z},{passive:false});
 v.addEventListener('gesturechange',e=>{e.preventDefault();const r=v.getBoundingClientRect();set(base*e.scale,e.clientX-r.left,e.clientY-r.top)},{passive:false});
 let d0=0;v.addEventListener('touchstart',e=>{if(e.touches.length===2){d0=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);base=z}},{passive:true});
 v.addEventListener('touchmove',e=>{if(e.touches.length===2&&d0&&!('ongesturechange' in window)){e.preventDefault();const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);const r=v.getBoundingClientRect();set(base*d/d0,(e.touches[0].clientX+e.touches[1].clientX)/2-r.left,(e.touches[0].clientY+e.touches[1].clientY)/2-r.top)}},{passive:false});
 v.addEventListener('touchend',()=>{d0=0},{passive:true});
 v.addEventListener('click',e=>{const now=Date.now();if(now-lt<300){const r=v.getBoundingClientRect();set(z>1.01?1:2,e.clientX-r.left,e.clientY-r.top);lt=0}else lt=now})}
const ACO_IMG=(id,n,w)=>`https://sites.dlib.nyu.edu/viewer/api/image/books/${id}/${n}/full/${w||900},/0/default.jpg`;
/* المجموعات العربية: إذا خادم صور جامعة نيويورك عاطل نوضّح السبب ونعرض البدائل بدل صفحات فاضية */
let acoChk=null;
async function acoDown(b,id){if(acoChk===id)return;acoChk=id;let msg='';
 try{const r=await fetch(PROXY+encodeURIComponent(`https://sites.dlib.nyu.edu/viewer/api/image/books/${b.ref}/1/info.json`));const t=await r.text();if(!r.ok||/error/i.test(t)&&!/"width"/.test(t))msg='down'}catch(e){msg='net'}
 if(!R||R.id!==id||!msg||$('#acodown'))return;const f=$('#frame');if(!f)return;const d=document.createElement('div');d.id='acodown';d.className='acodown';
 d.innerHTML=`<i class="ph-duotone ph-warning"></i><div><b>${msg==='down'?'خادم صور «المجموعات العربية» عاطل حالياً':'ما گدرنا نوصل لصور الكتاب'}</b><small>${msg==='down'?'العطل من جهة مكتبة جامعة نيويورك نفسها، مو من التطبيق. يرجع من يصلّحوه.':'تأكد من الاتصال وحاول مرة ثانية.'}</small><span><button data-acopdf="${esc(id)}">جرّب ملف PDF</button><button data-acoretry="${esc(id)}">حاول مرة ثانية</button></span></div>`;f.appendChild(d)}
document.addEventListener('click',e=>{const t=e.target.closest('[data-acoretry]');if(!t)return;acoChk=null;const b=S.books[t.dataset.acoretry]||getB(t.dataset.acoretry);if(b)openScan(b)});
function ldHTML(t,dk,sub){return `<div class="ldr${dk?' dk':''}"><div class="ldw"><svg viewBox="0 0 44 44"><circle class="lt" cx="22" cy="22" r="19" pathLength="100"/><circle class="lp" cx="22" cy="22" r="19" pathLength="100"/></svg><span class="ldn">${ar(0)}٪</span></div><b>${t||'جارٍ تحميل الكتاب…'}</b>${sub?`<small>${sub}</small>`:''}</div>`}
/* عدّاد التحميل: يتقدّم تدريجياً نحو ٩٠٪ ويقفز للتقدّم الحقيقي إن توفّر، ويتوقّف تلقائياً حين يُستبدل العنصر */
function ldRun(root){let p=0,t0=Date.now();const el=()=>root&&root.querySelector?root.querySelector('.ldr'):null;
 const set=v=>{const e=el();if(!e)return false;p=Math.max(p,Math.min(100,v));e.querySelector('.lp').style.strokeDashoffset=100-p;e.querySelector('.ldn').textContent=ar(Math.round(p))+'٪';return true};
 const tm=setInterval(()=>{if(!el()||!el().isConnected){clearInterval(tm);return}const k=Date.now()-t0<4000?.035:p<85?.015:.004;set(p+(98-p)*k)},140);
 return{set:v=>set(v),done:()=>{clearInterval(tm);set(100)},stop:()=>clearInterval(tm)}}
/* عناصر أرشيف الإنترنت متعدّدة الأجزاء (كل جزء ملف PDF) ما عندها صور صفحات موحّدة: نفتح ملفاتها مباشرة مع اختيار الجزء */
function iaPdfList(ref,files){let f=files.filter(x=>/\.pdf$/i.test(x.name||''));const o=f.filter(x=>x.source==='original');if(o.length)f=o;else{const nt=f.filter(x=>!/_text\.pdf$/i.test(x.name));if(nt.length)f=nt}
 f.sort((a,b)=>a.name.localeCompare(b.name,'ar',{numeric:true}));
 return f.slice(0,200).map((x,i)=>({l:f.length>1?`الجزء ${ar(i+1)}`:'الكتاب',n:x.name.replace(/^.*\//,'').replace(/\.pdf$/i,''),u:`https://archive.org/download/${enc(ref)}/${x.name.split('/').map(encodeURIComponent).join('/')}`}))}
/* حجم خط المصحف (منفصل عن خط الكتب): أزرار + تكبير بإصبعين، مع تثبيت الآية الظاهرة بمكانها */
const qSp2=()=>!!document.querySelector('#qview.qpm #qbook.sp2');
function qfsCur(){const p=document.querySelector('#qview .qp');return (qSp2()?S.set.qfw:S.set.qfs)||(p?Math.round(parseFloat(getComputedStyle(p).fontSize)):28)}
function qfsLabel(){const l=$('#qfsv');if(l)l.innerHTML=`${ar(qfsCur())}<small> px</small>`}
function qfsSet(px,keep){const v=$('#qview');if(!v)return;px=px?Math.max(16,Math.min(72,Math.round(px))):0;
 const vr=v.getBoundingClientRect();let anc=null,off=0;for(const a of v.querySelectorAll('.qa')){const r=a.getBoundingClientRect();if(r.bottom>vr.top+70){anc=a;off=r.top-vr.top;break}}
 if(qSp2()){const k=S.set.qfw;S.set.qfw=px||undefined;qFit();S.set.qfw=k;if(keep){if(px)S.set.qfw=px;else delete S.set.qfw;save();qfsLabel();return}}else{if(px)v.style.setProperty('--qfs',px+'px');else v.style.removeProperty('--qfs');}
 if(anc)v.scrollTop+=anc.getBoundingClientRect().top-vr.top-off;
 if(keep){if(px)S.set.qfs=px;else delete S.set.qfs;save()}qfsLabel()}
function qfsPinch(v){if(v._qpin)return;v._qpin=1;let d0=0,s0=0,last=0;const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
 v.addEventListener('touchstart',e=>{if(e.touches.length===2&&v.querySelector('.qp')){d0=dist(e.touches);s0=qfsCur();last=s0}},{passive:true});
 v.addEventListener('touchmove',e=>{if(!d0||e.touches.length!==2)return;e.preventDefault();const px=Math.max(16,Math.min(72,Math.round(s0*dist(e.touches)/d0)));if(px!==last){last=px;qfsSet(px)}},{passive:false});
 const end=e=>{if(d0&&e.touches.length<2){d0=0;if(last&&last!==s0)qfsSet(last,1)}};v.addEventListener('touchend',end);v.addEventListener('touchcancel',end)}
async function openScan(b){
 const id=b.id;closeSheet();R={id,b,pdf:true,parts:[],pages:null};ensureEntry(b);
 const rd=$('#reader');rd.classList.add('fr','on');applyR();rStart=Date.now();$('#rtitle').textContent=b.t;$('#rext').href=extUrl(b);
 $('#frame').innerHTML=ldHTML('جارٍ تجهيز صفحات الكتاب…');ldRun($('#frame'));
 const isIA=b.kind==='ia';let n=b.np||0,iaPdfs=null;
 if(!n){try{if(isIA){const m=await(await getVia(`https://archive.org/metadata/${enc(b.ref)}`,20000)).r.json();n=Math.min(2000,+((m.metadata||{}).imagecount)||0);if(n<2){const z=(m.files||[]).filter(x=>/_jp2\.(zip|tar)$/i.test(x.name||''));if(z.length===1&&+z[0].filecount>1)n=Math.min(2000,+z[0].filecount)}if(n<2)iaPdfs=iaPdfList(b.ref,m.files||[])}else{const j=await getJSON(`/api/acon?id=${enc(b.ref)}`,20000);n=j.n||0}}catch(e){}}
 if(!R||R.id!==id)return;
 if(isIA&&n<2&&iaPdfs&&iaPdfs.length){b.rvols=iaPdfs;S.books[id]=b;save();const E=S.lib[id];const k=E&&E.pdfv!=null&&iaPdfs[E.pdfv]?+E.pdfv:0;openPDF(id,k,iaPdfs[k].u);return}
 if(isIA&&n<2){openFrame(Object.assign({},b,{noscan:1}));return}
 if(!n){$('#frame').innerHTML=`<div class="lstate"><p>تعذّر جلب صفحات هذا الكتاب الآن.</p><button class="btn" data-acopdf="${esc(id)}">تحميل PDF ⤓</button></div>`;return}
 const IMG=(i,w)=>isIA?`https://archive.org/download/${enc(b.ref)}/page/n${i-1}_w${w}.jpg`:ACO_IMG(b.ref,i,w);
 b.np=n;S.books[id]=b;const e=S.lib[id];if(e){e.pages=n}save();
 $('#frame').innerHTML=`<div class="pdfv scanv" id="pdfv"></div><div class="scanbar"><span id="scpos">١ / ${ar(n)}</span><input type="range" id="scr" min="1" max="${n}" value="1" dir="rtl" aria-label="انتقال إلى صفحة"><button data-zm="-" aria-label="تصغير"><i class="ph-bold ph-magnifying-glass-minus"></i></button><button data-zm="+" aria-label="تكبير"><i class="ph-bold ph-magnifying-glass-plus"></i></button><button ${isIA?`data-dl="${esc(id)}"`:`data-acopdf="${esc(id)}"`} aria-label="تحميل"><i class="ph-bold ph-download-simple"></i></button></div>`;
 const v=$('#pdfv');const frag=document.createDocumentFragment();
 for(let i=1;i<=n;i++){const el=document.createElement('div');el.className='pp';el.dataset.n=i;el.style.aspectRatio='0.69';el.innerHTML=`<span class="pn">${ar(i)}</span>`;frag.appendChild(el)}
 v.appendChild(frag);
 const show=el=>{if(el.dataset.done)return;el.dataset.done=1;const i=+el.dataset.n;const im=new Image();im.decoding='async';im.alt=`صفحة ${i}`;im.referrerPolicy='no-referrer';
  im.onload=()=>{keepPlace(v,el,()=>{el.style.aspectRatio=(im.naturalWidth/im.naturalHeight)||'';el.classList.add('ok')})};im.onerror=()=>{el.dataset.done='';el.innerHTML=`<span class="pn">تعذّر تحميل الصفحة ${ar(i)} — اسحب للمحاولة</span>`;if(!isIA)acoDown(b,id)};
  im.src=IMG(i,isIA?(Math.min(innerWidth,900)*(devicePixelRatio||1)>900?1100:800):Math.min(1100,Math.round(Math.min(innerWidth,900)*Math.min(2,devicePixelRatio||1))));el.appendChild(im)};
 let cur=1,lock=0,ready=false;const pos=$('#scpos'),rng=$('#scr');
 if(pdfIO)pdfIO.disconnect();
 pdfIO=new IntersectionObserver(en=>en.forEach(x=>{if(x.isIntersecting){show(x.target)}}),{root:v,rootMargin:'1400px 0px'});
 v.querySelectorAll('.pp').forEach(el=>pdfIO.observe(el));
 const track=()=>{const mid=v.scrollTop+v.clientHeight/2;let lo=1,hi=n;const kids=v.children;while(lo<hi){const m=(lo+hi+1)>>1;if(kids[m-1].offsetTop<=mid)lo=m;else hi=m-1}
  if(lo!==cur){cur=lo;pos.textContent=`${ar(cur)} / ${ar(n)}`;if(!lock){rng.value=cur;rfill(rng)}const e=S.lib[id];if(e&&ready){e.pdfp=cur;e.p=cur;e.pct=cur/n*100;save()}}};
 v.addEventListener('scroll',()=>requestAnimationFrame(track),{passive:true});
 const go=p=>{const el=v.children[p-1];if(el){v.scrollTop=el.offsetTop-4;track()}};
 rng.addEventListener('input',()=>{lock=1;pos.textContent=`${ar(+rng.value)} / ${ar(n)}`});
 rng.addEventListener('change',()=>{go(+rng.value);lock=0});
 memGuard(v);
 const last=(S.lib[id]||{}).pdfp;setTimeout(()=>{go(last>1?last:1);if(last>1)toast(`رجعناك لمكانك: صفحة ${ar(last)}`);setTimeout(()=>{if(last>1)go(last);ready=true},350)},60);
}
async function pagesToPDF(id){
 const d=S.dl[id];if(!d||busy[id])return;busy[id]=1;
 try{await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');let pdf=null;
  for(let i=0;i<d.n;i++){const bl=await IDB.get(`pg:${id}:${i}`).catch(()=>null);if(!bl)continue;const bm=await createImageBitmap(bl);const w=595,h=Math.round(595*bm.height/bm.width);
   const url=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(bl)});
   if(!pdf)pdf=new window.jspdf.jsPDF({unit:'pt',format:[w,h],compress:true});else pdf.addPage([w,h]);pdf.addImage(url,'JPEG',0,0,w,h);bm.close&&bm.close();
   showProg(id,(i+1)/d.n*100,`تجهيز PDF: صفحة ${ar(i+1)} من ${ar(d.n)}`);if(i%10===0)await new Promise(r=>setTimeout(r))}
  const blob=pdf.output('blob');await IDB.set('pdf:'+id,blob);d.pdf=true;d.pdfSize=blob.size;save();hideProg(id);delete busy[id];await sharePDF(id);
 }catch(e){hideProg(id);delete busy[id];toast('تعذّر إنشاء PDF')}
 if(shOn(id))openBook(id,1);if(tab==='library')render();
}
async function sharePDF(id){
 const blob=await IDB.get('pdf:'+id).catch(()=>null);if(!blob)return;const b=S.books[id]||{t:'book'};const name=(b.t||'book').replace(/[\\/:*?"<>|]/g,'').slice(0,60)+'.pdf';
 try{const f=new File([blob],name,{type:'application/pdf'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:b.t});return}}catch(e){if(e&&e.name==='AbortError')return}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>a.remove(),1000);
}

/* ---------- أدوات الفقرة: تظليل، ملاحظة، تعديل، إضافة نص ---------- */
let selI=null,rmCb=null;
const akey=i=>{const e=S.lib[R.id];return `${e.part||0}:${e.p}:${i}`};
const annGet=i=>(ANN()[R.id]||{})[akey(i)]||{};
function annSet(i,patch){const a=ANN();const m=a[R.id]=a[R.id]||{};const k=akey(i);const blk=(R.pages[S.lib[R.id].p-1]||[])[i];const cur={...(m[k]||{}),...patch,at:Date.now(),s:((patch.text!=null?patch.text:(m[k]&&m[k].text))||(blk&&blk.t)||'').replace(/\t/g,' ').slice(0,220)};
 Object.keys(cur).forEach(x=>{if(cur[x]===''||cur[x]===null||cur[x]===undefined)delete cur[x]});if(cur.text!=null&&blk&&cur.text===blk.t)delete cur.text;
 if(!cur.c&&!cur.note&&cur.text==null&&!cur.add)delete m[k];else m[k]=cur;save();drawPage(0);selectPara(i)}
function selectPara(i){selI=i;document.querySelectorAll('#page p.sel').forEach(p=>p.classList.remove('sel'));const p=document.querySelector(`#page p[data-i="${i}"]:not(.mine)`);if(p)p.classList.add('sel');const a=annGet(i);
 const bar=$('#annbar');bar.querySelectorAll('[data-ac]').forEach(x=>x.classList.toggle('on',x.dataset.ac===a.c));bar.classList.add('on')}
function closeAnn(){selI=null;$('#annbar').classList.remove('on');document.querySelectorAll('#page p.sel').forEach(p=>p.classList.remove('sel'))}
function rmodal(title,val,cb){$('#rmt').textContent=title;$('#rmta').value=val||'';rmCb=cb;$('#rmodal').classList.add('on');setTimeout(()=>$('#rmta').focus(),80)}

const wikiParse=async t=>{const k='w:'+t;try{const c=await IDB.get(k);if(c)return c}catch(e){}const d=await wikiParseNet(t);IDB.set(k,d).catch(()=>{});return d};
function gutText(txt){
 let s=txt.replace(/\r/g,'');const a=s.search(/\*\*\* ?START OF/i);if(a>-1)s=s.slice(s.indexOf('\n',a)+1);const z=s.search(/\*\*\* ?END OF/i);if(z>-1)s=s.slice(0,z);
 return s.split(/\n\s*\n/).map(x=>x.replace(/\n/g,' ').replace(/\s+/g,' ').trim()).filter(Boolean).map(t=>({k:t.length<70&&t===t.toUpperCase()&&/[A-Z]/.test(t)?'h':'p',t}));
}
function ensureEntry(b){
 remember(b);
 if(!S.lib[b.id]||S.lib[b.id].s!=='reading'){const o=S.lib[b.id];S.lib[b.id]={...(o||{}),s:'reading',p:o&&o.s!=='done'&&o.p?o.p:1,part:o&&o.s!=='done'?o.part||0:0,marks:o&&o.marks||[]}}
 S.lib[b.id].last=Date.now();save();
}
/* ---------- القرآن الكريم: كل السور، تلاوات (منها المعلّم)، وتفاسير ---------- */
const QB='https://api.quran.com/api/v4';
/* إذا الاتصال المباشر تأخّر أكثر من ثانيتين ونص نسأل خادم مداد بنفس الوقت، ونأخذ الأسرع */
const qHedge=u=>new Promise((res,rej)=>{let n=0,ok=0,two=0;const bad=()=>{if(++n>=2&&!ok)rej(new Error('net'))},go=x=>getJSON(x,20000).then(j=>{if(j&&j.error&&Object.keys(j).length===1)throw 0;ok=1;clearTimeout(t);res(j)}).catch(()=>{bad();second()}),second=()=>{if(two||ok)return;two=1;go(PROXY+enc(u))},t=setTimeout(second,2500);go(u)});
const qget=async(path,key)=>{if(key){const c=await IDB.get(key).catch(()=>null);if(c)return c}const j=await qHedge(QB+path);if(key)IDB.set(key,j).catch(()=>{});return j};
const qd=n=>ary(n);
let QS=null;
function openQuranCh(ch){if(R&&R.quran&&$('#qview'))quranSurah(ch);else openQuran(ch)}
async function openQuran(ch,target){
 closeSheet();R={id:'quran',b:{t:'القرآن الكريم',a:'',kind:'quran'},parts:[],pages:null,quran:true};
 if(!document.querySelector('link[href*="Amiri+Quran"]')){const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Amiri+Quran&display=swap';document.head.appendChild(l)}
 const rd=$('#reader');rd.classList.add('fr','on');applyR();rStart=Date.now();$('#rtitle').textContent='القرآن الكريم';$('#rext').href='https://quran.com/ar';
 S.quran=S.quran||{ch:0,ay:0,rid:8,tid:0};if(S.quran.rid===7){S.quran.rid=8;S.quran.cur=0}
 $('#frame').innerHTML='<div class="qbg" id="qbg"></div><div class="qv" id="qview"><div class="lstate"><span class="spin">◌</span><b>جارٍ فتح المصحف…</b></div></div>';{const qv=$('#qview');if(S.set.qfs)qv.style.setProperty('--qfs',S.set.qfs+'px');qfsPinch(qv)}qMini();
 try{QS=QS||(await qget('/chapters?language=ar','q:ch')).chapters;if(ch)return quranSurah(ch,target);quranList()}catch(e){$('#qview').innerHTML=`<div class="lstate"><b>تعذّر فتح المصحف</b><span>تأكد من الإنترنت للمرة الأولى.</span><button class="btn" data-act="qopen">إعادة المحاولة</button></div>`}
}
let qPlace='all';
const QSTAR='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 2l6.2 8.8L41 9l-1.8 10.8L48 24l-8.8 6.2L41 39l-10.8-1.8L24 46l-6.2-8.8L7 39l1.8-10.8L0 24l8.8-6.2L7 9l10.8 1.8z" fill="currentColor" opacity=".14"/><path d="M24 2l6.2 8.8L41 9l-1.8 10.8L48 24l-8.8 6.2L41 39l-10.8-1.8L24 46l-6.2-8.8L7 39l1.8-10.8L0 24l8.8-6.2L7 9l10.8 1.8z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="24" cy="24" r="13" fill="none" stroke="currentColor" stroke-width=".9" opacity=".6"/></svg>';
/* ===== مشاهد القرآن الفخمة: خلفيات واقعية للقراءة وصفحة سور تفاعلية ===== */
const QSCN={night:'ليل ذهبي',emerald:'زمرّد',rug:'سجّاد',ivory:'عاج',dawn:'فجر',classic:'كلاسيكي'},QSDK={night:1,emerald:1,rug:1};
function qSceneName(){let s=S.set.qscene&&QSCN[S.set.qscene]?S.set.qscene:'night';if(S.set.qsAuto){const h=new Date().getHours();s=(h>=4&&h<7)||(h>=17&&h<19)?'dawn':(h>=7&&h<17)?'ivory':'night'}return s}
function qSceneCls(){const n=qSceneName();return 'sc-'+n+(QSDK[n]?' td':' tl')}
function qScene(mode){const b=$('#qbg'),v=$('#qview');if(!b||!v)return;const on=mode==='list'||qSceneName()!=='classic',sc=qSceneCls();
 b.className='qbg'+(on?' on '+sc:'');v.className=v.className.replace(/\b(sc-\w+|td|tl|scn|qlx)\b/g,'').trim();if(on)v.classList.add('scn',...sc.split(' '));v.classList.toggle('qlx',mode==='list');
 const fr=v.closest('.reader')||$('#frame');if(fr){fr.className=fr.className.replace(/\bsc-\w+\b/g,'').trim();if(on)fr.classList.add(sc.split(' ')[0])}setTimeout(qMini,0)}
const qJuz=c=>{const pg=(c.pages||[0])[0]||1;return pg<=21?1:Math.min(30,Math.floor((pg-2)/20)+1)};
const qRing=(p,t)=>{p=Math.max(0,Math.min(100,+p||0));const v=Math.max(p,p>0?2:0);return `<span class="qring" style="--o:${100-v};--a:${(v*3.6).toFixed(1)}deg" role="img" aria-label="${p}٪"><svg viewBox="0 0 44 44"><circle class="rt" cx="22" cy="22" r="19" pathLength="100"/><circle class="rp" cx="22" cy="22" r="19" pathLength="100"/>${v>0?'<circle class="rd" cx="41" cy="22" r="2.6"/>':''}</svg><i>${t}</i></span>`};
function qCarFx(){const car=$('#qcar');if(!car||car._raf)return;car._raf=requestAnimationFrame(()=>{car._raf=0;const cs=car._cs||(car._cs=[...car.querySelectorAll('.qcd')]);if(!cs.length)return;
 /* نقيس مواقع البطاقات مرة وحدة، وبعدين نحسبها من التمرير بدون قياس كل إطار */
 const sl=car.scrollLeft;if(!car._geo||car._geo.w!==car.clientWidth){const r=car.getBoundingClientRect(),a=cs[0].getBoundingClientRect(),b=cs[cs.length>1?1:0].getBoundingClientRect();car._geo={w:car.clientWidth,cx:r.left+r.width/2,x0:a.left+a.width/2+sl,step:(b.left+b.width/2)-(a.left+a.width/2)||-132,cw:a.width}}
 const g=car._geo,ci=Math.round((g.cx-(g.x0-sl))/g.step),lo=Math.max(0,ci-3),hi=Math.min(cs.length-1,ci+3),act=car._act||new Set(),now=new Set();let best=null,bd=1e9;
 for(let k=lo;k<=hi;k++){const el=cs[k],ci2=el.firstElementChild,x=g.x0-sl+g.step*k,d=(x-g.cx)/(g.cw+4),a=Math.abs(d),c=Math.max(-1.6,Math.min(1.6,d));
  ci2.style.transform=`perspective(760px) translateX(${(-Math.sign(d)*Math.min(a,2.4)*6).toFixed(1)}px) translateZ(${(-Math.min(a,2.6)*46).toFixed(1)}px) rotateY(${(c*26).toFixed(2)}deg) scale(${(1-Math.min(.2,a*.09)).toFixed(3)})`;
  ci2.style.opacity=(1-Math.min(.8,Math.max(0,a-.6)*.42)).toFixed(3);el.style.zIndex=100-Math.round(a*10);now.add(k);if(a<bd){bd=a;best=el}}
 act.forEach(k=>{if(!now.has(k)){const ci2=cs[k].firstElementChild;ci2.style.transform='';ci2.style.opacity='';cs[k].style.zIndex=''}});car._act=now;
 if(best&&!best.classList.contains('cen')){const o=car.querySelector('.qcd.cen');if(o)o.classList.remove('cen');best.classList.add('cen')}})}
function qSurahCard(id){const c=QS[id-1];if(!c)return;const q=S.quran,pos=(q.pos||{})[id]||0,pct=Math.min(100,Math.round(pos/c.verses_count*100));const n=qNames();let rn=n.r;
 let o=$('#qsd');if(o)o.remove();o=document.createElement('div');o.id='qsd';o.className='qsd';
 o.innerHTML=`<div class="qsdbg"></div><button class="qsdx" data-qsdx="1" aria-label="رجوع"><i class="ph-bold ph-arrow-right"></i></button>
 <div class="qsdin"><span class="qsdm">${QSTAR}<b>${qd(id)}</b></span><h2>${QSV[id-1]?'سُورَةُ '+QSV[id-1]:'سورة '+esc(c.name_arabic)}</h2><p><span>السورة رقم ${qd(id)} في ترتيب المصحف</span>${c.name_simple?`<bdi dir="ltr">${esc(c.name_simple)}</bdi>`:''}</p>
 <div class="qsds"><div><b>${qd(c.verses_count)}</b><small>آية</small></div><div><b>${c.revelation_place==='makkah'?'مكية':'مدنية'}</b><small>النزول</small></div><div><b>${qd(qJuz(c))}</b><small>الجزء</small></div><div><b>${qd((c.pages||[0])[0]||'')}</b><small>الصفحة</small></div></div>
 ${pos>1?`<button class="qsdp" data-qsdread="${id}">${qRing(pct,qd(pct)+'٪')}<span><b>تابع من حيث توقفت</b><small>وصلت للآية ${qd(pos)} من ${qd(c.verses_count)}</small></span><i class="ph-bold ph-caret-left"></i></button>`:''}
 <div class="qsda"><button class="pr" data-qsdread="${id}"><i class="ph-fill ph-book-open-text"></i> ${pos>1?'تابع القراءة':'اقرأ السورة'}</button><button data-qsdplay="${id}"><i class="ph-fill ph-headphones"></i> استمع</button><button data-qsdtaf="${id}"><i class="ph-duotone ph-scroll"></i> التفسير</button></div>
 <button class="qsdr" data-act="qrec"><span><small>القارئ</small><b>${esc(rn||'اختر القارئ')}</b></span><i class="ph-bold ph-caret-left"></i></button>
 ${qDlHas(id)?'<p class="qsdok"><i class="ph-fill ph-check-circle"></i> محمّلة على جهازك</p>':''}</div>`;
 $('#frame').appendChild(o);requestAnimationFrame(()=>o.classList.add('on'))}
function qSurahCardClose(){const o=$('#qsd');if(!o)return;o.classList.remove('on');setTimeout(()=>o.remove(),280)}
/* بحث صفحة السور: نفس الصندوق يبحث بأسماء السور وبكلمات الآيات سوية */
let qLVt=0;
function qListVerses(q){clearTimeout(qLVt);const box=$('#qvres');if(!box)return;box.innerHTML='<div class="qvh"><span class="spin">◌</span> نبحث بالآيات…</div>';
 qLVt=setTimeout(async()=>{let all;try{all=await qAll()}catch(e){if($('#qvres'))$('#qvres').innerHTML='<div class="qvh"><i class="ph ph-wifi-slash"></i> البحث بالآيات يحتاج نت أول مرة فقط</div>';return}
  const qf=$('#qf');if(!qf||qf.value!==q||!$('#qvres'))return;const nq=normMap(q.trim()).n,MAX=150;
  const run=re=>{const res=[];for(const [k,t] of all){if(res.length>=MAX)break;const {n,map}=normMap(t);re.lastIndex=0;let m,hit=null;while((m=re.exec(n))){const st=m.index+m[0].length-m[1].length;(hit=hit||[]).push(wordSpan(t,map[st],map[st+nq.length]));if(!m[0].length)re.lastIndex++}if(hit)res.push({k,t,hit})}return res};
  let res=run(new RegExp(`(?:^|[^\\u0621-\\u064A0-9a-z])(?:وال|فال|بال|كال|ولل|لل|ال|و|ف|ب|ل|ك)?(${reEsc(nq)})`,'g')),part=false;
  if(!res.length){res=run(new RegExp(`(${reEsc(nq)})`,'g'));part=true}
  const tot=res.reduce((a,r)=>a+r.hit.length,0);
  let h=`<div class="qvh"><i class="ph-fill ph-text-aa"></i>الآيات <em>${res.length>=MAX?'+'+qd(MAX):qd(res.length)}</em>${res.length?`<small>${qd(tot)} موضع${part?' · جزء من كلمة':''}</small>`:''}</div>`;
  if(!res.length)h+=`<p class="mut" style="text-align:center;padding:18px">ما لگينا «${esc(q.trim())}» بالآيات</p>`;
  res.forEach(r=>{const [c,a]=r.k.split(':').map(Number);let out='',p=0;r.hit.forEach(([x,y])=>{if(x<p)return;out+=esc(r.t.slice(p,x))+'<mark>'+esc(r.t.slice(x,y))+'</mark>';p=y});out+=esc(r.t.slice(p));
   h+=`<button class="qvr" data-qgo="${r.k}"><span class="qvrm"><b>${esc((QS[c-1]||{}).name_arabic||c)}</b><small>آية ${qd(a)}</small></span><span class="qvrt">${out}</span></button>`});
  $('#qvres').innerHTML=h},260)}
function quranList(f){
 const v=$('#qview');if(!v)return;S.qOpen=null;const typing=f!=null;f=f||'';const nf=norm(f);const q=S.quran;
 const dlN=QS.filter(c=>qDlAny(c.id)).length;if(qPlace==='dl'&&!dlN&&!typing)qPlace='all';
 const list=QS.filter(c=>(qPlace==='all'||(qPlace==='dl'?qDlAny(c.id):c.revelation_place===qPlace))&&(!nf||norm(c.name_arabic+' '+(c.name_simple||'')+' '+c.id).includes(nf)));
 const L=q.last||(q.ch?{ch:q.ch,ay:q.ay||0}:null),cur=L&&QS[L.ch-1],pct=cur?Math.min(100,Math.round((L.ay||0)/cur.verses_count*100)):0;
 const tot=QS.reduce((a,c)=>a+(+c.verses_count||0),0)||6236;
 const dlTab=qPlace==='dl',DX=dlTab?qDlItems():null;const cards=list.map((c,k)=>`${dlTab?'<div class="qdr">':''}<button class="qsr${L&&L.ch===c.id?' cur':''}" data-qsd="${c.id}" style="--d:${typing?0:Math.min(k,24)*18}ms"><span class="qstar">${QSTAR}<b>${qd(c.id)}</b></span><span class="qsn"><b>${esc(c.name_arabic)}</b><small dir="auto">${esc(c.name_simple||'')}${c.translated_name&&c.translated_name.name?' · '+esc(c.translated_name.name):''}</small></span><span class="qmeta"><i class="qpl ${c.revelation_place==='makkah'?'mk':'md'}">${c.revelation_place==='makkah'?'مكية':'مدنية'}</i><small dir="rtl"><i class="ph-fill ph-download-simple qdlok" ${qDlHas(c.id)?'':'hidden'}></i><bdi>${qd(c.verses_count)} آية</bdi></small>${(q.pos||{})[c.id]>1?`<i class="qbm" dir="rtl"><bdi>وصلت للآية ${qd(q.pos[c.id])}</bdi></i>`:''}</span>${(q.pos||{})[c.id]>1?qRing(Math.min(100,Math.round(q.pos[c.id]/c.verses_count*100)),qd(Math.min(100,Math.round(q.pos[c.id]/c.verses_count*100)))+'٪'):''}</button>${dlTab?`<div class="qdx">${(DX.by[c.id]||[]).map(x=>`<button data-qdx="${x.k}" aria-label="حذف سورة ${esc(c.name_arabic)} بصوت ${esc(x.n)}"><span>${esc(x.n)}</span><small>${x.z>1e4?fmtSize(x.z):''}</small><i class="ph-bold ph-trash"></i></button>`).join('')}</div></div>`:''}`).join('');
 if(typing&&$('#qgrid')){v.classList.toggle('qsrch',!!nf);const vq=nf.length>=2&&!/^\d+$/.test(nf);$('#qgrid').innerHTML=(cards?(vq?`<div class="qvh"><i class="ph-fill ph-book-bookmark"></i>السور <em>${qd(list.length)}</em></div>`:'')+cards:(vq?'':'<p class="mut" style="text-align:center;padding:30px">لا توجد سورة بهذا الاسم</p>'))+(vq?'<div id="qvres" class="qvres"></div>':'');if(vq)qListVerses(f);return}
 v.classList.remove('qsrch','qpm');v.innerHTML=`<section class="qlh"><div class="qlt"><small>بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</small><h1>القرآن الكريم</h1><p><span>${qd(114)} سورة</span><i>✦</i><span>${qd(tot)} آية</span><i>✦</i><span>${qd(30)} جزءاً</span></p></div><div class="qthm" role="group" aria-label="نمط القرآن">${['night','emerald','rug','ivory','dawn','classic'].map(k=>`<button class="qthc${!S.set.qsAuto&&qSceneName()===k?' on':''}" data-qscn="${k}" aria-label="${QSCN[k]}"><i class="sc-${k}"></i><span>${QSCN[k]}</span></button>`).join('')}<button class="qthc qtha${S.set.qsAuto?' on':''}" data-qsauto="1" aria-label="تلقائي حسب الوقت"><i><svg viewBox="0 0 256 256" width="16" height="16" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round"><circle cx="128" cy="128" r="88"/><path d="M128 76v52l32 20"/></svg></i><span>تلقائي</span></button></div>
  <label class="qsearch qls"><i class="ph-duotone ph-magnifying-glass"></i><input id="qf" type="search" placeholder="ابحث عن سورة أو كلمة أو آية…" value="${esc(f)}" autocomplete="off"></label></section>
 <div class="qcar" id="qcar">${QS.map(c=>`<button class="qcd" data-qsd="${c.id}" data-car="1" aria-label="سورة ${esc(c.name_arabic)}"><span class="qci"><span class="qcm">${QSTAR}<b>${qd(c.id)}</b></span><b class="qcn">${esc(c.name_arabic)}</b><small>${c.revelation_place==='makkah'?'مكية':'مدنية'} · ${qd(c.verses_count)} آية</small></span></button>`).join('')}</div>
 <p class="qchint"><i class="ph-bold ph-caret-right"></i> اسحب لتتنقّل · اضغط لفتح بطاقة السورة <i class="ph-bold ph-caret-left"></i></p>
 ${cur?`<button class="qgo" data-qcont="${L.ch}:${L.ay||0}">${qRing(pct,qd(pct)+'٪')}<span class="qgot"><small>تابع التلاوة</small><b>سورة ${esc(cur.name_arabic)}</b><em>${L.ay?`وصلت للآية ${qd(L.ay)} من ${qd(cur.verses_count)}`:'من البداية'}</em></span><i class="ph-bold ph-caret-left"></i></button>`:''}
 <div class="qtools"><button class="qvs qdla qdlw" id="qdlall" data-act="qdlall">${qDlAllLabel()}</button>
  <div class="qseg">${[['all','الكل'],['makkah','مكية'],['madinah','مدنية'],...(dlN?[['dl',`<i class="ph-fill ph-download-simple"></i> المحمّلة <em>${qd(dlN)}</em>`]]:[])].map(([k,l])=>`<button class="${qPlace===k?'on':''}${k==='dl'?' qsdl':''}" data-qpl="${k}">${l}</button>`).join('')}</div></div>
 ${dlTab?`<div class="qdbar"><span><i class="ph-duotone ph-hard-drives"></i> المساحة المستعملة <b>${fmtSize(DX.z)}</b></span><button data-qdx="all"><i class="ph-bold ph-trash"></i> حذف الكل</button></div>`:''}
 <div class="qgrid" id="qgrid">${cards}</div>`;
 qScene('list');{const car=$('#qcar');car.addEventListener('scroll',qCarFx,{passive:true});const st=car.querySelector(`.qcd[data-qsd="${(L&&L.ch)||1}"]`);if(st){car.scrollLeft+=st.getBoundingClientRect().left+st.offsetWidth/2-(car.getBoundingClientRect().left+car.clientWidth/2)}qCarFx();setTimeout(qCarFx,60)}
 const qf=$('#qf');qf.oninput=()=>quranList(qf.value);
}
const QSV='الْفَاتِحَةِ|الْبَقَرَةِ|آلِ عِمْرَانَ|النِّسَاءِ|الْمَائِدَةِ|الْأَنْعَامِ|الْأَعْرَافِ|الْأَنْفَالِ|التَّوْبَةِ|يُونُسَ|هُودٍ|يُوسُفَ|الرَّعْدِ|إِبْرَاهِيمَ|الْحِجْرِ|النَّحْلِ|الْإِسْرَاءِ|الْكَهْفِ|مَرْيَمَ|طه|الْأَنْبِيَاءِ|الْحَجِّ|الْمُؤْمِنُونَ|النُّورِ|الْفُرْقَانِ|الشُّعَرَاءِ|النَّمْلِ|الْقَصَصِ|الْعَنْكَبُوتِ|الرُّومِ|لُقْمَانَ|السَّجْدَةِ|الْأَحْزَابِ|سَبَإٍ|فَاطِرٍ|يس|الصَّافَّاتِ|ص|الزُّمَرِ|غَافِرٍ|فُصِّلَتْ|الشُّورَىٰ|الزُّخْرُفِ|الدُّخَانِ|الْجَاثِيَةِ|الْأَحْقَافِ|مُحَمَّدٍ|الْفَتْحِ|الْحُجُرَاتِ|ق|الذَّارِيَاتِ|الطُّورِ|النَّجْمِ|الْقَمَرِ|الرَّحْمَٰنِ|الْوَاقِعَةِ|الْحَدِيدِ|الْمُجَادَلَةِ|الْحَشْرِ|الْمُمْتَحَنَةِ|الصَّفِّ|الْجُمُعَةِ|الْمُنَافِقُونَ|التَّغَابُنِ|الطَّلَاقِ|التَّحْرِيمِ|الْمُلْكِ|الْقَلَمِ|الْحَاقَّةِ|الْمَعَارِجِ|نُوحٍ|الْجِنِّ|الْمُزَّمِّلِ|الْمُدَّثِّرِ|الْقِيَامَةِ|الْإِنْسَانِ|الْمُرْسَلَاتِ|النَّبَإِ|النَّازِعَاتِ|عَبَسَ|التَّكْوِيرِ|الِانْفِطَارِ|الْمُطَفِّفِينَ|الِانْشِقَاقِ|الْبُرُوجِ|الطَّارِقِ|الْأَعْلَىٰ|الْغَاشِيَةِ|الْفَجْرِ|الْبَلَدِ|الشَّمْسِ|اللَّيْلِ|الضُّحَىٰ|الشَّرْحِ|التِّينِ|الْعَلَقِ|الْقَدْرِ|الْبَيِّنَةِ|الزَّلْزَلَةِ|الْعَادِيَاتِ|الْقَارِعَةِ|التَّكَاثُرِ|الْعَصْرِ|الْهُمَزَةِ|الْفِيلِ|قُرَيْشٍ|الْمَاعُونِ|الْكَوْثَرِ|الْكَافِرُونَ|النَّصْرِ|الْمَسَدِ|الْإِخْلَاصِ|الْفَلَقِ|النَّاسِ'.split('|');
async function quranSurah(ch,target,fol){
 const v=$('#qview');const c=QS[ch-1];if(!c||!v)return;document.querySelectorAll('.qresume').forEach(x=>x.remove());if(S.quran.ch!==ch||target==null)S.quran.ay=target||0;S.quran.ch=ch;qPosReady=false;S.qOpen={ch,at:Date.now()};save();qUserScroll=fol?0:Date.now()-4000;qAE=null;qFree=false;qProgT=Date.now()+9000;v._an=null;
 qLastK='';if(!v.dataset.fl){v.dataset.fl=1;const us=()=>{qUserScroll=qTouchT=Date.now()},ts=()=>{qTouchT=Date.now()};v.addEventListener('touchmove',us,{passive:true});v.addEventListener('wheel',us,{passive:true});['touchstart','touchend','pointerdown'].forEach(k=>v.addEventListener(k,ts,{passive:true}));document.addEventListener('keydown',e=>{if(/^(Arrow|Page|Home|End| )/.test(e.key)&&$('#qview'))us()});qKeep(v)}
 v.innerHTML=`<div class="qbar"><span class="qimm"><button data-act="rclose" aria-label="رجوع"><i class="ph-bold ph-arrow-right"></i></button><button data-act="fs" aria-label="خروج من ملء الشاشة"><i class="ph-bold ph-arrows-in"></i></button></span><button data-act="qlist" aria-label="السور"><i class="ph-bold ph-list-bullets"></i></button><b class="qbt"><span>${QSV[c.id-1]||esc(c.name_arabic)}</span></b><span style="display:flex;gap:4px"><button data-act="qfs" aria-label="حجم الخط"><i class="ph-bold ph-text-aa"></i></button><button data-act="rfind" aria-label="بحث في القرآن"><i class="ph-bold ph-magnifying-glass"></i></button><button data-act="qdl" data-ch="${ch}" aria-label="تنزيل التلاوة">${qDlHas(ch)?'<i class="ph-fill ph-check-circle"></i>':'<i class="ph-bold ph-download-simple"></i>'}</button><button data-act="qrec" aria-label="القارئ"><i class="ph-duotone ph-microphone-stage"></i></button><button data-act="qplay" id="qplay" aria-label="استماع"><i class="ph-fill ph-play-circle"></i></button></span></div><div class="qfsbar" id="qfsbar" hidden><button data-act="qfsm" aria-label="تصغير الخط" style="font-size:26px">−</button><b id="qfsv"></b><button data-act="qfsp" aria-label="تكبير الخط" style="font-size:26px">+</button><button data-act="qfs0" aria-label="الحجم الافتراضي" style="font-size:13px;min-width:auto;padding:0 10px">افتراضي</button><div class="qscp">${['night','emerald','rug','ivory','dawn','classic'].map(k=>`<button class="qsct${(QSCN[S.set.qscene]||S.set.qscene==='classic'?S.set.qscene:'night')===k?' on':''}" data-qscn="${k}"><i class="${k==='classic'?'classic':'sc-'+k}"></i><span>${k==='classic'?'كلاسيكي':QSCN[k]}</span></button>`).join('')}</div><button class="qsauto${S.set.qsAuto?' on':''}" data-qsauto="1"><i class="ph-duotone ph-clock-countdown"></i> تلقائي حسب الوقت: فاتح نهاراً وداكن ليلاً<em></em></button><button class="qsauto${S.set.qpm!==false?' on':''}" data-act="qpmt"><i class="ph-duotone ph-book-open-text"></i> صفحات المصحف (تقليب يمين ويسار)<em></em></button></div><div class="qtext"><div class="lstate"><span class="spin">◌</span></div></div>`;
 qScene('read');qSurahCardClose();
 try{const pmOn=S.set.qpm!==false,mp=pmOn?qMeta(ch).catch(()=>null):null;const j=await qget(`/quran/verses/uthmani?chapter_number=${ch}`,'q:v:'+ch);const vs=j.verses||[];const meta=mp?await mp:null;
  const bism=ch!==1&&ch!==9?'<div class="qbism">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>':'';
  const frameH=`<div class="qframe"><span class="qfc"></span><span class="qfm">${c.revelation_place==='makkah'?'مكية':'مدنية'}</span><h3>${QSV[c.id-1]?'سُورَةُ '+QSV[c.id-1]:'سورة '+esc(c.name_arabic)}</h3><span class="qfm">${qd(c.verses_count)} آية</span><span class="qfc r"></span></div>${bism}`;
  const ayH=x=>{const n=+x.verse_key.split(':')[1];QAT[x.verse_key]=x.text_uthmani;return `<span class="qa${target===n?' on':''}" data-qa="${n}" data-k="${x.verse_key}">${qWordSpans(x.text_uthmani)} <i class="qnum">﴿${qd(n)}﴾</i></span>`};
  const endH=`<div class="qend">${QSTAR}<span>نهاية سورة ${esc(c.name_arabic)}</span>${QSTAR}</div><div class="qnav">${ch>1?`<button class="qnb" data-qch="${ch-1}"><i class="ph-bold ph-caret-right"></i><span><small>السورة السابقة</small><b>${esc(QS[ch-2].name_arabic)}</b></span></button>`:'<span></span>'}${ch<114?`<button class="qnb nx" data-qch="${ch+1}"><span><small>السورة التالية</small><b>${esc(QS[ch].name_arabic)}</b></span><i class="ph-bold ph-caret-left"></i></button>`:''}</div>`;
  const pm=!!(meta&&vs.length&&vs.every(x=>meta[x.verse_key]));v.classList.toggle('qpm',pm);v.classList.remove('qsp');
  if(pm){const grp=[];vs.forEach(x=>{const m=meta[x.verse_key],l=grp[grp.length-1];if(l&&l.p===m.p)l.v.push(x);else grp.push({p:m.p,m,v:[x]})});
   v.querySelector('.qtext').innerHTML=`<div class="qbook" id="qbook">${grp.map((g,gi)=>`<section class="qpg" data-pg="${g.p}"><div class="qpgw"><div class="qpgin"><div class="qpgc">${gi===0?frameH:''}<p class="qp">${g.v.map(ayH).join(' ')}</p>${gi===grp.length-1?endH:''}</div></div><footer class="qpf"><span>الجزء ${qd(g.m.j)}</span><b>${qd(g.p)}</b><span>${qRub(g.m.r)}</span></footer></div></section>`).join('')}</div>`;
   const bk=$('#qbook');bk._cur=bk.firstElementChild;bk.addEventListener('scroll',()=>{if(qLegit())bk._u=1;qBookFx();clearTimeout(bk._pt);bk._pt=setTimeout(qSettle,450)},{passive:true});if(window.ResizeObserver){const w0=bk.clientWidth;bk._w=w0;new ResizeObserver(()=>{const w=bk.clientWidth,h=bk.clientHeight;if(w===bk._w&&(h===bk._h||!bk.classList.contains('sp2')))return;bk._h=h;if(w){bk._rz=Date.now();qSpread();qBookBack()}bk._w=w}).observe(bk)};bk.querySelectorAll('.qpgin').forEach(x=>x.addEventListener('scroll',()=>{clearTimeout(bk._pt);bk._pt=setTimeout(qSavePos,450)},{passive:true}));qPair(bk);qSpread();qBookFx()}
  else{/* السور الطويلة تنقسم مقاطع، والمتصفح يرسم بس المقاطع القريبة من الشاشة */const K=vs.length>40?24:1e9,ck=[];for(let i=0;i<vs.length;i+=K)ck.push(vs.slice(i,i+K));
   v.querySelector('.qtext').innerHTML=`${frameH}${ck.map(g=>`<p class="qp${ck.length>1?' qck':''}">${g.map(ayH).join(' ')}</p>`).join('')}
  ${endH}`}
  const on=v.querySelector('.qa.on');if(on){v._an=on;setTimeout(()=>qTo(on),80);if(document.fonts&&document.fonts.ready&&!v.classList.contains('qpm')){const t0=qTouchT;document.fonts.ready.then(()=>setTimeout(()=>{if(on.isConnected&&qTouchT===t0)qTo(on)},120))}}else v.scrollTop=0;
  qProgT=Date.now()+1500;setTimeout(()=>{qPosReady=true},700);
  {const au=$('#qaudio');if(!(au&&!au.paused))qPrep(ch).catch(()=>{})}
  const sp=(S.quran.pos||{})[ch];if(!target&&sp>1){const b=document.createElement('button');b.className='qresume';b.dataset.qcont=`${ch}:${sp}`;b.innerHTML=`<i class="ph-fill ph-bookmark-simple"></i><span>أكمل من الآية ${qd(sp)}</span><i class="ph-bold ph-x" data-qresx="1"></i>`;$('#reader').appendChild(b);setTimeout(()=>b.classList.add('on'),60);setTimeout(()=>b.classList.remove('on'),9000)}
  if(!v.dataset.posl){v.dataset.posl=1;let pt;v.addEventListener('scroll',()=>{if(qLegit())v._u=1;clearTimeout(pt);pt=setTimeout(qSettle,500)},{passive:true})}
 }catch(e){v.querySelector('.qtext').innerHTML='<div class="lstate"><b>تعذّر تحميل السورة</b></div>'}
}
/* ===== وضع المصحف: صفحات تتقلب يمين ويسار مثل الدفتر، وتحت كل صفحة الجزء ورقم الصفحة والحزب ===== */
async function qMeta(ch){const ck='q:vm:'+ch;const c=await IDB.get(ck).catch(()=>null);if(c)return c;const m={};let pg=1;
 for(let i=0;i<12&&pg;i++){const g=await getVia(`${QB}/verses/by_chapter/${ch}?words=false&per_page=50&page=${pg}&fields=page_number,juz_number,hizb_number,rub_el_hizb_number`,20000);const j=await g.r.json();
  (j.verses||[]).forEach(v=>{m[v.verse_key]={p:v.page_number,j:v.juz_number,r:v.rub_el_hizb_number}});pg=(j.pagination||{}).next_page||0}
 if(!Object.keys(m).length)throw new Error('meta');IDB.set(ck,m).catch(()=>{});return m}
const qRub=r=>{if(!r)return '';const h=Math.ceil(r/4),q=(r-1)%4;return (q?['','١/٤ ','١/٢ ','٣/٤ '][q]:'')+'الحزب '+qd(h)};
function qBookFx(){const bk=$('#qbook');if(!bk||bk._raf)return;bk._raf=requestAnimationFrame(()=>{bk._raf=0;const br=bk.getBoundingClientRect(),w=br.width||1;qArrows();if(bk.classList.contains('sp2'))return;
 bk.querySelectorAll('.qpg').forEach(pg=>{const r=pg.getBoundingClientRect(),d=(r.left-br.left)/w;const wr=pg.firstElementChild;if(Math.abs(d)>1.05){if(wr._t){wr.style.transform='';wr.style.setProperty('--sh',0);wr._t=0}return}
  wr._t=1;wr.style.transformOrigin=d>0?'0% 50%':'100% 50%';wr.style.transform=`rotateY(${(d*-14).toFixed(2)}deg)`;wr.style.setProperty('--sh',Math.min(.5,Math.abs(d)*.6).toFixed(3))})})}
/* الشاشة العريضة: مصحف مفتوح بصفحتين. الفردية يمين والزوجية يسار مثل المصحف المطبوع، والصفحة الوحيدة تتوسط */
function qPair(bk){const L=[...bk.children];for(let i=0;i<L.length;i++){const a=+L[i].dataset.pg,n=L[i+1];if(a%2&&n&&+n.dataset.pg===a+1){L[i].classList.add('sr');n.classList.add('sl');i++}else L[i].classList.add('so')}}
const qHead=pg=>{const bk=pg&&pg.parentElement;return bk&&bk.classList.contains('sp2')&&pg.classList.contains('sl')?pg.previousElementSibling:pg};
function qSpread(){const bk=$('#qbook'),v=$('#qview');if(!bk||!bk.clientWidth)return;const w=bk.clientWidth,h=bk.clientHeight,on=w>=900&&h>=400&&w>h*1.2;
 if(bk.classList.contains('sp2')!==on){bk.classList.toggle('sp2',on);v.classList.toggle('qsp',on);if(on)bk.querySelectorAll('.qpgw').forEach(x=>{x.style.transform='';x.style.setProperty('--sh',0);x._t=0})}
 if(on)qFit();else bk.style.removeProperty('--qfs');qArrows()}
/* حجم الخط يتحدد حتى الصفحة تبين كاملة بدون تمرير، إلا إذا القارئ اختار حجم بنفسه */
function qFit(){const bk=$('#qbook');if(!bk||!bk.classList.contains('sp2'))return;if(S.set.qfw){bk.style.setProperty('--qfs',S.set.qfw+'px');return}
 const L=[...bk.children];let big=L[0],n=0;L.forEach(p=>{const k=p.querySelector('.qp').textContent.length;if(k>n){n=k;big=p}});const T=[...new Set([big,L[0]])];T.forEach(p=>p.style.contentVisibility='visible');
 const ok=f=>{bk.style.setProperty('--qfs',f+'px');return T.every(p=>{const i=p.querySelector('.qpgin');return i.scrollHeight<=i.clientHeight+1})};
 let a=19,b=38;while(a<b){const m=Math.ceil((a+b)/2);if(ok(m))a=m;else b=m-1}bk.style.setProperty('--qfs',a+'px');T.forEach(p=>p.style.contentVisibility='');qfsLabel()}
function qTurn(d){const bk=$('#qbook');if(!bk)return;const cur=qBookCur(),L=[...bk.children];let i=L.indexOf(cur)+d;if(bk.classList.contains('sp2')){if(d>0&&cur.classList.contains('sr'))i++;if(i>=0&&L[i])i=L.indexOf(qHead(L[i]))}
 if(!L[i]){if(d>0&&S.quran.ch<114)openQuranCh(S.quran.ch+1);return}qTouchT=Date.now();L[i].querySelector('.qpgin').scrollTop=0;qBookShow(L[i].querySelector('.qpgw'),true)}
function qArrows(){const bk=$('#qbook'),t=bk&&bk.parentElement;if(!t)return;if(!t.querySelector('.qar'))t.insertAdjacentHTML('beforeend','<button class="qar pv" data-qar="-1" aria-label="الصفحة السابقة"><i class="ph-bold ph-caret-right"></i></button><button class="qar nx" data-qar="1" aria-label="الصفحة التالية"><i class="ph-bold ph-caret-left"></i></button>');const c=qBookCur();t.querySelector('.qar.pv').disabled=c===bk.firstElementChild}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-qar]');if(!b)return;e.stopPropagation();qTurn(+b.dataset.qar)},true);
if(document.fonts)document.fonts.addEventListener&&document.fonts.addEventListener('loadingdone',()=>{const b=$('#qbook');if(b&&b.classList.contains('sp2')){qFit();if(!b._u&&Date.now()-qTouchT>1500)qBookBack()}});
function qBookCur(){const bk=$('#qbook');if(!bk)return null;const br=bk.getBoundingClientRect();let best=null,bd=1e9;bk.querySelectorAll('.qpg').forEach(pg=>{const d=Math.abs(pg.getBoundingClientRect().right-br.right);if(d<bd){bd=d;best=pg}});return best}
function qBookShow(el,smooth){const bk=$('#qbook'),pg=el&&el.closest('.qpg');if(!bk||!pg)return false;const hd=qHead(pg);qProgT=Date.now();bk._cur=hd;bk._u=1;const br=bk.getBoundingClientRect(),pr=hd.getBoundingClientRect();
 if(Math.abs(pr.right-br.right)>4)bk.scrollTo({left:bk.scrollLeft+(pr.right-br.right),behavior:smooth?'smooth':'auto'});
 const inn=pg.querySelector('.qpgin');if(inn){const ir=inn.getBoundingClientRect(),er=el.getBoundingClientRect();if(er.top<ir.top+20||er.bottom>ir.bottom-20)inn.scrollTo({top:inn.scrollTop+(er.top-ir.top)-ir.height*.3,behavior:smooth?'smooth':'auto'})}return true}
/* ===== صفحتك ما تتحرك إلا بيدك =====
 القارئ يقلب الصفحة بس إذا انت واگف على صفحته. إذا قلبت لمكان ثاني يبقى يقرأ وصفحتك ثابتة، ومن ترجع لصفحته يرجع يتابع.
 وأي قفزة من المتصفح نفسه (تدوير، إخفاء، إعادة ترتيب) بدون لمس نرجعها لنفس الصفحة. */
let qAE=null,qFree=false,qTouchT=0,qProgT=0;
const qLegit=()=>Date.now()-Math.max(qTouchT,qProgT)<1500;
const qPC=()=>{const a=$('#qaudio');return QMODE==='v'&&QV&&QV[0]?+QV[0].k.split(':')[0]:+((a&&a.dataset.k)||'').split(':')[0]||S.quran.ch};
function qVis(el){const v=$('#qview');if(!el||!v||!v.contains(el))return false;if(v.classList.contains('qpm'))return qHead(el.closest('.qpg'))===qBookCur();const r=el.getBoundingClientRect(),b=v.getBoundingClientRect();return r.bottom>b.top+60&&r.top<b.bottom}
function qTo(el){if(!el||!el.isConnected)return;qProgT=Date.now();if(qBookShow(el,false))return;const v=$('#qview');if(v)v._an=el;el.scrollIntoView({block:'center'})}
function qBookBack(){const bk=$('#qbook');if(!bk||!bk._cur||!bk.clientWidth)return;bk._cur=qHead(bk._cur);const d=bk._cur.getBoundingClientRect().right-bk.getBoundingClientRect().right;if(Math.abs(d)>4){qProgT=Date.now();bk.scrollTo({left:bk.scrollLeft+d,behavior:'auto'})}}
function qSettle(){const v=$('#qview');if(!v||!v.clientWidth||!v.querySelector('.qp'))return;const bk=$('#qbook');
 if(bk){const cur=qBookCur(),was=bk._cur;if(!cur)return;if(cur!==was&&was&&!bk._u){const k=[...bk.children],far=Math.abs(k.indexOf(cur)-k.indexOf(was))>(bk.classList.contains('sp2')?2:1);if(far||Date.now()-(bk._rz||0)<1500){qBookBack();return}}bk._u=0;bk._cur=cur}
 else{const a=v._an;if(a&&a.isConnected&&!v._u){const r=a.getBoundingClientRect(),b=v.getBoundingClientRect();if(r.bottom<b.top-b.height||r.top>b.bottom+b.height){qTo(a);return}}v._u=0;const h=qHere();if(h)v._an=h}
 const q=v.querySelector('.qa.qon');if(qVis(q))qAE=q;
 qSavePos()}
/* الآية اللي گدامك هسة */
function qHere(){const v=$('#qview');if(!v||!v.clientWidth)return null;if(v.classList.contains('qpm')){const pg=qBookCur();if(!pg)return null;const t=pg.querySelector('.qpgin').getBoundingClientRect().top+10;for(const e of pg.querySelectorAll('.qa'))if(e.getBoundingClientRect().bottom>t)return e;return null}
 const b=v.getBoundingClientRect(),m=b.top+b.height*.45;for(const e of v.querySelectorAll('.qa'))if(e.getBoundingClientRect().bottom>=m)return e;return null}
/* تغيّر عرض الشاشة بوضع التمرير يعيد ترتيب الأسطر: نبقى على نفس الآية */
function qKeep(v){if(!window.ResizeObserver)return;let w=v.clientWidth;new ResizeObserver(()=>{const n=v.clientWidth;if(n===w)return;w=n;if(n&&v._an&&v._an.isConnected&&!v.classList.contains('qpm'))qTo(v._an)}).observe(v)}
/* الآيفون يسد التطبيق بالخلفية: نحفظ الصفحة لحظة الطلوع حتى نفتح عليها */
const qLeave=()=>{if(R&&R.quran&&$('#qview .qa')&&S.qOpen){try{qSavePos()}catch(e){}S.qOpen.at=Date.now();saveNow()}};
addEventListener('pagehide',qLeave);document.addEventListener('visibilitychange',()=>{if(document.hidden)qLeave();else [80,500].forEach(t=>setTimeout(()=>{const b=$('#qbook');if(b&&!b._u&&Date.now()-qTouchT>1500)qBookBack()},t))});
/* موضع القراءة لكل سورة + آخر موضع للمتابعة */
let qPosReady=false;
function qSetPos(ch,ay){if(!ch||!ay)return;S.quran.pos=S.quran.pos||{};S.quran.pos[ch]=ay;S.quran.last={ch,ay};save()}
let qExp=null;
function qSavePos(){const v=$('#qview');if(!v||!qPosReady||!v.clientWidth||!v.querySelector('.qp'))return;
 if(v.classList.contains('qpm')){const pg=qBookCur();if(!pg)return;if(qExp&&qExp.ch===S.quran.ch&&pg.querySelector(`.qa[data-qa="${qExp.ay}"]`))return;const inn=pg.querySelector('.qpgin'),ir=inn.getBoundingClientRect();let best=null;for(const el of pg.querySelectorAll('.qa')){if(el.getBoundingClientRect().bottom>ir.top+10){best=el;break}}if(best){const n=+best.dataset.qa;if(n>1||pg.previousElementSibling)qSetPos(S.quran.ch,n)}return}
 const vr=v.getBoundingClientRect();
 if(qExp&&qExp.ch===S.quran.ch){const e=v.querySelector(`.qa[data-qa="${qExp.ay}"]`);if(e){const r=e.getBoundingClientRect();if(r.bottom>vr.top+80&&r.top<vr.bottom)return}}
 const mid=vr.top+vr.height*0.45;let best=null;for(const el of v.querySelectorAll('.qa')){const r=el.getBoundingClientRect();if(r.bottom>=mid){best=el;break}}if(best){const n=+best.dataset.qa;if(n>1||v.scrollTop>200)qSetPos(S.quran.ch,n)}}
async function quranAyah(n,key){
 document.querySelectorAll('.qa.on').forEach(x=>x.classList.remove('on'));const el=document.querySelector(`.qa[data-qa="${n}"]`);if(el)el.classList.add('on');S.quran.ay=n;qSetPos(S.quran.ch,n);qExp={ch:S.quran.ch,ay:n};save();
 const ts=QTAFS;if(!QTAFS.some(t=>t.id===S.quran.tid))S.quran.tid='mizan';
 const txt=el?el.textContent:'';
 $('#rmt').textContent='الآية '+qd(n)+' — سورة '+((QS[S.quran.ch-1]||{}).name_arabic||'');
 const m=$('#rmodal');m.classList.add('on');$('#rmta').style.display='none';
 let box=$('#qtaf');if(!box){box=document.createElement('div');box.id='qtaf';$('#rmta').after(box)}
 box.innerHTML=`<button class="btn full qfrom" data-qfrom="${n}"><i class="ph-fill ph-play-circle"></i> تشغيل التلاوة من هذه الآية</button><div class="qxrow"><button class="qx" data-qt="e3rab" data-qk="${key}"><i class="ph-duotone ph-text-aa"></i>إعراب الآية</button></div><p class="qay">${esc(txt)}</p><div class="chips qtchips" style="padding-top:0">${ts.map(t=>`<button class="chip ${t.id===S.quran.tid?'on':''}" data-qt="${t.id}" data-qk="${key}"><i class="ph${t.id===S.quran.tid?'-fill':''} ph-${t.ic}"></i>${esc(t.n)}</button>`).join('')}</div><div class="qtafx" id="qtafx"><span class="spin">◌</span></div>`;
 rmCb=null;$('[data-act=rmsave]').style.display='none';
 loadTafsir(key);
}
/* التفاسير: الميزان وروائي أهل البيت (نور الثقلين) نصاً حسب الآية؛ الأمثل والنور ككتب كاملة لعدم وجود مصدر مفتوح حسب الآية */
const QTAFS=[{id:'mizan',n:'الميزان',full:'الميزان في تفسير القرآن',a:'العلامة الطباطبائي',b:'almizan',ic:'scales',site:'holyquran.net'},{id:'amthal',n:'الأمثل',full:'الأمثل في تفسير كتاب الله المنزل',a:'الشيخ ناصر مكارم الشيرازي',ic:'book-open-text',q:'تفسير الأمثل',api:(s,a)=>`/api/amthal?s=${s}&a=${a}`,b:'amthal',site:'books.rafed.net'},{id:'nour',n:'تفسير النور',full:'تفسير النور',a:'الشيخ محسن قرائتي',ic:'sun',q:'تفسير النور قرائتي'},{id:'thaq',n:'روائي أهل البيت (ع)',full:'تفسير نور الثقلين (روايات أهل البيت ع)',a:'الشيخ عبد علي الحويزي',b:'noor',ic:'scroll',site:'holyquran.net'},{id:'majma',n:'مجمع البيان',full:'مجمع البيان في تفسير القرآن',a:'الشيخ الطبرسي',b:'majma',ic:'books',site:'holyquran.net'},{id:'taqreeb',n:'تقريب القرآن',full:'تقريب القرآن إلى الأذهان',a:'السيد محمد الحسيني الشيرازي',b:'taqreeb',ic:'lightbulb',site:'holyquran.net'},{id:'shubbar',n:'تفسير شبّر',full:'تفسير القرآن الكريم (شبّر)',a:'السيد عبد الله شبّر',b:'shubbar',ic:'feather',site:'holyquran.net'},{id:'tebyan',n:'التبيان',full:'التبيان في تفسير القرآن',a:'الشيخ الطوسي',b:'tebyan',ic:'book-bookmark',site:'holyquran.net'},{id:'e3rab',n:'إعراب الآية',full:'الجدول في إعراب القرآن الكريم',a:'محمود صافي',ic:'text-aa',b:'e3rab',api:(s,a)=>`/api/e3rab?s=${s}&a=${a}`,site:'quranpedia.net (الموسوعة القرآنية)'}];
/* تنظيف بقايا ميزة استيراد تفسير النور الملغاة */
setTimeout(()=>{try{const nv=JSON.parse(localStorage.getItem('nourVols')||'[]');if(nv.length){nv.forEach(v=>IDB.del('nour:vol:'+v).catch(()=>{}));localStorage.removeItem('nourVols')}}catch(e){}},3000);
/* ===== قارئ التفسير: السورة كاملة من نفس تفاسير قسم القرآن، مقطع ورا مقطع =====
 المصدر يرجّع تفسير المقطع (مثلاً الآيات ١–٨)، فنعرضه مرة وحدة ونكمل من الآية اللي بعده */
const SNM=QSV.map(x=>x.replace(/[ً-ْٰـ]/g,'').replace('المسد','المسد'));
let TF=null,tfMemo=new Map(),tfIO=null;
const tfT=()=>{S.quran=S.quran||{ch:0,ay:0,rid:8,tid:0};return QTAFS.find(t=>t.id===S.quran.tid)||QTAFS[0]};
function tfFind(x){x=AN(x).replace(/^(تفسير )?(سوره )?/,'').trim();if(!x)return [];const n=/^\d+$/.test(x)?+x:0;if(n)return n<=114?[n]:[];const f=y=>y.replace(/^ال/,'');const L=SNM.map((s,i)=>[AN(s),i+1]);const a=L.filter(([s])=>s===x||f(s)===f(x)),b=L.filter(([s])=>s.startsWith(x)||f(s).startsWith(f(x))),c=L.filter(([s])=>s.includes(x));return [...new Set([...a,...b,...c].map(z=>z[1]))]}
function tfEl(){let e=$('#tfv');if(!e){e=document.createElement('section');e.id='tfv';e.setAttribute('role','dialog');e.setAttribute('aria-label','قارئ التفسير');document.querySelector('.app').appendChild(e)}return e}
function tfClose(){const e=$('#tfv');if(!e)return;tfSave();if(tfIO){tfIO.disconnect();tfIO=null}if(TF)TF.dead=1;TF=null;e.classList.remove('on');setTimeout(()=>{if(!TF&&!e.classList.contains('on'))e.innerHTML=''},300);if(TL_cur&&TL_cur.k==='tafsir')sxDraw()}
const tfBar=(t,sub,acts)=>`<header class="tfh"><button data-tfx="1" aria-label="رجوع"><i class="ph-bold ph-arrow-right"></i></button><div><b>${t}</b><small>${sub}</small></div>${acts}</header>`;
/* فهرس السور الـ١١٤ */
const tfRows=L=>L.map(n=>{const p=((S.tafp||{}).pos||{})[n];return `<button class="tfr" data-tfs="${n}"><em>${ar(n)}</em><span><b>${SNM[n-1]}</b><small>${ar(AYN[n-1])} آية${p>1?` · وصلت للآية ${ar(p)}`:''}</small></span><i class="ph-bold ph-caret-left"></i></button>`}).join('')||'<p class="tfm">ماكو سورة بهذا الاسم.</p>';
const tfAll=[...Array(114)].map((_,i)=>i+1);
function tfIndex(){if(TF)TF.dead=1;TF={ix:1};const e=tfEl();e.innerHTML=tfBar('التفسير سورة سورة',esc(tfT().full),'<span class="tfsp"></span>')+`<div class="tfq"><i class="ph-bold ph-magnifying-glass"></i><input id="tfq" type="search" placeholder="اسم السورة أو رقمها" enterkeyhint="search" autocomplete="off" aria-label="ابحث عن سورة"></div><div class="tfb" id="tfb"><div class="tfl" id="tfl">${tfRows(tfAll)}</div></div>`;requestAnimationFrame(()=>e.classList.add('on'))}
function tfOpen(s,a){s=Math.max(1,Math.min(114,+s||1));a=Math.max(1,Math.min(AYN[s-1],+a||((S.tafp||{}).pos||{})[s]||1));if(TF)TF.dead=1;const t=tfT(),me=TF={s,t,next:a,busy:0,skip:[]};const e=tfEl();
 e.innerHTML=tfBar('سُورَةُ '+QSV[s-1],esc(t.full),`<button data-tfz="-1" aria-label="تصغير الخط">أ<sup>−</sup></button><button data-tfz="1" aria-label="تكبير الخط">أ<sup>+</sup></button><button data-tfi="1" aria-label="كل السور"><i class="ph-bold ph-list-bullets"></i></button>`)
 +`<div class="tfc" role="group" aria-label="التفاسير">${QTAFS.map(x=>`<button class="${x.id===t.id?'on':''}" data-tft="${x.id}" aria-pressed="${x.id===t.id}"><i class="ph-duotone ph-${x.ic}"></i>${esc(x.n)}</button>`).join('')}</div>
 <div class="tfj"><label><span>الآية</span><select id="tfa" aria-label="اذهب إلى آية">${[...Array(AYN[s-1])].map((_,i)=>`<option value="${i+1}"${i+1===a?' selected':''}>${ar(i+1)}</option>`).join('')}</select></label><small>من ${ar(AYN[s-1])}</small>${t.b?`<button data-qtsave="${t.id}" data-qk="${s}:1">${(JSON.parse(localStorage.getItem('qtSaved')||'{}'))[`${t.id}:${s}`]?'<i class="ph-fill ph-check-circle"></i> محفوظ بالجهاز':'<i class="ph-bold ph-download-simple"></i> احفظ السورة'}</button>`:''}</div>
 <div class="tfb" id="tfb" style="--tfs:${S.set.tfs||18}px">${a>1&&t.b?`<button class="tfpr" data-tfs="${s}" data-tfa1="1"><i class="ph-bold ph-caret-up"></i> من بداية السورة</button>`:''}<div id="tfg"></div><div id="tfe"></div></div>`;
 requestAnimationFrame(()=>{e.classList.add('on');const c=e.querySelector('.tfc .on');if(c)c.parentElement.scrollLeft=c.offsetLeft-c.parentElement.clientWidth/2+c.offsetWidth/2});
 if(!QS)qget('/chapters?language=ar','q:ch').then(j=>{QS=QS||j.chapters}).catch(()=>{});
 if(!t.b){$('#tfg').innerHTML=`<div class="tfm"><p>«${esc(t.full)}» ما متوفر نصه آية آية من مصدر مفتوح. تگدر تبحث عن الكتاب كامل، أو تختار تفسير ثاني من فوق.</p><button class="btn" data-tfbook="${esc(t.q||t.full)}">ابحث عن الكتاب</button></div>`;return}
 const b=$('#tfb');if(tfIO)tfIO.disconnect();tfIO=new IntersectionObserver(x=>{if(x.some(z=>z.isIntersecting))tfMore(me)},{root:b,rootMargin:'900px 0px'});tfIO.observe($('#tfe'));
 let tt=0;b.addEventListener('scroll',()=>{if(tt)return;tt=setTimeout(()=>{tt=0;if(TF===me)tfSave()},350)},{passive:true});
 S.tafp=S.tafp||{pos:{}};S.tafp.last={s,a};save()}
function tfSave(){if(!TF||!TF.s)return;const b=$('#tfb');if(!b)return;const y=b.getBoundingClientRect().top+90;let c=null;for(const x of b.querySelectorAll('.tfs')){if(x.getBoundingClientRect().top<=y)c=x;else break}if(!c)return;const a=+c.dataset.f;S.tafp=S.tafp||{pos:{}};S.tafp.pos=S.tafp.pos||{};S.tafp.pos[TF.s]=a;S.tafp.last={s:TF.s,a};const se=$('#tfa');if(se&&document.activeElement!==se)se.value=a;save()}
async function tfGet(t,s,a){const ck=`sht2:${t.b}:${s}:${a}`;let p=tfMemo.get(ck);if(!p){p=(async()=>{let j=await IDB.get(ck).catch(()=>null);if(!j){j=await getJSON(t.api?t.api(s,a):`/api/shtaf?b=${t.b}&s=${s}&a=${a}`,40000);if(j&&j.ok)IDB.set(ck,j).catch(()=>{})}return j})();tfMemo.set(ck,p);p.catch(()=>tfMemo.delete(ck));if(tfMemo.size>60)tfMemo.delete(tfMemo.keys().next().value)}return p}
function tfRange(j,a,n){const N=(String(j&&j.range||'').replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).match(/\d+/g)||[]).map(Number);const f=N[0],l=N.length>1?N[1]:N[0];return f&&l>=f&&f<=a&&a<=l&&l<=n?[f,l]:[a,a]}
const tfHead=/^(قوله تعالى|بيان|بحث روائي|بحث فلسفي|بحث علمي|بحث أخلاقي|بحث قرآني|كلام في|في تفسير|التّفسير|التفسير|سبب النّزول|سبب النزول|الآية|الآيات|الآيتان|بحوث|ملاحظات|القراءة|الحجة|اللغة|الإعراب|النزول|المعنى|النظم|القصة|فضلها|ملاحظة)/;
async function tfMore(me){if(me.dead||me.busy||me.next>AYN[me.s-1])return;me.busy=1;const n=AYN[me.s-1],t=me.t,e=$('#tfe'),g=$('#tfg');e.innerHTML='<div class="tfm"><span class="spin">◌</span> يجيب التفسير…</div>';
 try{if(!me.ay){me.ay=await qget(`/quran/verses/uthmani?chapter_number=${me.s}`,'q:v:'+me.s).then(j=>(j.verses||[]).map(v=>v.text_uthmani)).catch(()=>[])}
  /* نور الثقلين والإعراب آية آية: نحضّر كم آية سوا حتى ما ينتظر */
  if(t.id==='thaq'||t.id==='e3rab')for(let k=1;k<5&&me.next+k<=n;k++)tfGet(t,me.s,me.next+k).catch(()=>{});
  const a=me.next,j=await tfGet(t,me.s,a);if(me.dead||TF!==me)return;
  if(!j||!j.ok){me.skip.push(a);me.next=a+1}else{const [f,l]=tfRange(j,a,n);const sg=j.paras.join('|').slice(0,1500),pv=g.lastElementChild;
   /* المصدر يعيد نفس النص لآيتين متتاليتين أحياناً: نوسّع العنوان بدل ما نكرر الكلام */
   if(sg===me.sg&&!me.skip.length&&pv&&pv.classList.contains('tfs')){pv.dataset.l=l;pv.querySelector('h3').textContent=`الآيات ${ar(+pv.dataset.f)} – ${ar(l)}`;const q0=pv.querySelector('.tfay');if(q0)q0.innerHTML+=' '+me.ay.slice(f-1,l).map((x,i)=>`${esc(x)} <i>﴿${ary(f+i)}﴾</i>`).join(' ');me.next=l+1}else{me.sg=sg;tfGap(me,g);const ay=me.ay.slice(f-1,l).map((x,i)=>`${esc(x)} <i>﴿${ary(f+i)}﴾</i>`).join(' ');
   const sec=document.createElement('section');sec.className='tfs';sec.dataset.f=f;sec.dataset.l=l;
   sec.innerHTML=`<h3>${f===l?'الآية '+ar(f):`الآيات ${ar(f)} – ${ar(l)}`}</h3>${ay?`<details${l-f<4?' open':''}><summary>${f===l?'نص الآية':'نص الآيات'}<i class="ph-bold ph-caret-down"></i></summary><p class="tfay">${ay}</p></details>`:''}<div class="qtb${t.id==='e3rab'?' e3':''}">${t.id==='e3rab'?e3Fmt(j.paras):j.paras.map(p=>(tfHead.test(p)||/:$/.test(p))&&p.length<80?`<h5>${esc(p)}</h5>`:`<p>${esc(p)}</p>`).join('')}</div><a class="tfsrc" href="${esc(j.src||'#')}" target="_blank" rel="noopener">المصدر: ${esc(t.site)}</a>`;
   g.appendChild(sec);me.next=l+1}}
  e.innerHTML='';me.busy=0;
  if(me.next>n){tfGap(me,g);const nx=me.s<114?me.s+1:0;e.innerHTML=`<div class="tfend"><b>انتهى تفسير سورة ${SNM[me.s-1]}</b>${nx?`<button class="btn" data-tfs="${nx}" data-tfa1="1">سورة ${SNM[nx-1]}<i class="ph-bold ph-caret-left"></i></button>`:''}</div>`;return}
  /* نكمل إذا بعدنا قريبين من النهاية */
  const b=$('#tfb');if(b&&e.getBoundingClientRect().top<b.getBoundingClientRect().bottom+900)setTimeout(()=>tfMore(me),t.id==='thaq'?20:60);
 }catch(x){me.busy=0;if(!me.dead&&TF===me){if(tfIO)tfIO.unobserve(e);e.innerHTML='<div class="tfm"><p>تعذّر تحميل التفسير. تأكد من النت وحاول مرة ثانية.</p><button class="btn" data-tfretry="1">إعادة المحاولة</button></div>'}}}
function tfGap(me,g){if(!me.skip.length)return;const f=me.skip[0],l=me.skip[me.skip.length-1];me.skip=[];const p=document.createElement('p');p.className='tfgap';p.textContent=(f===l?`الآية ${ar(f)}`:`الآيات ${ar(f)} – ${ar(l)}`)+(me.t.id==='thaq'?': ما وردت بيها روايات بهذا التفسير.':': ما إلها نص بهذا التفسير.');g.appendChild(p)}
document.addEventListener('click',e=>{const t=e.target.closest('[data-tfx],[data-tfi],[data-tfs],[data-tft],[data-tfz],[data-tfretry],[data-tfbook]');if(!t)return;const d=t.dataset;buzz();
 if(d.tfx){tfClose();return}if(d.tfi){tfSave();tfIndex();return}
 if(d.tfs){tfSave();tfOpen(d.tfs,d.tfa1?1:0);return}
 if(d.tft){tfSave();tfT();S.quran.tid=d.tft;save();if(TF&&TF.s)tfOpen(TF.s,S.tafp&&S.tafp.last&&S.tafp.last.s===TF.s?S.tafp.last.a:1);else sxDraw();return}
 if(d.tfz){S.set.tfs=Math.max(15,Math.min(28,(S.set.tfs||18)+ +d.tfz));save();$('#tfb').style.setProperty('--tfs',S.set.tfs+'px');return}
 if(d.tfretry){const m=TF;$('#tfe').innerHTML='';if(tfIO)tfIO.observe($('#tfe'));else tfMore(m);return}
 if(d.tfbook){tfClose();q=d.tfbook;curTitle='';curSec=null;tab='explore';render();searchAll(q)}});
document.addEventListener('change',e=>{if(e.target.id==='tfa'&&TF)tfOpen(TF.s,+e.target.value)});
document.addEventListener('input',e=>{const v=e.target.value;if(e.target.id==='tfq')$('#tfl').innerHTML=v.trim()?tfRows(tfFind(v)):tfRows(tfAll);else if(e.target.id==='sxsq'){const L=tfFind(v).slice(0,8),b=$('#sxsl');if(b)b.innerHTML=tfPills(v.trim()?L:null)}});
const tfPills=L=>L&&!L.length?'<p class="sxnote">ماكو سورة بهذا الاسم.</p>':(L||[1,2,12,18,19,36,55,56,67,76,93,112]).map(n=>`<button data-tfs="${n}">${SNM[n-1]}</button>`).join('');
let qtSaving=false;
async function saveTafSurah(tid,key){if(qtSaving)return;const t=QTAFS.find(z=>z.id===tid);if(!t||!(t.b||t.api))return;const s=+key.split(':')[0],c=((QS||[])[s-1]||{name_arabic:SNM[s-1]}),n=c.verses_count||AYN[s-1];if(!n)return;qtSaving=true;let done=0,fail=0,ok=0;const btn=()=>document.querySelector('[data-qtsave]');
 const one=async a=>{const k=`${s}:${a}`,ck=`sht2:${t.b}:${k}`;try{let j=await IDB.get(ck).catch(()=>null);if(!j){j=await getJSON(t.api?t.api(s,a):`/api/shtaf?b=${t.b}&s=${s}&a=${a}`,40000);if(j&&j.ok)await IDB.set(ck,j)}if(j&&j.ok)ok++}catch(e){fail++}done++;const b=btn();if(b)b.innerHTML=`<span class="spin">◌</span> جارٍ الحفظ ${ar(done)} / ${ar(n)}`};
 const q=[...Array(n)].map((_,i)=>i+1);await Promise.all([0,1,2].map(async()=>{while(q.length)await one(q.shift())}));
 qtSaving=false;const sv=JSON.parse(localStorage.getItem('qtSaved')||'{}');sv[`${t.id}:${s}`]=1;localStorage.setItem('qtSaved',JSON.stringify(sv));
 const b=btn();if(b)b.innerHTML=`<i class="ph-fill ph-check-circle"></i> محفوظ بالجهاز`;toast(fail?`حُفظ تفسير ${ar(ok)} آية، وتعذّر ${ar(fail)}`:`حُفظ تفسير سورة ${c.name_arabic||''} — يشتغل بدون نت`)}
/* نور الثقلين يذكر روايات لبعض الآيات فقط: ندوّر أقرب آيات قبلها وبعدها بيها روايات ونعرضها كأزرار */
async function qtNear(t,su,a,key){const n=(QS[su-1]||{}).verses_count||286;const cand=[];for(let d=1;d<=6;d++){if(a-d>=1)cand.push(a-d);if(a+d<=n)cand.push(a+d)}
 const found=[];const one=async v=>{const k=`${su}:${v}`,ck=`sht2:${t.b}:${k}`;try{let j=await IDB.get(ck).catch(()=>null);if(!j){j=await getJSON(`/api/shtaf?b=${t.b}&s=${su}&a=${v}`,30000);if(j&&j.ok)IDB.set(ck,j).catch(()=>{})}if(j&&j.ok)found.push(v)}catch(e){}};
 const q=[...cand];await Promise.all([0,1,2,3].map(async()=>{while(q.length)await one(q.shift())}));
 const box=document.querySelector('#qtafx .qtnear');if(!box||S.quran.tid!==t.id)return;found.sort((x,y)=>Math.abs(x-a)-Math.abs(y-a)||x-y);const top=found.slice(0,4).sort((x,y)=>x-y);
 box.innerHTML=top.length?`<small>آيات قريبة بيها روايات:</small><div class="qtnb">${top.map(v=>`<button data-qt="thaq" data-qk="${su}:${v}"><i class="ph-bold ph-scroll"></i> الآية ${ar(v)}</button>`).join('')}</div>`:''}
/* الإعراب مرتّب كلمة كلمة: كل «(كلمة)» تبدأ سطر بإعرابها، والجمل والصرف بأقسام واضحة */
const E3REF=/(?:^|\s)(?:بـ|ب|به|بها|على|هو|هي|تقديره|أي|لـ|ل|من|عن|في|إلى|مثل|كـ|بين|مع|عليه|عليها|نحو|وهو|وهي|خبره|خبرها|اسمه|اسمها|بمعنى|كقوله|لفظ|الفعل|الحرف|الاسم|والمصدر|المؤوّل|المؤول)\s*$/;
function e3Items(p){const out=[];const re=/\(([^()]{1,40})\)/g;let m,last=0,cur=null;const heads=[];
 while((m=re.exec(p))){const before=p.slice(Math.max(0,m.index-14),m.index);const lead=p.slice(0,m.index).trim();
  const isHead=!lead||/[.،:؛]\s*$/.test(before)||/(^|\s)و$/.test(before)||(!E3REF.test(before)&&!/[«"]\s*$/.test(before));if(isHead)heads.push([m.index,m[1],re.lastIndex])}
 if(!heads.length||heads[0][0]>2)return null;
 heads.forEach(([i,w,e],k)=>{const end=k+1<heads.length?heads[k+1][0]:p.length;let d=p.slice(e,end).trim().replace(/^[،,]\s*/,'').replace(/\s*و$/,'');out.push([w,d])});return out}
function e3Fmt(P){let h='',sec='';P.forEach((p,n)=>{p=String(p).trim();if(!p)return;
 const hd=p.match(/^(الإعراب|الصرف|البلاغة|الفوائد|روائع البيان|الإعراب المفصل)\s*:?$/);if(hd){sec=hd[1];h+=`<h5 class="e3h"><i class="ph-duotone ph-${sec==='الإعراب'?'list-numbers':sec==='الصرف'?'puzzle-piece':'sparkle'}"></i>${esc(sec)}</h5>`;return}
 if(!sec){h+=`<p class="e3ay">${esc(p)}</p>`;return}
 if(/^جملة|^وجملة|^والجملة/.test(p)){p.split(/(?=(?:^|\s)و?جملة\s*:?)/).map(x=>x.trim()).filter(Boolean).forEach(x=>{h+=`<p class="e3j"><i class="ph-bold ph-brackets-curly"></i>${esc(x)}</p>`});return}
 const it=e3Items(p);if(!it){h+=`<p>${esc(p)}</p>`;return}
 h+=it.map(([w,d])=>{const j=d.search(/\s(?:و?جملة\s*:?)/);const dd=(j>0?d.slice(0,j):d).replace(/[،,\s]+$/,''),jj=j>0?d.slice(j).trim():'';return `<div class="e3i"><b>${esc(w)}</b><span>${esc(dd)}</span></div>${jj?jj.split(/\s(?=و?جملة)/).map(x=>`<p class="e3j"><i class="ph-bold ph-brackets-curly"></i>${esc(x.trim())}</p>`).join(''):''}`}).join('')});return h}
async function loadTafsir(key){const x=$('#qtafx');if(!x)return;const t=QTAFS.find(z=>z.id===S.quran.tid)||QTAFS[0];
 document.querySelectorAll('[data-qt]').forEach(c=>{const on=c.dataset.qt===t.id;c.classList.toggle('on',on);const i=c.querySelector('i');if(i)i.className=(on?'ph-fill ph-':'ph ph-')+(QTAFS.find(z=>z.id===c.dataset.qt)||{}).ic});
 const head=`<div class="qth"><b>${esc(t.full)}</b><small>${esc(t.a)}</small></div>`;
 if(!t.b){x.innerHTML=`${head}<div class="qtna"><i class="ph-duotone ph-books"></i><p>نص «${esc(t.n)}» غير متوفر حسب الآية من مصدر مفتوح يسمح بعرضه هنا. تگدر تفتح الكتاب كاملاً وتقرأ تفسير السورة منه.</p><button class="btn" data-qbook="${esc(t.q||t.full)}"><i class="ph-bold ph-magnifying-glass"></i> ابحث عن الكتاب كاملاً</button></div>`;return}
 x.innerHTML=head+'<span class="spin">◌</span>';const [s,a]=key.split(':'),ck=`sht2:${t.b}:${key}`;
 try{let j=await IDB.get(ck).catch(()=>null);if(!j){j=await getJSON(t.api?t.api(s,a):`/api/shtaf?b=${t.b}&s=${s}&a=${a}`,40000);if(j&&j.ok)IDB.set(ck,j).catch(()=>{})}
  if(!$('#qtafx')||S.quran.tid!==t.id)return;
  if(!j||!j.ok){x.innerHTML=head+(t.id==='thaq'?'<p class="qtmsg">ما وردت روايات لهذه الآية في تفسير نور الثقلين.</p><div class="qtnear"></div>':'<p class="qtmsg">لا يوجد تفسير لهذه الآية في هذا الكتاب.</p>');if(t.id==='thaq')qtNear(t,+s,+a,key);return}
  x.innerHTML=`${head}${j.range?`<div class="qtr"><i class="ph-bold ph-bookmark-simple"></i>${esc(j.range)}</div>`:''}<div class="qtb${t.id==='e3rab'?' e3':''}">${t.id==='e3rab'?e3Fmt(j.paras):j.paras.map(p=>(/^(قوله تعالى|بيان|بحث روائي|بحث فلسفي|بحث علمي|بحث أخلاقي|بحث قرآني|كلام في|في تفسير|التّفسير|التفسير|الآية|الآيات|الآيتان|بحوث|ملاحظات)/.test(p)||/:$/.test(p))&&p.length<80?`<h5>${esc(p)}</h5>`:`<p>${esc(p)}</p>`).join('')}</div><div class="qtfoot"><a class="qtsrc" href="${esc(j.src)}" target="_blank" rel="noopener"><i class="ph-bold ph-arrow-square-out"></i> المصدر: ${esc(t.site)}${j.vol?` · الجزء ${ar(j.vol)} ص ${ar(j.page)}`:''}</a><button class="qtsave" data-qtsave="${t.id}" data-qk="${key}">${(JSON.parse(localStorage.getItem('qtSaved')||'{}'))[`${t.id}:${s}`]?'<i class="ph-fill ph-check-circle"></i> محفوظ بالجهاز':'<i class="ph-bold ph-download-simple"></i> حفظ تفسير السورة بالجهاز'}</button></div>`;
 }catch(e){x.innerHTML=head+'<p class="qtmsg">تعذّر تحميل التفسير — تأكد من الاتصال وحاول مرة ثانية.</p>'}}
const QHIDE=/alafasy|afasy|sudais|sudays|shuraim|shuraym|shatri|shatiri|rifai|rifa'i|ajam[iy]|ghamdi|muaiqly|mu'aiqly|maaiqly|ayyub|ayoub|basfar|budair|hudhaif|huthaif|juhan[iy]|matrood|qahtani|dosar[iy]|dossar[iy]|thubait|jaber|muhaisn|muhaisin|kalbani|qasim|abbad|khayyat|العفاسي|السديس|الشريم|الشاطري|الرفاعي|العجمي|الغامدي|المعيقلي|أيوب|بصفر|البدير|الحذيفي|الجهني|المطرود|القحطاني|الدوسري|الثبيتي|المحيسني|الكلباني|عباد/i;
/* قرّاء عراقيون: ملفات سور كاملة (mp3quran.net وأرشيف الإنترنت) — متابعة الآية تقريبية حسب طول الآيات */
const QIRAQ=[{id:'iq1',n:'رعد محمد الكردي',u:'https://cdn.mp3quran.net/audio/raad-kurdi/r1/'},{id:'iq2',n:'مصطفى رعد العزاوي',u:'https://cdn.mp3quran.net/audio/mustafa-azzawi/r1/'},{id:'iq6',n:'عامر الكاظمي',u:'https://archive.org/download/Way2sona_20151221_1450/'},{id:'iq8',n:'ميثم التمار',u:'https://archive.org/download/alfirdnbv54446i67656534323543544563432433_gmail_019_201801/'},{id:'iq10',n:'الحافظ خليل إسماعيل',u:'https://archive.org/download/alfirdwsiy1433_gmail_002NNNNNNNNNNNNNNNN2463574_201711/'},{id:'iq7',n:'عبد الرزاق الدليمي',u:'https://archive.org/download/www.elahmad.com_46/'},{id:'iq4',n:'نعمة الحسان',u:'https://cdn.mp3quran.net/audio/neama-hassan/r1/'},{id:'iq3',n:'شيرزاد عبدالرحمن طاهر',u:'https://cdn.mp3quran.net/audio/shirzad-taher/r1/'},{id:'iq9',n:'عبيدة موفق',u:'https://archive.org/download/Obaida-muafaq/'},{id:'iq5',n:'بيشه وا قادر الكردي',u:'https://cdn.mp3quran.net/audio/peshawa-kurdi/r1/'}];
const isIQ=r=>typeof r==='string'&&r.startsWith('iq');
let QAPPROX=false;
/* توقيتات تقريبية للآيات: توزيع مدة الملف على الآيات حسب عدد حروفها بعد مقدمة قصيرة */
function qBuildApprox(){const au=$('#qaudio'),v=$('#qview');if(!au||!v||!isFinite(au.duration)||!au.duration)return false;const els=[...v.querySelectorAll('.qp .qa')];if(!els.length||+els[0].dataset.k.split(':')[0]!==qPC())return false;
 {const c=qSyncGet(S.quran.rid,S.quran.ch);if(c&&c.length===els.length+1&&qSyncApply(c,els))return true}
 const ch=S.quran.ch,dur=au.duration*1000,intro=ch===9?1500:Math.min(9000,dur*0.045),lens=els.map(e=>Math.max(4,(e.textContent||'').replace(/[ً-ٰٟۖ-ۭ\s﴿﴾٠-٩]/g,'').length+6)),tot=lens.reduce((a,b)=>a+b,0);
 let t=intro;QTS=els.map((e,i)=>{const f=t;t+=(dur-intro)*lens[i]/tot;return {k:e.dataset.k,f,t}});return true}
async function quranReciters(){try{return ((await qget('/resources/recitations?language=ar','q:recs')).recitations||[]).filter(r=>!QHIDE.test((r.reciter_name||'')+' '+(r.translated_name&&r.translated_name.name||'')))}catch(e){return []}}
/* ===== تأشير دقيق للقرّاء العراقيين =====
 ما عدنا توقيتات جاهزة لهالقرّاء، فنحلّل صوت السورة نفسه: نقيس علو الصوت كل ٢٠ ملّي ثانية، نلقى الوقفات (السكتات)،
 وبعدين نختار أنسب وقفة لنهاية كل آية بالبرمجة الديناميكية: مدة كل آية لازم تناسب طولها بالحروف، والوقفات الأطول أرجح.
 النتيجة تنحفظ بالجهاز، فالتحليل يصير مرة وحدة لكل سورة وقارئ. */
const QSYV=2,qSyncKey=(rid,ch)=>`qts${QSYV}:${rid}:${ch}`;
function qSyncGet(rid,ch){try{return JSON.parse(localStorage.getItem(qSyncKey(rid,ch))||'null')}catch(e){return null}}
const qLetters=t=>(t||'').replace(/[ً-ٰٟۖ-ۭ\s﴿﴾٠-٩0-9]/g,'').length;
function qUnits(els){const U=[];els.forEach(e=>{const ps=(e.textContent||'').split(/[ۖۗۘۚۛ]/).map(qLetters);const P=ps.filter((v,i)=>v>0||i===ps.length-1);P.forEach((L,i)=>U.push({L:L+(i===P.length-1?5:2),last:i===P.length-1}))});return U}
function qSyncApply(B,els){if(!B||B.length!==els.length+1||+els[0].dataset.k.split(':')[0]!==qPC())return false;QTS=els.map((e,i)=>({k:e.dataset.k,f:i?Math.max(0,B[i]*1000-150):0,t:i+1<els.length?Math.max(0,B[i+1]*1000-150):9e9}));QAPPROX=false;qLastK='';const au=$('#qaudio');if(au&&!au.paused)qFollow(au.currentTime*1000);return true}
/* المحاذاة: الآيات تنقسم لوحدات عند علامات الوقف (ۖ ۗ ۚ ۛ ۘ) لأن القارئ عادة يقف عندها؛ نختار لكل وحدة وقفة أو نوصلها باللي بعدها.
 units=[{L حروف, last آخر وحدة بالآية}] ، الناتج B: بداية كل آية ونهاية الأخيرة */
function qAlign(gaps,S0,E,units,N,ch,Jmax,P){P=P||{};const W=P.W||8,BN=P.BN||.55,SK=P.SK||1,SKT=P.SKT||.3,MID=P.MID??.2,JN=P.JN??2;
 const K=units.length,Ltot=units.reduce((a,u)=>a+u.L,0);
 const C=[{t:S0,g:0}];gaps.forEach(g=>{if(g.e>S0+.4&&g.e<E-.4)C.push({t:g.e,g:g.e-g.s})});const M=C.length;
 const sk=new Float64Array(M+1);for(let i=0;i<M;i++)sk[i+1]=sk[i]+SK*Math.max(0,C[i].g-SKT);
 const bon=g=>g?BN*Math.log(1+g/.25):0,seg=(d,x)=>d<=0?1e9:W*Math.pow(Math.log(d/x),2);
 /* Jmax: محاذاة جزئية لحد الوحدة Jmax */
 const KK=Jmax?Jmax:K;
 const run=r=>{const bas=ch!==1&&ch!==9,IX=bas?[23*r*1.3,50*r*1.3]:[27*r*1.3];
  const intro=d=>{let c=d<.9?0:12;IX.forEach(x=>{if(d>.4)c=Math.min(c,1.5*Math.pow(Math.log(d/x),2))});return c+(d>60?20:0)};
  const d0=new Float64Array(M);for(let i=0;i<M;i++)d0[i]=intro(C[i].t-S0)-bon(C[i].g)+sk[i]-sk[1];
  const dp=[],bq=[],bj=[];const get=(k)=>k<0?d0:dp[k];
  const lastK=Jmax?KK:K-1;
  const cum=new Float64Array(K);{let a=0;for(let k=0;k<K;k++){a+=units[k].L;cum[k]=a}}const t0b=S0+(ch!==1&&ch!==9?6:2);
  const lb=t=>{let a=0,b=M;while(a<b){const m=(a+b)>>1;if(C[m].t<t)a=m+1;else b=m}return a};
  for(let k=0;k<lastK;k++){const ex=t0b+cum[k]*r,band=.3*(ex-S0)+40,iA=Math.max(1,lb(ex-band)),iB=Math.min(M,lb(ex+band));const cur=new Float64Array(M).fill(1e18),BQ=new Int32Array(M).fill(-1),BJ=new Int8Array(M);
   let x=0,pen=0;for(let j=k;j>=Math.max(0,k-4);j--){x+=units[j].L*r;if(j<k&&units[j].last)pen+=JN;const prev=get(j-1),xx=x;let lo=0;
    for(let i=iA;i<iB;i++){const t=C[i].t,mn=t-4*xx,mx=t-.3*xx;while(lo<i&&C[lo].t<mn)lo++;let best=1e18,bp=-1;for(let q=lo;q<i&&C[q].t<=mx;q++){const v=prev[q];if(v>=1e17)continue;const c=v+seg(t-C[q].t,xx)+sk[i]-sk[q+1];if(c<best){best=c;bp=q}}
     if(bp>=0){const c=best+pen-bon(C[i].g)+(units[k].last?0:MID);if(c<cur[i]){cur[i]=c;BQ[i]=bp;BJ[i]=k-j}}}}
   dp.push(cur);bq.push(BQ);bj.push(BJ)}
  /* الوحدة الأخيرة */
  let bc=1e18,bi=-1,bjj=0,endT=E;
  if(Jmax){const D=dp[KK-1];for(let i=0;i<M;i++)if(D[i]<bc){bc=D[i];bi=i}if(bi<0)return null;}
  else{let x=0,pen=0;for(let j=K-1;j>=Math.max(0,K-5);j--){x+=units[j].L*r;if(j<K-1&&units[j].last)pen+=JN;const prev=get(j-1);for(let q=0;q<M;q++){const v=prev[q];if(v>=1e17)continue;const c=v+seg(E-C[q].t,x)+sk[M]-sk[q+1]+pen;if(c<bc){bc=c;bi=q;bjj=K-1-j}}}if(bi<0)return null}
  /* رجوع: نهاية كل وحدة */
  const ue=new Float64Array(Jmax?KK:K);let k,i;
  if(Jmax){k=KK-1;i=bi}else{const j0=K-1-bjj,t0=C[bi].t;let lt=0;for(let j=j0;j<=K-1;j++)lt+=units[j].L;let acc=0;for(let j=j0;j<=K-1;j++){acc+=units[j].L;ue[j]=t0+(E-t0)*acc/lt}k=j0-1;i=bi}
  while(k>=0){const q=bq[k][i],nb=bj[k][i],j0=k-nb,t1=C[i].t,t0=C[q].t;let lt=0;for(let j=j0;j<=k;j++)lt+=units[j].L;let acc=0;for(let j=j0;j<=k;j++){acc+=units[j].L;ue[j]=t0+(t1-t0)*acc/lt}k=j0-1;i=q}
  const st=C[i].t;return {st,ue}};
 let r=(E-S0)/(Ltot+30),res=null;for(let it=0;it<3;it++){const o=run(r);if(!o)break;res=o;const n=o.ue.length,end=o.ue[n-1];let used=0;for(let j=0;j<n;j++)used+=units[j].L;r=Math.max(.02,(end-o.st)/used)}
 if(!res)return null;const B=[res.st];res.ue.forEach((t,j)=>{if(units[j].last)B.push(t)});return B}
function qGaps(env,fs){const n=env.length;if(n<50)return {gaps:[],S0:0,E:n*fs};
 const sm=new Float32Array(n);for(let i=0;i<n;i++){const w=[];for(let k=Math.max(0,i-2);k<=Math.min(n-1,i+2);k++)w.push(env[k]);w.sort((a,b)=>a-b);sm[i]=w[w.length>>1]}
 const st=Array.from(sm).filter(v=>v>-95).sort((a,b)=>a-b);const pc=q=>st[Math.min(st.length-1,Math.floor(st.length*q))]||-60;const lo=pc(.12),hi=pc(.85),thr=lo+.33*(hi-lo);
 let S0=0,E=n;for(let i=0;i<n;i++)if(sm[i]>thr){S0=i;break}for(let i=n-1;i>=0;i--)if(sm[i]>thr){E=i+1;break}
 const gaps=[];let a=-1;for(let i=S0;i<E;i++){if(sm[i]<=thr){if(a<0)a=i}else if(a>=0){if((i-a)*fs>=.24)gaps.push({s:a*fs,e:i*fs});a=-1}}
 return {gaps,S0:S0*fs,E:E*fs}}
let qSyncJob=null;
async function qSync(rid,ch,url,blob){/* التحليل فقط من الملف المنزّل بالجهاز، حتى ما يثقّل التشغيل العادي */if(!blob)return;const key=qSyncKey(rid,ch);if(localStorage.getItem(key))return;if(qSyncJob&&qSyncJob.key===key)return;if(qSyncJob)qSyncJob.stop=1;
 const AC=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!AC)return;const job={key,stop:0};qSyncJob=job;const t0=Date.now();
 const live=()=>!job.stop&&S.quran.ch===ch&&S.quran.rid===rid&&qSyncJob===job&&!!$('#qview');
 const els=()=>[...($('#qview')||document).querySelectorAll('.qp .qa')];
 try{const SR=22050,FS=.02,FN=Math.round(SR*FS),ctx=new AC(1,SR,SR);const dec=b=>new Promise((res,rej)=>{try{const p=ctx.decodeAudioData(b,res,rej);if(p&&p.then)p.then(res,rej)}catch(e){rej(e)}});
  const env=[];let tDec=0;
  const feed=async u8=>{let ab;try{ab=await dec(u8.buffer.slice(u8.byteOffset,u8.byteOffset+u8.byteLength))}catch(e){return}const d=ab.getChannelData(0),d2=ab.numberOfChannels>1?ab.getChannelData(1):null,n=Math.floor(d.length/FN);
   for(let f=0;f<n;f++){let sq=0;const o=f*FN;for(let k=0;k<FN;k++){const v=d2?(d[o+k]+d2[o+k])*.5:d[o+k];sq+=v*v}env.push(10*Math.log10(sq/FN+1e-10))}tDec+=ab.duration;const pad=Math.round((ab.duration-n*FS)/FS);for(let k=0;k<pad;k++)env.push(env[env.length-1]||-100)};
  let reader=null,total=0;
  if(blob){reader=blob.stream?blob.stream().getReader():null;total=blob.size}
  if(!reader){let res=null;try{res=await fetch(url,{mode:'cors'});if(!res.ok)res=null}catch(e){res=null}if(!res)res=await fetch(PROXY+encodeURIComponent(url));if(!res.ok||!res.body)throw new Error('net');total=+res.headers.get('content-length')||0;reader=res.body.getReader()}
  job.cancel=()=>{try{reader.cancel()}catch(e){}};
  const CH=1572864;let parts=[],plen=0,got=0,nfeed=0,lastPart=0;
  const flush=async()=>{if(!plen)return;const u=new Uint8Array(plen);let o=0;parts.forEach(p=>{u.set(p,o);o+=p.length});parts=[];plen=0;await feed(u);nfeed++};
  while(true){if(!live()){job.cancel();return}const {done,value}=await reader.read();if(done)break;parts.push(value);plen+=value.length;got+=value.length;
   if(plen>=CH){await flush();
    /* تأشير جزئي: نضبط الآيات اللي تحللت، والباقي تقريبي لحد ما يكمل التحليل */
    if(nfeed-lastPart>=4){lastPart=nfeed;const E2=els(),au=$('#qaudio');if(E2.length&&au&&isFinite(au.duration)){const g=qGaps(env,FS),U=qUnits(E2),Ltot=U.reduce((a,u)=>a+u.L,0),front=env.length*FS-20,dur=au.duration;
     let cum=0,J=0,na=0;const rr=(dur-g.S0)/(Ltot+30);for(let k=0;k<U.length;k++){cum+=U[k].L;if(g.S0+cum*rr<front){if(U[k].last){J=k+1;na++}}else break}
     if(na>=3&&na<E2.length){const B=qAlign(g.gaps,g.S0,front,U,E2.length,ch,J);if(B&&B.length===na+1&&live()){const lens=E2.map(e=>qLetters(e.textContent)+5),rest=lens.slice(na),rt=rest.reduce((a,b)=>a+b,0),Bf=B.slice();let t=B[na];rest.forEach(l=>{t+=(dur-B[na])*l/rt;Bf.push(t)});Bf[E2.length]=dur;qSyncApply(Bf,E2)}}}}}
   await new Promise(r=>setTimeout(r,0))}
  await flush();if(!live())return;
  const E2=els();if(!E2.length)return;const au=$('#qaudio');const sc=au&&isFinite(au.duration)&&tDec&&Math.abs(au.duration/tDec-1)<.04?au.duration/tDec:1;
  const g=qGaps(env,FS);g.gaps.forEach(x=>{x.s*=sc;x.e*=sc});const B=qAlign(g.gaps,g.S0*sc,g.E*sc,qUnits(E2),E2.length,ch);if(!B||B.length!==E2.length+1)return;
  const Br=B.map(v=>Math.round(v*100)/100);try{localStorage.setItem(key,JSON.stringify(Br))}catch(e){}qSyncApply(Br,E2);
  if(Date.now()-t0>2500)toast('انضبط تأشير الآيات على صوت القارئ ✓')}
 catch(e){}finally{if(qSyncJob===job)qSyncJob=null}}
/* كل كلمة بالآية بعنصر خاص حتى نأشرها ويه الصوت؛ علامات الوقف تلتصق بالكلمة اللي قبلها وما تنحسب كلمة */
function qWordSpans(t){const out=[];let n=0;(t||'').split(/\s+/).filter(Boolean).forEach(w=>{if(/^[\u06D6-\u06ED\u0670]+$/.test(w)&&out.length){out[out.length-1]=out[out.length-1].replace('</span>',' '+esc(w)+'</span>');return}n++;out.push(`<span class="qw" data-w="${n}">${esc(w)}</span>`)});return out.join(' ')}
/* أجزاء الكلمات من quran.com: [رقم الكلمة، بداية، نهاية] (أو أربع عناصر)، نحوّلها لوقت مطلق بالملف */
function qSegs(sg,base,f0){if(!Array.isArray(sg)||!sg.length)return null;const L=sg.filter(a=>Array.isArray(a)&&a.length>=3).map(a=>({w:+a[a.length-3],s:+a[a.length-2],e:+a[a.length-1]})).filter(x=>x.w>0&&isFinite(x.s));if(!L.length)return null;
 if(base!=null&&f0!=null&&L[0].s<f0-1500)L.forEach(x=>{x.s+=f0;x.e+=f0});return L}
/* بعض القرّاء ما عندهم توقيت كلمات بملف السورة الكامل، بس عندهم بملفات الآيات المنفصلة:
 نجيبها ونطابقها على وقت كل آية بملف السورة (من بداية أول كلمة لنهاية آخر كلمة) */
async function qFillSegs(rid,ch){try{const j=await qget(`/recitations/${rid}/by_chapter/${ch}?per_page=300&fields=segments`,`q:vb2:${rid}:${ch}`);if(S.quran.ch!==ch||S.quran.rid!==rid||!QTS||!QTS._map)return;
 const by={};QTS.forEach(t=>by[t.k]=t);(j.audio_files||[]).forEach(x=>{if(QTS._map[x.verse_key])return;const t=by[x.verse_key],sg=qSegs(x.segments);if(!t||!sg||!sg.length)return;
  const s0=sg[0].s,e1=Math.max(...sg.map(o=>o.e||o.s)),span=Math.max(1,e1-s0),D=Math.max(1,t.t-t.f),k=D*.95/span;QTS._map[x.verse_key]=sg.map(o=>({w:o.w,s:t.f+(o.s-s0)*k,e:t.f+((o.e||o.s)-s0)*k}))})}catch(e){}}
/* نكمّل الكلمات اللي ما إلها توقيت (القارئ يوصلها بالكلمة اللي قبلها) ونرتّب التوقيتات، حتى التأشير يمشي كلمة كلمة بدون قفز */
function qFullSegs(segs,v,k){const n=v.querySelectorAll(`.qa[data-k="${k}"] .qw`).length;if(segs._f&&segs._n===n)return segs._f;
 const by=new Map();segs.forEach(x=>{if(x.w>=1&&(!n||x.w<=n)&&!by.has(x.w))by.set(x.w,x)});const N=n||Math.max(0,...by.keys());const out=[];
 let i=1;while(i<=N){const x=by.get(i);if(x){out.push({w:i,s:x.s,e:x.e});i++;continue}
  let j=i;while(j<=N&&!by.has(j))j++;const prev=out[out.length-1],nx=by.get(j);
  const t0=prev?Math.max(prev.s,(prev.e&&prev.e>prev.s?prev.e:prev.s)):(nx?nx.s-150*(j-i):0),t1=nx?nx.s:(prev?(prev.e>prev.s?prev.e:prev.s)+350*(j-i):t0+350*(j-i));
  if(prev&&!(prev.e>prev.s)&&nx){/* ما عندنا نهاية للسابقة: نقسم المسافة بالتساوي ويّاها */const st=(nx.s-prev.s)/(j-i+1);for(let q=i;q<j;q++)out.push({w:q,s:prev.s+st*(q-i+1)})}
  else{const st=Math.max(0,t1-t0)/(j-i);for(let q=i;q<j;q++)out.push({w:q,s:t0+st*(q-i)})}
  i=j}
 for(let q=1;q<out.length;q++)if(out[q].s<out[q-1].s)out[q].s=out[q-1].s;
 segs._f=out;segs._n=n;return out}
let qLastW=null;
function qMarkW(k,ms){const v=$('#qview');if(!v)return;let segs=null;if(QMODE==='v'&&QV&&QV[QVi])segs=QV[QVi].w;else if(QTS&&QTS._map)segs=QTS._map[k];
 if(!segs){if(qLastW){qLastW.classList.remove('qwon');qLastW=null}return}const F=qFullSegs(segs,v,k);let w=null;for(let i=0;i<F.length;i++){if(F[i].s<=ms)w=F[i].w;else break}
 const el=w?v.querySelector(`.qa[data-k="${k}"] .qw[data-w="${w}"]`):null;if(el===qLastW)return;if(qLastW)qLastW.classList.remove('qwon');qLastW=el;if(el)el.classList.add('qwon')}
let QTS=null,qLastK='',qUserScroll=0,QMODE='ch',QV=null,QVi=0,QSTART=0;
function qFollow(ms){const v=$('#qview');if(!v)return;
 if(ms==null||!QTS||!QTS.length){v.querySelectorAll('.qa.qon').forEach(e=>e.classList.remove('qon'));qLastK='';if(qLastW){qLastW.classList.remove('qwon');qLastW=null}return}
 let lo=0,hi=QTS.length-1,hit=null;while(lo<=hi){const m=(lo+hi)>>1;if(ms<QTS[m].f)hi=m-1;else if(ms>=QTS[m].t)lo=m+1;else{hit=QTS[m];break}}
 if(!hit)return;qMark(hit.k);qMarkW(hit.k,ms)}
function qMark(k){const v=$('#qview');if(!v||k===qLastK)return;qLastK=k;document.querySelectorAll('.qa.on').forEach(x=>x.classList.remove('on'));
 v.querySelectorAll('.qa.qon').forEach(e=>e.classList.remove('qon'));const el=v.querySelector(`.qa[data-k="${k}"]`);if(!el)return;el.classList.add('qon');
 S.quran.ay=+k.split(':')[1];const au=$('#qaudio'),near=qVis(el);qFree=!!qUserScroll&&!near&&!qVis(qAE);
 if(qFree||(!near&&au&&au.paused&&!qWantPlay))return;qSetPos(S.quran.ch,S.quran.ay);qExp={ch:S.quran.ch,ay:S.quran.ay};
 /* يمرّر فقط إذا الآية خرجت من الثلث الأوسط، وما يتدخّل إذا المستخدم يمرّر بيده */
 if(Date.now()-qUserScroll<3500){if(near)qAE=el;return}qAE=el;qProgT=Date.now();if(v.classList.contains('qpm')){qBookShow(el,true);return}v._an=el;const r=el.getBoundingClientRect(),vr=v.getBoundingClientRect();
 if(r.top<vr.top+vr.height*.18||r.bottom>vr.top+vr.height*.72){v.scrollTo({top:v.scrollTop+(r.top-vr.top)-vr.height*.28,behavior:'smooth'})}}
/* ===== التلاوة: تجهيز مسبق للملف والتوقيتات حتى يبدأ التشغيل فوراً بنفس ضغطة المستخدم (شرط آيفون) ===== */
let QRECS=null,qPrepP=null,qWantPlay=false,qSeekTo=null,qSeekTry=0,qUnlocked=false;
const QSIL='data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA';
/* آيفون يسمح بالتشغيل التلقائي فقط إذا العنصر اشتغل مرة بضغطة المستخدم: نشغّل صمت قصير بنفس الضغطة لحد ما تتجهّز التلاوة */
function qUnlock(au){if(qUnlocked)return;qUnlocked=true;if(au.getAttribute('src'))return;try{delete au.dataset.k;au.src=QSIL;const p=au.play();if(p)p.catch(()=>{qUnlocked=false})}catch(e){qUnlocked=false}}
async function qRecs(){if(QRECS&&QRECS.length)return QRECS;QRECS=await quranReciters();return QRECS}
/* التلاوة تستمر بالخلفية وعند الخروج من المصحف: عنصر الصوت على مستوى الصفحة + تحكم من شاشة القفل + شريط صغير للإيقاف أو الرجوع */
function qNames(){const pc=qPC(),c=(QS||[]).find(x=>x.id===pc);const rid=S.quran.rid;let r='';try{r=isIQ(rid)?((QIRAQ.find(x=>x.id===rid)||{}).n||''):(((QRECS||[]).find(x=>x.id===+rid)||{}).translated_name||{}).name||((QRECS||[]).find(x=>x.id===+rid)||{}).reciter_name||''}catch(e){}return{s:c?'سورة '+c.name_arabic:pc?'سورة '+SNM[pc-1]:'القرآن الكريم',r}}
function qSession(au){const k=(au.dataset.k||'').split(':'),ch=+k[0]||S.quran.ch;if(!ch)return;const r=qNames().r||'القرآن الكريم';qSesA='';
 msOn(au,{title:'سورة '+SNM[ch-1],artist:r,album:'مداد · القرآن الكريم',art:`/icons/art/${ch}.jpg`,play:()=>qResume(au),pause:()=>{qWantPlay=false;clearTimeout(qRT);qRW=0;au.pause()},prev:()=>qJump(-1),next:()=>qJump(1)})}
/* السورة الجاية أو السابقة من شاشة القفل والسماعة، من أي مكان بالتطبيق */
async function qJump(d){const au=$('#qaudio');if(!au)return;if(d<0&&au.currentTime>6){msSeek(au,0);return}const ch=qPC()+d;if(ch<1||ch>114)return;
 try{const n=await qSurahSrc(S.quran.rid,ch);if(n){qWantPlay=true;qSwap(au,n)}}catch(e){}}
/* رقم الآية يمشي بشاشة القفل ويّا القارئ، والمكان ينحفظ حتى لو الآيفون سد التطبيق */
let qSesA='';
function qTrack(au){if(!isReal(au))return;if(Date.now()-(au._ks||0)>1000){au._ks=Date.now();if(kaNeed())kaOn();if(MS&&MSA===au&&!au.paused&&MS.playbackState!=='playing')msState(au)}if(qSeekTo!=null)return;if(au.currentTime>0){au._pos=au.currentTime;au._posk=au.dataset.k;if(Math.abs(au.currentTime-(au._gp||0))>8){au._gp=au.currentTime;qRN=0;qSN=0}}
 const k=qMiniAyah();if(!k||k===qSesA)return;qSesA=k;const [ch,ay]=k.split(':').map(Number);
 if(MS&&MSA===au&&MS.metadata){try{MS.metadata.artist=(qNames().r||'القرآن الكريم')+' · الآية '+ar(ay)}catch(e){}}
 if(ch===S.quran.ch&&!qFree&&(document.hidden||!$('#qview'))){S.quran.ay=ay;qSetPos(ch,ay);save()}}
/* انقطاع النت: نعيد من نفس الثانية بمحاولات متباعدة، ومن يرجع النت نكمل مباشرة */
let qRT=0,qRN=0,qRW=0,qSN=0;
function qReload(au){const u=au.dataset.url;if(!u)return;clearTimeout(qRT);qRW=0;const t=qSeekTo!=null?qSeekTo:au._posk===au.dataset.k&&au._pos>1?au._pos:0;qSeekTo=t||null;qSeekTry=0;au.src=u+(t&&!u.startsWith('blob:')?'#t='+t.toFixed(1):'');if(qWantPlay)au.play().catch(()=>{})}
function qRecover(au){if(!qWantPlay||!au.dataset.url)return false;clearTimeout(qRT);qRW=1;if(!navigator.onLine)return true;
 if(qRN>=7){qRN=0;qRW=0;qWantPlay=false;msState(au);qMini();toast('النت ضعيف. اضغط تشغيل حتى يكمل من نفس المكان');return true}
 qRT=setTimeout(()=>{if(qWantPlay&&navigator.onLine){if(qRN%2===0)qFlip(au);qReload(au)}},[500,2000,5000,10000,20000,30000,30000][qRN++]);return true}
function qResume(au){kaOn();qWantPlay=true;au._up=0;au._int=0;au.muted=false;if(!isReal(au)){qStart(S.quran.ay||0);return}
 if(au.error||au.networkState===3){qRN=0;qReload(au);return}
 const old=au._pt&&Date.now()-au._pt>6e4,t0=au.currentTime;
 au.play().catch(e=>{if(e&&e.name==='NotAllowedError')qBlocked(e);else if(e&&e.name!=='AbortError')qReload(au)});
 /* بعد وقفة طويلة يكون الاتصال القديم انقطع: إذا ما تحرك الصوت نفتحه من جديد */
 if(old&&!au.dataset.url.startsWith('blob:'))setTimeout(()=>{if(qWantPlay&&!au.paused&&au.currentTime===t0&&qSeekTo==null)qReload(au)},4500)}
/* الرجوع من الشريط الأخضر: يفتح السورة اللي تنقرأ ويذب على الآية الحالية مباشرة */
async function qGoPlaying(){const au=$('#qaudio');const ch=qPC();await openQuran(ch||undefined);if(!au)return;
 for(let n=0;n<50;n++){const v=$('#qview');if(v&&v.querySelector('.qa')&&S.quran.ch===ch)break;await new Promise(r=>setTimeout(r,100))}
 const v=$('#qview');if(!v)return;qLastK='';qUserScroll=0;if(QAPPROX&&!QTS&&au.readyState>=1)qBuildApprox();if(QMODE==='v'&&QV&&QV[QVi])qMark(QV[QVi].k);else qFollow(au.currentTime*1000);
 const el=v.querySelector('.qa.qon')||v.querySelector('.qa.on');if(el){const r=el.getBoundingClientRect(),vr=v.getBoundingClientRect();v.scrollTop+=r.top-vr.top-vr.height*.3;el.classList.add('qflash');setTimeout(()=>el.classList.remove('qflash'),1600)}}
/* مشغّل مصغّر أنيق: يطلع بس من تطلع من القرآن، وبي الآية الحالية تمشي بهدوء */
const QAT={};let qMiniT=0,qMiniK='';
function qMiniAyah(){const au=$('#qaudio');if(!au)return null;if(QMODE==='v'&&QV&&QV[QVi])return QV[QVi].k;if(!QTS||!QTS.length)return null;const ms=au.currentTime*1000;let lo=0,hi=QTS.length-1;while(lo<=hi){const m=(lo+hi)>>1;if(ms<QTS[m].f)hi=m-1;else if(ms>=QTS[m].t)lo=m+1;else return QTS[m].k}return null}
function qMiniPaint(m){const md=m.dataset.md,au=md==='d'?MFDA:$('#qaudio');if(!m||!au)return;
 m.classList.toggle('inrd',!!($('#reader')&&$('#reader').classList.contains('on')));qMiniDock(m);const pp=au.duration>0?au.currentTime/au.duration:0;m.style.setProperty('--qp',(pp*100).toFixed(2)+'%');
 m.querySelector('.qmp').innerHTML=au.paused?'<i class="ph-fill ph-play"></i>':'<i class="ph-fill ph-pause"></i>';m.classList.toggle('pz',au.paused);
 const box=m.querySelector('.qmay');
 if(md==='d'){const T=MFDT||{};m.querySelector('.qmsub').textContent=(T.al||'مفاتيح الجنان')+(T.n?' · '+T.n:'');if(box.dataset.s!=='d:'+T.t){box.dataset.s='d:'+T.t;qMiniK='';box.innerHTML=`<span class="qmtx qmname">${esc(T.t||'دعاء')}</span>`;qMiniMarq(box)}return}
 const k=qMiniAyah();const n=qNames();m.querySelector('.qmsub').textContent=n.s+(n.r?' · '+n.r:'');
 if(!k&&!qMiniK){if(box.dataset.s!==n.s){box.dataset.s=n.s;box.innerHTML=`<span class="qmtx qmname">${esc(n.s)}</span>`;qMiniMarq(box)}}
 if(k&&!QAT[k]&&!qMiniPaint.ld){const ch=+k.split(':')[0];qMiniPaint.ld=1;qget(`/quran/verses/uthmani?chapter_number=${ch}`,'q:v:'+ch).then(j=>{(j.verses||[]).forEach(v=>QAT[v.verse_key]=v.text_uthmani);qMiniK=''}).catch(()=>{}).finally(()=>{setTimeout(()=>qMiniPaint.ld=0,3000)})}
 if(k&&k!==qMiniK){qMiniK=k;box.dataset.s='';const t=QAT[k];const a=+k.split(':')[1];box.innerHTML=t?`<span class="qmtx qmw">${qWordSpans(t)} <em>﴿${qd(a)}﴾</em></span>`:`<span class="qmtx">الآية ${qd(a)}</span>`}
 if(k)qMiniWord(m,box,k,au)}
/* الكلمة تتلوّن وتتحرك ويّا صوت القارئ بسلاسة: حلقة رسم مستمرة، السطر ينزلق ناعم، والكلمة الحالية تتعبّى ذهبي حسب وقتها */
function qMiniWT(k,ms,n){let segs=QMODE==='v'&&QV&&QV[QVi]?QV[QVi].w:(QTS&&QTS._map?QTS._map[k]:null);
 if(segs&&segs.length){let i=-1;for(let j=0;j<segs.length;j++){if(segs[j].s<=ms)i=j;else break}if(i<0)return {w:segs[0].w,f:0};const g=segs[i],nx=segs[i+1];const e=g.e>g.s?g.e:(nx?nx.s:g.s+400);return {w:g.w,f:Math.max(0,Math.min(1,(ms-g.s)/Math.max(80,e-g.s))),nw:nx?nx.w:0,nf:nx?Math.max(0,Math.min(1,(ms-e)/Math.max(80,nx.s-e))):0}}
 const au=$('#qaudio');let p=-1;const T=QTS&&QTS.find(x=>x.k===k);if(T&&T.t>T.f&&T.t<9e8)p=(ms-T.f)/(T.t-T.f);else if(QMODE==='v'&&au&&au.duration>0)p=au.currentTime/au.duration;if(p<0)return null;p=Math.max(0,Math.min(.9999,p))*n;return {w:1+Math.floor(p),f:p%1}}
/* مكان السطر دالة متصلة بالوقت: نرسم خط بين مراكز الكلمات حسب وقت بداية كل كلمة، فما أكو أي قفزة عند تبديل الكلمة */
function qMiniPos(sp,k,ms,n,r){const C=sp._c;let segs=QMODE==='v'&&QV&&QV[QVi]?QV[QVi].w:(QTS&&QTS._map?QTS._map[k]:null);
 if(segs&&segs.length>1){const P=segs.filter(g=>g.w>=1&&g.w<=n).map(g=>[g.s,C[g.w-1]]);const last=segs[segs.length-1];P.push([last.e>last.s?last.e:last.s+500,C[Math.min(n,last.w)-1]+(n>1?(C[n-1]-C[n-2])*.5:0)]);
  if(ms<=P[0][0])return P[0][1];for(let j=0;j<P.length-1;j++){if(ms<P[j+1][0]){const a=P[j],b=P[j+1];const t=(ms-a[0])/Math.max(1,b[0]-a[0]);return a[1]+(b[1]-a[1])*t}}return P[P.length-1][1]}
 const i=Math.min(n,r.w)-1,c0=C[i],c1=i+1<n?C[i+1]:c0;return c0+(c1-c0)*r.f}
function qMiniWord(m,box,k,au){if(m._raf)return;const loop=()=>{m._raf=0;if(!document.body.contains(m)||m.dataset.md!=='q')return;const k=qMiniK,sp=box.querySelector('.qmw');if(sp&&k){const ws=sp.querySelectorAll('.qw');
  if(sp._k!==k||!sp._c){sp.style.transform='translateX(0)';const br=box.getBoundingClientRect(),spr=sp.getBoundingClientRect();sp._b=spr.left-br.left;sp._W=br.width;sp._SW=spr.width;sp._c=[...ws].map(x=>{const r=x.getBoundingClientRect();return r.left-spr.left+r.width/2});sp._k=k;sp._x=null;sp._w=0}
  const r=qMiniWT(k,au.currentTime*1000,ws.length);if(r&&r.w){const i=Math.min(ws.length,r.w)-1;
   if(sp._w!==r.w){ws.forEach((x,j)=>{x.classList.toggle('on',j===i);x.classList.toggle('dn',j<i)});sp._w=r.w}
   ws[i].style.setProperty('--f',(r.f*100).toFixed(1)+'%');
   /* المكان: بين مركز الكلمة الحالية والجاية حسب التقدّم، حتى الحركة تكون متصلة مو قفزات */
   const c=qMiniPos(sp,k,au.currentTime*1000,ws.length,r);let tx=sp._W/2-(sp._b+c);
   /* ما نخلي فراغ بالبداية أو النهاية: السطر يبقى مالي الكبسولة، وإذا الآية قصيرة تبقى ثابتة على اليمين */
   const lo=sp._W-(sp._b+sp._SW),hi=-sp._b;tx=sp._SW<=sp._W?lo:Math.max(lo,Math.min(hi,tx));sp._tx=tx;
   const now=performance.now(),dt=Math.min(64,now-(sp._t||now));sp._t=now;sp._x=sp._x==null?tx:sp._x+(tx-sp._x)*(1-Math.exp(-dt/120));sp.style.transform=`translateX(${sp._x.toFixed(2)}px)`}}
  if(!au.paused||(sp&&sp._x!=null&&sp._tx!=null&&Math.abs(sp._x-sp._tx)>.5))m._raf=requestAnimationFrame(loop);else m._raf=setTimeout(()=>{m._raf=0;qMiniWord(m,box,qMiniK,au)},300)};m._raf=requestAnimationFrame(loop)}
/* مكان الكبسولة: فوق شريط التنقل مباشرة وبنفس عرضه، كأنها جزء منه؛ وبالقارئ تنزل لأسفل الشاشة */
function qMiniDock(m){const nv=document.querySelector('.nav');const inrd=m.classList.contains('inrd');let b='',w='';
 if(!inrd&&nv&&nv.offsetParent!==null){const r=nv.getBoundingClientRect();if(r.height>0&&r.top<innerHeight){b=Math.round(innerHeight-r.top+8)+'px';w=Math.round(r.width)+'px';m.style.left=Math.round(r.left+r.width/2)+'px'}}
 if(!b)m.style.left='';if(m.style.bottom!==b)m.style.bottom=b;if(m.style.width!==w)m.style.width=w;document.body.classList.add('hasmini')}
function qMiniMarq(box){const sp=box.firstChild;if(!sp)return;requestAnimationFrame(()=>{const over=sp.scrollWidth-box.clientWidth;sp.style.setProperty('--qx',Math.max(0,over)+'px');sp.style.setProperty('--qd',Math.max(6,over/28)+'s');sp.classList.toggle('mv',over>4)})}
/* الدعاء يكمل يشتغل حتى لو طلعت من المفاتيح وفتحت كتاب: نحفظ عنصر الصوت بمكان ثابت بالصفحة */
let MFDA=null,MFDT=null;
new MutationObserver(()=>{if(MFDA&&!MFDA.isConnected){let h=$('#audhold');if(!h){h=document.createElement('div');h.id='audhold';h.hidden=true;document.body.appendChild(h)}h.appendChild(MFDA);setTimeout(qMini,50)}}).observe(document.body,{childList:true,subtree:true});
function mfDock(a,t,n){if(!a||a._mfd)return;a._mfd=1;a.addEventListener('play',()=>{if(R&&R.audio&&!R.audio.paused)R.audio.pause();MFDA=a;MFDT={t,n,i:mfCur&&mfCur.i};const q=$('#qaudio');if(q&&!q.paused){qWantPlay=false;q.pause()}qMini()});a.addEventListener('pause',()=>qMini());a.addEventListener('ended',()=>qMini())}
function qMini(){const au=$('#qaudio');let m=$('#qmini');
 const duaVis=MFDA&&((MFDA.closest&&MFDA.closest('#mfaud'))||(MFDA===NJU&&tab==='nahj'&&njA&&!$('#reader.on'))||(MFDA===WLU&&WLU&&tab==='waeli'&&wlT==='lec'&&!$('#reader.on')));const dua=MFDA&&MFDA.getAttribute('src')&&!duaVis&&(!MFDA.paused||(m&&m.dataset.md==='d'));
 const qok=au&&!$('#qview.scn:not(.qlx),#qview:not(.qlx):not(.scn)')&&au.getAttribute('src')&&!au.getAttribute('src').startsWith('data:')&&(!au.paused||(m&&m.dataset.md==='q'));
 const md=dua&&(!au||au.paused||!qok)?'d':qok?'q':null;
 if(!md){if(m)m.remove();clearInterval(qMiniT);qMiniK='';document.body.classList.remove('hasmini');return}
 if(m&&m.dataset.md!==md){m.remove();m=null;qMiniK=''}
 if(!m){m=document.createElement('div');m.id='qmini';m.dataset.md=md;m.innerHTML=`<button class="qmo" aria-label="${md==='d'?'فتح الدعاء':'فتح القرآن على الآية'}"><span class="qmic"><i class="ph-fill ph-${md==='d'?(MFDT&&MFDT.ic||'hands-praying'):'book-open-text'}"></i><i class="qmeq"><b></b><b></b><b></b></i></span></button><div class="qmmid"><div class="qmay"></div><small class="qmsub"></small></div><button class="qmp" aria-label="تشغيل/إيقاف"></button><button class="qmx" aria-label="إيقاف"><i class="ph-bold ph-x"></i></button><i class="qmbar"></i>`;document.body.appendChild(m);
  const A=()=>md==='d'?MFDA:au,go=()=>{if(md==='d'){if(MFDT&&MFDT.go)MFDT.go();else if(MFDT&&MFDT.i!=null)mfRead(MFDT.i)}else qGoPlaying()};
  m.querySelector('.qmo').onclick=go;m.querySelector('.qmmid').onclick=go;
  m.querySelector('.qmp').onclick=()=>{const x=A();if(!x)return;if(x.paused){if(md==='q')qResume(x);else{x._up=0;kaOn();x.play().catch(()=>{})}}else{x._int=0;if(md==='q')qWantPlay=false;x.pause()}};
  m.querySelector('.qmx').onclick=()=>{const x=A();if(md==='q'){qWantPlay=false;qRW=0;clearTimeout(qRT)}if(x){x._int=0;x.pause();msOff(x)}if(md==='d'){MFDA=null}m.remove();clearInterval(qMiniT);qMiniK='';document.body.classList.remove('hasmini')}}
 clearInterval(qMiniT);qMiniT=setInterval(()=>{if(!document.body.contains(m)){clearInterval(qMiniT);return}if(!document.hidden)qMiniPaint(m)},md==='q'?200:500);qMiniPaint(m)}
/* تشغيل متواصل بالخلفية: نجهّز رابط السورة الجاية مسبقاً ونبدّله بنفس لحظة انتهاء السورة (آيفون يوقف الصفحة إذا انتظرنا تحميل)، ونعالج التقطّع والإيقاف غير المقصود */
let QNEXT=null,qStallT=0;
/* رابط أي سورة: من الجهاز، أو البديل، أو المصدر، وإذا القارئ ملفاته آية آية نلصقها ملف واحد */
async function qSurahSrc(rid,ch){const k=ch+':'+rid;if(QNEXT&&QNEXT.k===k)return QNEXT;
 if(qDlHas(ch,rid)){const b=await qDlBlob(rid,ch);if(b){const m=await IDB.get(qDlKey(rid,ch)).catch(()=>null),ts=qManTs(m);return {k,ch,url:URL.createObjectURL(b),raw:'',ts,end:ts?ts[ts.length-1].t/1000:0}}}
 if(!qNoFull(rid,ch)){let raw=qAltGet(rid,ch)||qFullUrl(rid,ch),end=0;
  if(!isIQ(rid)){try{const j=await qget(`/chapter_recitations/${rid}/${ch}?segments=true`,`q:cr2:${rid}:${ch}`),f=j.audio_file||{},T=f.timestamps||[];raw=raw||(f.audio_url||'').replace('http:','https:');end=T.length?+T[T.length-1].timestamp_to/1000:0}catch(e){}}
  if(raw)return {k,ch,url:qVia(raw),raw,end}}
 const s=await qvOpen(ch,rid);await qvFill(s,0,12e5);return {k,ch,url:'v',raw:'',v:s,end:0}}
/* السورة القصيرة ننزّلها كاملة قبل ما تخلص الحالية حتى الانتقال يصير بدون سكتة وبدون نت */
async function qWarm(n){if(!n||n.v||n.url.startsWith('blob:')||n.w)return;n.w=1;const c=new AbortController();try{const r=await fetch(n.url,{signal:c.signal});const z=+r.headers.get('content-length')||0;
  /* نستعملها بس إذا تأكدنا إنها كاملة: نسخة ناقصة تخلي السورة تخلص بعد ثواني */
  if(r.status!==200||!z||z>25e6){c.abort();return}const b=await r.blob();if(b.size===z&&QNEXT===n)n.url=URL.createObjectURL(new Blob([b],{type:'audio/mpeg'}))}catch(e){}}
let qNP=null;
function qNextPrep(){const ch=qPC()+1,rid=S.quran.rid,k=ch+':'+rid;if(ch>114)return Promise.resolve(null);if(QNEXT&&QNEXT.k===k)return Promise.resolve(QNEXT);if(qNP&&qNP.k===k)return qNP;
 const p=qSurahSrc(rid,ch).then(n=>{if(n&&S.quran.rid===rid&&qPC()+1===ch){QNEXT=n;qWarm(n);new Image().src=`/icons/art/${ch}.jpg`}return n}).catch(()=>null).finally(()=>{if(qNP===p)qNP=null});p.k=k;return qNP=p}
/* الآيفون ممكن يرفض أو يوقف الملف الجديد لحظة التبديل والشاشة مقفولة: نبقى نعيد التشغيل لحد ما يمشي فعلاً */
let qEndT=0,qHoldT=0;
function qHold(au,n){clearTimeout(qHoldT);let i=0;const go=()=>{if(!qWantPlay||au.dataset.k!==n.k||au._up)return;if(!au.paused&&au.currentTime>.3){au._sw=0;return}
  if(++i>24){au._sw=0;return}if(!(ASN&&ASN.state==='interrupted')){if(n.raw&&n.url!==n.raw&&(au.error||i===9)&&!(au.currentTime>0)){au.dataset.url=n.url=n.raw;au.src=n.raw}
   if(au.paused||au.error)au.play().catch(()=>{})}
  qHoldT=setTimeout(go,i<6?350:1000)};qHoldT=setTimeout(go,350)}
/* وصل آخر السورة فعلاً؟ بعض الملفات مدتها مكتوبة أطول من الصوت، فما يوصل إشعار الانتهاء */
/* نهاية السورة المتوقعة من توقيت الآيات؛ إذا الملف سكت قبلها بهواي فهو ناقص، ومو معناه السورة خلصت */
function qEndOf(au){const ch=(au.dataset.k||'').split(':')[0];if(!QAPPROX&&QTS&&QTS.length&&QTS[0].k.split(':')[0]===ch){const e=QTS[QTS.length-1].t/1000;if(e>1&&e<9e5)return e}return au._ek===au.dataset.k?au._end||0:0}
/* أقصر مدة معقولة للسورة: أسرع قارئ ياخذ أكثر من ٣٥ ثانية بالصفحة */
function qMinLen(ch){const p=((QS||[]).find(x=>x.id===ch)||{}).pages,n=p&&p.length===2?p[1]-p[0]:0;return Math.max(AYN[ch-1]*.9,n>1?(n-1)*35:0)}
function qShort(au){const ch=+(au.dataset.k||'').split(':')[0];if(!ch||QMODE!=='ch')return false;{const P=QPART[S.quran.rid];if(P&&P.includes(ch))return true}const e=qEndOf(au);return Math.max(au.currentTime,isFinite(au.duration)?au.duration:0)<(e?e-Math.max(4,e*.02):qMinLen(ch))}
function qAtEnd(au){if(au.ended)return true;if(qShort(au))return false;const t=au.currentTime;if(!(t>1)||QMODE!=='ch'||au.dataset.k!==qPC()+':'+S.quran.rid)return false;if(isFinite(au.duration)&&au.duration-t<1.2)return true;const l=!QAPPROX&&QTS&&QTS.length?QTS[QTS.length-1].t/1000:0;return l>1&&l<9e5&&t>=l-.25&&isFinite(au.duration)&&au.duration-t<20}
/* قاعدة واحدة للانتقال: ما ننتقل لسورة ثانية إلا إذا وصل القارئ فعلاً لآخر آية. انتهاء ملف آية أو انقطاع النت أو ملف ناقص مو نهاية سورة */
async function qGoNext(au){if(!qWantPlay)return;if(QMODE!=='ch'){qvNext(au);return}
 if(au._ok!==au.dataset.k)return;
 if(qShort(au)){const [ch,rid]=qKey(au),ay=+(qLastK.split(':')[0])===ch?+qLastK.split(':')[1]:1;if(au._shk!==au.dataset.k){au._shk=au.dataset.k;au._shn=0}
  if(au._shn++<2&&!au.dataset.url.startsWith('blob:')){aLog('short>'+au._shn);qFlip(au);au._pos=Math.max(0,au.currentTime-.3);au._posk=au.dataset.k;qSeekTo=null;qReload(au);return}
  if(QVD[rid]){aLog('short>v');qToVerses(au,ch,rid,ay).catch(()=>{});return}
  qHalt(au,'تسجيل هذه السورة ناقص بالمصدر عند هذا القارئ، فوقفنا هنا بدل ما نقفز لسورة ثانية');return}
 qGoSurah(au)}
function qHalt(au,m){qWantPlay=false;qRW=0;clearTimeout(qRT);if(!au.paused)au.pause();msState(au);qMini();if(m)toast(m,4500)}
async function qGoSurah(au){if(!qWantPlay)return;
 if(qPC()>=114){qWantPlay=false;if(MS&&MSA===au)try{MS.playbackState='paused'}catch(e){}qMini();return}
 const k0=au.dataset.k;if(au._gn===k0)return;au._gn=k0;try{for(let i=0;i<6;i++){if(!qWantPlay||au.dataset.k!==k0)return;if(qNextGo(au))return;const n=await qNextPrep();if(!qWantPlay||au.dataset.k!==k0)return;if(n){qSwap(au,n);return}await new Promise(r=>setTimeout(r,1200))}
  if(!document.hidden)qHalt(au,'ما انفتحت السورة الجاية. تأكد من النت')}finally{if(au._gn===k0)au._gn=''}}
function qSwap(au,n){const ch=n.ch,old=au._blob,sh=$('#qview .qa'),stay=!!sh&&(+sh.dataset.k.split(':')[0]!==qPC()||(!!qUserScroll&&!qVis(qAE)));clearTimeout(qStallT);clearTimeout(qRT);qRW=0;qRN=0;QMODE='ch';QV=null;QTS=n.ts||null;QNEXT=null;qLastK='';qSeekTo=null;au._pos=0;au._gp=0;
 if(n.v){qvUse(n.v);S.quran.cur=n.k;const p=Promise.resolve();p.key=n.k;p.done=1;qPrepP=p;qvPlay(au,0);
  if(!stay){if(sh)quranSurah(ch,null,1).then(()=>qPrep()).catch(()=>{});else{S.quran.ch=ch;S.quran.ay=0;save()}}
  qSession(au);setTimeout(()=>{if(au.dataset.k===n.k){qSession(au);qMini()}},400);return}
 qvUse(null);au.dataset.k=n.k;au.dataset.url=n.url;au._blob=n.url.startsWith('blob:')?n.url:'';clearTimeout(qEndT);qEndT=0;au._sw=Date.now();au._up=0;au._int=0;au._raw=n.raw||'';au._rk=n.k;au._end=n.end||0;au._ek=n.k;aLog('swap>'+n.k+(n.url.startsWith('blob:')?' blob':' net'));kaOn();au.src=n.url;au.play().catch(e=>aLog('play-no '+e.name));qHold(au,n);
 if(old&&old!==n.url)setTimeout(()=>{if(au.dataset.url!==old)URL.revokeObjectURL(old)},8000);
 if(n.ts){QAPPROX=false;S.quran.cur=n.k;const p=Promise.resolve();p.key=n.k;p.done=1;qPrepP=p}
 /* انت بصفحة ثانية: القارئ يكمل للسورة الجاية وصفحتك تبقى */
 if(stay){if(!n.ts)QAPPROX=true}else if(sh)quranSurah(ch,null,1).then(()=>qPrep()).catch(()=>{});else{S.quran.ch=ch;S.quran.ay=0;save();qPrep(ch).catch(()=>{})}
 qSession(au);setTimeout(()=>{if(au.dataset.k===n.k){qSession(au);qMini()}},400)}
function qNextGo(au){const k=(qPC()+1)+':'+S.quran.rid;if(!QNEXT||QNEXT.k!==k)return false;qSwap(au,QNEXT);return true}
/* نبدّل للسورة الجاية والصوت بعده شغّال بآخر عُشر ثانية، لأن الآيفون يجمّد التطبيق إذا سكت الصوت وهو بالخلفية */
function qNear(au){if(qEndT||!qWantPlay||QMODE==='v')return;
 if(QMODE==='g'){if(au.paused||qSeekTo!=null||!isFinite(au.duration))return;const l=au.duration-au.currentTime,u=au.dataset.url;if(l>1.6||l<=0)return;
  qEndT=setTimeout(()=>{qEndT=0;if(qWantPlay&&!au.paused&&au.dataset.url===u&&au.duration-au.currentTime<.6){if(QGi+1<QVS.L.length)qvNext(au);else if(qPC()<114)qNextGo(au)}},Math.max(0,(l-.1)*1000/(au.playbackRate||1)));return}
 if(qSeekTo!=null||au.paused||qPC()>=114||!isFinite(au.duration))return;const left=au.duration-au.currentTime;if(left>1.6||left<=0||qShort(au))return;
 const l=!QAPPROX&&QTS&&QTS.length?QTS[QTS.length-1].t/1000:0;if(l&&l<9e5&&au.duration<l-1)return;const k=au.dataset.k;
 qEndT=setTimeout(()=>{qEndT=0;if(qWantPlay&&!qShort(au)&&!au.paused&&au.dataset.k===k&&au.duration-au.currentTime<.6)qNextGo(au)},Math.max(0,(left-.12)*1000/(au.playbackRate||1)))}
function qGuard(au){
 au.addEventListener('timeupdate',()=>{qTrack(au);if(qWantPlay&&(QMODE==='v'?QVi>=QV.length-2:(QMODE==='ch'?!qShort(au):QGi>=QVS.L.length-1)&&isFinite(au.duration)&&au.duration-au.currentTime<150))qNextPrep();if(QVS&&qWantPlay&&!QVS.run&&Date.now()-(QVS.kt||0)>6000){QVS.kt=Date.now();qvFill(QVS,(QMODE==='g'?QGi:QVi)+1)}qNear(au)});
 /* ينتظر البيانات هواي: نعيد فتح الاتصال من نفس الثانية، وكل مرة نصبر أكثر */
 au.addEventListener('waiting',()=>{if(isReal(au)&&qWantPlay)kaSync();clearTimeout(qStallT);if(!qWantPlay||!isReal(au))return;if(QMODE!=='ch'){const u=au.dataset.url;qStallT=setTimeout(()=>{if(qWantPlay&&!au.paused&&au.readyState<3&&!au.ended&&au.dataset.url===u&&QMODE==='v')qvErr(au)},8000);return}qStallT=setTimeout(()=>{if(!qWantPlay||au.readyState>=3||au.paused)return;if(qAtEnd(au)){qGoNext(au);return}qSN++;if(!navigator.onLine){qRW=1;return}if(qSN>1)qFlip(au);qReload(au)},qAtEnd(au)?1500:[7000,14000,30000,60000][Math.min(3,qSN)])});
 au.addEventListener('seeking',()=>{if(isReal(au)&&qSeekTo==null&&au.currentTime>0&&!au.error){au._pos=au.currentTime;au._posk=au.dataset.k}});
 au.addEventListener('playing',()=>{clearTimeout(qStallT);if(isReal(au)){au._ok=au.dataset.k;qRW=0;aLog('playing')}});
 au.addEventListener('play',()=>{if(isReal(au))qWantPlay=true});['ended','error','stalled'].forEach(v=>au.addEventListener(v,()=>{if(isReal(au))aLog(v)}));
 /* وقف بدون ما تضغط: مكالمة ننتظرها تخلص، لحظة قفل الشاشة نكمل، غير هذا (مثل فصل السماعة) نحترمه ونبقى واقفين */
 au.addEventListener('pause',()=>{au._pt=Date.now();if(isReal(au))aLog('pause w'+(qWantPlay?1:0));if(!qWantPlay||au.ended||!isReal(au)||(au._sw&&Date.now()-au._sw<30000))return;const lock=document.hidden&&Date.now()-hidAt<2500;setTimeout(()=>{if(!qWantPlay||!au.paused||au.ended||au.error||qRW||au._int||au._sw)return;if(qAtEnd(au)){qGoNext(au);return}if(ASN&&ASN.state==='interrupted'){au._int=Date.now();return}
  if(lock&&!au._lk){au._lk=1;setTimeout(()=>au._lk=0,5000);au.play().catch(()=>{qWantPlay=false;msState(au);qMini()});return}qWantPlay=false;msState(au);qMini()},600)});
 addEventListener('online',()=>{if(qWantPlay&&qRW)setTimeout(()=>{if(qWantPlay&&qRW){qRN=0;qReload(au)}},600)});
 document.addEventListener('visibilitychange',()=>{if(document.hidden||!qWantPlay)return;if(qRW&&navigator.onLine){qRN=0;qReload(au);return}if(!au.paused||au._int||!isReal(au))return;/* تجمّد بالانتقال: نكمل أول ما ترجع */if(au.ended)qGoNext(au);else if(QMODE!=='ch'&&au.error)qvErr(au);else au.play().catch(()=>{})})}
function qAudio(){let au=$('#qaudio');if(au)return au;au=document.createElement('audio');au.id='qaudio';au.preload='metadata';au.setAttribute('playsinline','');document.body.appendChild(au);
 au.onplay=()=>{if(MFDA&&!MFDA.paused)MFDA.pause();if(R&&R.audio&&!R.audio.paused)R.audio.pause();const b=$('#qplay');if(b)b.innerHTML='<i class="ph-fill ph-pause-circle"></i>';qSession(au);qMini()};au.onpause=()=>{const b=$('#qplay');if(b)b.innerHTML='<i class="ph-fill ph-play-circle"></i>';qMini()};
 au.onended=()=>{/* إشعار قديم من الملف السابق يوصل بعد التبديل: نتجاهله */if(!isReal(au)||!au.ended)return;
  if(qWantPlay&&(QMODE!=='ch'||qPC()<114)&&!(QMODE!=='ch'&&qPC()>=114&&(QMODE==='g'?QGi:QVi)>=QVS.L.length-1)){qGoNext(au);return}
  qFollow(null);qWantPlay=false;if(MS&&MSA===au)try{MS.playbackState='paused'}catch(e){}qMini()};
 /* خطأ بالملف: انقطاع نت نعيد من نفس الثانية، وإذا الرابط نفسه ما يشتغل نجرّب الطريق الثاني، وبعده ملفات الآيات */
 au.onerror=()=>{if(!isReal(au))return;if(QMODE!=='ch'){qvErr(au);return}const cd=au.error&&au.error.code,k=au.dataset.k,blob=(au.dataset.url||'').startsWith('blob:');
  if(!blob&&(!navigator.onLine||cd===2||au._ok===k)){if(!qWantPlay||qRecover(au))return}
  if(blob){qHalt(au,'الملف المحفوظ لهذه السورة تالف. احذفه ونزّله من جديد');return}
  if(au._ex!==k){au._ex=k;au._en=0}if(au._en++<1&&au._raw&&au._rk===k){qFlip(au);qReload(au);return}
  qFallback(au,k)};
 /* آيفون أحياناً يتجاهل القفز قبل ما يتحمّل الصوت: نعيد القفز لحد ما يثبت على الآية المطلوبة */
 const enforce=()=>{if(qSeekTo==null)return;if(Math.abs(au.currentTime-qSeekTo)<2.5){qSeekTo=null;return}if(au.seeking&&Date.now()-(au._sk||0)<4000)return;au._sk=Date.now();if(++qSeekTry>40){qSeekTo=null;return}try{au.currentTime=qSeekTo}catch(e){}};
 ['loadedmetadata','loadeddata','canplay','playing','timeupdate'].forEach(ev=>au.addEventListener(ev,enforce));
 au.addEventListener('loadedmetadata',()=>{if(QAPPROX&&!QTS)qBuildApprox()});
 const tick=()=>{if(!au.paused&&!au.ended){if(document.hidden){}else if(QMODE!=='v'&&qSeekTo==null)qFollow(au.currentTime*1000);else if(QMODE==='v'&&QV&&QV[QVi])qMarkW(QV[QVi].k,au.currentTime*1000);requestAnimationFrame(tick)}};au.addEventListener('play',()=>requestAnimationFrame(tick));au.addEventListener('seeked',()=>{if(QMODE!=='v'&&qSeekTo==null)qFollow(au.currentTime*1000)});
 qGuard(au);return au}
async function qVerseList(ch,rid){const j=await qget(`/recitations/${rid}/by_chapter/${ch}?per_page=300&fields=segments`,`q:vb2:${rid}:${ch}`);
 const fix=u=>/^https?:/.test(u)?u:u.startsWith('//')?'https:'+u:'https://verses.quran.com/'+u.replace(/^\//,'');
 const L=(j.audio_files||[]).map(x=>({k:x.verse_key,u:fix(x.url||''),w:qSegs(x.segments)})).filter(x=>x.u).sort((a,c)=>+a.k.split(':')[1]-+c.k.split(':')[1]);
 if(!L.length)throw new Error('no verses');return L}
/* قرّاء بملفات آيات منفصلة: آيفون يوقف التشغيل بالخلفية عند الانتقال لملف الآية الجاية.
   الحل: ننزّل ملفات آيات السورة ونلصقها بملف واحد متواصل (إطارات MP3) مع حساب توقيت كل آية بدقة، ونبدّل له فوراً */
function mp3Frames(ab){const b=new Uint8Array(ab);let p=0,end=b.length;
 if(b[0]===0x49&&b[1]===0x44&&b[2]===0x33){p=10+((b[6]&127)<<21|(b[7]&127)<<14|(b[8]&127)<<7|(b[9]&127));if(b[5]&0x10)p+=10}
 if(end>128&&b[end-128]===0x54&&b[end-127]===0x41&&b[end-126]===0x47)end-=128;
 const BR1=[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320],BR2=[0,8,16,24,32,40,48,56,64,80,96,112,128,144,160],SR={3:[44100,48000,32000],2:[22050,24000,16000],0:[11025,12000,8000]};
 let ms=0,start=-1,first=true,last=-1;
 while(p+4<=end){if(b[p]!==0xFF||(b[p+1]&0xE0)!==0xE0){if(start>=0&&last>=0)break;p++;continue}
  const ver=(b[p+1]>>3)&3,lay=(b[p+1]>>1)&3,bri=b[p+2]>>4,sri=(b[p+2]>>2)&3,pad=(b[p+2]>>1)&1;
  if(ver===1||lay!==1||bri===0||bri===15||sri===3){if(start>=0)break;p++;continue}
  const br=(ver===3?BR1:BR2)[bri]*1000,sr=SR[ver][sri],spf=ver===3?1152:576,len=Math.floor((ver===3?144:72)*br/sr)+pad;if(len<24)break;
  if(first){first=false;let t='';for(let i=p+4;i<Math.min(p+len,p+48);i++)t+=String.fromCharCode(b[i]);if(/Xing|Info|VBRI/.test(t)){p+=len;continue}}
  if(p+len>end)break;if(start<0)start=p;ms+=spf/sr*1000;p+=len;last=p}
 if(start<0||last<0)return null;return{data:b.subarray(start,last),ms}}
/* ===== مصادر التلاوة =====
 QFULL: قرّاء عندهم ملف كامل لكل سورة برابط ثابت، فما ننتظر الواجهة حتى نشغّل.
 QVD: ملفات الآيات لكل قارئ (الأسرع أولاً). المنشاوي المجوّد (٨) انحذفت ملفات سوره من المصدر، والطبلاوي (١١) المصدر حاط مكانه صوت قارئ ثاني، فهذولا دايماً من ملفات الآيات. */
const QFB='https://download.quranicaudio.com/qdc/',QEA='https://everyayah.com/data/';
const QFULL={1:'abdul_baset/mujawwad/',2:'abdul_baset/murattal/',6:'khalil_al_husary/murattal/',9:'siddiq_minshawi/murattal/',12:'khalil_al_husary/muallim/'};
const QVD={1:[QEA+'Abdul_Basit_Mujawwad_128kbps/'],2:[QEA+'Abdul_Basit_Murattal_64kbps/'],6:[QEA+'Husary_64kbps/'],8:[QEA+'Minshawy_Mujawwad_64kbps/','https://verses.quran.com/Minshawi/Mujawwad/mp3/'],9:[QEA+'Minshawy_Murattal_128kbps/'],11:[QEA+'Mohammad_al_Tablaway_64kbps/','https://mirrors.quranicaudio.com/everyayah/Mohammad_al_Tablaway_128kbps/'],12:[QEA+'Husary_Muallim_128kbps/']};
const QPART={iq8:[7],iq10:[27],iq6:[66]};/* سور تسجيلها ناقص بالمصدر */
const q3=n=>String(n).padStart(3,'0'),lsJ=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||'null')||d}catch(e){return d}},lsW=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const qFullUrl=(rid,ch)=>{if(isIQ(rid)){const r=QIRAQ.find(x=>x.id===rid);return r?r.u+q3(ch)+'.mp3':''}return QFULL[rid]?QFB+QFULL[rid]+ch+'.mp3':''};
const qNoFull=(rid,ch)=>!isIQ(rid)&&(+rid===8||+rid===11||Date.now()-(lsJ('qNF',{})[rid+':'+ch]||0)<6048e5);
const qKey=au=>{const [c,r]=(au.dataset.k||'').split(':');return [+c,/^\d+$/.test(r)?+r:r]};
/* طريقين لكل ملف: مباشر من المصدر، أو عبر خادم مداد القريب. نقيس الأسرع لكل موقع ونتذكّره نص يوم */
const qHost=u=>{try{return new URL(u).host}catch(e){return ''}},qViaP=u=>location.origin+PROXY+enc(u);
const qRoute=u=>{const h=qHost(u),x=lsJ('qRt',{})[h];return x&&Date.now()-x[1]<432e5?x[0]:/archive\.org$/.test(h)?1:0};
const qVia=u=>!u||u.startsWith('blob:')?u:qRoute(u)?qViaP(u):u;
const qRouteSet=(u,r)=>{const o=lsJ('qRt',{});o[qHost(u)]=[r,Date.now()];lsW('qRt',o)};
async function qProbeRoute(raw,au,k){const x=lsJ('qRt',{})[qHost(raw)];if(!raw||!navigator.onLine||(x&&Date.now()-x[1]<432e5)||qProbeRoute.b)return;qProbeRoute.b=1;const acs=[];
 try{const t=u=>{const c=new AbortController();acs.push(c);return fetch(u,{signal:c.signal,headers:{Range:'bytes=0-131071'}}).then(async r=>{if(r.status!==206)throw 0;const b=await r.arrayBuffer();if(b.byteLength<1000)throw 0})};
  const w=await new Promise((res,rej)=>{let n=0;[raw,qViaP(raw)].forEach((u,i)=>t(u).then(()=>res(i),()=>{if(++n>1)rej(0)}));setTimeout(rej,20000)});qRouteSet(raw,w);
  /* إذا بعده ما بلش التشغيل نبدّل للطريق الأسرع مباشرة */
  if(au.dataset.k===k&&au.paused&&!qWantPlay&&!(au.currentTime>0)&&au._raw===raw){const u=qVia(raw);if(u!==au.dataset.url){au.dataset.url=u;au.src=u;au.load()}}}catch(e){}finally{acs.forEach(c=>{try{c.abort()}catch(e){}});qProbeRoute.b=0}}
function qFlip(au){const r=au._raw;if(!r||au._rk!==au.dataset.k||(au.dataset.url||'').startsWith('blob:'))return;const p=qViaP(r);const d=au.dataset.url===p;au.dataset.url=d?r:p;qRouteSet(r,d?0:1);aLog('route>'+(d?'direct':'srv'))}
function qTidy(au){const o=au._blob;au._blob='';if(o)setTimeout(()=>{if(au.dataset.url!==o)URL.revokeObjectURL(o)},8000)}
/* الملف الكامل ما يشتغل: القارئ العراقي ندوّر له رابط بديل، والباقين نكمل من نفس الآية بملفات الآيات */
async function qFallback(au,k){const [ch,rid]=qKey(au),raw=au._raw;aLog('fallback');
 if(QVD[rid]||!isIQ(rid)){fetch(raw,{headers:{Range:'bytes=0-1'}}).then(r=>{if(r.status===404||r.status===410){const o=lsJ('qNF',{});o[rid+':'+ch]=Date.now();lsW('qNF',o)}}).catch(()=>{});
  try{await qToVerses(au,ch,rid,S.quran.ch===ch?S.quran.ay||1:1)}catch(e){qHalt(au,'تعذّر تشغيل التلاوة. تأكد من الاتصال وحاول مرة ثانية')}return}
 if(au._alt!==k){au._alt=k;const u=(await qAltUrls(ch,rid,raw))[0];if(au.dataset.k!==k)return;if(u){qAltSet(rid,ch,u);au._raw=u;au._en=0;au.dataset.url=qVia(u);qReload(au);return}}
 au._alt='';au._en=0;if(qWantPlay)qHalt(au,'ما انفتحت هذه السورة من مصدر هذا القارئ. حاول بعد شوية أو اختر قارئاً ثاني')}
/* ===== محرك الآيات =====
 نجيب ملفات الآيات الجاية قبل وقتها ونلصق كل الجاهز منها بملف واحد متواصل مع توقيت كل آية بالضبط.
 أول آية تبدي فوراً، وبعدها كل تبديل يصير على رأس آية ومن ذاكرة الجهاز، فما أكو سكتات ولا انتظار نت.
 QMODE: ch = ملف سورة كامل، v = ملف آية وحدة من النت، g = مجموعة آيات ملصوقة. QGi = آخر آية بالمجموعة */
let QVS=null,QGi=0;const QVAHEAD=12e6;
async function qvOpen(ch,rid){const k=ch+':'+rid;if(QVS&&QVS.k===k&&!QVS.dead)return QVS;let L;const D=QVD[rid];
 if(D){L=Array.from({length:AYN[ch-1]},(_,i)=>({k:ch+':'+(i+1),u:D.map(d=>d+q3(ch)+q3(i+1)+'.mp3'),w:null}));if(ch!==1&&ch!==9)L[0].pre=D.map(d=>d+'001001.mp3')}
 else L=(await qVerseList(ch,rid)).map(x=>({k:x.k,u:[x.u],w:x.w}));
 const s={k,ch,rid,L,buf:new Map(),load:new Set(),run:0,dead:0,pref:lsJ('qvP',{})[rid]||0};
 s.segs=D?qVerseList(ch,rid).then(A=>{const m={};A.forEach(x=>m[x.k]=x.w);L.forEach(x=>x.w=m[x.k]||null);if(QVS===s&&QMODE==='g'&&QTS)qvMap(s,QTS)}).catch(()=>{}):Promise.resolve();return s}
function qvUse(s){if(QVS&&QVS!==s){QVS.dead=1;QVS.buf.clear()}QVS=s;QV=s?s.L:null;QVi=0;QGi=0;if(s)QAPPROX=false}
function qvMap(s,ts){ts._map=ts._map||{};ts.forEach(t=>{const x=s.L[+t.k.split(':')[1]-1];if(x&&x.w)ts._map[t.k]=x.w.map(z=>({w:z.w,s:z.s+t.f+t.p,e:z.e+t.f+t.p}))})}
/* ملف واحد: نبدي بالمصدر الأسرع، وإذا تأخّر ٣ ثواني نسأل البديل وياه */
function qvFetch(s,us){const all=[...us,qViaP(us[0])],o=[...all.slice(s.pref),...all.slice(0,s.pref)];return new Promise((res,rej)=>{let i=0,open=0,done=0,tm=0;const acs=[];s.acs=s.acs||new Set();
 const fin=()=>{done=1;clearTimeout(tm);acs.forEach(c=>{s.acs.delete(c);try{c.abort()}catch(e){}})},next=()=>{clearTimeout(tm);if(done)return;if(i>=o.length){if(!open){fin();rej(new Error('net'))}return}const n=i++,c=new AbortController();acs.push(c);s.acs.add(c);open++;const kill=setTimeout(()=>c.abort(),45000);
  fetch(o[n],{signal:c.signal}).then(r=>{if(!r.ok)throw new Error('http '+r.status);return r.arrayBuffer()}).then(b=>{const f=mp3Frames(b);if(!f)throw new Error('parse');if(done)return;const p=all.indexOf(o[n]);if(p!==s.pref){s.pref=p;const z=lsJ('qvP',{});z[s.rid]=p;lsW('qvP',z)}fin();res(f)}).catch(()=>{open--;if(!done)next()}).finally(()=>clearTimeout(kill));
  tm=setTimeout(next,3000)};next()})}
async function qvGet(s,i){const x=s.L[i],[a,p]=await Promise.all([qvFetch(s,x.u),x.pre?qvFetch(s,x.pre).catch(()=>null):null]);return {d:p?[p.data,a.data]:[a.data],p:p?p.ms:0,ms:a.ms+(p?p.ms:0),n:a.data.length+(p?p.data.length:0)}}
async function qvFill(s,from,cap){s.from=from;for(const i of [...s.buf.keys()])if(i<from)s.buf.delete(i);if(s.run)return s.job;const lim=cap||QVAHEAD;s.run=1;let bad=0;
 const pick=()=>{let n=0;for(let i=s.from;i<s.L.length;i++){const b=s.buf.get(i);if(b){n+=b.n;if(n>=lim)return -1}else if(!s.load.has(i))return i;else n+=2e5}return -1};
 return s.job=Promise.all([0,1,2].map(async()=>{while(!s.dead&&bad<5&&navigator.onLine){const i=pick();if(i<0)return;s.load.add(i);try{const b=await qvGet(s,i);if(!s.dead&&i>=s.from)s.buf.set(i,b);bad=0}catch(e){bad++;await new Promise(r=>setTimeout(r,800*bad))}finally{s.load.delete(i)}}})).finally(()=>{s.run=0})}
function qvGroup(s,i){const D=[],ts=[];let t=0,j=i;for(;j<s.L.length&&s.buf.has(j);j++){const b=s.buf.get(j);D.push(...b.d);ts.push({k:s.L[j].k,f:Math.round(t),t:Math.round(t+b.ms),p:b.p});t+=b.ms}if(j===i)return null;qvMap(s,ts);return {i1:j-1,ts,url:URL.createObjectURL(new Blob(D,{type:'audio/mpeg'}))}}
function qvPlay(au,i){const s=QVS;if(!s)return;const old=au._blob,g=qvGroup(s,i);clearTimeout(qEndT);qEndT=0;clearTimeout(qStallT);clearTimeout(qRT);qRW=0;qSeekTo=null;au._pos=0;au._gp=0;qLastK='';QVi=i;QGi=g?g.i1:i;QMODE=g?'g':'v';QTS=g?g.ts:null;
 const url=g?g.url:s.L[i].u[Math.min(s.pref,s.L[i].u.length-1)];s.ei=-1;au.dataset.k=s.k;au.dataset.url=url;au._raw='';au._rk='';au._blob=g?url:'';au._sw=Date.now();au._up=0;au._int=0;S.quran.cur=S.quran.ch===s.ch?s.k:S.quran.cur;
 aLog((g?'g>':'v>')+s.L[i].k+(g?'-'+(g.i1+1):''));au.src=url;au.play().catch(qBlocked);qHold(au,{k:s.k,url});qMark(s.L[i].k);if(old)setTimeout(()=>{if(au.dataset.url!==old)URL.revokeObjectURL(old)},8000);qvFill(s,QGi+1)}
/* الآية الجاية من نفس السورة، والسورة الجاية فقط بعد آخر آية */
function qvNext(au){const s=QVS;if(!s||!qWantPlay)return;const nx=(QMODE==='g'?QGi:QVi)+1;if(nx<s.L.length)qvPlay(au,nx);else qGoSurah(au)}
function qvErr(au){const s=QVS;if(!s)return;clearTimeout(qStallT);if(!navigator.onLine){if(qWantPlay)qRW=1;return}
 const i=QMODE==='g'?Math.max(QVi,(+(qLastK.split(':')[1])||1)-1):QVi;if(QMODE==='g'){s.buf.clear();if(qWantPlay)setTimeout(()=>{if(qWantPlay&&QVS===s)qvPlay(au,i)},300);return}
 if(s.ei!==i){s.ei=i;s.en=0}const c=[...s.L[i].u,qViaP(s.L[i].u[0])];if(++s.en>c.length*3){qHalt(au,'النت ضعيف. اضغط تشغيل حتى يكمل من نفس الآية');s.ei=-1;return}
 const u=c[(s.pref+s.en)%c.length];setTimeout(()=>{if(QVS!==s||QVi!==i||QMODE!=='v')return;au.dataset.url=u;au.src=u;if(qWantPlay)au.play().catch(()=>{})},s.en<c.length?0:1500)}
async function qToVerses(au,ch,rid,ay){const k=ch+':'+rid,s=await qvOpen(ch,rid);if(au.dataset.k!==k)return;qvUse(s);S.quran.cur=S.quran.ch===ch?k:S.quran.cur;const i=Math.max(0,Math.min(s.L.length-1,(ay||1)-1));QVi=i;QMODE='v';QTS=null;if(qWantPlay)qvPlay(au,i);else{au.removeAttribute('src');qvFill(s,i,4e5)}}
/* تجهيز السورة قبل الضغط: أول آية تصير بذاكرة الجهاز فالتشغيل يبدي بنفس اللحظة */
async function qLoadVerses(ch,rid){const k=ch+':'+rid,s=await qvOpen(ch,rid);if(S.quran.ch!==ch||S.quran.rid!==rid)return;const au=qAudio();if(QVS===s&&au.dataset.k===k&&isReal(au))return;
 qvUse(s);QMODE='v';QTS=null;QVi=Math.max(0,Math.min(s.L.length-1,(S.quran.ay||1)-1));if(isReal(au)){if(!au.paused)au.pause();qTidy(au);au.removeAttribute('src')}au.dataset.k=k;au.dataset.url='';S.quran.cur=k;
 const i=QVi;qvFill(s,i,4e5);const t0=Date.now();while(!s.buf.has(i)&&Date.now()-t0<2500&&QVS===s)await new Promise(r=>setTimeout(r,60))}
/* توقيتات محفوظة ويّا التلاوة المنزّلة (المجمّعة من ملفات الآيات) */
function qManTs(m){if(!m||!m.ts||!m.ts.length)return null;const T=m.ts.map(x=>({k:x[0],f:x[1],t:x[2]}));T._map={};Object.keys(m.w||{}).forEach(k=>T._map[k]=m.w[k].map(z=>({w:z[0],s:z[1],e:z[2]})));return T}
/* تنزيل السورة من ملفات الآيات: ٦ بنفس الوقت، تنلصق بالترتيب وتنحفظ كل ٤ ميگا، وتكمل من وين وقفت */
async function qDlVerses(rid,ch,key,onp){const s0=await qvOpen(ch,rid),s={...s0,dead:0,acs:new Set()},N=s.L.length;await Promise.race([s0.segs,new Promise(r=>setTimeout(r,8000))]);
 let st=await IDB.get(key+':st').catch(()=>null);if(!(st&&st.v===1&&st.N===N)){if(st)for(let i=0;i<Math.max(st.n||0,Math.ceil((st.total||0)/4194304))+1;i++)IDB.del(`${key}:p${i}`).catch(()=>{});st={v:1,N,n:0,i:0,t:0,size:0,ts:[]}}
 let buf=[],bl=0,{n,i,t,size}=st;const ts=st.ts.slice(),P={},ab=setInterval(()=>{if(qDlStop)s.acs.forEach(c=>{try{c.abort()}catch(e){}})},300);
 const get=async j=>{let e0;for(let a=0;a<14;a++){if(qDlStop)throw new Error('cancel');if(!navigator.onLine)await new Promise(r=>{const f=()=>{removeEventListener('online',f);r()};addEventListener('online',f);setTimeout(f,60000)});try{return await qvGet(s,j)}catch(e){e0=e;await new Promise(r=>setTimeout(r,500+a*600))}}throw e0||new Error('net')};
 const flush=async()=>{if(!bl)return;await IDB.set(`${key}:p${n}`,new Blob(buf,{type:'audio/mpeg'}));n++;buf=[];bl=0;await IDB.set(key+':st',{v:1,N,n,i,t,size,ts})};
 try{for(;i<N;){for(let j=i;j<Math.min(N,i+6);j++)if(!P[j]){P[j]=get(j);P[j].catch(()=>{})}const b=await P[i];delete P[i];if(qDlStop)throw new Error('cancel');buf.push(...b.d);bl+=b.n;size+=b.n;ts.push([s.L[i].k,Math.round(t),Math.round(t+b.ms),b.p]);t+=b.ms;i++;if(bl>=4194304)await flush();onp(size,Math.round(size*N/i))}
  await flush()}catch(e){if(e.message!=='cancel')try{await flush()}catch(x){}throw e}finally{clearInterval(ab)}
 const w={};ts.forEach((x,j)=>{const g=s0.L[j].w;if(g)w[x[0]]=g.map(z=>[z.w,Math.round(z.s+x[1]+x[3]),Math.round(z.e+x[1]+x[3])])});
 const man={parts:n,size,type:'audio/mpeg',ts,w,v:1};await IDB.set(key,man);IDB.del(key+':st').catch(()=>{});return man}
function qPrep(ch){ch=ch||S.quran.ch;if(!ch)return Promise.resolve();
  /* بس إذا ماكو نت: نشغّل السورة بالقارئ اللي محمّلة عليه. ويّا النت يبقى القارئ اللي انت مختاره */
 if(!navigator.onLine&&!qDlHas(ch)){const alt=qDlRidFor(ch);if(alt!=null&&String(alt)!==String(S.quran.rid)){S.quran.rid=alt;save();setTimeout(()=>{const nm=qNames().r;toast(`تشغيل من جهازك بصوت ${nm||'القارئ اللي حمّلت عليه'}`)},50)}}
 const key=ch+':'+S.quran.rid;if(qPrepP&&qPrepP.key===key&&(!qPrepP.done||qReady()))return qPrepP;
 const p=(async()=>{
    const offl=qDlHas(ch)?await qDlBlob(S.quran.rid,ch):null;const offU=offl?URL.createObjectURL(offl):null;
  if(offl&&!isIQ(S.quran.rid)){const rid=S.quran.rid,k=ch+':'+rid,au=qAudio();QMODE='ch';qvUse(null);au._raw='';if(au.dataset.k!==k||!isReal(au)){qTidy(au);QTS=null;au.dataset.k=k;au.dataset.url=offU;au.src=offU;au.load()}S.quran.cur=k;
   {const m=qManTs(await IDB.get(qDlKey(rid,ch)).catch(()=>null));if(m){if(au.dataset.k===k){QAPPROX=false;QTS=m}return}}
   /* توقيت الآيات: من الكاش أو النت، وإذا ماكو نت نوزّعها تقريبياً */
   try{const j=await Promise.race([qget(`/chapter_recitations/${rid}/${ch}?segments=true`,`q:cr2:${rid}:${ch}`),new Promise((_,r)=>setTimeout(()=>r(new Error('t')),navigator.onLine?8000:1500))]);const af=j.audio_file||{};if(S.quran.ch!==ch||S.quran.rid!==rid||au.dataset.k!==k)return;
    QTS=(af.timestamps||[]).map(t=>({k:t.verse_key,f:+t.timestamp_from,t:+t.timestamp_to}));QTS._map={};(af.timestamps||[]).forEach(t=>{const sg=qSegs(t.segments,1,+t.timestamp_from);if(sg)QTS._map[t.verse_key]=sg});QAPPROX=!QTS.length;if(QAPPROX)QTS=null}
   catch(e){QTS=null;QAPPROX=true;if(au.readyState>=1)qBuildApprox()}return}
  const au=qAudio(),set=raw=>{const url=offU||qVia(raw);QMODE='ch';qvUse(null);au._raw=offU?'':raw;au._rk=k;if(au.dataset.k!==k||!isReal(au)){qTidy(au);au.dataset.k=k;au.dataset.url=url;au.src=url;au.load()}S.quran.cur=k};
  if(isIQ(S.quran.rid)){const R0=QIRAQ.find(x=>x.id===S.quran.rid);if(R0){const k=ch+':'+R0.id,raw=qAltGet(R0.id,ch)||qFullUrl(R0.id,ch),had=au.dataset.k===k;if(!had||!QTS){QAPPROX=true;QTS=null}
    {const url=offU||qVia(raw);QMODE='ch';qvUse(null);au._raw=offU?'':raw;au._rk=k;if(!had||!isReal(au)){qTidy(au);au.dataset.k=k;au.dataset.url=url;au.src=url;au.load()}else if(au.readyState>=1&&!QTS)qBuildApprox();S.quran.cur=k}
    if(offl)setTimeout(()=>qSync(R0.id,ch,'',offl),300);else qProbeRoute(raw,au,k);if(QPART[R0.id]&&QPART[R0.id].includes(ch))toast('تنبيه: تسجيل هذه السورة يبدو ناقصاً بالمصدر عند هذا القارئ',4500);return}S.quran.rid=8;save()}
  /* القرّاء المعروفين رابطهم جاهز عندنا: الملف ينفتح بنفس اللحظة والتوقيتات تجي وراه */
  if(!QFULL[S.quran.rid]&&!QVD[S.quran.rid]){const rs=await qRecs();if(rs.length&&!rs.some(r=>r.id===S.quran.rid)){S.quran.rid=8;save()}}else if(!QRECS)qRecs();
  const rid=S.quran.rid,k=ch+':'+rid,here=()=>S.quran.ch===ch&&S.quran.rid===rid;
  if(qNoFull(rid,ch)){await qLoadVerses(ch,rid);return}
  const quick=qAltGet(rid,ch)||qFullUrl(rid,ch);QAPPROX=false;if(quick){if(au.dataset.k!==k)QTS=null;set(quick)}
  let af={};try{af=(await qget(`/chapter_recitations/${rid}/${ch}?segments=true`,`q:cr2:${rid}:${ch}`)).audio_file||{}}catch(e){if(!quick)throw e}
  if(!here())return;const url=quick||(af.audio_url||'').replace('http:','https:');if(!url){await qLoadVerses(ch,rid);return}
  if(!quick)set(url);if(au.dataset.k!==k||QMODE!=='ch')return;
  const T=(af.timestamps||[]).map(t=>({k:t.verse_key,f:+t.timestamp_from,t:+t.timestamp_to}));
  if(!T.length){QAPPROX=true;QTS=null;if(au.readyState>=1)qBuildApprox();return}
  T._map={};af.timestamps.forEach(t=>{const sg=qSegs(t.segments,1,+t.timestamp_from);if(sg)T._map[t.verse_key]=sg});QTS=T;if(Object.keys(T._map).length<T.length*.9)qFillSegs(rid,ch)})();
 p.key=key;qPrepP=p;p.then(()=>{p.done=1},()=>{if(qPrepP===p)qPrepP=null});return p}
/* ===== تنزيل التلاوة: ملف السورة يتحفظ بالجهاز (IndexedDB) فيشتغل فوراً وبدون نت ===== */
let qDlBusy=null,qDlAll=false;
const qDlKey=(rid,ch)=>`qa:${rid}:${ch}`;
/* التلاوات الطويلة (المجوّد يوصل ١٦٠ م.ب) ما تنحمل بالذاكرة مرة وحدة: ننزلها أجزاء كل ٨ م.ب وتنحفظ بالجهاز أول بأول، وإذا انقطع النت تكمل من آخر جزء */
/* تنزيل سريع: الملف يتقسّم لقطع ٤ ميگا تنزل ٤ بنفس الوقت (Range)، كل قطعة تعيد المحاولة لوحدها، والتكملة من وين ما وقف */
const qDlACs=new Set();
async function qFetchPar(url,key,onp){const PART=4194304,CONC=5;let st=await IDB.get(key+':st').catch(()=>null);
 if(st&&!(st.par&&st.url===url)){/* بقايا تنزيل قديم بطيء (أو رابط تغيّر): نمسحها ونبدي بالطريقة السريعة */for(let i=0;i<(st.n||0)+2;i++)IDB.del(`${key}:p${i}`).catch(()=>{});await IDB.del(key+':st').catch(()=>{});st=null}
 let route=+(localStorage.getItem('qdlRoute')||0),total=st?st.total:0,type=st?st.type:'audio/mpeg';const done=new Set(st?st.done:[]);
 const U=r=>r?PROXY+enc(url):url;
 let p404=0;const probe=async r=>{const ac=new AbortController();qDlACs.add(ac);const tm=setTimeout(()=>ac.abort(),20000);try{const x=await fetch(U(r),{signal:ac.signal,headers:{Range:'bytes=0-0'}});if(x.status===404||x.status===410)p404++;const cr=x.headers.get('content-range')||'';try{ac.abort()}catch(e){}if(x.status!==206||!/\/(\d+)/.test(cr))return 0;const ct=x.headers.get('content-type')||'';if(/audio/.test(ct))type=ct;return +cr.match(/\/(\d+)/)[1]}catch(e){return 0}finally{clearTimeout(tm);qDlACs.delete(ac)}};
 if(!total){if(qDlStop)throw new Error('cancel');/* نسأل الطريقين سوية ونأخذ أول جواب */
  total=await new Promise(res=>{let n=0;[0,1].forEach(r=>probe(r).then(z=>{if(z){route=r;res(z)}else if(++n>1)res(0)}))});if(!total&&p404>=1)throw new Error('notfound');if(!total)return null}
 const N=Math.ceil(total/PART);const inflight=new Map();let lt=0;
 const prog=()=>{if(Date.now()-lt<200)return;lt=Date.now();let g=0;for(let i=0;i<N;i++)if(done.has(i))g+=Math.min(PART,total-i*PART);inflight.forEach(v=>g+=v);onp(Math.min(g,total),total)};
 const saveSt=()=>IDB.set(key+':st',{url,par:1,total,type,done:[...done]}).catch(()=>{});await saveSt();
 /* كل قطعة تكمل من آخر بايت وصل حتى لو انقطع الاتصال، ونقيس سرعة كل طريق ونميل للأسرع */
 const keep=new Map(),spd=[[0,1],[0,1]],best=()=>spd.some(x=>x[0]===0&&x[1]===1)?(spd[route][0]===0&&spd[route][1]===1?route:1-route):spd[0][0]/spd[0][1]>=spd[1][0]/spd[1][1]?0:1;
 const one=async(i,r)=>{const kp=keep.get(i)||{b:[],n:0};keep.set(i,kp);const a0=i*PART,a=a0+kp.n,z=Math.min(total,a0+PART)-1,t0=Date.now(),n0=kp.n,ac=new AbortController();qDlACs.add(ac);let tm=setTimeout(()=>ac.abort(),25000);
  try{const x=await fetch(U(r),{signal:ac.signal,headers:{Range:`bytes=${a}-${z}`}});if(x.status===404||x.status===410)throw new Error('notfound');if(x.status!==206)throw new Error('http '+x.status);
   const rd=x.body.getReader(),bufs=kp.b;let n=kp.n;for(;;){clearTimeout(tm);tm=setTimeout(()=>ac.abort(),30000);const {done:d,value}=await rd.read();if(d)break;bufs.push(value);n+=value.length;kp.n=n;inflight.set(i,n);prog()}
   if(n!==z-a0+1){if(n>z-a0+1)keep.delete(i);throw new Error('short')}keep.delete(i);await IDB.set(`${key}:p${i}`,new Blob(bufs,{type}));done.add(i);inflight.delete(i);saveSt();prog()}
  finally{spd[r][0]+=kp.n-n0;spd[r][1]+=Date.now()-t0;clearTimeout(tm);qDlACs.delete(ac);inflight.delete(i)}};
 const todo=[];for(let i=0;i<N;i++)if(!done.has(i))todo.push(i);
 const online=()=>navigator.onLine?Promise.resolve():new Promise(r=>{const f=()=>{removeEventListener('online',f);r()};addEventListener('online',f);setTimeout(f,90000)});
 let fatal=null;
 const worker=async()=>{while(todo.length&&!fatal){const i=todo.shift();let r=best(),ok=false,le=null;
   for(let t=0;t<16&&!ok;t++){if(qDlStop){fatal=new Error('cancel');return}await online();try{const g0=(keep.get(i)||{n:0}).n;try{await one(i,r);ok=true;route=r}catch(e){if((keep.get(i)||{n:0}).n>g0)t=Math.max(0,t-1);throw e}}catch(e){if(qDlStop){fatal=new Error('cancel');return}if(/quota|space/i.test(e&&e.name+e.message)||(e.message==='notfound'&&t>=1)){fatal=e;return}le=e;r=1-r;await new Promise(z=>setTimeout(z,500+t*700))}}
   if(!ok){fatal=new Error(String(le&&(le.name==='AbortError'?'انقطع الاتصال':le.message)||'net'));return}}};
 await Promise.all(Array.from({length:CONC},worker));
 if(fatal)throw fatal
 try{localStorage.setItem('qdlRoute',route)}catch(e){}onp(total,total);const man={parts:N,size:total,type};await IDB.set(key,man);IDB.del(key+':st').catch(()=>{});return man}
async function qFetchParts(url,key,onp){const par=await qFetchPar(url,key,onp);if(par)return par;const PART=8388608;let got=0,total=0,type='audio/mpeg',n=0,buf=[],blen=0,lt=0;
 const st=await IDB.get(key+':st').catch(()=>null);if(st&&st.url===url){got=st.got;n=st.n;total=st.total||0}
 const flush=async()=>{if(!blen)return;await IDB.set(`${key}:p${n}`,new Blob(buf,{type}));n++;buf=[];blen=0;await IDB.set(key+':st',{url,got,n,total})};
 const attempt=async(u)=>{const ac=new AbortController();qDlAC=ac;let tm=setTimeout(()=>ac.abort(),30000);
  try{const r=await fetch(u,{signal:ac.signal,headers:got?{Range:`bytes=${got}-`}:{}});if(!r.ok)throw new Error('http '+r.status);
   if(got&&r.status!==206){for(let k=0;k<n;k++)IDB.del(`${key}:p${k}`).catch(()=>{});got=0;n=0}
   const cr=r.headers.get('content-range'),cl=+r.headers.get('content-length')||0;if(cr&&/\/(\d+)/.test(cr))total=+cr.match(/\/(\d+)/)[1];else if(!got&&cl)total=cl;type=(r.headers.get('content-type')||'').includes('audio')?r.headers.get('content-type'):type;
   const rd=r.body.getReader();for(;;){clearTimeout(tm);tm=setTimeout(()=>ac.abort(),45000);const {done,value}=await rd.read();if(done)break;buf.push(value);blen+=value.length;got+=value.length;if(blen>=PART)await flush();if(Date.now()-lt>200){lt=Date.now();onp(got,total)}}
   await flush()}catch(e){try{await flush()}catch(_){}throw e}finally{clearTimeout(tm)}};
 /* إعادة المحاولة تستمر ما دام التنزيل يتقدّم (حتى ٦٠ مرة)، تبدّل بين الاتصال المباشر والخادم، وتنتظر رجوع النت بدل ما تفشل */
 let route=+(localStorage.getItem('qdlRoute')||0),fails=0,last;const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const online=()=>navigator.onLine?Promise.resolve():new Promise(r=>{const f=()=>{removeEventListener('online',f);r()};addEventListener('online',f);setTimeout(f,90000)});
 for(let tries=0;tries<60;tries++){if(qDlStop)throw new Error('cancel');const before=got;await online();const u=route?PROXY+enc(url):url;
  try{await attempt(u);if(!total||got>=total){try{localStorage.setItem('qdlRoute',route)}catch(e){}onp(got,total||got);const man={parts:n,size:got,type};await IDB.set(key,man);IDB.del(key+':st').catch(()=>{});return man}}catch(e){last=e;if(qDlStop)throw new Error('cancel');if(/quota|space/i.test(e&&e.name+e.message))throw e}
  if(got>before)fails=0;else{fails++;route=1-route;if(fails>=6)break}
  await wait(Math.min(8000,400+fails*900))}
 throw last||new Error('net')}
/* يرجّع ملف التلاوة المحفوظ: إما ملف واحد (التنزيلات القديمة) أو أجزاء نجمعها */
async function qDlBlob(rid,ch){const v=await IDB.get(qDlKey(rid,ch)).catch(()=>null);if(!v)return null;if(v instanceof Blob)return v;if(v.parts){const ps=[];for(let k=0;k<v.parts;k++){const b=await IDB.get(`${qDlKey(rid,ch)}:p${k}`).catch(()=>null);if(!b)return null;ps.push(b)}return new Blob(ps,{type:v.type||'audio/mpeg'})}return null}
/* تنزيلات الطبلاوي القديمة كانت بصوت قارئ ثاني (خطأ بالمصدر): ما نعتمدها إلا إذا نزلت بالطريقة الجديدة */
const qDlHas=(ch,rid=S.quran.rid)=>!!(S.quran.dl&&S.quran.dl[rid+':'+ch]&&(+rid!==11||(S.quran.dlv||{})[rid+':'+ch]));
/* أي قارئ نزّلت عليه هالسورة (يرجّع رقم القارئ بنفس نوعه) */
const qDlRidFor=ch=>{const ks=Object.keys(S.quran.dl||{}).filter(k=>k.endsWith(':'+ch)&&S.quran.dl[k]);if(!ks.length)return null;const r=ks[0].slice(0,ks[0].lastIndexOf(':'));return /^\d+$/.test(r)?+r:r};
/* السورة محمّلة كاملة بأي قارئ */const qDlAny=ch=>!!S.quran.dl&&Object.keys(S.quran.dl).some(k=>k.endsWith(':'+ch)&&S.quran.dl[k]);
/* إذا ملف السورة مو موجود بالرابط المعتاد (404) ندوّر رابط بديل: قائمة ملفات أرشيف الإنترنت للقارئ، أو واجهة quran.com الثانية */
const qAltGet=(rid,ch)=>{try{return (JSON.parse(localStorage.getItem('qAlt')||'{}'))[rid+':'+ch]||''}catch(e){return ''}};
const qAltSet=(rid,ch,u)=>{try{const o=JSON.parse(localStorage.getItem('qAlt')||'{}');o[rid+':'+ch]=u;localStorage.setItem('qAlt',JSON.stringify(o))}catch(e){}};
async function qAltUrls(ch,rid,bad){const out=[];const n3=String(ch).padStart(3,'0');
 try{if(isIQ(rid)){const R0=QIRAQ.find(x=>x.id===rid);const m=R0&&R0.u.match(/archive\.org\/download\/([^/]+)\//);
   if(m){const md=await(await getVia(`https://archive.org/metadata/${m[1]}/files`,20000)).r.json();const F=(md.result||md.files||[]).map(f=>f.name).filter(x=>/\.mp3$/i.test(x));
    const re=new RegExp(`^[^0-9]*0*${ch}([^0-9]|$)`);F.filter(x=>re.test(x.split('/').pop())).sort((a,b)=>(b.includes(n3)?1:0)-(a.includes(n3)?1:0)||a.length-b.length).forEach(x=>out.push(`https://archive.org/download/${m[1]}/${x.split('/').map(encodeURIComponent).join('/')}`))}}
  else{const j=await getJSON(`https://api.qurancdn.com/api/qdc/audio/reciters/${rid}/audio_files?chapter=${ch}`,20000).catch(()=>null);const u=((j&&j.audio_files||[])[0]||{}).audio_url;if(u)out.push(u.replace('http:','https:'))}}catch(e){}
 return out.filter(u=>u&&u!==bad)}
async function qAudioUrl(ch,rid){const u=qAltGet(rid,ch)||qFullUrl(rid,ch);if(u)return u;
 const j=await qget(`/chapter_recitations/${rid}/${ch}?segments=true`,`q:cr2:${rid}:${ch}`);return ((j.audio_file||{}).audio_url||'').replace('http:','https:')}
/* تكملة تلقائية للتنزيل المنقطع لمن يرجع النت أو ترجع للتطبيق */
let qDlPend=null;const qDlResume=()=>{const p=qDlPend;if(!p||qDlBusy||!navigator.onLine||document.hidden)return;if(qDlHas(p.ch,p.rid)){qDlPend=null;return}if((p.n=(p.n||0)+1)>12)return;qDlPend=null;setTimeout(()=>qDownload(p.ch,2,p.rid).then(ok=>{if(!ok&&qDlPend)qDlPend.n=p.n}),1500)};
addEventListener('online',qDlResume);document.addEventListener('visibilitychange',qDlResume);setInterval(qDlResume,45000);
/* إذا أكو تنزيل شغّال، السورة الجديدة تنتظر دورها بدل ما ينهمل الطلب */
let qDlQ=[];
async function qDownload(ch,quiet,rid0){const rid=rid0||S.quran.rid,k=rid+':'+ch;if(qDlHas(ch,rid))return true;
 if(qDlBusy){if(qDlBusy===k||qDlQ.some(x=>x.k===k))return false;if(!quiet)toast('بالانتظار: تنزل بعد السورة الحالية');return new Promise(res=>qDlQ.push({k,res,go:()=>qDownload(ch,quiet,rid)}))}
 qDlBusy=k;qDlStop=false;if(!qDlAll)qDlHide=false;
 try{try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
  await qget(`/quran/verses/uthmani?chapter_number=${ch}`,'q:v:'+ch).catch(()=>{});
  if(!isIQ(rid)&&!qNoFull(rid,ch))qget(`/chapter_recitations/${rid}/${ch}?segments=true`,`q:cr2:${rid}:${ch}`).catch(()=>{});
  const vo=qNoFull(rid,ch);let url=vo?'':await qAudioUrl(ch,rid);if(!url&&!vo&&!QVD[rid])throw new Error('na');
  const btn=()=>document.querySelector(`[data-act=qdl][data-ch="${ch}"]`);
  const onp=(g,t)=>{const b=btn();if(b)b.innerHTML=`<span class="qdlp">${ar(Math.round(t?g/t*100:0))}٪</span>`;qDlPill(ch,t?g/t*100:0,t?`${fmtSize(g)} من ${fmtSize(t)}`:fmtSize(g))};
  let man,vz=0;if(!url){vz=1;man=await qDlVerses(rid,ch,qDlKey(rid,ch),onp)}else try{man=await qFetchParts(url,qDlKey(rid,ch),onp)}catch(e){if(e.message!=='notfound')throw e;
   /* الملف مو موجود بالرابط: نجرّب روابط بديلة لنفس القارئ والسورة */
   qDlPill(ch,0,'يدوّر على رابط ثاني للتلاوة…');let ok=false;for(const u of await qAltUrls(ch,rid,url)){if(qDlStop)throw new Error('cancel');try{man=await qFetchParts(u,qDlKey(rid,ch),onp);qAltSet(rid,ch,u);ok=true;break}catch(e2){if(e2.message!=='notfound')throw e2}}
   if(!ok){if(!QVD[rid])throw new Error('notfound');vz=1;man=await qDlVerses(rid,ch,qDlKey(rid,ch),onp)}}
  if(man.size<20000)throw new Error('bad');const blob=isIQ(rid)?await qDlBlob(rid,ch):null;
  S.quran.dl=S.quran.dl||{};S.quran.dl[k]=man.size;if(vz)(S.quran.dlv=S.quran.dlv||{})[k]=1;save();if(isIQ(rid)&&S.quran.ch===ch&&S.quran.rid===rid)setTimeout(()=>qSync(rid,ch,'',blob),500);
  const b=btn();if(b)b.innerHTML='<i class="ph-fill ph-check-circle"></i>';if(!quiet||quiet===2)toast(`حُفظت تلاوة سورة ${(QS[ch-1]||{}).name_arabic||''} بجهازك ✓`);return true}
 catch(e){if(e.message==='notfound'){qDlPend=null;IDB.del(qDlKey(rid,ch)+':st').catch(()=>{});if(quiet!==true)toast(`تلاوة سورة ${(QS[ch-1]||{}).name_arabic||''} غير موجودة عند هذا القارئ بالمصدر — اختر قارئاً آخر لهذه السورة`);const b=document.querySelector(`[data-act=qdl][data-ch="${ch}"]`);if(b)b.innerHTML='<i class="ph-bold ph-download-simple"></i>';return false}
  if(e.message==='cancel'||qDlStop){qDlPend=null;const key=qDlKey(rid,ch);IDB.get(key+':st').then(st=>{for(let i=0;i<((st&&(st.n||(st.total&&Math.ceil(st.total/4194304))))||60);i++)IDB.del(`${key}:p${i}`).catch(()=>{});IDB.del(key+':st').catch(()=>{})}).catch(()=>{});if(quiet!==true)toast('أُلغي التنزيل');const b=document.querySelector(`[data-act=qdl][data-ch="${ch}"]`);if(b)b.innerHTML='<i class="ph-bold ph-download-simple"></i>';return false}
  const net=e.message!=='na'&&!/quota|space/i.test(e&&e.name+e.message)&&e.message!=='bad';if(net)qDlPend={ch,rid};if(!quiet)toast(e.message==='na'?'تنزيل هذا القارئ غير متاح — اختر قارئاً آخر':/quota|space/i.test(e&&e.name+e.message)?'ما بقت مساحة كافية بالجهاز للتلاوة':'تعذّر إكمال التنزيل'+(e&&e.message&&!/^net$/.test(e.message)?' ('+String(e.message).slice(0,40)+')':'')+' — راح يكمل تلقائياً من وين وقف، خلي التطبيق مفتوح');const b=document.querySelector(`[data-act=qdl][data-ch="${ch}"]`);if(b)b.innerHTML='<i class="ph-bold ph-download-simple"></i>';return false}
 finally{qDlBusy=null;const n=qDlQ.shift();if(n)n.go().then(n.res,()=>n.res(false));else if(!qDlAll)qDlPillHide()}}
let qDlHide=false,qDlStop=false,qDlAC=null;
function qDlPill(ch,pct,label){if(qDlHide)return;let p=$('#dlpill');if(!p){p=document.createElement('div');p.id='dlpill';p.className='dlpill';$('#app').appendChild(p);
  p.addEventListener('click',e=>{const b=e.target.closest('[data-dlx]');if(!b)return;e.stopPropagation();if(b.dataset.dlx==='hide'){qDlHide=true;p.classList.remove('on');toast('التنزيل يكمل بالخلفية — تشوف النسبة على زر السورة')}else qDlCancel()})}
 p.innerHTML=`<i class="ph-bold ph-download-simple"></i><span><b>تلاوة سورة ${esc((QS[ch-1]||{}).name_arabic||'')}${qDlAll?` · ${ar(qDlAll.done)}/${ar(qDlAll.n)}`:''}</b><small>${esc(label)}</small></span><em>${ar(Math.round(pct))}٪</em><button class="dlb" data-dlx="hide" aria-label="إخفاء"><i class="ph-bold ph-caret-down"></i></button><button class="dlb x" data-dlx="cancel" aria-label="إلغاء التنزيل"><i class="ph-bold ph-x"></i></button><i class="bar" style="width:${pct}%"></i>`;p.classList.add('on')}
function qDlCancel(){if(!qDlBusy&&!qDlAll)return;qDlStop=true;qDlQ.splice(0).forEach(x=>x.res(false));if(qDlAll)qDlAll.stop=1;try{qDlAC&&qDlAC.abort()}catch(e){}qDlACs.forEach(a=>{try{a.abort()}catch(e){}});const p=$('#dlpill');if(p)p.classList.remove('on')}
function qDlPillHide(){const p=$('#dlpill');if(p)setTimeout(()=>p.classList.remove('on'),800)}
async function qDownloadAll(){if(qDlAll){qDlAll.stop=1;toast('يتوقف التنزيل بعد السورة الحالية');return}
 const todo=[];for(let c=1;c<=114;c++)if(!qDlHas(c))todo.push(c);if(!todo.length){toast('كل السور محفوظة بجهازك لهذا القارئ ✓');return}
 if(!confirm(`تنزيل ${todo.length} سورة بصوت القارئ الحالي؟ الحجم الكلي تقريباً ${isIQ(S.quran.rid)?'٥٠٠–٨٠٠':'٥٠٠–١٥٠٠'} ميگا، يفضّل على واي فاي.`))return;
 qDlAll={n:todo.length,done:0,stop:0};qDlHide=false;qDlStop=false;const b=$('#qdlall');if(b)b.innerHTML='<i class="ph-bold ph-stop-circle"></i> إيقاف التنزيل';
 const R0=S.quran.rid,left=[];let okN=0;const step=async(c,again)=>{const ok=await qDownload(c,true,R0);if(ok)okN++;else if(!again&&!qDlAll.stop)left.push(c);const sb=document.querySelector(`.qsr[data-qch="${c}"] .qdlok`);if(sb&&S.quran.rid===R0)sb.hidden=!qDlHas(c,R0);if(!again)qDlAll.done++};
 for(const c of todo){if(qDlAll.stop)break;await step(c)}for(const c of left.slice()){if(qDlAll.stop)break;await step(c,1)}
 const n=okN,miss=todo.length-okN,stopped=qDlAll.stop;qDlAll=false;qDlStop=false;qDlPillHide();toast(stopped?`وقف التنزيل — حُفظت ${ar(Math.max(0,n))} سورة`:miss?`حُفظت ${ar(n)} سورة، وبقت ${ar(miss)} ما نزلت. اضغط تنزيل الكل حتى تكمل`:`حُفظت ${ar(n)} سورة بجهازك ✓`,3500);const bb=$('#qdlall');if(bb)bb.innerHTML=qDlAllLabel()}
function qDlAllLabel(){let n=0;for(let c=1;c<=114;c++)if(qDlHas(c))n++;return n>=114?'<i class="ph-fill ph-check-circle"></i> المصحف محفوظ بالجهاز':`<i class="ph-bold ph-cloud-arrow-down"></i> تنزيل كل السور${n?` (${ar(n)}/١١٤)`:''}`}
/* كل التلاوات المحفوظة: لكل سورة قرّاؤها وحجم كل ملف */
const QRN={1:'عبد الباسط · مجوّد',2:'عبد الباسط · مرتّل',6:'الحصري',8:'المنشاوي · مجوّد',9:'المنشاوي · مرتّل',11:'الطبلاوي',12:'الحصري · تعليمي'};
const qRecName=rid=>(isIQ(rid)?(QIRAQ.find(x=>x.id===rid)||{}).n:QRN[rid])||'قارئ آخر';
function qDlItems(){const by={};let z=0;Object.keys(S.quran.dl||{}).forEach(k=>{const v=S.quran.dl[k];if(!v)return;const i=k.lastIndexOf(':'),rid=k.slice(0,i),ch=+k.slice(i+1),n=+v||0;z+=n;(by[ch]=by[ch]||[]).push({k,rid,ch,z:n,n:qRecName(rid)})});return {by,z}}
async function qDlRemove(ch,rid,quiet){rid=rid==null?S.quran.rid:rid;const k=ch+':'+rid,key=qDlKey(rid,ch),au=$('#qaudio');
 /* الملف المحذوف هو اللي ينقرأ الآن: نوقفه حتى ما يتقطّع */
 if(au&&au.dataset.k===k&&QMODE==='ch'&&(au.dataset.url||'').startsWith('blob:')){qWantPlay=false;qRW=0;clearTimeout(qRT);au.pause();qTidy(au);au.removeAttribute('src');delete au.dataset.k;au.dataset.url='';QTS=null;S.quran.cur=0;qMini()}
 if(QNEXT&&QNEXT.k===k)QNEXT=null;if(qPrepP&&qPrepP.key===k)qPrepP=null;
 if(S.quran.dl)delete S.quran.dl[rid+':'+ch];if(S.quran.dlv)delete S.quran.dlv[rid+':'+ch];save();
 try{const v=await IDB.get(key);if(v&&v.parts)for(let i=0;i<v.parts;i++)await IDB.del(`${key}:p${i}`);await IDB.del(key)}catch(e){}
 if(!quiet)toast('انحذفت التلاوة من جهازك ✓')}
/* الحذف من تبويب «المحمّلة»: قارئ واحد من سورة، أو الكل */
let qDxB=0;
async function qDlAsk(k){if(qDxB)return;const {by,z}=qDlItems(),all=Object.values(by).flat(),L=k==='all'?all:all.filter(x=>x.k===k);if(!L.length)return;
 if(!confirm(k==='all'?`حذف كل التلاوات المحمّلة من جهازك؟\n${ar(L.length)} تلاوة · ${fmtSize(z)}`:`حذف سورة ${SNM[L[0].ch-1]} بصوت ${L[0].n} من جهازك؟`))return;
 qDxB=1;try{for(const x of L)await qDlRemove(x.ch,/^\d+$/.test(x.rid)?+x.rid:x.rid,true)}finally{qDxB=0}
 toast(L.length>1?`انحذفت ${ar(L.length)} تلاوة وتحررت ${fmtSize(z)} ✓`:'انحذفت التلاوة من جهازك ✓');
 const v=$('#qview');if(v&&$('#qgrid')){const y=v.scrollTop,f=$('#qf');quranList();if(f&&f.value){$('#qf').value=f.value;quranList(f.value)}v.scrollTop=y}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-qdx]');if(b){e.stopPropagation();qDlAsk(b.dataset.qdx)}});

function qReady(){const au=$('#qaudio'),k=S.quran.ch+':'+S.quran.rid;return !!au&&S.quran.cur===k&&((QMODE==='ch'&&(QTS||QAPPROX)&&au.dataset.k===k)||(QMODE!=='ch'&&QVS&&QVS.k===k))}
function qPlayNow(ay){const au=qAudio(),ch=S.quran.ch;qWantPlay=true;au.muted=false;
 if(QMODE!=='ch'&&QVS){if(QMODE==='g'&&!au.error&&isReal(au)){const t=ay&&QTS&&QTS.find(x=>x.k===ch+':'+ay);if(!ay||t){if(t){qSeekTo=null;try{au.currentTime=t.f/1000+.02}catch(e){}qLastK='';qMark(t.k)}au.play().catch(qBlocked);return}}
  if(!ay&&QMODE==='v'&&isReal(au)&&!au.error&&au.dataset.k===QVS.k&&au.currentTime>0){au.play().catch(qBlocked);return}qvPlay(au,Math.max(0,Math.min(QVS.L.length-1,ay?ay-1:QVi)));return}
 if(ay&&QAPPROX&&!QTS){if(au.readyState>=1&&qBuildApprox()){}else{au.addEventListener('loadedmetadata',()=>{if(qBuildApprox()){const k=ch+':'+ay,t=QTS.find(x=>x.k===k);if(t){qSeekTo=t.f/1000;qSeekTry=0;try{au.currentTime=qSeekTo}catch(e){}qLastK='';qMark(k)}}},{once:true});au.play().catch(qBlocked);return}}
 if(ay){const k=ch+':'+ay,t=QTS&&QTS.find(x=>x.k===k);if(t){const sec=t.f/1000+.05;qSeekTo=ay>1?sec:null;qSeekTry=0;qLastK='';qMark(k);
  if(au.readyState<1&&au.dataset.url&&ay>1){au.src=au.dataset.url+'#t='+sec.toFixed(2)}else{try{au.currentTime=sec}catch(e){}}}}
 if(au.error&&au.dataset.url){qRN=0;if(ay){au._pos=qSeekTo||0;au._posk=au.dataset.k}qReload(au);return}au.play().catch(qBlocked)}
function qBlocked(e){if(e&&e.name==='NotAllowedError')toast('اضغط تشغيل مرة ثانية')}
function qStart(ay){const au=qAudio();kaOn();try{if(ASN)ASN.type='playback'}catch(e){}qWantPlay=true;au.muted=false;
 if(qReady()){qPlayNow(ay);return}
 /* الملف مجهّز بس ما بلش يتحمّل (آيفون ما يحمّل قبل التشغيل): نبدي التحميل مباشرة من وقت الآية بضغطة وحدة، بدل ما يتحمّل من البداية وبعدين يقفز — هذا يسرّع التلاوات الطويلة مثل المجوّد */
 {const k0=S.quran.ch+':'+S.quran.rid;if(ay>1&&QMODE==='ch'&&au.dataset.k===k0&&au.dataset.url&&QTS&&QTS.length&&!(qPrepP&&!qPrepP.done)){const kk=S.quran.ch+':'+ay,t=QTS.find(x=>x.k===kk);if(t){const sec=t.f/1000+.05;qSeekTo=sec;qSeekTry=0;qLastK='';qMark(kk);au.src=au.dataset.url+'#t='+sec.toFixed(2);au.play().catch(qBlocked);return}}}
 /* مو جاهز بعد: نشغّل العنصر الآن بنفس الضغطة (آيفون يسمح بعدها بالتشغيل التلقائي)، صامت لحد ما يتجهّز */
 const k=S.quran.ch+':'+S.quran.rid;
 const P=qPrep();{const s1=au.getAttribute('src')||'';
 try{if(s1&&!s1.startsWith('data:')&&au.dataset.k===k){if(ay>1)au.muted=true;au.play().catch(()=>{})}else{delete au.dataset.k;au.src=QSIL;au.play().catch(()=>{})}}catch(e){}}
 const want=ay||0;const slow=setTimeout(()=>{if(au.paused||!isReal(au)||au.readyState<3)toast('جارٍ تجهيز التلاوة…')},900);
 P.then(()=>{clearTimeout(slow);au.muted=false;if(qWantPlay)qPlayNow(want)}).catch(()=>{clearTimeout(slow);au.muted=false;toast('تعذّر تحميل التلاوة — تأكد من الاتصال')})}
async function quranPlay(){const au=$('#qaudio');if(au&&(!au.paused||(qWantPlay&&(qRW||au._int)))){qWantPlay=false;qRW=0;au._int=0;clearTimeout(qRT);au.pause();const b=$('#qplay');if(b)b.innerHTML='<i class="ph-fill ph-play-circle"></i>';msState(au);return}
 if(QSTART){const a=QSTART;QSTART=0;qStart(a);return}
 /* بوضع الصفحات: إذا الصفحة المفتوحة ما بيها الآية الحالية، يبدأ القارئ من أول آية بهذي الصفحة */
 if($('#qview .qp')){const pg=qBookCur(),q0=pg?pg.querySelector('.qa'):qHere();qUserScroll=0;qFree=false;if(q0){const cur=(qLastK&&+qLastK.split(':')[0]===S.quran.ch?+qLastK.split(':')[1]:S.quran.ay)||1;if(!(cur&&qVis($(`#qview .qa[data-qa="${cur}"]`)))){const f=+q0.dataset.qa;S.quran.ay=f;qLastK='';qUserScroll=0;qExp={ch:S.quran.ch,ay:f};qStart(f);return}}}
 /* أول تشغيل بالسورة: يبدأ من الآية اللي وصلتها (متابعة أو آية مختارة) مو من البداية */
 const fresh=!au||au.dataset.k!==S.quran.ch+':'+S.quran.rid||(au.currentTime<1&&!qWantPlay)||(QMODE==='v'&&QVi===0);
 qStart(fresh&&S.quran.ay>1?S.quran.ay:0)}
/* تشغيل التلاوة من آية محددة — فوري إذا الملف مجهّز */
function qPlayFrom(ay){S.quran.ay=ay;qLastK='';qUserScroll=0;qStart(ay);const r=QS[S.quran.ch-1];toast(`▶ من الآية ${qd(ay)}${r?' — '+r.name_arabic:''}`)}
async function quranPickReciter(){
 const recs=await quranReciters();if(!recs.length){toast('تعذّر تحميل قائمة القرّاء');return}
 $('#rmt').textContent='اختر القارئ';const m=$('#rmodal');m.classList.add('on');$('#rmta').style.display='none';$('[data-act=rmsave]').style.display='none';
 let box=$('#qtaf');if(!box){box=document.createElement('div');box.id='qtaf';$('#rmta').after(box)}
 box.innerHTML=`<div class="qrh"><i class="ph-fill ph-map-pin"></i> قرّاء العراق</div><div class="qrecs">${QIRAQ.map(r=>`<button class="${r.id===S.quran.rid?'on':''}" data-qr="${r.id}"><span>${esc(r.n)}</span><small>مرتّل · نزّل السورة حتى ينضبط التأشير</small></button>`).join('')}</div><div class="qrh"><i class="ph-fill ph-microphone-stage"></i> قرّاء آخرون</div><div class="qrecs">${recs.map(r=>`<button class="${r.id===S.quran.rid?'on':''}" data-qr="${r.id}"><span>${esc(r.translated_name&&r.translated_name.name||r.reciter_name)}</span><small>${r.style==='Muallim'?'تعليمي (المصحف المعلّم)':r.style==='Mujawwad'?'مجوّد':r.style==='Murattal'?'مرتّل':''}</small></button>`).join('')}</div>`;
}
/* ---------- مشغّل الكتب الصوتية ---------- */
/* مقاطع كتاب من أرشيف الإنترنت: ملف واحد لكل تسجيل (الأرشيف يكرر نفس التسجيل بعدة صيغ)، وبترتيب الموقع: رقم المقطع إذا موجود لكلها، وإلا اسم الملف */
const AUX=/\.(mp3|m4a|m4b|aac|wav|flac|aiff?|ogg|oga|opus|wma)$/i;
const auLen=v=>{v=String(v||'');if(/:/.test(v))return v.split(':').reduce((a,x)=>a*60+(+x||0),0);return +v||0};
function iaTracks(j,ref){const G=new Map(),pr=f=>{const n=f.name.toLowerCase(),m=String(f.format||'');return /\.mp3$/.test(n)?(/vbr/i.test(m)?0:/128|160|192/.test(m)?1:/64/.test(m)?3:2):/\.(m4a|m4b|aac)$/.test(n)?4:/\.wav$/.test(n)?5:/\.flac$/.test(n)?6:/\.(ogg|oga|opus)$/.test(n)?7:9};
 (j.files||[]).forEach(f=>{if(!f.name||f.private==='true'||!AUX.test(f.name))return;const o=typeof f.original==='string'&&AUX.test(f.original)?f.original:f.name;if(!G.has(o))G.set(o,[]);G.get(o).push(f)});
 const L=[...G].map(([o,fs])=>{const h=fs.find(f=>f.name===o)||fs[0],b=fs.filter(f=>pr(f)<9).sort((a,c)=>pr(a)-pr(c))[0];if(!b)return null;const g=k=>{const x=fs.find(f=>f[k]);return x?[].concat(x[k])[0]:''};
  return {o,dir:o.includes('/')?o.slice(0,o.lastIndexOf('/')):'',tr:parseInt(g('track')),t:String(g('title')||''),d:auLen(h.length)||auLen(g('length')),u:`https://archive.org/download/${enc(ref)}/${b.name.split('/').map(enc).join('/')}`}}).filter(Boolean);
 const nat=(a,b)=>a.localeCompare(b,'ar',{numeric:true,sensitivity:'base'}),K=new Set(L.map(x=>x.dir+'|'+x.tr)),byT=L.every(x=>x.tr>=0)&&K.size===L.length;
 L.sort((a,b)=>nat(a.dir,b.dir)||(byT?a.tr-b.tr:0)||nat(a.o,b.o));
 const many=new Set(L.map(x=>x.t)).size<L.length;/* عنوان مكرر لكل المقاطع ما يفيد، فاسم الملف أوضح */
 const NR=/^0*(\d{1,3})\s*[-–.)_ ]+\s*(?=\S)/,pos={},R=L.map((x,i)=>{const n=pos[x.dir]=(pos[x.dir]||0)+1,t=(x.t&&!many?x.t:x.o.split('/').pop().replace(AUX,'')).replace(/_+/g,' ').replace(/\s*[-|]\s*(www\.)?[a-z0-9-]+\.(com|net|org|info)\s*$/i,'').replace(/\s+/g,' ').trim(),m=t.match(NR);return {x,t,ok:!!m&&(+m[1]===i+1||+m[1]===n)}}),cut=R.every(r=>r.ok);/* الرقم المكتوب بالعنوان ينحذف بس إذا يطابق ترقيمنا بكل المقاطع */
 return R.map(({x,t},i)=>({t:(cut?t.replace(NR,''):t)||'المقطع '+ar(i+1),u:x.u,d:x.d,g:x.dir.split('/').pop().replace(/_+/g,' ')}))}
const auFmt=n=>{n=Math.max(0,Math.round(n||0));const h=Math.floor(n/3600),m=Math.floor(n%3600/60),z=x=>String(x).padStart(2,'0');return ((h?h+':'+z(m):m)+':'+z(n%60)).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d])};
async function openAudio(b){
 const rd=$('#reader');rd.classList.add('fr');const e=S.lib[b.id],ia=b.kind==='ia',R0=R;e.pages=0;save();let SE=b.secs||[];
 $('#frame').innerHTML='<div class="lstate" style="color:var(--rink)"><span class="spin">◌</span><b>جارٍ تجهيز أقسام الكتاب الصوتي…</b></div>';
 try{if(ia){const k='aud2:'+b.ref;SE=await IDB.get(k).catch(()=>null)||[];if(!SE.length){const g=await getVia(`https://archive.org/metadata/${enc(b.ref)}`,30000);SE=iaTracks(await g.r.json(),b.ref);if(SE.length)IDB.set(k,SE).catch(()=>{})}}
  else if(!SE.length){const g=await getVia(`https://librivox.org/api/feed/audiobooks?id=${b.ref}&format=json&extended=1`,25000);const j=await g.r.json();const x=(j.books||[])[0]||{};SE=b.secs=(x.sections||[]).map(s=>({t:s.title,u:s.listen_url,d:+s.playtime||0})).filter(s=>s.u);remember(b)}}catch(err){}
 if(R!==R0)return;/* انغلق القارئ أو انفتح كتاب ثاني وقت التحميل */
 if(!SE.length){$('#frame').innerHTML=ia?`<iframe src="https://archive.org/embed/${enc(b.ref)}?playlist=1" allow="fullscreen; autoplay" title="${esc(b.t)}"></iframe>`:`<div class="lstate"><b>تعذّر تحميل فصول الكتاب</b><a class="ext" href="${esc(extUrl(b))}" target="_blank" rel="noopener">افتحه من المصدر</a></div>`;return}
 const st=e.aud&&SE[e.aud.i]?e.aud:{i:0,t:0},fmt=auFmt,all=SE.reduce((a,x)=>a+(x.d||0),0),NW=ia?'المقطع':'الفصل';let pg='';
 $('#frame').innerHTML=`<div class="aud"><div class="audtop">${cover(b)}<div><h3>${esc(b.t)}</h3><div class="mut">${esc(b.a)}</div><div class="mut">${ar(SE.length)} ${ia?'مقطع':'فصل'}${all?'، '+fmt(all):''}</div></div></div>
  <div class="audpl"><b id="audttl"></b><small class="mut" id="audnow"></small><input type="range" id="audsk" min="0" max="1000" value="0" step="1" aria-label="موضع التشغيل"><div class="audtm"><span id="audc">٠:٠٠</span><span id="audd"></span></div>
  <div class="audbtns"><button data-ast="-30" aria-label="رجوع ٣٠ ثانية"><i class="ph-bold ph-clock-counter-clockwise"></i> ٣٠</button><button data-aus="-1" aria-label="السابق"><i class="ph-bold ph-caret-right"></i></button><button class="audgo" data-aup="1" aria-label="تشغيل"><i class="ph-fill ph-play"></i></button><button data-aus="1" aria-label="التالي"><i class="ph-bold ph-caret-left"></i></button><button data-ast="30" aria-label="تقديم ٣٠ ثانية">٣٠ <i class="ph-bold ph-clock-clockwise"></i></button></div><button class="audrt" data-arate aria-label="السرعة" id="arate">١×</button></div>
  <audio id="aud" preload="none" playsinline></audio>
  <div class="audlist">${SE.map((s,i)=>{const h=s.g&&s.g!==pg?`<h4>${esc(s.g)}</h4>`:'';pg=s.g||pg;return h+`<button data-ach="${i}" class="${i===st.i?'cur':''}"><span class="n">${ar(i+1)}</span><span class="t">${esc(s.t||NW+' '+ar(i+1))}</span><span class="d">${s.d?fmt(s.d):''}</span></button>`}).join('')}</div></div>`;
 const au=$('#aud');let last=0,rt=0,rn=0,drag=false;const sk=$('#audsk'),dur=()=>isFinite(au.duration)&&au.duration||(SE[e.aud.i]||{}).d||0,pos=()=>au.readyState?au.currentTime:e.aud.t||0,tick=()=>{if(!au.isConnected||drag)return;const D=dur(),t=pos();sk.value=D?t/D*1000:0;sk.style.setProperty('--fill',(D?t/D*100:0)+'%');$('#audc').textContent=fmt(t);$('#audd').textContent=D?fmt(D):''},icon=()=>{const g=document.querySelector('.audgo');if(!g)return;g.innerHTML=`<i class="ph-fill ph-${au.paused?'play':'pause'}"></i>`;g.setAttribute('aria-label',au.paused?'تشغيل':'إيقاف');document.querySelector('.audlist').classList.toggle('pl',!au.paused)};const art=/^https:/.test(b.cover||'')?b.cover:'/icons/art/book.jpg';
 const sess=()=>{if(au.paused&&MSA!==au)return;const i=e.aud?e.aud.i:0,sc=SE[i]||{};msOn(au,{title:sc.t||NW+' '+ar(i+1),artist:b.t+(b.a?' · '+b.a:''),album:'مداد · كتاب مسموع',art,prev:()=>{if(au.currentTime>6||!i)msSeek(au,0);else play(i-1,0,true)},next:i+1<SE.length?()=>play(i+1,0,true):null})};
 au.onplay=()=>{const q=$('#qaudio');if(q&&!q.paused){qWantPlay=false;q.pause()}if(MFDA&&!MFDA.paused)MFDA.pause();sess();icon()};au.onpause=icon;au.onplaying=()=>{rn=0};
 au.onerror=()=>{if(!e.aud||MSA!==au||au._up||rn>5)return;clearTimeout(rt);rt=setTimeout(()=>{if(au.isConnected&&navigator.onLine)play(e.aud.i,e.aud.t,true)},[800,3000,8000,15000,30000,30000][rn++])};
 const play=(i,t,go)=>{const sec=SE[i];if(!sec)return;au.src=sec.u.replace('http:','https:');e.aud={i,t:t||0};save();$('#audnow').textContent=NW+' '+ar(i+1)+' من '+ar(SE.length);$('#audttl').textContent=sec.t||NW+' '+ar(i+1);document.querySelectorAll('.audlist button').forEach((x,k)=>{x.classList.toggle('cur',k===i);if(k===i)x.setAttribute('aria-current','true');else x.removeAttribute('aria-current')});tick();
  au.onloadedmetadata=()=>{const w=e.aud.i===i?e.aud.t:t;if(w)au.currentTime=w;tick()};au._more=i+1<SE.length;sess();if(go){kaOn();au.play().catch(()=>{})}};
 au.ontimeupdate=()=>{tick();if(MSA===au&&kaNeed())kaOn();if(Date.now()-last>4000){last=Date.now();e.aud={i:e.aud.i,t:au.currentTime};e.pct=(e.aud.i+(au.duration?au.currentTime/au.duration:0))/SE.length*100;save()}};
 au.onended=()=>{if(e.aud.i+1<SE.length)play(e.aud.i+1,0,true);else{e.s='done';save();toast('انتهى الكتاب الصوتي 🎉')}};
 sk.oninput=()=>{drag=true;const D=dur();sk.style.setProperty('--fill',sk.value/10+'%');$('#audc').textContent=fmt(D*sk.value/1000)};sk.onchange=()=>{drag=false;const t=dur()*sk.value/1000;e.aud={i:e.aud.i,t};if(au.readyState)msSeek(au,t);save();tick()};
 play(st.i,st.t,false);R.audio=au;R.audplay=play;R.audstep=d=>{const i=e.aud.i+d;if(SE[i])play(i,0,!au.paused||d>0)};
 if(st.i>4){const c=document.querySelector('.audlist .cur');if(c)c.scrollIntoView({block:'center'})}
}
let immT=0;function immIdle(){const rd=$('#reader');const it=$('#immt');if(it)it.textContent=($('#rtitle')||{}).textContent||'';rd.classList.remove('idle');clearTimeout(immT);if(rd.classList.contains('imm'))immT=setTimeout(()=>rd.classList.add('idle'),2500)}
$('#reader').addEventListener('touchstart',()=>{if($('#reader').classList.contains('imm'))immIdle()},{passive:true});
function markEmpty(id){
 $('#reader').classList.add('rempty');
 S.empty[id]=1;delete S.lib[id];delete S.dl[id];save();results=results.filter(b=>b.id!==id);Object.keys(shelfCache).forEach(k=>{shelfCache[k]=shelfCache[k].filter(b=>b.id!==id)});
 lstate(`<i class="ph-duotone ph-book-open" style="font-size:48px;color:var(--gold)"></i><b>هذا الكتاب فارغ بالمصدر</b><span>ما بيه نص أو بيه صفحة وحدة بس، فشلناه من النتائج حتى ما يطلعلك مرة ثانية.</span><button class="btn" data-act="rclose">رجوع</button>`);
}
function lstate(html){$('#page').innerHTML=`<div class="lstate">${html}</div>`}
let libList='',confirmDel='',askCb=null;
/* نافذة إدخال نص تعمل في أي مكان (خارج القارئ) */
function askText(title,val,cb){if($('#reader.on')){rmodal(title,val,cb);return}askCb=cb;sheetOn(`<h3 style="margin:0 0 12px">${esc(title)}</h3><input id="askv" class="askin" dir="auto" value="${esc(val||'')}" maxlength="80"><div class="acts" style="margin-top:14px"><button class="btn full" data-asksave="1"><i class="ph-bold ph-check"></i> حفظ</button><button class="btn alt" data-act="close">إلغاء</button></div>`);setTimeout(()=>{const i=$('#askv');if(i){i.focus();i.onkeydown=e=>{if(e.key==='Enter')$('[data-asksave]').click()}}},120)}
function listPicker(id){const b=getB(id);if(!b)return;
 sheetOn(`<h3 style="margin:0 0 4px">أضف «${esc(b.t.slice(0,40))}» إلى قائمة</h3><p class="mut" style="margin:0 0 12px;font-size:13px">قوائم قراءة تنشئها بنفسك، مثل: «للصيف» أو «كتب الفقه»</p>
 ${S.lists.map(L=>`<button class="row lrow" data-lpick="${L.id}|${esc(id)}" style="grid-template-columns:40px 1fr auto"><i class="ph-${L.books.includes(id)?'fill':'duotone'} ph-${L.books.includes(id)?'check-circle':'list-bullets'}" style="font-size:26px;color:var(--gold)"></i><div><h4 style="margin:0">${esc(L.n)}</h4><div class="mut">${ar(L.books.length)} كتاب</div></div></button>`).join('')||'<p class="mut">لا توجد قوائم بعد.</p>'}
 <div class="acts" style="margin-top:12px"><button class="btn full" data-lnew="${esc(id)}"><i class="ph-bold ph-plus"></i> قائمة جديدة</button><button class="btn alt" data-open="${esc(id)}">رجوع</button></div>`)}
function logHist(id){S.lastOpen={id,at:Date.now()};S.hist=S.hist.filter(h=>h.id!==id);S.hist.unshift({id,at:Date.now()});if(S.hist.length>150)S.hist.length=150;save()}
const PDFSRC=new Set(['cm','qu','aub','hs','unep','cg','wl']);
async function openReader(id,jump){$('#reader').classList.remove('rempty');
 const b=getB(id);if(!b)return;logHist(id);
 if(b.src==='kt'||b.src==='nr'){if(b.tw&&getB(b.tw)){openReader(b.tw,jump);return}ensureEntry(b);window.open(b.link,'_blank','noopener');return}
 if(S.dl[id]&&S.dl[id].kind==='pages'&&!jump){openPages(id);return}
 if(S.dl[id]&&S.dl[id].kind==='pdf'&&b.kind==='ia'&&!S.dl[id].vols&&S.dl[id].size<1200000){await removeDownload(id);toast('التنزيل السابق كان ناقصاً (الغلاف فقط) — نزّله من جديد')}
 if(S.dl[id]&&S.dl[id].kind==='pdf'&&!jump){openPDF(id);return}
 if(b.src==='af'&&!jump){try{toast('جارٍ فتح الكتاب…');const P=await afParts(b);if(P.parts.every(p=>p.u)){if(P.parts.length>1){b.rvols=P.parts.map(p=>({l:p.l,u:p.u}));S.books[id]=b;save();const E=S.lib[id];const k=E&&E.pdfv!=null&&b.rvols[E.pdfv]?+E.pdfv:0;openPDF(id,k,b.rvols[k].u)}else openPDF(id,null,P.parts[0].u);return}afExtCard(id,b,P);return}catch(e){}}
 if((b.src==='who'||b.src==='loc'||PDFSRC.has(b.src))&&!jump){openPDF(id,null,b.link);return}
 if(b.kind==='hw'&&!jump&&hwForce!==id){openHwPdf(id);return}hwForce='';
 ensureEntry(b);closeSheet();
 const e=S.lib[id];if(jump){e.part=jump.part;e.p=jump.p}
 R={id,b,parts:null,pages:null,lazy:false,toc:null,restore:!jump};
 const rd=$('#reader');rd.classList.remove('fr');$('#frame').innerHTML='';
 $('#rtitle').textContent=b.t;$('#rext').href=extUrl(b);
 applyR();rd.classList.add('on');rStart=Date.now();
 if(b.kind==='audio'||(b.kind==='ia'&&b.media==='audio')){openAudio(b);return}
 if(b.kind==='ia'||b.kind==='comic'||b.kind==='libiq'||b.kind==='gb'||b.kind==='sw'||b.kind==='aco'||b.kind==='scribd'||b.kind==='link'||(b.kind==='gut'&&!b.txt)){openFrame(b);return}
 $('#page').innerHTML=ldHTML();ldRun($('#page'));
 try{
  if(b.kind==='tr'){
   const g=await getVia(`${TRB}/book?id=${b.ref}&include=indexes&ver=3`,20000);const j=await g.r.json();
   const hs=((j.indexes||{}).headings||[]).filter(h=>h.page&&h.title);const est=Math.max(e.trTotal||0,...hs.map(h=>+h.page),20)+10;
   R.parts=[{t:b.t}];R.toc=hs;R.lazy=true;R.pages=new Array(e.trTotal||est).fill(null);e.parts=1;e.pages=R.pages.length;
   if(!b.a&&j.meta&&j.meta.info){const m=String(j.meta.info).match(/المؤلف[:：]\s*([^\n]+)/);if(m){b.a=m[1].trim().slice(0,60);remember(b)}}
   e.p=Math.max(1,Math.min(e.p||1,R.pages.length));await ensurePage(e.p);save();drawPage(0);prefetchTr(e.p);
  }else if(b.kind==='ab'){
   const V=abV(b);let off=1;R.parts=[{t:b.t}];R.toc=V.length>1?V.map((v,i)=>{const o={title:'الجزء '+ar(i+1),page:off,level:1};off+=v.n;return o}):null;R.lazy=true;R.pages=new Array(abN(b)).fill(null);e.parts=1;e.pages=R.pages.length;
   e.p=Math.max(1,Math.min(e.p||1,R.pages.length));if(!(await ensurePage(e.p)))throw new Error('net');save();drawPage(0);prefetchTr(e.p);
  }else if(b.kind==='nahj'){
   const d=await nahjData();const {blocks,marks}=nahjBlocks(d);R.parts=[{t:b.t}];e.parts=1;{const lim=njLim();R.pages=njPaginate(blocks,lim);if(e.njv!==2){njMigrate(e,b.id,paginate(blocks),R.pages);e.njv=2;e.njl=lim}else if(e.njl!==lim){njMigrate(e,b.id,njPaginate(blocks,e.njl||2600),R.pages);e.njl=lim}}e.pages=R.pages.length;
   const pos=new Map();R.pages.forEach((pg,i)=>pg.forEach(x=>pos.set(x,i+1)));R.toc=marks.map(m=>({title:m.title,page:pos.get(m.b),level:m.level,sec:m.sec,key:m.key}));
   if(njJump){const t=R.toc.find(x=>x.sec===njJump||x.key===njJump);if(t)e.p=t.page;njJump=null}
   e.p=Math.max(1,Math.min(e.p||1,e.pages));save();drawPage(0);
  }else if(b.kind==='wiki'){
   const root=await wikiParse(b.key);
   const txtLen=root.blocks.reduce((s,x)=>s+x.t.length,0);
   /* فصول ويكي الكتب أحياناً مو مربوطة بالصفحة الأولى: نجيبها من قائمة صفحات الكتاب */
   const isWb=String(b.key).startsWith('wb:');let ps=root.parts;
   if(isWb&&ps.length<2){const T=b.key.slice(3);try{const aj=await getJSON(`https://ar.wikibooks.org/w/api.php?action=query&list=allpages&apnamespace=0&apfilterredir=nonredirects&aplimit=200&apprefix=${enc(T+'/')}&format=json&origin=*`);const q=((aj.query||{}).allpages||[]).map(x=>({t:x.title.slice(T.length+1),ref:'wb:'+x.title}));if(q.length)ps=q}catch(e){}}
   if(isWb&&ps.length&&(txtLen>=1500||ps.length===1))ps=[{t:'المقدمة',ref:b.key},...ps];
   if(ps.length>=2&&(txtLen<1500||isWb)){R.parts=ps;e.parts=ps.length}else{R.parts=[{t:b.t,ref:b.key}];R.root=root;e.parts=1}
   if(e.parts===1&&txtLen<1300){markEmpty(id);return}
   await loadPart(e.part||0,e.p||1);
  }else if(b.kind==='hw'){
   const blocks=await hwBook(b);$('#rtitle').textContent=b.t;R.parts=[{t:b.t}];e.parts=1;R.pages=paginate(blocks);e.pages=R.pages.length;
   const pos=new Map();R.pages.forEach((pg,i)=>pg.forEach(x=>pos.set(x,i+1)));const hs=blocks.filter(x=>x.k==='h');if(hs.length>1)R.toc=hs.map(x=>({title:x.t,page:pos.get(x)})).filter(x=>x.page);
   if(e.hwp){if(!jump)e.p=Math.round((e.pct||0)/100*e.pages);delete e.hwp}e.p=Math.max(1,Math.min(e.p||1,e.pages));save();drawPage(0);
  }else if(b.kind==='gut'){
   let txt=await IDB.get('g:'+b.ref).catch(()=>null);if(!txt){const g=await getVia(b.txt,20000);txt=await g.r.text();IDB.set('g:'+b.ref,txt).catch(()=>{})}const blocks=gutText(txt);
   R.parts=[{t:b.t}];e.parts=1;R.pages=paginate(blocks);e.pages=R.pages.length;e.p=Math.min(e.p||1,e.pages);save();drawPage(0);
  }
 }catch(err){
  if(b.kind==='gut'){openFrame(b);return}
  lstate(`<b>تعذّر تحميل الكتاب</b><span>تأكد من الإنترنت وحاول مرة ثانية.</span><button class="btn" data-read="${esc(id)}">إعادة المحاولة</button><a class="ext" href="${esc(extUrl(b))}" target="_blank" rel="noopener">فتح في المصدر ↗</a>`);
 }
}
async function loadPart(i,p){
 const e=S.lib[R.id];i=Math.max(0,Math.min(i,R.parts.length-1));
 if(R.parts.length>1||!R.root){$('#page').innerHTML=ldHTML('جارٍ تحميل الجزء…',0,esc(R.parts[i].t));ldRun($('#page'));const d=R.parts.length>1?await wikiParse(R.parts[i].ref):R.root;R.pages=paginate(d.blocks)}
 else R.pages=paginate(R.root.blocks);
 e.part=i;e.pages=R.pages.length;e.p=Math.max(1,Math.min(p===-1?R.pages.length:p||1,R.pages.length));save();drawPage(0);
 if(R.parts.length>1&&i+1<R.parts.length)wikiParse(R.parts[i+1].ref).catch(()=>{});
}
function openFrame(b){
 if(b.kind==='comic'){$('#reader').classList.add('fr');const e=S.lib[b.id];if(e){e.pages=0;save()}
  const slug=b.ref,n=b.n||(PC_EP.findIndex(x=>x[0]===slug)+1);let p=1;const fr=$('#frame');
  fr.innerHTML=`<div class="comicv" dir="ltr"><div class="cmhd"><b>${esc(b.t)}</b><small>Pepper&amp;Carrot · David Revoy · CC-BY 4.0</small></div><div class="cmpgs"></div><div class="cmend">نهاية الحلقة</div></div>`;
  const box=fr.querySelector('.cmpgs');const add=()=>{const im=new Image();im.decoding='async';im.alt='';im.src=pcImg(slug,n,p);const k=p;im.onload=()=>{if(k===p-1&&k<30)add()};im.onerror=()=>{im.remove();if(k===1)box.innerHTML='<div class="lstate" style="color:#999"><b>تعذّر تحميل الصفحات</b><span>تأكد من الإنترنت</span></div>'};box.appendChild(im);p++};add();
  return}
 if(b.kind==='aco'||(b.kind==='ia'&&b.media!=='audio'&&!b.noscan)){openScan(b);return}
 if(b.kind==='scribd'){/* Scribd يضع تحقّقاً من المتصفح يمنع عرضه داخل التطبيقات على آيفون: يُفتح في موقعه */
  const rd=$('#reader');rd.classList.add('fr');const paid=/book|audiobook/.test(b.stype||'');
  $('#frame').innerHTML=`<div class="swcard">${b.cover?`<img src="${esc(b.cover)}" alt="" style="aspect-ratio:.75">`:cover(b)}<h3>${esc(b.t)}</h3>${b.a?`<div class="mut">${esc(b.a)}</div>`:''}<a class="btn full" href="${esc(b.link)}" target="_blank" rel="noopener"><i class="ph-fill ph-arrow-square-out"></i> افتح المستند في Scribd</a><small class="mut">${paid?'هذا كتاب من مكتبة Scribd المدفوعة ويحتاج اشتراكاً.':'Scribd لا يسمح بعرض مستنداته داخل التطبيقات على آيفون، فيفتح في موقعه أو تطبيقه. المستند محفوظ في مكتبتك للرجوع إليه.'}</small></div>`;return}
 const rd=$('#reader');rd.classList.add('fr');
 if(b.kind==='sw'){/* StoryWeaver لا يسمح بالعرض داخل التطبيقات: تُفتح القصة في موقعه */
  const u=`https://storyweaver.org.in/ar/stories/${b.ref}`;const e=S.lib[b.id];if(e){e.pages=0;save()}
  $('#frame').innerHTML=`<div class="swcard">${b.cover?`<img src="${esc(b.cover)}" alt="">`:cover(b)}<h3>${esc(b.t)}</h3>${b.a?`<div class="mut">${esc(b.a)}</div>`:''}${b.d?`<p>${esc(b.d)}</p>`:''}<a class="btn full" href="${esc(u)}" target="_blank" rel="noopener"><i class="ph-fill ph-book-open-text"></i> اقرأ القصة المصوّرة</a><small class="mut">تُفتح في موقع StoryWeaver المجاني (قصص بترخيص مفتوح)، ثم ارجع للتطبيق بسهولة.</small></div>`;return}
 const src=b.kind==='gb'?`https://books.google.com/books?id=${enc(b.ref)}&printsec=frontcover&output=embed&hl=ar`:b.kind==='sw'?`https://storyweaver.org.in/stories/${b.ref}`:b.kind==='aco'?`https://sites.dlib.nyu.edu/viewer/books/${enc(b.ref)}/1?embed=1&lang=ar`:b.kind==='scribd'?`https://www.scribd.com/embeds/${enc(b.ref)}/content?start_page=1&view_mode=scroll`:b.kind==='libiq'?lqUrl(b):b.kind==='ia'?`https://archive.org/embed/${enc(b.ref)}`:b.kind==='gut'?b.html:b.link;
 const e=S.lib[b.id];e.pages=0;save();
 if(!src){$('#frame').innerHTML=`<div class="lstate" style="color:#555"><b>لا يوجد رابط قراءة لهذا الكتاب</b></div>`;return}
 if(b.kind==='link'&&/epub/i.test(b.ltype||src)){$('#frame').innerHTML=`<div class="lstate" style="color:#555"><b>هذا الكتاب بصيغة EPUB</b><span>افتحه بتطبيق الكتب في جهازك.</span><a class="btn" href="${esc(src)}" target="_blank" rel="noopener">فتح / تحميل ↗</a></div>`;return}
 $('#frame').innerHTML=`<iframe src="${esc(src)}" allow="fullscreen" referrerpolicy="no-referrer-when-downgrade" title="${esc(b.t)}"></iframe><div class="fbar"><span style="flex:1">إذا لم يظهر الكتاب، افتحه من المصدر مباشرة.</span>${b.kind==='aco'?`<button data-acopdf="${esc(b.id)}" style="font-weight:700;color:var(--gold)">PDF ⤓</button>`:''}<a href="${esc(extUrl(b))}" target="_blank" rel="noopener">فتح ↗</a><button aria-label="إخفاء" onclick="this.parentNode.remove()">✕</button></div><div class="ldov">${ldHTML()}</div>`;{const fr=$('#frame'),ov=fr.querySelector('.ldov'),LD=ldRun(ov),ifr=fr.querySelector('iframe');const fin=()=>{LD.done();setTimeout(()=>{ov.classList.add('out');setTimeout(()=>ov.remove(),350)},250)};ifr.addEventListener('load',fin,{once:true});setTimeout(()=>{if(ov.isConnected)fin()},25000)}
 if(b.kind==='libiq')lqPosUI(b)}
/* المكتبة العراقية: قارئها موقع خارجي وما يخبرنا بالصفحة، فنحفظ المجلد والصفحة اللي يسجلها القارئ ونفتح عليها المرة الجاية */
const lqPos=b=>(S.lib[b.id]||{}).lq||null;
const lqUrl=b=>{const q=lqPos(b)||{};return `https://reader.lib.iq/?bookId=${b.ref}&page=${q.p||1}&volume=${q.v||1}&section=1&lang=ar`};
function lqPosUI(b){const q=lqPos(b)||{};if(q.p)setTimeout(()=>toast(`رجعناك للمجلد ${ar(q.v||1)}، الصفحة ${ar(q.p)}`),900)}
/* نافذة الحفظ تطلع بس من تضغط رجوع، حتى ما تغطي القراءة */
function lqAskUI(){if(!R||!R.b||document.querySelector('.lqask'))return;const q=lqPos(R.b)||{};const d=document.createElement('div');d.className='lqask';
 d.innerHTML=`<div class="lqbox" role="dialog" aria-label="حفظ مكان القراءة"><b><i class="ph-fill ph-bookmark-simple"></i> وين وصلت بالكتاب؟</b><small>سجّل المجلد والصفحة حتى ترجعلها مباشرة المرة الجاية</small><div class="lqf"><label>المجلد<input id="lqv" type="number" inputmode="numeric" min="1" value="${q.v||1}"></label><label>الصفحة<input id="lqp" type="number" inputmode="numeric" min="1" value="${q.p||''}" placeholder="مثلاً ٤٩"></label></div><div class="lqbt"><button class="lqsv" data-act="lqask">حفظ وخروج</button><button class="lqsk" data-act="lqask" data-skip="1">خروج بدون حفظ</button></div></div>`;
 d.addEventListener('click',e=>{if(e.target===d)d.remove()});document.body.appendChild(d);setTimeout(()=>{const i=$('#lqp');if(i)i.focus()},120)}
function lqSaveNow(){if(!R||!R.b||R.b.kind!=='libiq')return false;const p=+(($('#lqp')||{}).value||0),v=+(($('#lqv')||{}).value||1);if(!p)return false;const e=S.lib[R.b.id];if(!e)return false;
 e.lq={v:Math.max(1,v),p:Math.max(1,p),at:Date.now()};e.p=p;e.pct=e.pct||1;save();R.lqSaved=1;toast('انحفظ مكانك، ترجعله من تفتح الكتاب');return true}
function applyR(){
 const r=$('#reader'),s=S.set;r.dataset.t=s.theme;
 const MG=[[12,900],[20,800],[28,760],[40,680],[56,600]],mg=MG[Math.max(0,Math.min(4,s.mg??2))];r.style.setProperty('--rmgx',mg[0]+'px');r.style.setProperty('--rmw',mg[1]+'px');
 r.style.setProperty('--rs',s.fs+'px');r.style.setProperty('--rl',s.lh);r.style.setProperty('--rf',`"${s.font}",Amiri,serif`);
 $('#fonts').innerHTML=FONTS.map(f=>`<button style="font-family:'${f[0]}';${s.font===f[0]?'background:var(--plumbg);color:#fff':''}" data-font="${f[0]}">${f[1]}</button>`).join('');
 $('#thm').innerHTML=thm();
}
/* القفز من مصدر «اسأل مداد» إلى الصفحة اللي بيها المقطع، ووميض على الفقرة */
let ASKJ=null;
function askJumpText(){if(!ASKJ||!R||ASKJ.id!==R.id||!R.pages||!ASKJ.snip)return;const sn=askN(ASKJ.snip).slice(0,70);const e=S.lib[R.id];let hit=-1;
 if(sn.length>8){const k=sn.slice(0,40);for(let i=0;i<R.pages.length&&hit<0;i++){if(askN(blocksText(R.pages[i])).includes(k))hit=i}}
 if(hit<0&&ASKJ.p&&!ASKJ.seg)hit=Math.min(R.pages.length,ASKJ.p)-1;const k2=sn.slice(0,30);ASKJ=null;if(hit<0)return;e.p=hit+1;
 setTimeout(()=>{const els=[...document.querySelectorAll('#page p,#page h2,#page h3')];const el=els.find(x=>askN(x.textContent).includes(k2.slice(0,22)));if(el){el.scrollIntoView({block:'center'});el.classList.add('askflash');setTimeout(()=>el.classList.remove('askflash'),3200)}},450)}
const NJ_IC={khutab:'megaphone-simple',kutub:'envelope-simple-open',hikam:'quotes'};
/* كل خطبة/كتاب/حكمة بطاقة لحالها بلون نوعها، وإذا كملت من الصفحة اللي قبلها تبين «تتمة» */
function njGroup(blocks,arr){let out='',open=false;const close=()=>{if(open){out+='</section>';open=false}};
 blocks.forEach((b,i)=>{
  if(b.k==='H'){close();out+=arr[i];return}
  if(b.k==='n'){close();out+=`<section class="njk t-${b.sec}" style="--d:${Math.min(i,8)*40}ms"><header class="njn"><span class="njb"><i class="ph-fill ph-${NJ_IC[b.sec]||'scroll'}"></i>${b.lbl} ${ar(b.num)}</span>${NJ_SG[b.sec]?`<button class="njls" data-nja="${b.sec}:${b.num}" aria-label="اسمعها"><i class="ph-fill ph-headphones"></i></button>`:''}<button class="njcp" data-act="njcp" aria-label="نسخ"><i class="ph ph-copy"></i></button>${b.t?`<h4>${esc(b.t)}</h4>`:''}</header>`;open=true;return}
  if(!open){const o=b.own;out+=`<section class="njk cont${o?' t-'+o.sec:''}">${o?`<header class="njn"><span class="njb sm"><i class="ph ph-arrow-bend-down-left"></i>تتمة ${o.lbl} ${ar(o.num)}</span></header>`:''}`;open=true}
  out+=arr[i]});close();return out}
function drawPage(dir){askJumpText();
 const e=S.lib[R.id],p=e.p,blocks=R.pages[p-1]||[];
 const am=ANN()[R.id]||{},part=e.part||0;
 const pg=$('#page');pg.style.setProperty('--ry',dir?(dir>0?'-38deg':'38deg'):'0deg');pg.style.setProperty('--org',dir>0?'right center':dir<0?'left center':'center');if(dir)buzz();pg.style.animation='none';void pg.offsetWidth;pg.style.animation='';
 const ptitle=R.parts.length>1?R.parts[part].t:'';
 const head=p===1&&R.parts.length>1?`<h5>${esc(ptitle)}</h5>`:'';
 const bodyArr=blocks.map((b,i)=>{if(b.k==='h')return `<h4>${esc(b.t)}</h4>`;if(b.k==='H')return `<div class="njbab"><i></i><h3>${esc(b.t)}</h3>${b.sub?`<small>${esc(b.sub)}</small>`:''}<i></i></div>`;if(b.k==='n')return `<div class="njn"><span>${b.lbl} ${ar(b.num)}</span>${b.t?`<h4>${esc(b.t)}</h4>`:''}</div>`;if(b.k==='s')return `<h5 class="njs">${esc(b.t)}</h5>`;const a=am[`${part}:${p}:${i}`]||{};const t=a.text!=null?a.text:b.t;
  const inner=t.includes('\t')?t.split('\t').map(x=>`<span>${esc(x)}</span>`).join(''):esc(t);
  return `<p data-i="${i}" class="${b.k==='v'?'verse ':''}${t.includes('\t')?'bayt ':''}${a.c?'c-'+a.c+' ':''}${a.text!=null?'edited':''}">${inner}${a.note?`<button class="nb" data-note="${i}" aria-label="ملاحظة"><i class="ph-fill ph-note"></i></button>`:''}</p>${a.add?`<p class="mine" data-i="${i}">${esc(a.add)}</p>`:''}`});const body=bodyArr.join('');
 const isNj=R.b.kind==='nahj';pg.classList.toggle('njpg',isNj);
 pg.innerHTML=`<div class="pw"><div class="rh"><span>${esc(R.b.t)}</span><span>${esc(ptitle)}</span></div>${head}${isNj?njGroup(blocks,bodyArr):body}<div class="rf">${ar(p)}</div></div>`;
 pg.scrollTop=0;if(R.restore){R.restore=false;if(e.sy>0&&e.syp===`${part}:${p}`){const y=e.sy;requestAnimationFrame(()=>{pg.scrollTop=y*pg.scrollHeight})}if(p>1||part>0)toast(`رجعناك لمكانك: صفحة ${ar(p)}`)}const pr=$('#rprog');pr.max=R.pages.length;pr.value=p;rfill(pr);
 const parts=R.parts.length;e.pct=(part+p/R.pages.length)/parts*100;save();
 $('#rpg').textContent=R.b.kind==='ab'?abLb(R.b,p):`صفحة ${ar(p)} من ${ar(R.pages.length)}${parts>1?` · الجزء ${ar(part+1)} من ${ar(parts)}`:''}`;
 $('#rleft').textContent=`${ar(Math.round(e.pct))}٪`;$('#rib').style.width=e.pct+'%';
 $('#rmark').classList.toggle('on',hasMark(e,part+':'+p));
}
async function ensurePage(p){if(!R||!R.lazy||R.pages[p-1])return true;
 try{R.pages[p-1]=await pgOf(R.b,p);R.nerr=0;return true}catch(err){R.nerr=R.b.kind==='ab'&&!err.end;if(R.nerr)return false;const e=S.lib[R.id];if(p>1){R.pages.length=p-1;e.trTotal=p-1;e.pages=p-1;save()}return false}}
function prefetchTr(p){if(!R||!R.lazy)return;[p+1,p+2].forEach(n=>{if(n<=R.pages.length&&!R.pages[n-1]){const r0=R;pgOf(R.b,n).then(bl=>{if(R===r0&&R.lazy)R.pages[n-1]=bl}).catch(()=>{})}})}
async function turn(d){
 if(!R||!R.pages)return;stopTTS();closeAnn();
 const e=S.lib[R.id],n=e.p+d;
 if(n>R.pages.length){if((e.part||0)<R.parts.length-1){await loadPart((e.part||0)+1,1);return}e.s='done';save();toast('مبروك! أنهيت الكتاب 🎉');return}
 if(n<1){if((e.part||0)>0){await loadPart((e.part||0)-1,-1)}return}
 if(R.lazy&&!(await ensurePage(n))){if(R&&R.nerr){toast('ما وصلت الصفحة، تأكد من النت وجرّب مرة ثانية');return}if(d>0){e.s='done';save();toast('وصلت لنهاية الكتاب 🎉')}return}
 e.p=n;e.last=Date.now();if(d>0)S.stat.pages=(S.stat.pages||0)+1;save();drawPage(d);if(R.lazy)prefetchTr(n);
}
function stopTTS(){try{speechSynthesis.cancel()}catch(e){}$('#tts').classList.remove('on')}
function closeReader(){try{if(R&&R.quran)qSavePos()}catch(e){}S.lastOpen=null;S.qOpen=null;setTimeout(askBackNow,30);document.querySelectorAll('.qresume').forEach(x=>x.remove());closeFind();{const fb=$('#fbar');if(fb)fb.classList.remove('on')}try{save()}catch(e){}setTimeout(()=>{try{const qa=$('#qaudio');if(window.__pendingSW&&!(qa&&!qa.paused)&&!(MFDA&&!MFDA.paused))location.reload()}catch(e){}},400);
 stopTTS();try{if(R&&R.audio)R.audio.pause()}catch(e){}setTimeout(qMini,50);
 $('#rmta').style.display='';$('[data-act=rmsave]').style.display='';{const qb=$('#qtaf');if(qb)qb.remove()}
 const mins=Math.max(1,Math.round((Date.now()-rStart)/60000));
 S.days[today()]=(S.days[today()]||0)+mins;save();if(S.days[today()]>=S.set.goal)rmdDone();
 hlMode=false;closeAnn();$('#rmodal').classList.remove('on');$('#reader').classList.remove('hlm','imm','idle','pdfai');$('#raip').classList.remove('on');$('#hlb').classList.remove('on');if(pdfIO){pdfIO.disconnect();pdfIO=null}try{if(document.fullscreenElement)document.exitFullscreen()}catch(e){}
 $('#reader').classList.remove('on');$('#frame').innerHTML='';document.querySelectorAll('.pnl').forEach(x=>x.classList.remove('on'));if(R&&R.mf&&tab==='mafatih'&&!mfQ){const V=$('#view'),y=V.scrollTop,n=document.querySelector('.mgn'),x=n&&n.scrollLeft;asSet(0);render();V.scrollTop=y;const m=document.querySelector('.mgn');if(m&&x)m.scrollLeft=x}R=null;
 /* نرجع لنفس مكان الكتاب: صفحة الاستكشاف/القسم تبقى كما هي بدون إعادة رسم، والبقية تُعاد مع حفظ موضع التمرير */
 {const v=$('#view'),y=v.scrollTop;if(tab==='explore'&&v.firstChild){}else{render();v.scrollTop=y;requestAnimationFrame(()=>{v.scrollTop=y})}}
}
/* العلامات: متوافقة مع الصيغة القديمة (نص "جزء:صفحة") والجديدة {k,n,at} */
const mkOf=m=>typeof m==='string'?{k:m,n:'',at:0}:m;
const marksOf=e=>(e&&e.marks||[]).map(mkOf);
const hasMark=(e,k)=>marksOf(e).some(m=>m.k===k);
let tocTab='toc';
/* ===== البحث داخل الكتاب: شاشة كاملة، نتائج مرتبة حسب الفصل ===== */
function normMap(raw){let n='',map=[];for(let i=0;i<raw.length;i++){const c=raw[i];if(/[ً-ٟـٰۖ-ۭ]/.test(c))continue;n+=c==='ٱ'?'ا':norm(c);map.push(i)}map.push(raw.length);return {n,map}}
/* توسيع التظليل للكلمة كاملة حتى ما تنقطع الحروف العربية المتصلة */
function wordSpan(D,st,en){const B=/[\s.,،؛:!?؟«»"()\[\]{}﴿﴾\-]/;while(st>0&&!B.test(D[st-1]))st--;while(en<D.length&&!B.test(D[en]))en++;return [st,en]}
const reEsc=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function findRe(nq){return (R.fmode||'w')==='w'?new RegExp(`(?:^|[^\\u0621-\\u064A0-9a-z])(?:وال|فال|بال|كال|ولل|لل|ال|و|ف|ب|ل|ك)?(${reEsc(nq)})`,'g'):new RegExp(`(${reEsc(nq)})`,'g')}
function chapOf(p){const t=R._tocS||(R._tocS=(R.toc||[]).filter(x=>x.page).slice().sort((a,b)=>a.page-b.page));let c='';for(const x of t){if(x.page<=p)c=x.title;else break}return c}
function findIn(q){R.findQ=q;const box=$('#rfres'),cnt=$('#rfcount');if(!box)return;const nq=norm(q.trim());
 if(nq.length<2){R.fres=[];box.innerHTML=`<div class="rfempty"><i class="ph-duotone ph-text-aa"></i><b>ابحث داخل «${esc(R.b.t)}»</b><span>اكتب كلمة من حرفين أو أكثر. البحث يتجاهل التشكيل والهمزات.</span></div>`;if(cnt)cnt.textContent='';return}
 const res=[];R.fres=res;const re=findRe(nq),MAX=300;
 (R.pages||[]).forEach((pg,i)=>pg.forEach(b=>{if(!b.t||res.length>=MAX)return;const raw=String(b.t),{n,map}=normMap(raw);re.lastIndex=0;let m;while((m=re.exec(n))&&res.length<MAX){const st=m.index+m[0].length-m[1].length;{const [wa,wb]=wordSpan(raw,map[st],map[st+nq.length]);res.push({p:i+1,raw,a:wa,b:wb})}if(m[0].length===0)re.lastIndex++}}));
 if(cnt)cnt.textContent=res.length?`${res.length>=MAX?'أكثر من ٣٠٠':ar(res.length)} نتيجة`:'';
 if(!res.length){box.innerHTML=`<div class="rfempty"><i class="ph-duotone ph-magnifying-glass-minus"></i><b>ما لگينا «${esc(q.trim())}»</b><span>${(R.fmode||'w')==='w'?'جرّب «جزء من كلمة» حتى يشمل الكلمات اللي تحتوي هذي الحروف.':'جرّب كلمة ثانية أو تهجئة مختلفة.'}${R.lazy?'<br>هذا الكتاب يتحمّل صفحة صفحة، فالبحث يشمل الصفحات اللي فتحتها فقط.':''}</span></div>`;return}
 let last='',h='';res.forEach((r,ri)=>{const ch=chapOf(r.p);if(ch&&ch!==last){h+=`<div class="rfch"><i class="ph-fill ph-bookmark-simple"></i>${esc(ch)}</div>`;last=ch}
  const a=Math.max(0,r.a-55),e=Math.min(r.raw.length,r.b+75);const pre=r.raw.slice(a,r.a),hit=r.raw.slice(r.a,r.b),post=r.raw.slice(r.b,e);
  h+=`<button class="fres" data-tj="${r.p}" data-fq="1" data-fi="${ri}"><span class="frp"><small>صفحة</small><b>${ar(r.p)}</b></span><span class="frt">${a?'…':''}${esc(pre)}<mark>${esc(hit)}</mark>${esc(post)}${e<r.raw.length?'…':''}</span></button>`});
 if(R.lazy)h+='<p class="rfnote">هذا الكتاب يتحمّل صفحة صفحة، فالبحث يشمل الصفحات اللي فتحتها فقط.</p>';
 box.innerHTML=h;box.scrollTop=0}
function openFind(){if(R&&R.quran){openQSearch();return}if(!R||!R.pages){toast('البحث متاح للكتب النصية');return}$('#rtocp').classList.remove('on');$('#rsetp').classList.remove('on');$('#raip').classList.remove('on');
 let v=$('#rfv');if(!v){v=document.createElement('div');v.id='rfv';v.className='rfv';$('#reader').appendChild(v)}
 v.innerHTML=`<div class="rfh"><button class="rfx" data-act="rfvclose" aria-label="رجوع"><i class="ph-bold ph-arrow-right"></i></button><label class="rfin"><i class="ph-bold ph-magnifying-glass"></i><input id="rfind" type="search" placeholder="ابحث داخل الكتاب" value="${esc(R.findQ||'')}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"><button class="rfclr" data-act="rfclr" aria-label="مسح" ${R.findQ?'':'hidden'}><i class="ph-fill ph-x-circle"></i></button></label></div>
 <div class="rfopts"><div class="rfseg"><button class="${(R.fmode||'w')==='w'?'on':''}" data-fmode="w">كلمة</button><button class="${R.fmode==='a'?'on':''}" data-fmode="a">جزء من كلمة</button></div><span id="rfcount"></span></div><div id="rfres" class="rfres"></div>`;
 v.classList.add('on');const inp=$('#rfind');let ft;inp.oninput=()=>{const c=$('.rfclr');if(c)c.hidden=!inp.value;clearTimeout(ft);ft=setTimeout(()=>findIn(inp.value),200)};inp.onkeydown=e=>{if(e.key==='Enter'){inp.blur()}};findIn(R.findQ||'');
 const fit=()=>{const vv=window.visualViewport;if(!vv||!v.classList.contains('on'))return;v.style.height=vv.height+'px';v.style.top=vv.offsetTop+'px'};if(window.visualViewport&&!v._vv){v._vv=1;visualViewport.addEventListener('resize',fit);visualViewport.addEventListener('scroll',fit)}fit();
 setTimeout(()=>inp.focus(),50)}
/* البحث في القرآن الكريم: كل الآيات (النص الإملائي) تنحفظ بالجهاز بعد أول تحميل */
let QALL=null;
async function qAll(){if(QALL)return QALL;let a=await IDB.get('q:imlaei:v1').catch(()=>null);if(!a){const j=await qget('/quran/verses/imlaei',null);a=(j.verses||[]).map(v=>[v.verse_key,v.text_imlaei]);if(a.length>6000)IDB.set('q:imlaei:v1',a).catch(()=>{})}QALL=a;return a}
async function qFind(q){const box=$('#rfres'),cnt=$('#rfcount');if(!box)return;R.findQ=q;const nq=normMap(q.trim()).n;
 if(nq.length<2){box.innerHTML=`<div class="rfempty"><i class="ph-duotone ph-book-open"></i><b>ابحث في القرآن الكريم</b><span>اكتب كلمة من حرفين أو أكثر، مثل «الصبر» أو «رحمة». البحث يتجاهل التشكيل.</span></div>`;if(cnt)cnt.textContent='';return}
 let all;if(!QALL)box.innerHTML='<div class="rfempty"><span class="spin">◌</span><span>تحميل نص القرآن أول مرة…</span></div>';try{all=await qAll()}catch(e){box.innerHTML='<div class="rfempty"><i class="ph-duotone ph-wifi-slash"></i><b>تعذّر تحميل نص القرآن</b><span>يحتاج اتصال أول مرة فقط، وبعدها يشتغل بدون نت.</span></div>';return}
 if(($('#rfind')||{}).value!==q)return;
 const re=findRe(nq),res=[],MAX=300;
 for(const [k,t] of all){if(res.length>=MAX)break;const {n,map}=normMap(t);re.lastIndex=0;let m,hit=null;while((m=re.exec(n))){const st=m.index+m[0].length-m[1].length;(hit=hit||[]).push(wordSpan(t,map[st],map[st+nq.length]));if(!m[0].length)re.lastIndex++}if(hit)res.push({k,t,hit})}
 const tot=res.reduce((a,r)=>a+r.hit.length,0);
 if(cnt)cnt.textContent=res.length?`${res.length>=MAX?'أكثر من ٣٠٠':ar(res.length)} آية · ${ar(tot)} موضع`:'';
 if(!res.length){box.innerHTML=`<div class="rfempty"><i class="ph-duotone ph-magnifying-glass-minus"></i><b>ما لگينا «${esc(q.trim())}»</b><span>${(R.fmode||'w')==='w'?'جرّب «جزء من كلمة».':'جرّب كلمة ثانية.'}</span></div>`;return}
 let last=0,h='';res.forEach(r=>{const [c,a]=r.k.split(':').map(Number);if(c!==last){h+=`<div class="rfch"><i class="ph-fill ph-book-open"></i>سورة ${esc((QS&&QS[c-1]||{}).name_arabic||c)}</div>`;last=c}
  let out='',p=0;r.hit.forEach(([x,y])=>{if(x<p)return;out+=esc(r.t.slice(p,x))+'<mark>'+esc(r.t.slice(x,y))+'</mark>';p=y});out+=esc(r.t.slice(p));
  h+=`<button class="fres qres" data-qgo="${r.k}"><span class="frp"><small>آية</small><b>${qd(a)}</b></span><span class="frt">${out}</span></button>`});
 box.innerHTML=h;box.scrollTop=0}
function openQSearch(){let v=$('#rfv');if(!v){v=document.createElement('div');v.id='rfv';v.className='rfv';$('#reader').appendChild(v)}
 v.innerHTML=`<div class="rfh"><button class="rfx" data-act="rfvclose" aria-label="رجوع"><i class="ph-bold ph-arrow-right"></i></button><label class="rfin"><i class="ph-bold ph-magnifying-glass"></i><input id="rfind" type="search" placeholder="ابحث في القرآن الكريم" value="${esc(R.findQ||'')}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"><button class="rfclr" data-act="rfclr" aria-label="مسح" ${R.findQ?'':'hidden'}><i class="ph-fill ph-x-circle"></i></button></label></div>
 <div class="rfopts"><div class="rfseg"><button class="${(R.fmode||'w')==='w'?'on':''}" data-fmode="w">كلمة</button><button class="${R.fmode==='a'?'on':''}" data-fmode="a">جزء من كلمة</button></div><span id="rfcount"></span></div><div id="rfres" class="rfres qfres"></div>`;
 v.classList.add('on');v.dataset.q=1;const inp=$('#rfind');let ft;inp.oninput=()=>{const c=$('.rfclr');if(c)c.hidden=!inp.value;clearTimeout(ft);ft=setTimeout(()=>qFind(inp.value),220)};inp.onkeydown=e=>{if(e.key==='Enter')inp.blur()};qFind(R.findQ||'');qAll().catch(()=>{});
 const fit=()=>{const vv=window.visualViewport;if(!vv||!v.classList.contains('on'))return;v.style.height=vv.height+'px';v.style.top=vv.offsetTop+'px'};if(window.visualViewport&&!v._vv){v._vv=1;visualViewport.addEventListener('resize',fit);visualViewport.addEventListener('scroll',fit)}fit();setTimeout(()=>inp.focus(),50)}

function closeFind(){const v=$('#rfv');if(v){delete v.dataset.q;v.classList.remove('on');v.style.height='';v.style.top=''}const i=$('#rfind');if(i)i.blur()}
/* تمييز كلمة البحث داخل الصفحة بعد الانتقال */
function markFind(){const q=R&&R.findQ&&norm(R.findQ.trim());const pg=$('#page');if(!q||q.length<2||!pg)return;
 const tw=document.createTreeWalker(pg,NodeFilter.SHOW_TEXT);const nodes=[];let n;while(n=tw.nextNode())nodes.push(n);const re=findRe(q);
 let firstEl=null;nodes.forEach(node=>{const D=node.data,{n:nn,map}=normMap(D);re.lastIndex=0;const ms=[];let m;while((m=re.exec(nn))){const st=m.index+m[0].length-m[1].length;ms.push([map[st],map[st+q.length]]);if(!m[0].length)re.lastIndex++}
  for(let k=ms.length-1;k>=0;k--){let [st,en]=wordSpan(D,ms[k][0],ms[k][1]);if(k<ms.length-1&&en>ms[k+1][0])continue;const r=document.createRange();r.setStart(node,st);r.setEnd(node,Math.min(en,D.length));const mk=document.createElement('mark');mk.className='sfind';try{r.surroundContents(mk);firstEl=mk}catch(e){}}});
 const all=pg.querySelectorAll('mark.sfind');const k=R.fordinal||0;const tgt=all[Math.min(k,all.length-1)]||firstEl;all.forEach(x=>x.classList.remove('cur'));if(tgt){tgt.classList.add('cur');tgt.scrollIntoView({block:'center'})}}
function findBar(){let b=$('#fbar');if(!b){b=document.createElement('div');b.id='fbar';$('#reader').appendChild(b)}const n=(R.fres||[]).length;if(!n){b.classList.remove('on');return}
 b.innerHTML=`<button data-act="fprev" aria-label="النتيجة السابقة"><i class="ph-bold ph-caret-right"></i></button><button class="fbq" data-act="rfind"><i class="ph-bold ph-magnifying-glass"></i><b>${esc(R.findQ||'')}</b><span>${ar((R.fi||0)+1)} / ${ar(n)}</span></button><button data-act="fnext" aria-label="النتيجة التالية"><i class="ph-bold ph-caret-left"></i></button><button data-act="fclose" aria-label="إغلاق البحث"><i class="ph-bold ph-x"></i></button>`;b.classList.add('on')}
function pageSnippet(pg){const b=(pg||[]).find(x=>x.t&&x.k!=='n');return b?String(b.t).replace(/\s+/g,' ').slice(0,60):''}
/* ---------- المساعد الذكي (يعتمد على نص الكتاب الفعلي) ---------- */
let AI_ST=null,aiScope='chap';
const AI_ACTS=[['summary','لخّص','text-align-right'],['ideas','الأفكار الرئيسية','lightbulb'],['terms','اشرح المصطلحات','book-open-text'],['quiz','أسئلة مراجعة','exam'],['notes','لخّص ملاحظاتي','note-pencil']];
function blocksText(pg){return (pg||[]).map(b=>b.t?(b.k==='p'||b.k==='q'?b.t:'## '+b.t):'').filter(Boolean).join('\n')}
function aiRange(){if(R.pdfDoc){const N=R.pdfN,p=R.pdfP||1;return aiScope==='page'?[p,p]:[Math.max(1,p-2),Math.min(N,p+3)]}const e=S.lib[R.id]||{},p=e.p||1,N=R.pages.length;if(aiScope==='page')return [p,Math.min(N,p+1)];
 const hs=[];(R.toc&&R.toc.length?R.toc.map(t=>+t.page):[]).forEach(x=>x&&hs.push(x));if(!hs.length)R.pages.forEach((pg,i)=>{if(pg.some(b=>/^[hHn]$/.test(b.k)))hs.push(i+1)});
 const st=Math.max(...hs.filter(x=>x<=p),Math.max(1,p-6));const nx=hs.filter(x=>x>p).sort((a,b)=>a-b)[0];const en=Math.min(N,nx?nx-1:p+6,st+19);return [st,Math.max(st,en)]}
function aiFmt(t){let h=esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/^#{1,4}\s*(.+)$/gm,'<h5>$1</h5>').replace(/^\s*[-•*]\s+(.+)$/gm,'<li>$1</li>').replace(/^\s*(\d+)[.)-]\s+(.+)$/gm,'<li><b>$1.</b> $2</li>');
 h=h.replace(/\((?:ص|صفحة)\s*([\d٠-٩]+)\)/g,(m,n)=>{const v=+String(n).replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632);return v&&v<=(R.pages?R.pages.length:R.pdfN||0)?`<button class="pref" data-tj="${v}">ص ${ar(v)}</button>`:m});
 return h.split(/\n{2,}/).map(x=>/^<(h5|li)/.test(x.trim())?x.replace(/(<li>[\s\S]*<\/li>)/,'<ul>$1</ul>'):`<p>${x.replace(/\n/g,'<br>')}</p>`).join('')}
async function aiPanel(out){const p=$('#raip');if(!p)return;
 if(AI_ST===null){p.innerHTML='<div class="lstate"><span class="spin">◌</span></div>';try{AI_ST=(await getJSON('/api/ai',8000)).provider||''}catch(e){AI_ST='x'}}
 const [a,b]=aiRange();const notes=Object.keys((ANN()[R.id])||{}).length;
 p.innerHTML=`<div class="aih"><span class="aiic"><i class="ph-fill ph-sparkle"></i></span><div><b>المساعد الذكي</b><small class="mut">يشرح ويحلّل انطلاقاً من نص الكتاب، ويحيل إلى الصفحات</small></div></div>
 ${!AI_ST||AI_ST==='x'?`<div class="ainote"><i class="ph-duotone ph-info"></i><span>${AI_ST==='x'?'تعذّر الاتصال بخادم المساعد.':'المساعد الذكي غير مفعّل بعد على هذا التطبيق.'}</span></div>`:''}
 <div class="aiscope"><button class="${aiScope==='page'?'on':''}" data-aisc="page">هذه الصفحة</button><button class="${aiScope==='chap'?'on':''}" data-aisc="chap">الفصل الحالي</button><button class="${aiScope==='book'?'on':''}" data-aisc="book">الكتاب كله</button></div>
 <p class="mut" style="font-size:12px;margin:6px 0 10px">${aiScope==='book'?`النطاق: الكتاب كله (${ar(R.pages?R.pages.length:R.pdfN)} صفحة) — يختار المساعد أنسب الصفحات لسؤالك`:`النطاق: ${a===b?`صفحة ${ar(a)}`:`الصفحات ${ar(a)}–${ar(b)}`}`}</p>
 <div class="aiacts">${AI_ACTS.map(([k,l,ic])=>`<button data-ait="${k}" ${k==='notes'&&!notes?'disabled title="لا توجد ملاحظات أو تظليلات بعد"':''}><i class="ph-duotone ph-${ic}"></i>${l}</button>`).join('')}</div>
 <form class="aiask" data-aiform="1"><input id="aiq" placeholder="${aiScope==='book'?'اسأل عن أي موضوع بالكتاب، قارن، لخّص…':'اسأل عن محتوى هذا الجزء…'}" autocomplete="off" dir="auto"><button type="submit" aria-label="إرسال"><i class="ph-fill ph-paper-plane-tilt"></i></button></form>
 <div class="aiout" id="aiout">${out||''}</div>`;
 const f=p.querySelector('[data-aiform]');f.onsubmit=ev=>{ev.preventDefault();const v=$('#aiq').value.trim();if(v)aiRun('ask',v)}}
/* ===== «اسأل مداد»: حوار بالذكاء يعتمد فقط على محتويات التطبيق =====
   الاسترجاع يصير هنا بالجهاز (القرآن، مفاتيح الجنان، نهج البلاغة، وتفاسير الآية عند السؤال عنها)،
   ثم تُرسل أنسب المقاطع للخادم ليكتب الجواب منها فقط مع الإحالة لرقم كل مقطع */
const askN=t=>String(t||'').replace(/[ً-ٰٟۖ-ۭـ]/g,'').replace(/[ٱأإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[^ء-ي0-9\s]/g,' ').replace(/\s+/g,' ').trim();
const ASK_STOP=new Set('ما ماذا ماهو ماهي شنو شنهي شلون شكد ليش لماذا كيف هل من عن في على الى الي إلى او أو و ثم هذا هذه هذي ذلك تلك التي الذي اللي هو هي هم كان يكون مع بين عند كل اي أي قال قول يقول اريد أريد ابي اعرف أعرف معنى شرح اشرح وضح وضّح فسر فسّر تفسير الايه الايات ايه آية الاية اية سوره سورة كتاب الكتاب فرق الفرق خلاصه الخلاصه لخص ممكن رجاء لو قد لا لم لن ان إن انه أنه'.split(' ').map(askN));
function askTerms(q){const W=askN(q).split(' ').filter(w=>w.length>1&&!ASK_STOP.has(w));const out=new Set();W.forEach(w=>{let x=w.replace(/^(وال|بال|فال|كال|لل|ال)/,'');if(x.length<2)x=w;out.add(x)});return [...out].slice(0,10)}
function askScore(t,T){let s=0,d=0;for(const w of T){let i=t.indexOf(w),c=0;while(i>=0&&c<4){c++;i=t.indexOf(w,i+w.length)}if(c){d++;s+=c}}if(!d)return 0;const need=T.length>=3?2:1;return d<need?0:d*10+s}
let ASKC=null;
async function askCorpus(){if(ASKC)return ASKC;const C=[];
 try{const I=await mfIndex();const ps=I&&I.parts?I.parts:[];const tt={};ps.forEach(p=>p.ch.forEach(c=>c.it.forEach(x=>tt[x.i]={t:mfClean(x.t),part:p.id})));
  const files=await Promise.all(ps.map(p=>mfPartData(p.id).catch(()=>({}))));
  files.forEach(f=>Object.entries(f).forEach(([i,bl])=>{const ttl=(tt[i]||{}).t||'';let buf='',j0=0;const push=()=>{if(buf.trim())C.push({s:`مفاتيح الجنان — ${ttl}`,text:buf.trim(),n:askN(ttl+' '+buf),o:{mf:i,j:j0}});buf=''};(bl||[]).forEach((b,jj)=>{const x=Array.isArray(b)?b[1]:b&&b.t;if(!x)return;if(!buf)j0=jj;buf+=x+'\n';if(buf.length>1100)push()});push()}))}catch(e){}
 try{const d=await nahjData();const L={khutab:'الخطبة',kutub:'الكتاب',hikam:'الحكمة'};d.secs.forEach(sc=>sc.items.forEach((it,n)=>{const lb=`نهج البلاغة — ${sc.k==='intro'?sc.t:`${L[sc.k]||sc.t} ${n+1}`}${it.t?' '+String(it.t).replace(/^\(|\)$/g,'').slice(0,60):''}`;let buf='';const push=()=>{if(buf.trim())C.push({s:lb,text:buf.trim(),n:askN(buf),o:{nj:1,snip:buf.trim().slice(0,90)}});buf=''};(it.b||[]).forEach(x=>{buf+=x+'\n';if(buf.length>1100)push()});push()}))}catch(e){}
 return ASKC=C}
let ASKQ=null;
async function askQuran(){if(ASKQ)return ASKQ;let d=await IDB.get('ask:quran').catch(()=>null);
 if(!d){const g=await getVia(QB+'/quran/verses/uthmani',40000);const j=await g.r.json();d=(j.verses||[]).map(v=>[v.verse_key,v.text_uthmani]);if(d.length>6000)IDB.set('ask:quran',d).catch(()=>{})}
 let ch=[];try{QS=QS||(await qget('/chapters?language=ar','q:ch')).chapters;ch=QS}catch(e){}return ASKQ={v:d.map(([k,t])=>({k,t,n:askN(t)})),ch}}
function askAyahRef(q,ch){const n=askN(q);let m=n.match(/(\d{1,3})\s*[:،,\/-]\s*(\d{1,3})/);if(m)return [+m[1],+m[2]];
 if(/الكرسي/.test(n))return [2,255];if(/النور\s*\d*$/.test(n)&&/ايه النور/.test(n))return [24,35];
 for(const c of ch){const nm=askN(c.name_arabic);if(nm.length>1&&new RegExp('(سوره\\s*|^|\\s)'+nm+'(\\s|$)').test(n)){const a=n.slice(n.indexOf(nm)+nm.length).match(/(\d{1,3})/);if(a)return [c.id,+a[1]]}}return null}
async function askRetrieve(q){const out=[];const nq=askN(q);
 /* تلميحات المصدر: «الإمام علي/نهج» ترجّح نهج البلاغة، «دعاء/زيارة/أعمال» ترجّح المفاتيح، وتُحذف هالكلمات من البحث نفسه */
 const bNj=/(امام علي|امير المومنين|علي عليه|نهج|خطبه|حكمه)/.test(nq),bMf=/(دعاء|ادعيه|زياره|اعمال|صلاه|مناجاه|تعقيب)/.test(nq);
 const T=askTerms(q).filter(w=>!/^(امام|علي|امير|مومنين|عليه|سلام|نهج|بلاغه|مفاتيح|جنان|دعاء|زياره|اعمال|قران|كريم|منهاج|صالحين|سيستاني|مساله|مسأله|مسايل|مسيله|مسيله|اولي|ثانيه|ثالثه|اشرحها|اشرحه)$/.test(w));
 /* منهاج الصالحين (رسالة السيد السيستاني): أسئلة الأحكام والمسائل */
 const bMh=/(منهاج|صالحين|سيستاني|مسيله|مساله|مسأله|مسايل|حكم|يجوز|يجب|فتوي|فتوى|رساله عمليه|زكاه|خمس|صلاه|صوم|صيام|حج|طهاره|وضوء|غسل|تيمم|نجس|نجاسه|بيع|نكاح|زواج|طلاق|ارث|ميراث|وصيه|ربا|اجاره|ذبح|ذباحه|نذر|كفاره|اعتكاف|قضاء|تقليد|مجتهد|احتياط)/.test(nq);
 if(bMh&&T.length){try{const M=await askMinhaj(nq,T);out.push(...M)}catch(e){}}
 try{out.push(...await askApp(q,nq,T))}catch(e){}
 const appOnly=out.some(o=>o.o.zi!=null||o.o.sec);
 let Q=null;if(!appOnly)try{Q=await askQuran()}catch(e){}
 const ref=Q?askAyahRef(q,Q.ch):null;const wantTaf=/تفسير|فسر|معنى|شرح|يعني/.test(q);
 const tafsir=async(s,a)=>{const add=(lbl,j)=>{if(j&&j.ok&&j.paras&&j.paras.length)out.push({s:`${lbl} — ${(Q.ch[s-1]||{}).name_arabic||s}:${a}`,text:j.paras.join('\n').slice(0,2800),o:{q:s,a}})};
  await Promise.all([getJSON(`/api/shtaf?b=almizan&s=${s}&a=${a}`,30000).then(j=>add('تفسير الميزان',j)).catch(()=>{}),getJSON(`/api/amthal?s=${s}&a=${a}`,40000).then(j=>add('تفسير الأمثل',j)).catch(()=>{}),getJSON(`/api/shtaf?b=noor&s=${s}&a=${a}`,30000).then(j=>add('نور الثقلين (روايات أهل البيت)',j)).catch(()=>{})])};
 if(Q&&ref){const k=ref.join(':'),v=Q.v.find(x=>x.k===k);if(v){out.push({s:`القرآن الكريم — سورة ${(Q.ch[ref[0]-1]||{}).name_arabic}، الآية ${ref[1]}`,text:v.t,o:{q:ref[0],a:ref[1]}});await tafsir(ref[0],ref[1])}}
 if(T.length){
  if(Q&&!ref){const vs=Q.v.map(x=>[askScore(x.n,T),x]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]).slice(0,7);vs.forEach(([sc,x])=>{const [s,a]=x.k.split(':').map(Number);if(!out.some(o=>o.o.q===s&&o.o.a===a))out.push({s:`القرآن الكريم — سورة ${(Q.ch[s-1]||{}).name_arabic}، الآية ${a}`,text:x.t,o:{q:s,a}})});
   if(!ref&&wantTaf&&vs[0]){const [s,a]=vs[0][1].k.split(':').map(Number);await tafsir(s,a)}}
  for(const id of (S.askIdx||[]).slice(-30)){const c=await IDB.get('askbk:'+id).catch(()=>null);const b=getB(id);if(!c||!c.chunks||!b)continue;c.chunks.map(x=>[askScore(askN(x.t),T),x]).filter(x=>x[0]>0).sort((a,z)=>z[0]-a[0]).slice(0,2).forEach(([v,x])=>out.push({s:`كتاب «${b.t}» — ${x.seg?'مقطع':'صفحة'} ${x.p}`,text:x.t.slice(0,2000),o:{bk:id,p:x.p,seg:!!x.seg,snip:x.t.slice(0,120)},_v:v}))}
  if(!appOnly){const C=await askCorpus();C.map(x=>[askScore(x.n,T)*((bNj&&x.o.nj)||(bMf&&x.o.mf)?2.5:1),x]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]).slice(0,10).forEach(([sc,x])=>out.push(x))}}
 return out.slice(0,20)}
/* ===== «اسأل مداد» يوصل لكل أقسام التطبيق: الأبراج، أقسام المكتبة (كتبها من المصادر)، ودليل التطبيق ===== */
const ASK_APP=[['القرآن الكريم','تلاوة بأصوات قراء متعددين، تحميل السور، تفاسير الميزان والأمثل ونور الثقلين ومجمع البيان وغيرها'],['مفاتيح الجنان','الأدعية والزيارات والأعمال مع تلاوات صوتية'],['نهج البلاغة','خطب وكتب وحكم الإمام علي عليه السلام'],['منهاج الصالحين','رسالة السيد السيستاني العملية مسائلها مرتبة بالأبواب'],['الأبراج','توقعات يومية متجددة لكل برج، صفاته، عنصره، كوكبه، توافقه، وكتب الأبراج والفلك'],['الأقسام','أقسام كتب: '+SECTIONS.map(x=>x.t).join('، ')],['مكتبتي','كتبك المحفوظة والمحمّلة والمقروءة مؤخراً'],['اسأل مداد','حوار بالذكاء مع كل محتويات التطبيق'],['المساعد داخل الكتاب','اسأل عن الصفحة أو الفصل أو الكتاب كله حتى ملفات PDF']];
async function askApp(q,nq,T){const out=[];
 /* الأبراج */const zHit=ZS.map((z,i)=>[i,askN(z.n)]).filter(([i,n])=>new RegExp('(^|\\s)و?(برج\\s*)?(ال)?'+n.replace(/^ال/,'')+'(\\s|$)').test(nq)).map(x=>x[0]);
 const zGen=/(برج|ابراج|بروج|طالع|حظ اليوم|توقعات اليوم)/.test(nq);
 if(zGen){let D=null;try{D=await zLoad()}catch(e){}const idx=zHit.length?zHit:(S.set&&S.set.mysign!=null&&!/كل|جميع/.test(nq)?[+S.set.mysign]:ZS.map((z,i)=>i));
  idx.slice(0,12).forEach(i=>{const z=ZS[i],t=D&&D.signs&&D.signs[z.k];const full=idx.length<=3;
   out.push({s:`قسم الأبراج — برج ${z.n} ${z.g}${t?' (توقعات اليوم '+D.d+')':''}`,text:(t?`توقعات اليوم: ${t.general}\nالحب: ${t.love}\nالعمل والمال: ${t.work}\nالصحة: ${t.health}\nنصيحة اليوم: ${t.advice}\nرقم الحظ: ${t.lucky_number}، لون الحظ: ${t.lucky_color}\n`:'')+(full?`تاريخه: ${z.d}. العنصر: ${z.el}. الكوكب: ${z.pl}. الطبيعة: ${z.q}. يومه: ${z.day}. لونه: ${z.col}. حجره: ${z.st}.\nنقاط القوة: ${z.s.join('، ')}. نقاط الضعف: ${z.w.join('، ')}.\nيتوافق مع: ${z.cp.join('، ')}.\n${z.desc}`:`${z.d}، ${z.el}`),o:{zi:i}})})}
 /* أقسام المكتبة: إذا السؤال يخص قسم أو يطلب كتب بموضوع */
 const wantBooks=/(كتب|قسم|اقسام|رشح|اقترح|انصح|روايات|مانجا)/.test(nq);const TS=T.filter(w=>!/^(كتب|كتاب|قسم|اقسام|رشح|اقترح|انصح|لي|عن|في|افضل|احسن|بعض)$/.test(w));
 const secs=!wantBooks||!TS.length?[]:SECTIONS.map(x=>[askScore(askN(x.t+' '+x.d),TS)+(nq.includes(askN(x.t).replace(/^ال/,''))?3:0),x]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]).slice(0,2);
 for(const [v,sec] of secs){if(sec.k==='abraj'&&out.length)continue;const jobs=secJobs(sec).slice(0,4);
  const res=await Promise.all(jobs.map(j=>Promise.race([runJob(j,1).catch(()=>[]),new Promise(r=>setTimeout(()=>r([]),12000))])));
  const seen=new Set(),bk=[];res.forEach(l=>(l||[]).forEach(b=>{const k=askN(b.t);if(b.t&&!seen.has(k)&&bk.length<14){seen.add(k);bk.push(b)}}));
  out.push({s:`قسم «${sec.t}» في مداد`,text:`${sec.d}.`+(bk.length?`\nمن الكتب المتوفرة بالقسم:\n`+bk.map(b=>'- '+b.t+(b.a?' — '+b.a:'')).join('\n'):''),o:{sec:sec.k}})}
 /* دليل التطبيق */
 if(/(تطبيق|مداد|اقسام|قسم|ميزات|مزايا|شنو بي|شنو يحتوي|ماذا يحتوي|محتويات)/.test(nq)&&!out.length)out.push({s:'دليل تطبيق مداد',text:ASK_APP.map(([a,b])=>`${a}: ${b}`).join('\n'),o:{app:1}});
 return out}
/* ===== «اسأل مداد» يشمل كل الكتب: إذا ذكرت كتاباً نلگاه (مكتبتك أو المصادر) ونقرأ نصه ثم نختار أنسب المقاطع لسؤالك ===== */
const askTxOk=t=>{t=String(t||'');const L=(t.match(/\p{L}/gu)||[]).length;return t.length>=80&&L/t.length>.5&&!/[\uFE70-\uFEFF]{20}/.test(t)};
const askChunk=(txt,sz=1800)=>{const out=[];let buf='';String(txt||'').split(/\n+/).forEach(l=>{l=l.trim();if(!l)return;if(buf.length+l.length>sz&&buf){out.push(buf);buf=''}buf+=(buf?'\n':'')+l;while(buf.length>sz*1.6){out.push(buf.slice(0,sz));buf=buf.slice(sz)}});if(buf)out.push(buf);return out};
/* حجم الملف بطلب صغير جداً، حتى ما نفتح ملف ضخم بالتلفون */
const pdfZ=new Map();async function pdfSize(u){if(pdfZ.has(u))return pdfZ.get(u);let z=0;const c=new AbortController(),h=setTimeout(()=>c.abort(),8000);try{const g=await fetch(PROXY+encodeURIComponent(u),{headers:{range:'bytes=0-1'},signal:c.signal});z=g.ok?+((g.headers.get('content-range')||'').match(/\/(\d+)$/)||[])[1]||(g.status===200?+g.headers.get('content-length')||0:0):0;if(g.status!==206)c.abort();if(z)pdfZ.set(u,z)}catch(e){}clearTimeout(h);return z}
async function askPdfText(srcObj,onp,size=0){if(size>8e7)return {scanned:true};/* نص بهالحجم ما يصير، فهو صور */
 await loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';const PJ='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
 const task=pdfjsLib.getDocument({...srcObj,cMapUrl:PJ+'cmaps/',cMapPacked:true,standardFontDataUrl:PJ+'standard_fonts/'}),bye=()=>{try{task.destroy()}catch(e){}},lim=(p,ms)=>{let h;return Promise.race([p,new Promise((_,x)=>{h=setTimeout(()=>x(new Error('slow')),ms)})]).finally(()=>clearTimeout(h))};
 try{const doc=await lim(task.promise,30000),N=Math.min(doc.numPages,6000),pages=Array(N);if(size/doc.numPages>3e5)return {scanned:true};
 const read=async i=>{if(pages[i-1]!=null)return pages[i-1];let t='';try{const pg=await doc.getPage(i),tc=await pg.getTextContent();t=tc.items.map(x=>x.str+(x.hasEOL?'\n':' ')).join('').replace(/[ \t]+/g,' ').trim();try{pg.cleanup()}catch(e){}}catch(e){}return pages[i-1]=t};
 /* أول الصفحات متجاورة بالملف فتوصل سوية: تكفي نعرف إذا الكتاب صور بدون نص */
 const S8=Array.from({length:Math.min(16,N)},(_,k)=>k+1),need=Math.min(3,Math.ceil(N/4));
 const has=await lim(new Promise(ok=>{let y=0,n=0;S8.forEach(i=>read(i).then(t=>{askTxOk(t)?y++:n++;if(y>=need)ok(true);else if(y+n===S8.length)ok(false)}))}),20000);if(!has)return {scanned:true};
 if(size&&size<4e7&&doc.getData)doc.getData().catch(()=>{});/* نص أكيد وملف صغير: ينزل دفعة وحدة بدل مئات الطلبات */
 let nx=1,dn=0;await Promise.all(Array.from({length:10},async()=>{while(nx<=N){const i=nx++;await lim(read(i),20000).catch(()=>{pages[i-1]=pages[i-1]||''});if(++dn%12===0&&onp)onp(`يقرأ ${ar(Math.round(dn/N*100))}٪`)}}));
 return {pages}}finally{bye()}}
/* وصف الكتاب بأرشيف الإنترنت: طلب واحد يستعمله النص والإرسال */
const iaM=new Map();const iaMeta=ref=>{if(!iaM.has(ref))iaM.set(ref,getVia(`https://archive.org/metadata/${enc(ref)}`,15000).then(g=>g.r.json()).catch(e=>{iaM.delete(ref);throw e}));return iaM.get(ref)};
/* مصدر الكتاب ما يعطي نصه (مثل المكتبة العراقية: تنقرأ بقارئها فقط): ندوّر على نفس الكتاب ونفس المؤلف بمصدر مفتوح عنده النص */
const TW_ST=new Set('في من عن علي الي او ثم مع كتاب جزء مجلد المجلد الجزء الاول الثاني الثالث الرابع الخامس السادس السابع الثامن السفر سفر القسم قسم تحقيق ط طبعه ج'.split(' ')),TW_AU=new Set('محمد علي احمد حسن حسين عبد الله الدين الشيخ السيد ابن ابو ابي بن بنت الامام الدكتور د محمود ابراهيم يوسف دار تاليف المولف جعفر مهدي صادق موسي عمر خالد سعيد مصطفي عباس كاظم ناصر يحيي زكريا سليمان داود عثمان قاسم اسماعيل خليل عيسي صالح طه'.split(' '));
const twTok=t=>[...new Set(askN(t).split(' ').map(w=>w.replace(/^[وب]?ال(?=..)/,'')).filter(w=>w.length>1&&!TW_ST.has(w)&&!/^\d+$/.test(w)))],twMain=t=>String(t||'').replace(/[(\[«].*?[)\]»]/g,' ').split(/\s*[:؛/]\s*|\s[-–—]\s/)[0].trim()||String(t||'');
function twOk(b,c){if(c.id===b.id||c.kind==='libiq'||c.kind==='audio'||c.media==='audio'||c.kind==='comic')return 0;const A=twTok(twMain(b.t)),C=twTok(twMain(c.t));if(!A.length||!C.length)return 0;const h=A.filter(w=>C.includes(w)).length,x=h/A.length,y=h/C.length,au=t=>askN(t).split(' ').map(w=>w.replace(/^ال(?=..)/,'')).filter(w=>w.length>1&&w!=='بن'&&w!=='ابن'),P=au(b.a),Q=au((c.a||'')+' '+String(c.t).replace(twMain(c.t),''));
 if(P.length&&Q.length){const m=P.filter(w=>Q.includes(w)),st=m.some(w=>!TW_AU.has(w))||m.length>1;if(st)return x>=(A.length<5?.74:.8)&&y>=.65?x+y+.2:0;if(au(c.a).length)return 0}
 return x===1&&y===1&&A.length>=3?1.5:0}
/* فهرس تراث كامل (أكثر من ٨ آلاف كتاب): ينجاب مرة بالشهر والبحث بيه فوري */
let TRC=null;async function trCat(){if(TRC)return TRC;const c=await IDB.get('trcat').catch(()=>null);if(c&&Date.now()-c.at<30*864e5)return TRC=c.l;try{const d=await getJSON(PROXY+enc('https://files.turath.io/data-v3.json'),25000),l=Object.values(d.books||{}).map(x=>[x.id,x.name,((d.authors||{})[x.author_id]||{}).name||'']);if(l.length<1000)throw 0;IDB.set('trcat',{at:Date.now(),l}).catch(()=>{});return TRC=l}catch(e){return c?c.l:[]}}
async function twIa(b){const T=twTok(twMain(b.t)).sort((x,y)=>y.length-x.length).slice(0,4);if(!T.length)return [];const j=await getJSON(`https://archive.org/advancedsearch.php?q=${enc('title:('+twMain(b.t).replace(/[ً-ْـ"():]/g,'').split(/\s+/).slice(0,9).join(' AND ')+') AND mediatype:texts')}&fl[]=identifier&fl[]=title&fl[]=creator&rows=40&output=json`,14000);return ((j.response||{}).docs||[]).filter(x=>!x.access_restricted_item).map(x=>mkB({src:'ia',key:x.identifier,t:[].concat(x.title||'')[0]||'',a:[].concat(x.creator||[]).join('، '),lang:'ar',kind:'ia',ref:x.identifier,cover:`https://archive.org/services/img/${enc(x.identifier)}`}))}
async function askTwin(b,onp){onp&&onp('يدوّر على نصه بمصدر ثاني');const Q=twMain(b.t).replace(/[ً-ْـ]/g,'').split(/\s+/).slice(0,7).join(' '),F=[];const srcs=['ia','wiki','hw','aco','af'].filter(x=>BUILTIN[x]&&A[x]);
 const add=l=>(l||[]).forEach(c=>{const v=twOk(b,c);if(v&&!F.some(y=>y[1].id===c.id))F.push([v+(isTxtKind(c)?1:c.src==='ia'?.5:0),c])}),lim=p=>Promise.race([p.catch(()=>[]),new Promise(z=>setTimeout(()=>z([]),14000))]).then(add);
 await lim(trCat().then(l=>l.filter(x=>{const m=askN(x[1]),t=twTok(twMain(b.t));return t.length&&t.filter(w=>m.includes(w)).length/t.length>=.74}).slice(0,40).map(x=>mkB({src:'tr',key:String(x[0]),t:x[1],a:x[2],lang:'ar',kind:'tr',ref:x[0]}))));if(!F.length)await Promise.all([lim(twIa(b)),...srcs.map(x=>lim(A[x].search(Q,x==='ia'?{ar:true}:{})))]);
 return F.sort((x,y)=>y[0]-x[0]).slice(0,5).map(x=>x[1])}
async function askBookText(b,onp){const ck='askbk:'+b.id,c=await IDB.get(ck).catch(()=>null);if(c&&!(!c.v&&c.chunks&&c.chunks.length&&!c.chunks[0].seg&&c.chunks[c.chunks.length-1].p>680))return c;let r;try{r=await askBookOwn(b,onp)}catch(e){if(isTxtKind(b))throw e;r={none:true}}if(r&&r.chunks&&r.chunks.length||b.kind==='audio'||b.media==='audio'||b.kind==='comic'||b.kind==='upload')return r;
 let alt=null;const W=await askTwin(b,onp).catch(()=>[]),vol=t=>/(السفر|الجزء|المجلد|القسم)\s/.test(t.t);for(const t of W){let x=null;try{x=await askBookOwn(t,onp)}catch(e){}if(x&&x.chunks&&x.chunks.length){const cl=({txtCache,...m})=>m,tw=cl(t),tws=[tw];let ch=x.chunks;
  /* الكتاب مقسوم أجزاء بالمصدر الثاني: نجمعها كلها */if(t.kind==='tr'&&vol(t))for(const t2 of W.filter(z=>z!==t&&z.kind==='tr'&&z.a===t.a&&vol(z)&&z.t!==t.t)){const y=await askBookOwn(t2,onp).catch(()=>null);if(y&&y.chunks){const k=ch[ch.length-1].p,v=tws.push(cl(t2))-1;ch=ch.concat(y.chunks.map(z=>({...z,p:z.p+k,v})))}}
  const o={v:2,chunks:ch,tw,tws};IDB.set(ck,o).catch(()=>{});return o}if(!alt&&!isTxtKind(t)&&(t.kind==='ia'||t.kind==='aco'||t.src==='af'))alt=t}
 return {...(r||{none:true}),alt}}
async function askBookOwn(b,onp){const ck='askbk:'+b.id;const c=await IDB.get(ck).catch(()=>null);if(c&&!(!c.v&&c.chunks&&c.chunks.length&&!c.chunks[0].seg&&c.chunks[c.chunks.length-1].p>680))return c;/* القراءة القديمة كانت توقف عند ٧٠٠ صفحة */
 const keep=r=>{if(r&&r.chunks&&r.chunks.length){r.v=2;IDB.set(ck,r).catch(()=>{});S.askIdx=[...(S.askIdx||[]).filter(x=>x!==b.id),b.id].slice(-30);save()}return r};
 if(b.kind==='ia'||b.src==='ia'){onp&&onp('يجيب نصه الجاهز');try{const m=await iaMeta(b.ref);const f=(m.files||[]).find(x=>/_djvu\.txt$/i.test(x.name));if(f){const g=await getVia(`https://archive.org/download/${enc(b.ref)}/${f.name.split('/').map(enc).join('/')}`,25000);const txt=await g.r.text();const ch=askChunk(txt);const good=ch.filter(t=>askTxOk(t));if(good.length>=Math.max(3,ch.length*.3))return keep({chunks:ch.map((t,i)=>({p:i+1,t,seg:1}))});return {scanned:true}}}catch(e){}}
 const d=S.dl[b.id];
 if(d&&d.kind==='pdf'&&!isTxtKind(b)){const blob=await IDB.get('pdf:'+b.id).catch(()=>null);if(blob){const r=await askPdfText(blob.size>8e7?{}:{data:new Uint8Array(await blob.arrayBuffer())},onp,blob.size);if(r.scanned)return {scanned:true};return keep({chunks:r.pages.map((t,i)=>({p:i+1,t})).filter(x=>askTxOk(x.t))})}}
 if(isTxtKind(b)){onp&&onp('يجيب نص الكتاب…');const parts=await bookParts(b,(i,n)=>onp&&onp(`يجيب نص الكتاب ${ar(i)} / ${ar(n)}…`));const txt=parts.map(p=>(p.t?'## '+p.t+'\n':'')+p.blocks.map(x=>x.t||'').join('\n')).join('\n');return keep({chunks:askChunk(txt).map((t,i)=>({p:i+1,t,seg:1}))})}
 let url='';if(b.src==='af'){try{onp&&onp('يجهّز ملف الكتاب…');const P=await afParts(b);url=(P.parts.find(p=>p.u)||{}).u||''}catch(e){}}else if(b.src==='who'||b.src==='loc'||PDFSRC.has(b.src)||/\.pdf($|\?)/i.test(b.link||''))url=b.link;else if(b.kind==='aco'||b.src==='ia'||b.kind==='gb'&&b.pdf){const f=b.kind==='gb'?{u:b.pdf}:await sbPdfU(b).catch(()=>null);url=f&&f.u||''}
 if(url){const z=await pdfSize(url);const r=await askPdfText({url:location.origin+PROXY+encodeURIComponent(url),rangeChunkSize:262144,disableAutoFetch:true,disableStream:true},onp,z);if(r.scanned)return {scanned:true};return keep({chunks:r.pages.map((t,i)=>({p:i+1,t})).filter(x=>askTxOk(x.t))})}
 return {none:true}}
function askBookQ(q){const n=String(q);const m=n.match(/كتاب\s*[«"“]?([^،؟?\n«»"”]{2,70}?)[»"”]?(?=\s*(?:[،؟?]|$|\s+(?:لخص|لخّص|اشرح|ما|ماذا|شنو|شلون|كيف|ليش|لماذا|عن|حول|بخصوص|موضوع|وضح|وضّح|اعطني|أعطني|قارن|الفرق|هل|من\s|في\s)))/);return m?m[1].trim():''}
const askSim=(a,b)=>{const A=askN(a).split(' ').filter(w=>w.length>1),B=askN(b);if(!A.length)return 0;let h=0;A.forEach(w=>{if(B.includes(w.replace(/^ال/,'')))h++});return h/A.length};
async function askFindBook(title,onp){const loc=Object.values(S.books||{}).map(b=>[askSim(title,b.t),b]).filter(x=>x[0]>=.75).sort((a,b)=>b[0]-a[0]);if(loc.length)return loc[0][1];
 onp&&onp(`يدوّر على كتاب «${title}» بالمصادر…`);const pref=['tr','hw','wiki','ia','af','libiq','gut','who'];const srcs=enabled().map(s=>s.id).filter(s=>s!=='kt'&&s!=='nr').sort((a,b)=>(pref.indexOf(a)<0?99:pref.indexOf(a))-(pref.indexOf(b)<0?99:pref.indexOf(b)));
 const res=await Promise.all(srcs.map(src=>Promise.race([runJob({src,q:title,o:{ar:true}},1).catch(()=>[]),new Promise(r=>setTimeout(()=>r([]),14000))])));
 const all=[];res.forEach((l,k)=>(l||[]).slice(0,8).forEach(b=>all.push([askSim(title,b.t)+(pref.includes(srcs[k])?.05*(8-pref.indexOf(srcs[k]))/8:0),b])));all.sort((a,b)=>b[0]-a[0]);return all.length&&all[0][0]>=.6?all[0][1]:null}
async function askBookRetrieve(q,title,st){const b=await askFindBook(title,st);if(!b)return {err:`ما لگيت كتاب «${title}» بمكتبتك ولا بالمصادر. تأكد من الاسم أو ابحث عنه وافتحه، وبعدين اسأل من داخله بزر ✨.`};
 MEM[b.id]=MEM[b.id]||b;remember(b);st&&st(`لگيت «${b.t}» — يقرأ الكتاب…`);let T;try{T=await askBookText(b,st)}catch(e){T={none:true}}
 if(T.scanned)return {book:b,err:`لگيت «${b.t}» بس صفحاته صور ممسوحة بدون نص. افتح الكتاب واستعمل زر ✨ داخله، والذكاء يقرأ صور الصفحات اللي تحددها.`};
 if(T.none||!T.chunks||!T.chunks.length)return {book:b,err:`لگيت «${b.t}» بس مصدره ما يوفّر نص الكتاب للقراءة الآلية. افتحه واستعمل زر ✨ داخله إذا چان نصياً أو PDF.`};
 const tw=new Set(askTerms(title));const Tm=askTerms(q).filter(w=>!tw.has(w));const C=T.chunks;let pick=[];
 if(Tm.length){const sc=C.map((x,i)=>[askScore(askN(x.t),Tm),i]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]).slice(0,10).map(x=>x[1]);const set=new Set();sc.forEach(i=>{set.add(i);if(i+1<C.length&&set.size<14)set.add(i+1)});pick=[...set]}
 if(pick.length<3){const step=Math.max(1,Math.floor(C.length/14));for(let i=0;i<C.length&&pick.length<14;i+=step)if(!pick.includes(i))pick.push(i)}
 pick.sort((a,b)=>a-b);const lbl=x=>x.seg?`مقطع ${x.p}`:`صفحة ${x.p}`;
 return {book:b,src:pick.slice(0,14).map(i=>({s:`كتاب «${b.t}»${b.a?' — '+b.a:''} — ${lbl(C[i])}`,text:C[i].t.slice(0,2000),o:{bk:b.id,p:C[i].p,seg:!!C[i].seg,snip:C[i].t.slice(0,120)}}))}}
/* مقترحات متجددة: سؤال من كل باب (قرآن، نهج، مفاتيح، كتب مكتبتك) يتغير كل مرة */
const ASK_POOL={
 q:['ما تفسير آية الكرسي؟','ما معنى الآية 2:286؟','تفسير سورة الإخلاص','ما معنى «الله نور السماوات والأرض» 24:35؟','ماذا يقول الميزان في آية التطهير 33:33؟','ما الفرق بين الصبر والشكر في القرآن؟','آيات عن بر الوالدين وتفسيرها','ما معنى آية المودة 42:23؟','قصة أصحاب الكهف باختصار','ما تفسير «إنا أعطيناك الكوثر»؟','آيات الرزق والتوكل','ماذا يعني «لا يكلف الله نفساً إلا وسعها»؟','تفسير آية الولاية 5:55','آيات عن التوبة والمغفرة'],
 n:['ماذا قال الإمام علي عن الصبر؟','اشرح حكمة «قيمة كل امرئ ما يحسنه»','وصية الإمام علي لابنه الحسن','ماذا قال أمير المؤمنين عن الدنيا؟','كلام الإمام علي عن العلم والعلماء','عهد الإمام علي لمالك الأشتر: أهم ما فيه','الخطبة الشقشقية باختصار','حكم الإمام علي عن الصداقة','ماذا قال الإمام علي عن اللسان والكلام؟','وصف المتقين في خطبة همام'],
 m:['دعاء لقضاء الحاجة','أعمال ليلة الجمعة','دعاء كميل: معناه وفضله','زيارة عاشوراء وفضلها','أدعية الصباح والمساء','دعاء التوسل','أعمال شهر رجب','دعاء للشفاء من المرض','زيارة أمين الله','أدعية بعد الصلاة','أعمال ليلة القدر','دعاء الفرج']};
function askSugg(){const R=a=>a[Math.floor(Math.random()*a.length)];const out=[R(ASK_POOL.q),R(ASK_POOL.n),R(ASK_POOL.m)];
 const bk=Object.entries(S.lib||{}).filter(([id])=>S.books[id]&&S.books[id].t).sort((a,b)=>(b[1].last||0)-(a[1].last||0)).slice(0,8).map(([id])=>S.books[id].t.replace(/[«»"]/g,'').slice(0,40));
 if(bk.length)out.push(R(['لخّص كتاب «X»','ما أهم أفكار كتاب «X»؟','في كتاب «X» شنو الخلاصة؟']).replace('X',R(bk)));else out.push(R([...ASK_POOL.q,...ASK_POOL.n].filter(x=>!out.includes(x))));
 return out.sort(()=>Math.random()-.5)}
const ASKH=[];
/* فتح المصدر فوق المحادثة، وبعد السكر نرجع لنفس المحادثة */
let ASKBACK=false;
function askBackNow(){if(!ASKBACK)return;setTimeout(()=>{if(!ASKBACK||$('#reader.on')||$('#sheet.on'))return;ASKBACK=false;const v=$('#askv');if(v){v.classList.add('on');const L=$('#askl');if(L&&v._st!=null)L.scrollTop=v._st}},60)}
async function askMinhaj(nq,T){const out=[];const ord=/(الاولي|الاول\b|اول مساله|1\b)/.test(nq);
 for(const P of MH_PARTS){let TC;try{TC=await mhToc(P.b)}catch(e){continue}const N=await mhNodes(P.b);
  const lab=e=>`منهاج الصالحين — ${P.t} — ${e.t.split('»').map(x=>x.trim()).filter(Boolean).slice(-2).join(' » ').slice(0,90)}`;
  const tsc=TC.toc.map((e,i)=>[askScore(askN(e.t),T),i]).filter(x=>x[0]>0).sort((a,b)=>ord?a[1]-b[1]:b[0]-a[0]||a[1]-b[1]).slice(0,3);
  for(const [v,i] of tsc){const e=TC.toc[i];let x=N[e.n];if(!x){try{x=await mhNode(P.b,e.n)}catch(err){continue}}if(!x||!x.p)continue;
   const ps=x.p.map((t,j)=>[ord&&j<4?100-j:askScore(askN(t),T),j]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).slice(0,3).sort((a,b)=>a[1]-b[1]);
   const j0=ps.length?ps[0][1]:0;const txt=(ps.length?ps.map(z=>x.p[z[1]]):x.p.slice(0,3)).join('\n').slice(0,2600);if(txt)out.push({s:lab(e),text:txt,o:{mh:P.b,n:e.n,j:j0},_v:v+50})}
  /* المسائل المحفوظة مسبقاً بالجهاز: بحث بالنص الكامل */
  const hits=[];for(const e of TC.toc){const x=N[e.n];if(!x||!x.p)continue;x.p.forEach((t,j)=>{const v=askScore(askN(t),T);if(v>0)hits.push([v,e,j,t])})}
  hits.sort((a,b)=>b[0]-a[0]).slice(0,3).forEach(([v,e,j,t])=>{if(!out.some(o=>o.o.n===e.n))out.push({s:lab(e),text:t.slice(0,2000),o:{mh:P.b,n:e.n,j},_v:v})})}
 return out.sort((a,b)=>b._v-a._v).slice(0,7)}
function askOpenSrc(o){if(!o)return;const v=$('#askv'),L=$('#askl');if(v&&L)v._st=L.scrollTop;closeAsk();ASKBACK=true;if(o.zi!=null||o.sec||o.app){ASKBACK=false;if(o.sec)openSection(o.sec);else{openAbraj();if(o.zi!=null)setTimeout(()=>{zSelect(o.zi);const w=$('#zwheel');w&&w.scrollIntoView({block:'center'})},250)}return}if(o.q){openQuran(o.q).then(async()=>{for(let n=0;n<40;n++){const el=document.querySelector(`#qview .qa[data-k="${o.q}:${o.a}"]`);if(el){const v=$('#qview'),r=el.getBoundingClientRect(),vr=v.getBoundingClientRect();v.scrollTop+=r.top-vr.top-vr.height*.25;el.classList.add('qflash');setTimeout(()=>el.classList.remove('qflash'),1800);return}await new Promise(r=>setTimeout(r,120))}})}else if(o.mh){mhRead(o.mh,o.n,o.j||0)}else if(o.mf){mfRead(o.mf,o.j||0,o.j?null:undefined)}else if(o.nj){const b=NJB();ASKJ={id:b.id,snip:o.snip};njGo(null)}else if(o.bk){ASKJ={id:o.bk,snip:o.snip,p:o.p,seg:o.seg};const b=getB(o.bk);if(b){remember(b);openReader(o.bk)}else{ASKBACK=false;toast('تعذّر فتح الكتاب');askBackNow()}}}
function askFmt(t,src){let h=esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/^#{1,4}\s*(.+)$/gm,'<h5>$1</h5>').replace(/^\s*[-•*]\s+(.+)$/gm,'<li>$1</li>');
 h=h.replace(/\[(\d{1,2})(?:[،,\s]+(\d{1,2}))*\]/g,m=>m.match(/\d{1,2}/g).map(n=>src[n-1]?`<button class="pref" data-asks="${n-1}">${ar(+n)}</button>`:'').join(''));
 return h.split(/\n{2,}/).map(x=>/^<(h5|li)/.test(x.trim())?x.replace(/(<li>[\s\S]*<\/li>)/,'<ul>$1</ul>'):`<p>${x.replace(/\n/g,'<br>')}</p>`).join('')}
function askRender(){const L=$('#askl');if(!L)return;
 L.innerHTML=ASKH.length?ASKH.map((m,k)=>`<div class="aiq2"><i class="ph-fill ph-user"></i>${esc(m.q)}</div>${m.a==null?'<div class="aiload"><span class="spin">◌</span> '+esc(m.st||'يبحث في محتويات مداد…')+'</div>':`<div class="aians" data-ak="${k}">${m.err?`<div class="ainote"><i class="ph-duotone ph-warning"></i><span>${esc(m.err)}</span></div>`:''}${m.a?askFmt(m.a,m.src):''}</div>${(()=>{if(!m.src||!m.src.length)return'';/* المصادر المذكورة بالجواب فقط، بنفس أرقامها */const cited=m.a?[...new Set((m.a.match(/\[[\d،,\s]+\]/g)||[]).join(' ').match(/\d{1,2}/g)||[])].map(Number).filter(n=>n>=1&&n<=m.src.length).sort((a,b)=>a-b):[];const L=m.a?cited:m.src.map((x,n)=>n+1);if(!L.length)return'';return `<details class="asksrc"${m.a?'':' open'}><summary>المصادر (${ar(L.length)})</summary>${L.map(n=>{const x=m.src[n-1];return `<button data-asks="${n-1}" data-ak="${k}"><b>${ar(n)}</b><span><em>${esc(x.s)}</em><small>${esc(x.text.slice(0,140))}…</small></span></button>`}).join('')}</details>`})()}`}`).join('')
 :`<div class="askwel"><span class="aiic"><i class="ph-fill ph-sparkle"></i></span><b>اسأل مداد</b><p class="mut">اسأل عن آية وتفسيرها، أو دعاء، أو حكمة بنهج البلاغة، أو أي كتاب بمكتبتك والمصادر، وتحاور ويّاه. الجواب مع ذكر المصدر.</p><div class="askex">${askSugg().map(x=>`<button data-askx="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>`;
 L.scrollTop=L.scrollHeight}
async function askSend(q){q=String(q||'').trim();if(!q)return;const m={q,a:null,st:'يبحث في كل أقسام مداد…'};ASKH.push(m);askRender();const inp=$('#askq');if(inp)inp.value='';
 try{const prev=ASKH.filter(x=>x!==m&&x.a).slice(-4);const st=t=>{m.st=t;askRender()};
  /* كتاب مذكور بالسؤال (أو بالسؤال السابق ونفس المحادثة مستمرة) */
  let title=askBookQ(q);if(!title&&prev.length&&prev[prev.length-1].bookT&&!/(?:آية|اية|سورة|دعاء|زيارة|نهج)/.test(q))title=prev[prev.length-1].bookT;
  let src;if(title){const R2=await askBookRetrieve(q,title,st);m.bookT=title;if(R2.err&&!R2.src){m.a='';m.err=R2.err;if(R2.book)m.src=[{s:`كتاب «${R2.book.t}»`,text:R2.book.a||'',o:{bk:R2.book.id}}];askRender();return}src=R2.src}
  else src=await askRetrieve(q+(prev.length&&q.length<25?' '+prev[prev.length-1].q:''));m.src=src;
  if(!src.length){m.a='';m.err='ما لگيت شي يخص سؤالك بمحتويات مداد. جرّب كلمات ثانية أو اذكر اسم السورة ورقم الآية.';askRender();return}
  m.st='يكتب الجواب من '+ar(src.length)+' مقطع…';askRender();
  const r=await fetch('/api/ai',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({task:'lib',stream:1,q,ctx:src.map(x=>({s:x.s,text:x.text})),hist:prev.map(x=>({q:x.q,a:x.a}))})});
  /* الجواب يوصل كلمة كلمة: نكتبه أول بأول بدل ما ننتظر يخلص كله */
  if(r.ok&&r.body&&/text\/plain/.test(r.headers.get('content-type')||'')){const rd=r.body.getReader(),dec=new TextDecoder();let acc='',tm=0;const k=ASKH.indexOf(m);
   const paint=()=>{tm=0;const L=$('#askl');let el=L&&L.querySelector(`.aians[data-ak="${k}"]`);if(!el){askRender();return}const nb=L.scrollHeight-L.scrollTop-L.clientHeight<120;el.innerHTML=askFmt(acc,m.src)+'<span class="askcur"></span>';if(nb)L.scrollTop=L.scrollHeight};
   m.a='';askRender();
   try{for(;;){const {done,value}=await rd.read();if(done)break;acc+=dec.decode(value,{stream:true});m.a=acc;if(!tm)tm=setTimeout(paint,70)}}catch(e){if(!acc)throw e;m.err='انقطع الاتصال قبل ما يكمل الجواب'}
   clearTimeout(tm);m.a=acc.trim();if(!m.a){m.err='ما وصل جواب، جرّب مرة ثانية'}askRender();return}
  const j=await r.json().catch(()=>({}));
  if(!r.ok||!j.answer){m.a='';m.err=j.error==='not_configured'?'الذكاء غير مفعّل بالخادم بعد — هذي المقاطع اللي لگيتها لسؤالك:':(j.message||'تعذّر الحصول على جواب')+' — هذي المقاطع اللي لگيتها:'}else m.a=j.answer}
 catch(e){m.a='';m.err='تعذّر الاتصال: '+(e.message||'')}askRender()}
function openAsk(){let v=$('#askv');if(!v){v=document.createElement('div');v.id='askv';v.innerHTML=`<header><button data-askclose="1" aria-label="رجوع"><i class="ph-bold ph-arrow-right"></i></button><b><i class="ph-fill ph-sparkle"></i> اسأل مداد</b><button data-asknew="1" aria-label="محادثة جديدة"><i class="ph-bold ph-plus"></i></button></header><div id="askl"></div><form id="askf"><input id="askq" placeholder="اسأل عن آية، دعاء، خطبة، موضوع…" autocomplete="off" dir="auto"><button type="submit" aria-label="إرسال"><i class="ph-fill ph-paper-plane-tilt"></i></button></form>`;document.body.appendChild(v);
  v.querySelector('#askf').onsubmit=e=>{e.preventDefault();askSend($('#askq').value)};
  v.addEventListener('click',e=>{const t=e.target.closest('[data-askclose],[data-asknew],[data-askx],[data-asks]');if(!t)return;if(t.dataset.askclose){closeAsk();return}if(t.dataset.asknew){ASKH.length=0;askRender();return}if(t.dataset.askx){askSend(t.dataset.askx);return}
   if(t.dataset.asks!=null){const host=t.closest('[data-ak]');const m=ASKH[+(host?host.dataset.ak:ASKH.length-1)];if(m&&m.src)askOpenSrc(m.src[+t.dataset.asks].o)}})}
 v.classList.add('on');askRender();askQuran().catch(()=>{});askCorpus().catch(()=>{})}
function closeAsk(){const v=$('#askv');if(v)v.classList.remove('on')}
/* كتب PDF: نقرأ نص الصفحة إذا موجود، وإذا الصفحة ممسوحة (صورة) نرسل صورتها ليقرأها الذكاء مباشرة */
async function pdfText(i){if(R.pdfTx[i]!=null)return R.pdfTx[i];let t='';try{const pg=await R.pdfDoc.getPage(i);const tc=await pg.getTextContent();t=tc.items.map(x=>x.str+(x.hasEOL?'\n':' ')).join('').replace(/[ \t]+/g,' ').trim();try{pg.cleanup()}catch(e){}}catch(e){}return R.pdfTx[i]=t}
const pdfTxOk=t=>{const n=(t.match(/[\u0621-\u064A]/g)||[]).length;return t.length>=80&&n/t.length>.35&&!/[\uFE70-\uFEFF]{20}/.test(t)};
async function pdfImg(i){const pg=await R.pdfDoc.getPage(i);const vp0=pg.getViewport({scale:1}),sc=Math.min(2,1150/vp0.width),vp=pg.getViewport({scale:sc});const c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:x,viewport:vp}).promise;try{pg.cleanup()}catch(e){}const d=c.toDataURL('image/jpeg',.7);c.width=c.height=0;return d.split(',')[1]}
async function pdfCtx(a,z,box){const out=[];let im=0;for(let i=a;i<=z;i++){if(box)box.innerHTML=`<div class="aiload"><span class="spin">◌</span> يقرأ صفحة ${ar(i)}…</div>`;const t=await pdfText(i);if(pdfTxOk(t))out.push({p:i,text:t.slice(0,3500)});else if(im<8){out.push({p:i,img:await pdfImg(i)});im++}}return out}
async function pdfPickPages(q,box){const N=R.pdfN,T=askTerms(q);let ok=0;const sc=[];
 for(let i=1;i<=N;i++){if(i%10===1&&box)box.innerHTML=`<div class="aiload"><span class="spin">◌</span> يقرأ الكتاب: ${ar(i)} / ${ar(N)}…</div>`;const t=await pdfText(i);if(pdfTxOk(t)){ok++;if(T.length){const v=askScore(askN(t),T);if(v>0)sc.push([v,i])}}if(i===40&&ok<8)return null}
 if(ok<N*.3)return null;sc.sort((x,y)=>y[0]-x[0]);const pick=new Set();sc.slice(0,9).forEach(([v,i])=>{pick.add(i);if(i<N)pick.add(i+1)});
 if(pick.size<4){const step=Math.max(1,Math.floor(N/14));for(let i=1;i<=N&&pick.size<14;i+=step)if(pdfTxOk(R.pdfTx[i]||''))pick.add(i)}
 return [...pick].sort((a,b)=>a-b).slice(0,16).map(i=>({p:i,text:R.pdfTx[i].slice(0,1700)}))}
/* الكتاب كله: نختار الصفحات الأقرب للسؤال (وما حولها)، أو عيّنة موزّعة على الكتاب للتلخيص */
function askPickPages(q,task){const N=R.pages.length,T=askTerms(q+' '+((AIT[R.id]||[]).slice(-1).map(x=>x.q).join(' ')));const sc=[];
 if(T.length){R.pages.forEach((pg,i)=>{const t=askN(blocksText(pg));if(t){const v=askScore(t,T);if(v>0)sc.push([v,i])}});sc.sort((x,y)=>y[0]-x[0])}
 let pick=new Set();sc.slice(0,9).forEach(([v,i])=>{pick.add(i);if(i+1<N&&pick.size<16)pick.add(i+1)});
 if(pick.size<4){const step=Math.max(1,Math.floor(N/14));for(let i=0;i<N&&pick.size<14;i+=step)pick.add(i)}
 return [...pick].sort((a,b)=>a-b).slice(0,16).map(i=>({p:i+1,text:blocksText(R.pages[i]).slice(0,1700)}))}
const AIT={};
async function aiRun(task,q){const box=$('#aiout');if(!box)return;const b=R.b||{};let ctx=[];
 if(task==='notes'){const m=ANN()[R.id]||{};ctx=Object.entries(m).map(([k,v])=>({p:+k.split(':')[1]||0,text:[v.text,v.note?'ملاحظتي: '+v.note:''].filter(Boolean).join('\n')})).filter(x=>x.text)}
 else if(R.pdfDoc){if(aiScope==='book'){ctx=await pdfPickPages(q||'',box);if(!ctx){box.innerHTML='<div class="ainote"><i class="ph-duotone ph-info"></i><span>هذا الكتاب صفحاته صور ممسوحة، فالبحث بالكتاب كله غير متاح. اختر «هذه الصفحة» أو «الفصل الحالي» والذكاء يقرأ صور الصفحات مباشرة.</span></div>';return}}else{const [a,z]=aiRange();ctx=await pdfCtx(a,z,box)}}
 else if(aiScope==='book'){ctx=askPickPages(q||'',task)}
 else{const [a,z]=aiRange();for(let i=a;i<=z;i++)ctx.push({p:i,text:blocksText(R.pages[i-1])})}
 if(!ctx.some(x=>(x.text&&x.text.trim())||x.img)){box.innerHTML='<div class="ainote"><i class="ph-duotone ph-warning"></i><span>لا يوجد نص قابل للقراءة في هذا النطاق.</span></div>';return}
 const key=`ai:${R.id}:${task}:${aiScope}:${ctx[0].p}-${ctx[ctx.length-1].p}:${q||''}`;
 const cached=task==='ask'?null:await IDB.get(key).catch(()=>null);if(cached){box.innerHTML=`<div class="aians">${aiFmt(cached)}</div><p class="mut aisrc">من الذاكرة المحلية · اعتمد على صفحات ${ar(ctx[0].p)}–${ar(ctx[ctx.length-1].p)}</p>`;return}
 const TH=task==='ask'?(AIT[R.id]=AIT[R.id]||[]):null;const thr=()=>TH&&TH.length?TH.map(x=>`<div class="aiq2"><i class="ph-fill ph-user"></i>${esc(x.q)}</div><div class="aians">${aiFmt(x.a)}</div>`).join(''):'';
 box.innerHTML=thr()+(task==='ask'?`<div class="aiq2"><i class="ph-fill ph-user"></i>${esc(q)}</div>`:'')+'<div class="aiload"><span class="spin">◌</span> يقرأ المساعد النص…</div>';
 try{const r=await fetch('/api/ai',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({task,q,title:b.t,author:b.a,ctx,hist:TH?TH.slice(-4):[]})});const j=await r.json();
  if(!r.ok||!j.answer)throw new Error(j.message||'تعذّر الحصول على إجابة');
  if(TH){TH.push({q,a:j.answer});const inp=$('#aiq');if(inp)inp.value='';box.innerHTML=thr()+`<p class="mut aisrc">اعتمد على صفحات ${ctx.map(x=>ar(x.p)).slice(0,10).join('، ')}${ctx.length>10?'…':''} · قد يخطئ المساعد، راجع الصفحات المذكورة</p>`;box.lastElementChild.scrollIntoView({block:'nearest'});return}
  IDB.set(key,j.answer).catch(()=>{});box.innerHTML=`<div class="aians">${aiFmt(j.answer)}</div><p class="mut aisrc">اعتمد على صفحات ${ar(ctx[0].p)}–${ar(ctx[ctx.length-1].p)} من الكتاب · قد يخطئ المساعد، راجع الصفحات المذكورة</p>`}
 catch(e){box.innerHTML=`<div class="ainote"><i class="ph-duotone ph-warning"></i><span>${esc(e.message||'تعذّر الاتصال')}</span></div>`}}
function toc(){
 const e=S.lib[R.id];const ms=marksOf(e);
 let h=`<div class="tabs3"><button class="${tocTab==='toc'?'on':''}" data-toct="toc"><i class="ph-duotone ph-list-bullets"></i> الفهرس</button><button class="${tocTab==='bm'?'on':''}" data-toct="bm"><i class="ph-duotone ph-bookmarks-simple"></i> العلامات${ms.length?` <b>${ar(ms.length)}</b>`:''}</button><button class="${tocTab==='find'?'on':''}" data-toct="find"><i class="ph-duotone ph-magnifying-glass"></i> بحث</button></div>`;
 if(tocTab==='bm'){h+=ms.length?ms.map((m,i)=>{const [pt,p]=m.k.split(':');return `<div class="bmrow"><button data-bmj="${m.k}"><i class="ph-fill ph-bookmark-simple"></i><span><b>${esc(m.n||'علامة بدون اسم')}</b><small class="mut">${+pt?`الجزء ${ar(+pt+1)} · `:''}صفحة ${ar(p)}${m.at?' · '+ago(m.at):''}</small></span></button><button class="ib" data-bmren="${i}" aria-label="إعادة تسمية"><i class="ph-duotone ph-pencil-simple"></i></button><button class="ib" data-bmdel="${i}" aria-label="حذف"><i class="ph-duotone ph-trash"></i></button></div>`}).join(''):'<div class="empty" style="padding:24px 8px"><i class="ph-duotone ph-bookmark-simple"></i><b>لا توجد علامات</b>اضغط زر العلامة بالأعلى لحفظ الصفحة الحالية باسم تختاره</div>';$('#rtocp').innerHTML=h;return}
 if(tocTab==='find'){tocTab='toc';openFind();return;h+=`<label class="sbar" style="margin:6px 0 10px"><i class="ph-duotone ph-magnifying-glass"></i><input id="rfind" type="search" placeholder="ابحث داخل الكتاب…" value="${esc(R.findQ||'')}" autocomplete="off"></label><div id="rfres"></div>`;$('#rtocp').innerHTML=h;const inp=$('#rfind');let ft;inp.oninput=()=>{clearTimeout(ft);ft=setTimeout(()=>findIn(inp.value),220)};if(R.findQ)findIn(R.findQ);setTimeout(()=>inp.focus(),60);return}
 if(R.toc&&R.toc.length)h+=R.toc.map(t=>`<button class="${e.p===+t.page?'cur':''}${t.level===1&&R.b.kind==='nahj'?' tocsec':''}" data-tj="${t.page}" style="${t.level>1?'padding-inline-start:18px;font-size:14px':''}"><span>${esc(t.title)}</span><span class="mut">ص ${ar(t.page)}</span></button>`).join('');
 else if(R.parts.length>1)h+=R.parts.map((pt,i)=>`<button class="${(e.part||0)===i?'cur':''}" data-tpart="${i}"><span>${esc(pt.t)}</span><span class="mut">${ar(i+1)}</span></button>`).join('');
 else{const hs=[];(R.pages||[]).forEach((pg,i)=>pg.forEach(b=>{if(b.k==='h')hs.push([b.t,i+1])}));h+=hs.length?hs.map(([t,p])=>`<button class="${e.p===p?'cur':''}" data-tj="${p}"><span>${esc(t)}</span><span class="mut">ص ${ar(p)}</span></button>`).join(''):'<p class="mut">لا يوجد فهرس لهذا الكتاب. استخدم شريط التقدم بالأسفل.</p>'}
 $('#rtocp').innerHTML=h;
}

/* ---------- الأحداث ---------- */
document.addEventListener('click',async ev=>{
 const t=ev.target.closest('button,[data-act],[data-qa]');if(!t)return;const d=t.dataset;
 if(d.tab){buzz();if(d.tab==='explore'&&curTitle&&!q&&t.closest('.nav')){exReset();if(tab==='explore'){render();$('#view').scrollTop=0;$('#nav').classList.remove('mini');return}}if(d.tab===tab&&t.closest('.nav')){$('#view').scrollTo({top:0,behavior:'smooth'});$('#nav').classList.remove('mini');return}if(d.lang)fLang=d.lang;go(d.tab,d.focus);return}
 if(d.open){const sk=t.closest('[data-shelf-k]');if(sk){S.secHit[sk.dataset.shelfK]=(S.secHit[sk.dataset.shelfK]||0)+1}openBook(d.open);return}
 if(d.zm){const v=$('#pdfv');if(v&&v._zoom)v._zoom(d.zm);return}
 if(d.fmode){R.fmode=d.fmode;document.querySelectorAll('[data-fmode]').forEach(x=>x.classList.toggle('on',x===t));(($('#rfv')||{}).dataset||{}).q?qFind(($('#rfind')||{}).value||''):findIn(($('#rfind')||{}).value||'');return}
 if(d.qgo){const [c,a]=d.qgo.split(':').map(Number);closeFind();await quranSurah(c,a);setTimeout(()=>{const el=document.querySelector(`.qa[data-qa="${a}"]`);if(el){document.querySelectorAll('.qa.on').forEach(x=>x.classList.remove('on'));el.classList.add('on','qflash');qTo(el);setTimeout(()=>el.classList.remove('qflash'),1800)}},120);return}
 if(d.dq){dqMode=d.dq;dqOff=0;dqPaint();return}
 if(d.fso){fSort=d.fso;document.querySelectorAll('[data-fso]').forEach(x=>x.classList.toggle('on',x.dataset.fso===fSort));drawResults();return}
 if(d.act==='xall'){const g=t.previousElementSibling;if(g){const on=g.classList.toggle('all');t.querySelector('span').textContent=on?'عرض أقل':t.dataset.lab;t.querySelector('i').className='ph-bold ph-caret-'+(on?'up':'down')}return}
 if(d.act==='srcx'){const c=t.closest('.src');if(c){const on=c.classList.toggle('open');t.setAttribute('aria-expanded',on);const id=c.dataset.sid;on?SRCX.add(id):SRCX.delete(id)}return}
 if(d.act==='rmd'){rmdToggle(t);return}
 if(d.golib){libTab=d.golib;tab='library';render();return}
 if(d.fav){const id=d.fav;const b=getB(id);if(b)remember(b);if(S.fav[id]){delete S.fav[id];toast('أُزيل من المفضلة')}else{S.fav[id]=Date.now();toast('أُضيف للمفضلة ♥')}save();openBook(id,1);if(tab==='library')render();return}
 if(d.tolist){listPicker(d.tolist);return}
 if(d.lpick){const [lid,id]=d.lpick.split('|');const L=S.lists.find(l=>l.id===lid);if(L){const b=getB(id);if(b)remember(b);const i=L.books.indexOf(id);if(i>-1){L.books.splice(i,1);toast('أُزيل من «'+L.n+'»')}else{L.books.unshift(id);toast('أُضيف إلى «'+L.n+'»')}save();listPicker(id)}return}
 if(d.asksave){const cb=askCb;askCb=null;const v=($('#askv')||{}).value||'';closeSheet();if(cb)cb(v);return}
 if(d.lnew){const id=d.lnew;askText('اسم القائمة الجديدة','',v=>{v=v.trim().slice(0,60);if(!v)return;const L={id:'l'+Date.now().toString(36),n:v,books:id&&id!=='-'?[id]:[],at:Date.now()};S.lists.unshift(L);save();toast('أُنشئت القائمة «'+v+'»');if(id&&id!=='-')openBook(id,1);else render()});return}
 if(d.lopen){libList=libList===d.lopen?'':d.lopen;render();return}
 if(d.ldel){const L=S.lists.find(l=>l.id===d.ldel);if(L&&confirmDel===L.id){S.lists=S.lists.filter(l=>l.id!==L.id);confirmDel='';save();toast('حُذفت القائمة');render()}else{confirmDel=d.ldel;toast('اضغط «حذف» مرة ثانية للتأكيد')}return}
 if(d.lren){const L=S.lists.find(l=>l.id===d.lren);if(L)askText('اسم القائمة',L.n,v=>{v=v.trim().slice(0,60);if(v){L.n=v;save();render()}});return}
 if(d.lrm){const [lid,id]=d.lrm.split('|');const L=S.lists.find(l=>l.id===lid);if(L){L.books=L.books.filter(x=>x!==id);save();render()}return}
 if(d.hclr){if(confirmDel==='hist'){S.hist=[];confirmDel='';save();render()}else{confirmDel='hist';toast('اضغط مرة ثانية لمسح السجل')}return}
 if(d.read){openReader(d.read);return}
 if(d.hj){openReader(d.hj,{part:+d.part,p:+d.p});return}
 if(d.tj){const p=Math.min(+d.tj,R.pages.length);$('#rtocp').classList.remove('on');if(d.fq)closeFind();if(d.fi!=null&&R.fres){R.fi=+d.fi;findBar()}if(R.lazy&&!(await ensurePage(p)))return;S.lib[R.id].p=p;save();drawPage(1);if(d.fq){R.fordinal=R.fres&&R.fi!=null?R.fres.slice(0,R.fi).filter(x=>x.p===p).length:0;setTimeout(markFind,60)}if(R.lazy)prefetchTr(p);return}
 if(d.tpart){$('#rtocp').classList.remove('on');await loadPart(+d.tpart,1);return}
 if(d.toct){tocTab=d.toct;toc();return}
 if(d.aisc){aiScope=d.aisc;aiPanel($('#aiout')?$('#aiout').innerHTML:'');return}
 if(d.ait){aiRun(d.ait);return}
 if(d.bmj){const [pt,p]=d.bmj.split(':');const e=S.lib[R.id];$('#rtocp').classList.remove('on');if(+pt!==(e.part||0)&&R.parts.length>1){e.part=+pt;e.p=+p;save();openReader(R.id);}else{e.p=+p;save();drawPage(0)}return}
 if(d.bmdel){const e=S.lib[R.id];const ms=marksOf(e);ms.splice(+d.bmdel,1);e.marks=ms;save();toc();drawPage(0);return}
 if(d.bmren){const e=S.lib[R.id];const ms=marksOf(e);const m=ms[+d.bmren];rmodal('اسم العلامة',m.n,v=>{m.n=v.trim().slice(0,80);e.marks=ms;save();toc()});return}
 if(d.sec==='nahj'&&tab==='home'){openNahj();return}
 if(d.sec==='waeli'){openWaeli();return}
 if(d.sec==='fikr'){openFikr();return}
 if(d.sec==='ahl'){openAhl();return}
 if(d.sec==='ktb'){openKtb();return}
 if(d.sec==='shgf'){openShgf();return}
 if(d.sec==='noor'&&NR_ON){openNoor();return}
 if(d.njf){njF=d.njf;njOpen='';const y=$('#view').scrollTop;render();$('#view').scrollTop=y;return}
 if(d.njo){const c=t.closest('.njc');const was=c.classList.contains('open');document.querySelectorAll('.njc.open').forEach(x=>{x.classList.remove('open');x.querySelector('.njh').setAttribute('aria-expanded','false')});if(!was){c.classList.add('open');t.setAttribute('aria-expanded','true')||0;njOpen=d.njo;setTimeout(()=>c.scrollIntoView({behavior:'smooth',block:'nearest'}),280)}else njOpen='';buzz();return}
 if(d.njq){doSearch(d.njq);return}
 if(d.njread){njGo(null);return}
 if(d.njgo){njGo(d.njgo);return}
 if(d.sec){openSection(d.sec);return}
 if(d.secall){openSection(d.secall,1);return}
 if(d.fl){fLang=d.fl;render();if(q)searchAll(q);return}
 if(d.fs){fSrc=d.fs;render();return}
 if(d.rq){doSearch(d.rq);return}
 if(d.rq2){closeSheet();doSearch(d.rq2);return}
 if(d.lt){libTab=d.lt;render();return}
 if(d.shelf){const b=getB(d.id);remember(b);const e=S.lib[d.id];
  if(d.shelf==='want'){const on=e&&(e.want||e.s==='want');if(on){if(e.s==='want'&&!(e.p>1)&&!(e.marks||[]).length)delete S.lib[d.id];else{e.want=false;if(e.s==='want')e.s='reading'}toast('أُزيل من قائمة «أريد قراءتها»')}else{S.lib[d.id]=e?{...e,want:true}:{s:'want',want:true,p:1,marks:[],last:Date.now()};toast('أُضيف لقائمة «أريد قراءتها» بمكتبتي')}}
  else if(e&&e.s===d.shelf){if(e.want)e.s='want';else delete S.lib[d.id];toast('أُزيل من مكتبتك')}else{S.lib[d.id]={...(e||{}),s:d.shelf,p:e?e.p||1:1,marks:e?e.marks||[]:[],last:Date.now()};toast('تم الحفظ في مكتبتك')}save();openBook(d.id,1);if(tab==='library')render();return}
 if(d.th){S.set.theme=d.th;save();applyR();if(tab==='profile')render();return}
 if(d.font){S.set.font=d.font;save();applyR();return}
 if(d.tog){const s=S.src.find(x=>x.id===d.tog);s.on=!s.on;save();shelfCache={};results=[];rstat={};render();toast(s.on?'تم التفعيل':'تم الإيقاف');return}
 if(d.sync){const s=S.src.find(x=>x.id===d.sync);const el=$('#sy-'+s.id);if(el)el.innerHTML='<span class="spin">⟳</span>';
  try{if(s.id==='libiq')await lqBlock();else if(BUILTIN[s.id])await A[s.id].search(s.id==='gut'?'':'كتاب',{});else{const uu=s.u.startsWith('http')?s.u:'https://'+s.u;const g=await getVia(uu);const p=parseFeed(await g.r.text(),'',g.final||uu,s.id);if(!p.books.length&&p.nav.length){const g2=await getVia(p.nav[0]);Object.assign(p,parseFeed(await g2.r.text(),'',g2.final||p.nav[0],s.id))}S.cust[s.id]=p.books;s.wait=false}s.sync=Date.now();toast('المصدر يعمل ✓')}catch(e){if(!BUILTIN[s.id])s.wait=true;toast('تعذّر الاتصال بالمصدر')}save();render();return}
 if(d.del){S.src=S.src.filter(s=>s.id!==d.del);delete S.cust[d.del];save();render();toast('حُذف المصدر');return}
 if(d.sg){add.u=d.sg;add.n=$('#sn').value;add.ok=$('#sok').checked;add.err='';addSheet();return}
 if(d.ac!=null&&selI!=null){const cur=annGet(selI).c;annSet(selI,{c:cur===d.ac?'':d.ac});return}
 if(d.aa){const i=selI;if(d.aa==='close'){closeAnn();return}if(i==null)return;const a0=annGet(i),blk=R.pages[S.lib[R.id].p-1][i];
  if(d.aa==='note')rmodal('ملاحظة على الفقرة',a0.note,v=>annSet(i,{note:v.trim()}));
  else if(d.aa==='edit')rmodal('تعديل نص الفقرة',a0.text!=null?a0.text:blk.t,v=>annSet(i,{text:v.trim()?v:null}));
  else if(d.aa==='add')rmodal('أضف نصاً بعد هذه الفقرة',a0.add,v=>annSet(i,{add:v.trim()}));
  else if(d.aa==='copy'||d.aa==='share'){const txt=(a0.text!=null?a0.text:blk.t).replace(/\t/g,' ').trim();const b=R.b||{};const e=S.lib[R.id]||{};
   const cite=`«${txt}»\n— ${b.t||''}${b.a?'، '+b.a:''} (صفحة ${ar(e.p||1)})${srcOf(b.src)?'\nالمصدر: '+srcOf(b.src).n:''}${extUrl(b)?'\n'+extUrl(b):''}\nعبر تطبيق مداد`;
   if(d.aa==='share'&&navigator.share){navigator.share({title:b.t||'مداد',text:cite}).catch(()=>{})}else{try{navigator.clipboard.writeText(cite).then(()=>toast(d.aa==='share'?'نُسخ الاقتباس مع معلومات الكتاب — الصقه أينما تريد':'نُسخ النص مع اسم الكتاب والمصدر'))}catch(e){}}}
  else if(d.aa==='clear'){const m=ANN()[R.id]||{};delete m[akey(i)];save();drawPage(0);closeAnn();toast('مُسحت التعديلات على الفقرة')}
  return}
 if(d.ach!=null&&R&&R.audplay){R.audplay(+d.ach,0,true);return}
 if(d.aup&&R&&R.audio){const a=R.audio;if(a.paused){kaOn();a.play().catch(()=>{})}else a.pause();return}
 if(d.aus&&R&&R.audstep){R.audstep(+d.aus);return}
 if(d.ast&&R&&R.audio){if(!R.audio.readyState)return;R.audio.currentTime=Math.max(0,R.audio.currentTime+(+d.ast));return}
 if(d.arate!=null&&R&&R.audio){const rs=[1,1.25,1.5,2,.75],k=(rs.indexOf(R.audio.playbackRate)+1)%rs.length;R.audio.defaultPlaybackRate=R.audio.playbackRate=rs[k];t.textContent=ar(rs[k])+'×';return}
 if(d.qresx){const b=t.closest('.qresume');if(b)b.remove();return}
 if(d.qcont){const [c,a]=d.qcont.split(':').map(Number);const b=document.querySelector('.qresume');if(b)b.remove();if(R&&R.quran&&$('#qview')){await quranSurah(c,a||null)}else{await openQuran(c,a||undefined)}document.querySelectorAll('.qresume').forEach(x=>x.remove());if(a)setTimeout(()=>{const el=document.querySelector(`.qa[data-qa="${a}"]`);if(el){document.querySelectorAll('.qa.on').forEach(x=>x.classList.remove('on'));el.classList.add('on','qflash');qTo(el);setTimeout(()=>el.classList.remove('qflash'),1800)}},150);return}
 if(d.qsd){const el=t;if(el.dataset.car&&!el.classList.contains('cen')){const car=$('#qcar');if(car)car.scrollBy({left:el.getBoundingClientRect().left+el.offsetWidth/2-(car.getBoundingClientRect().left+car.clientWidth/2),behavior:'smooth'});return}qSurahCard(+d.qsd);return}
 if(d.qsdx){qSurahCardClose();return}
 if(d.qsdread){const id=+d.qsdread,pos=((S.quran.pos||{})[id])||0;qSurahCardClose();await quranSurah(id,pos>1?pos:null);return}
 if(d.qsdplay){const id=+d.qsdplay;qSurahCardClose();await quranSurah(id);setTimeout(()=>{const b=$('#qplay');if(b)b.click()},350);return}
 if(d.qsdtaf){const id=+d.qsdtaf,pos=((S.quran.pos||{})[id])||1;qSurahCardClose();await quranSurah(id,pos>1?pos:null);setTimeout(()=>{const el=document.querySelector(`.qa[data-qa="${pos}"]`)||document.querySelector('.qa');if(el)el.click()},500);return}
 if(d.qscn){S.set.qscene=d.qscn;if(t.classList.contains('qthc'))S.set.qsAuto=false;save();document.querySelectorAll('[data-qscn]').forEach(x=>x.classList.toggle('on',x.dataset.qscn===d.qscn&&!(S.set.qsAuto&&x.classList.contains('qthc'))));document.querySelectorAll('[data-qsauto]').forEach(x=>x.classList.toggle('on',!!S.set.qsAuto));qScene($('#qview.qlx')?'list':'read');return}
 if(d.qsauto){S.set.qsAuto=!S.set.qsAuto;save();document.querySelectorAll('[data-qsauto]').forEach(x=>x.classList.toggle('on',!!S.set.qsAuto));const cur=qSceneName();document.querySelectorAll('.qthc[data-qscn]').forEach(x=>x.classList.toggle('on',!S.set.qsAuto&&x.dataset.qscn===cur));qScene($('#qview.qlx')?'list':'read');return}
 if(d.qch){openQuranCh(+d.qch);return}
 if(d.qpl){qPlace=d.qpl;const y=$('#qview').scrollTop;quranList();$('#qview').scrollTop=y;return}
 if(d.qfrom){$('[data-act=rmcancel]')?.click();qPlayFrom(+d.qfrom);return}
 if(d.qa){const au=$('#qaudio');if(au&&!au.paused){qPlayFrom(+d.qa);return}quranAyah(+d.qa,d.k);return}
 if(d.qtaud){qTafAudio(d.qtaud);return}
 if(d.qt){S.quran.tid=d.qt;save();loadTafsir(d.qk);if(t.classList.contains('qx'))setTimeout(()=>{const x=$('#qtafx');x&&x.scrollIntoView({behavior:'smooth',block:'start'})},60);return}
 if(d.qtsave){saveTafSurah(d.qtsave,d.qk);return}
 if(d.qbook){$('#rmodal').classList.remove('on');closeReader();q=d.qbook;curTitle='';curSec=null;tab='explore';render();searchAll(q);return}
 if(d.qr){S.quran.rid=isIQ(d.qr)?d.qr:+d.qr;{const nm=isIQ(S.quran.rid)?(QIRAQ.find(x=>x.id===S.quran.rid)||{}).n:'';if(nm)toast('القارئ: '+nm)}S.quran.cur=0;qPrepP=null;QTS=null;save();document.querySelectorAll('[data-act=qdl][data-ch]').forEach(b=>{b.innerHTML=`<i class="${qDlHas(+b.dataset.ch)?'ph-fill ph-check-circle':'ph-bold ph-download-simple'}"></i>`});$('#rmodal').classList.remove('on');$('#rmta').style.display='';$('[data-act=rmsave]').style.display='';const qb=$('#qtaf');if(qb)qb.remove();const au=$('#qaudio');if(au)au.pause();qStart(S.quran.ay||0);return}
 if(d.acopdf){const id=d.acopdf;if(S.dl[id]){openPDF(id);return}toast('جارٍ تحميل الكتاب PDF…');downloadBook(id).then(()=>{if(S.dl[id]&&R&&R.id===id)openPDF(id)});return}
 if(d.dl){downloadBook(d.dl);return}
 if(d.dlx){removeDownload(d.dlx);return}
 if(d.pdfx){exportPDF(d.pdfx);return}
 if(d.pdfo){openPDF(d.pdfo);return}
 if(d.pgo){openPages(d.pgo);return}
 if(d.pgpdf){pagesToPDF(d.pgpdf);return}
 if(d.pdfs){sharePDF(d.pdfs);return}
 if(d.annj){const [id,pt,pp]=d.annj.split('|');openReader(id,{part:+pt,p:+pp});return}
 const a=d.act;
 if(a==='qopen'){openQuran();return}
 if(a==='askopen'){openAsk();return}
 if(a==='nahj'){openNahj();return}
 if(a==='abraj'){openAbraj();return}
 if(a==='nhome'){tab='home';render();return}
 if(a==='njall'){openSection('nahj');return}
 if(a==='njnext'){njOff++;njPaint();return}
 if(a==='njtoday'){njOff=0;njPaint();return}
 if(a==='njcopy'){const x=njItem();try{navigator.clipboard.writeText(`${x[0]}\n— الإمام علي (ع)، نهج البلاغة، الحكمة ${ar(x[1])}`).then(()=>toast('نُسخت الحكمة'))}catch(e){}return}
 if(a==='qpmt'){S.set.qpm=S.set.qpm===false;const hr=qHere(),ay=hr?+hr.dataset.qa:0;save();quranSurah(S.quran.ch,ay>1?ay:undefined);return}
 if(a==='lqask'){const ok=t.dataset.skip?false:lqSaveNow();if(ok||t.dataset.skip){document.querySelector('.lqask')?.remove();if(R)R.lqAsked=1;closeReader()}else toast('اكتب رقم الصفحة');return}
 if(a==='njcp'){const c=t.closest('.njk');if(c){const h=c.querySelector('.njb'),tx=[...c.querySelectorAll('p')].map(x=>x.textContent.trim()).join('\n');try{navigator.clipboard.writeText(`${tx}\n— الإمام علي (ع)، نهج البلاغة، ${h?h.textContent.trim():''}`).then(()=>toast('نُسخ النص'))}catch(e){}}return}
 if(a==='njhread'){njGo('hikam:'+njItem()[1]);return}
 if(a==='qlist'){quranList();$('#qview').scrollTop=0;return}
 if(a==='qplay'){quranPlay();return}
 if(a==='qfs'){const f=$('#qfsbar');if(f){f.hidden=!f.hidden;qfsLabel();const qb=document.querySelector('#qview .qbar');if(qb)f.style.setProperty('--qbh',qb.offsetHeight+'px')}return}
 if(a==='qfsm'||a==='qfsp'){qfsSet(qfsCur()+(a==='qfsp'?2:-2),1);return}
 if(a==='qfs0'){qfsSet(0,1);return}
 if(a==='qdl'){const ch=+t.dataset.ch;if(qDlHas(ch)){if(confirm('التلاوة محفوظة بجهازك. تريد تحذفها؟'))qDlRemove(ch).then(()=>{t.innerHTML='<i class="ph-bold ph-download-simple"></i>'})}else qDownload(ch).then(ok=>{if(ok){const au=$('#qaudio');if(!(au&&!au.paused)){qPrepP=null;if(au)delete au.dataset.k;qPrep(ch).catch(()=>{})}}});return}
 if(a==='qdlall'){qDownloadAll();return}
 if(a==='qrec'){quranPickReciter();return}
 if(a==='rmsave'){const cb=rmCb;rmCb=null;$('#rmodal').classList.remove('on');if(cb)cb($('#rmta').value);return}
 if(a==='rmcancel'){rmCb=null;$('#rmodal').classList.remove('on');$('#rmta').style.display='';$('[data-act=rmsave]').style.display='';const qb=$('#qtaf');if(qb)qb.remove();return}
 if(a==='fs'){const rd=$('#reader');const on=!rd.classList.contains('imm');try{if(!on&&document.fullscreenElement)document.exitFullscreen();else if(on&&rd.requestFullscreen)rd.requestFullscreen().catch(()=>{})}catch(e){}rd.classList.toggle('imm',on);immIdle();document.querySelectorAll('.pnl').forEach(x=>x.classList.remove('on'));closeAnn();return}
 if(a==='rdl'){if(R)downloadBook(R.id);$('#rsetp').classList.remove('on');return}
 if(a==='rpdf'){if(R){if(isTxtKind(R.b))exportPDF(R.id);else downloadBook(R.id)}$('#rsetp').classList.remove('on');return}
 if(a==='close'){closeSheet()}
 else if(a==='more'){loadMore(stoken,true)}
 else if(a==='weak'){showWeak=true;resFKey='';const v=$('#view'),y=v.scrollTop;drawResultsNow();v.scrollTop=y}
 else if(a==='clrsec'){exReset();render()}
 else if(a==='secback'&&authFrom&&curSec&&curSec.au){authBack()}
 else if(a==='secback'){const to=secFrom||'explore',y=secScroll;exReset(to!=='explore');tab=to;render();requestAnimationFrame(()=>{$('#view').scrollTop=y})}
 else if(a==='ftog'){fOpen=!fOpen;const fp=$('.fpanel');if(fp)fp.classList.toggle('on',fOpen);const fb=$('.fbtn');if(fb)fb.classList.toggle('on',fOpen)}
 else if(a==='addsrc'){add={step:'form'};addSheet()}
 else if(a==='scan'){add.u=$('#su').value.trim();add.n=$('#sn').value.trim();add.ok=$('#sok').checked;
  if(!add.u){add.err='الصق رابط المصدر أولاً';addSheet();return}
  const low=add.u.toLowerCase();
  if(BLOCK.some(b=>low.includes(b))){add.err='<b>هذا المصدر غير مدعوم.</b> ينشر كتباً محمية بحقوق النشر بدون إذن أصحابها، لذلك لا يمكن ربطه بمداد.';addSheet();return}
  let host;try{host=new URL(/^https?:/i.test(add.u)?add.u:'https://'+add.u).hostname}catch(e){}
  if(host&&/(^|\.)scribd\.com$/i.test(host)){if(SCRIBD_RE.test(add.u)){openScribd(add.u);return}add.err='<b>Scribd ما يوفّر فهرس عام للربط.</b> الصق رابط مستند محدّد (مثل scribd.com/document/123456/اسم-المستند) أو الصقه بمربع البحث، وينفتح داخل التطبيق.';addSheet();return}
  if(!host||!host.includes('.')){add.err='الرابط غير صحيح، تأكد منه';addSheet();return}
  const bi=Object.keys(BUILTIN).find(k=>BUILTIN[k].hosts.some(h=>host.endsWith(h))&&!/opds|catalog|bookserver/i.test(low));
  if(bi){const s=S.src.find(x=>x.id===bi);if(s)s.on=true;else S.src.push({id:bi,on:true});save();closeSheet();render();toast(`${BUILTIN[bi].n} مدمج بالفعل — تم تفعيله`);return}
  if(!add.ok){add.err='يلزم تأكيد حق الوصول إلى المصدر قبل الربط';addSheet();return}
  if(S.src.some(s=>s.u===add.u)){add.err='هذا المصدر مضاف مسبقاً';addSheet();return}
  add.err='';runScan()}
 else if(a==='confirmsrc'){const r=add.res;let host='';try{host=new URL(/^https?:/i.test(add.u)?add.u:'https://'+add.u).hostname}catch(e){}
  S.src.push({id:r.sid,n:add.n||host,u:add.u,type:r.type||'غير معروف',c:pal(host)[0],on:true,sync:r.books.length?Date.now():0,lic:'حسب المصدر',custom:true,wait:!!r.wait});
  S.cust[r.sid]=r.books.slice(0,300).map(b=>{const {c,...m}=b;return {...m,c:b.c}});save();closeSheet();render();toast('أُضيف المصدر ✓')}
 else if(a==='install'){if(deferred){deferred.prompt();deferred.userChoice.finally(()=>{deferred=null;render()})}}
 else if(a==='instx'){try{localStorage.setItem('midad-inst','x')}catch(e){}render()}
 else if(a==='nextq'){dqOff++;dqPaint()}
 else if(a==='todayq'){dqOff=0;dqPaint()}
 else if(a==='shareq'){const t=dqText()+'\n\nمن تطبيق مداد';if(navigator.share)navigator.share({text:t}).catch(()=>{});else{try{navigator.clipboard.writeText(t).then(()=>toast('نُسخ للمشاركة'))}catch(e){}}}
 else if(a==='copyq'){try{navigator.clipboard.writeText(dqText()).then(()=>toast(dqMode==='w'?'نُسخت الحكمة':'نُسخ البيت'),()=>toast('تعذّر النسخ'))}catch(e){toast('تعذّر النسخ')}}
 else if(a==='rclose'){if(!qBackStep())closeReader()}
 else if(a==='next')turn(1);else if(a==='prev')turn(-1);
 else if(a==='rset'){$('#rtocp').classList.remove('on');$('#raip').classList.remove('on');$('#rsetp').classList.toggle('on')}
 else if(a==='rai'){if(!R||(!R.pages&&!R.pdfDoc)){toast(R&&R.pdf?'انتظر لحد ما يفتح الكتاب':'المساعد متاح للكتب النصية وكتب PDF');return}$('#rtocp').classList.remove('on');$('#rsetp').classList.remove('on');const p=$('#raip');p.classList.toggle('on');if(p.classList.contains('on'))aiPanel()}
 else if(a==='rfind')openFind();
 else if(a==='rfvclose')closeFind();
 else if(a==='rfclr'){const i=$('#rfind');if(i){i.value='';i.oninput();i.focus()}}
 else if(a==='fnext'||a==='fprev'){if(!R||!R.fres||!R.fres.length)return;R.fi=(R.fi+(a==='fnext'?1:-1)+R.fres.length)%R.fres.length;const r=R.fres[R.fi],e=S.lib[R.id];R.fordinal=R.fres.slice(0,R.fi).filter(x=>x.p===r.p).length;findBar();if(e.p!==r.p){if(R.lazy&&!(await ensurePage(r.p)))return;e.p=r.p;save();drawPage(a==='fnext'?1:-1);setTimeout(markFind,60)}else markFind()}
 else if(a==='fclose'){R.fres=null;R.findQ='';const b=$('#fbar');if(b)b.classList.remove('on');document.querySelectorAll('mark.sfind').forEach(m=>m.replaceWith(...m.childNodes))}
 else if(a==='rtoc'){if(!R||!R.pages)return;$('#rsetp').classList.remove('on');$('#raip').classList.remove('on');toc();$('#rtocp').classList.toggle('on')}
 else if(a==='hlm'){hlMode=!hlMode;$('#reader').classList.toggle('hlm',hlMode);t.classList.toggle('on',hlMode);if(!hlMode)closeAnn();else{$('#reader').classList.remove('imm');toast('اضغط على أي فقرة')}}
 else if(a==='tts'){try{if(speechSynthesis.speaking){stopTTS();return}const u=new SpeechSynthesisUtterance([...$('#page').querySelectorAll('p[data-i]')].map(p=>p.textContent).join(' '));u.lang=R&&R.b.lang==='ar'?'ar-SA':'en-US';u.rate=.95;u.onend=()=>$('#tts').classList.remove('on');speechSynthesis.speak(u);t.classList.add('on')}catch(e){toast('القراءة الصوتية غير متاحة')}}
 else if(a==='rmark'){if(!R||!R.pages)return;const e=S.lib[R.id];const ms=marksOf(e);const k=(e.part||0)+':'+e.p,i=ms.findIndex(m=>m.k===k);
  if(i>-1){ms.splice(i,1);e.marks=ms;save();drawPage(0);toast('أُزيلت العلامة')}
  else rmodal('سمِّ العلامة (اختياري)',pageSnippet(R.pages[e.p-1]),v=>{ms.push({k,n:v.trim().slice(0,80),at:Date.now()});e.marks=ms;save();drawPage(0);toast('حُفظت العلامة ✓')})}
 else if(a==='fs+'||a==='fs-'){S.set.fs=Math.min(30,Math.max(14,S.set.fs+(a==='fs+'?2:-2)));save();applyR()}
 else if(a==='mg+'||a==='mg-'){S.set.mg=Math.max(0,Math.min(4,(S.set.mg??2)+(a==='mg+'?1:-1)));save();applyR();toast(['هوامش ضيّقة جداً','هوامش ضيّقة','هوامش متوسطة','هوامش واسعة','هوامش واسعة جداً'][S.set.mg])}
 else if(a==='lh+'||a==='lh-'){S.set.lh=Math.min(2.6,Math.max(1.5,+(S.set.lh+(a==='lh+'?.2:-.2)).toFixed(1)));save();applyR()}
 else if(a==='arFirst'){S.set.arFirst=!S.set.arFirst;save();render();toast(S.set.arFirst?'العربية أولاً: مفعّل':'العربية أولاً: متوقف')}
 else if(a==='alog'){const x='v'+((document.querySelector('script[src*="app.js"]')||{}).src||'').split('v=').pop()+' '+navigator.userAgent.slice(0,120)+'\n'+ALOG.join('\n');(navigator.clipboard?navigator.clipboard.writeText(x):Promise.reject()).then(()=>toast('انتسخ السجل ✓'),()=>toast('ما انتسخ السجل'))}
 else if(a==='reset'){const c=S.cust,src=S.src;S=seed();S.src=src;S.cust=c;save();render();toast('تم المسح')}
});
$('#scrim').onclick=closeSheet;
{let syT=0;$('#page').addEventListener('scroll',()=>{clearTimeout(syT);syT=setTimeout(()=>{if(!R||!R.pages||R.restore)return;const e=S.lib[R.id];if(!e)return;const pg=$('#page');e.sy=pg.scrollHeight>pg.clientHeight?pg.scrollTop/pg.scrollHeight:0;e.syp=`${e.part||0}:${e.p}`;save()},250)},{passive:true})}
function rfill(el){if(el)el.style.setProperty('--fill',((el.value-el.min)/((el.max-el.min)||1)*100)+'%')}
document.addEventListener('input',e=>{if(e.target.type==='range')rfill(e.target)},true);
new MutationObserver(()=>document.querySelectorAll('input[type=range]:not([data-rf])').forEach(el=>{el.dataset.rf=1;rfill(el)})).observe(document.body,{childList:true,subtree:true});
$('#rprog').oninput=e=>{if(!R||!R.pages)return;const p=+e.target.value;if(R.lazy){clearTimeout(R.st);$('#rpg').textContent=R.b.kind==='ab'?abLb(R.b,p):`صفحة ${ar(p)}`;R.st=setTimeout(async()=>{if(await ensurePage(p)){S.lib[R.id].p=p;save();drawPage(0);prefetchTr(p)}},250);return}S.lib[R.id].p=p;save();drawPage(0)};
$('#page').onclick=e=>{
 if(!R||!R.pages)return;
 const nb=e.target.closest('[data-note]');if(nb){const i=+nb.dataset.note;rmodal('ملاحظتك',annGet(i).note,v=>annSet(i,{note:v.trim()}));return}
 document.querySelectorAll('.pnl').forEach(x=>x.classList.remove('on'));
 if(hlMode){const p=e.target.closest('p[data-i]');if(!p){closeAnn();return}selectPara(+p.dataset.i);return}
 if(e.target.closest('a,button'))return;
 const r=$('#page').getBoundingClientRect(),x=e.clientX-r.left;if(x<r.width*.28)turn(1);else if(x>r.width*.72)turn(-1);else{$('#reader').classList.toggle('imm');immIdle()}};
/* سحب الصفحة بالإصبع: تتبع الإصبع ثم تقلب أو ترجع بنعومة */
{let sx=0,sy=0,dx=0,drag=false,lock=null,t0=0;const pg=$('#page');
 pg.addEventListener('touchstart',e=>{if(!R||!R.pages||hlMode)return;sx=e.touches[0].clientX;sy=e.touches[0].clientY;dx=0;drag=true;lock=null;t0=Date.now();pg.style.transition='none'},{passive:true});
 pg.addEventListener('touchmove',e=>{if(!drag)return;const x=e.touches[0].clientX-sx,y=e.touches[0].clientY-sy;if(lock===null&&(Math.abs(x)>8||Math.abs(y)>8))lock=Math.abs(x)>Math.abs(y)?'x':'y';if(lock!=='x')return;e.preventDefault();dx=x;
  const atEnd=(dx>0&&S.lib[R.id].p>=R.pages.length&&(S.lib[R.id].part||0)>=R.parts.length-1)||(dx<0&&S.lib[R.id].p<=1&&!(S.lib[R.id].part||0));const k=atEnd?.25:1;
  pg.style.transform=`translateX(${dx*k}px) rotateY(${dx*k/28}deg)`;pg.style.opacity=String(1-Math.min(.35,Math.abs(dx)/900))},{passive:false});
 pg.addEventListener('touchend',()=>{if(!drag)return;drag=false;const v=Math.abs(dx)/Math.max(1,Date.now()-t0);pg.style.transition='transform .28s cubic-bezier(.2,.8,.2,1),opacity .28s';
  if(lock==='x'&&(Math.abs(dx)>70||v>.5)){pg.style.transform=`translateX(${dx>0?'60%':'-60%'}) rotateY(${dx>0?12:-12}deg)`;pg.style.opacity='0';setTimeout(()=>{pg.style.transition='';pg.style.transform='';pg.style.opacity='';turn(dx>0?1:-1)},180)}
  else{pg.style.transform='';pg.style.opacity='';setTimeout(()=>pg.style.transition='',300)}},{passive:true});}
/* اسحب الشريط العلوي للأسفل حتى تسكّر القارئ */
{let sy=0,dy=0,on=false;const rd=$('#reader'),bar=document.querySelector('.rtop');
 bar.addEventListener('touchstart',e=>{if(e.target.closest('button,a'))return;sy=e.touches[0].clientY;dy=0;on=true;rd.style.transition='none'},{passive:true});
 bar.addEventListener('touchmove',e=>{if(!on)return;dy=Math.max(0,e.touches[0].clientY-sy);rd.style.transform=`translateY(${dy}px)`},{passive:true});
 bar.addEventListener('touchend',()=>{if(!on)return;on=false;rd.style.transition='';if(dy>120){rd.style.transform='';closeReader()}else rd.style.transform=''},{passive:true});}
/* سحب النافذة السفلية للأسفل حتى تسكّر */
{let sy=0,dy=0,on=false,t0=0;const sh=$('#sheet'),sc=$('#scrim');
 sh.addEventListener('touchstart',e=>{if(sh.scrollTop>2||e.target.closest('input,textarea,.rail'))return;sy=e.touches[0].clientY;dy=0;on=true;t0=Date.now()},{passive:true});
 sh.addEventListener('touchmove',e=>{if(!on)return;dy=e.touches[0].clientY-sy;if(dy<=0){dy=0;sh.style.transform='';return}if(sh.scrollTop>2){on=false;return}e.preventDefault();sh.style.transition='none';sh.style.transform=`translateY(${dy}px)`;sc.style.opacity=String(Math.max(0,1-dy/400))},{passive:false});
 sh.addEventListener('touchend',()=>{if(!on)return;on=false;const v=dy/Math.max(1,Date.now()-t0);sh.style.transition='';sc.style.opacity='';if(dy>110||v>.6){sh.style.transform='';closeSheet()}else sh.style.transform=''},{passive:true});}
/* اسحب للأسفل بأعلى الرئيسية حتى تحدّث الرفوف */
{let sy=0,dy=0,on=false;const v=$('#view');const ind=document.createElement('div');ind.className='ptr';ind.innerHTML='<i class="ph-bold ph-arrow-clockwise"></i>';$('#app').appendChild(ind);
 v.addEventListener('touchstart',e=>{if(tab!=='home'||v.scrollTop>0)return;sy=e.touches[0].clientY;dy=0;on=true},{passive:true});
 v.addEventListener('touchmove',e=>{if(!on)return;dy=Math.max(0,e.touches[0].clientY-sy);if(v.scrollTop>0){on=false;ind.style.transform='';return}ind.style.transform=`translate(-50%,${Math.min(dy*.5,80)}px) rotate(${dy*2}deg)`;ind.style.opacity=String(Math.min(1,dy/80))},{passive:true});
 v.addEventListener('touchend',()=>{if(!on)return;on=false;if(dy>130){ind.classList.add('spinning');shelfCache={};render();setTimeout(()=>{ind.classList.remove('spinning');ind.style.transform='';ind.style.opacity=''},900);buzz()}else{ind.style.transform='';ind.style.opacity=''}},{passive:true});}
/* البطاقة الرئيسية تتقلب وحدها كل ٦ ثواني */
setInterval(()=>{const f=$('#feat');if(!f||tab!=='home'||(matchMedia('(hover:hover) and (pointer:fine)').matches&&f.matches(':hover'))||document.hidden)return;const n=f.children.length;if(n<2)return;const i=Math.round(Math.abs(f.scrollLeft)/f.clientWidth);const nx=(i+1)%n;const fr=f.getBoundingClientRect(),vr=$('#view').getBoundingClientRect();if(fr.bottom<vr.top+40||fr.top>vr.bottom-40)return;const c=f.children[nx].getBoundingClientRect();f.scrollBy({left:c.left-fr.left-(fr.width-c.width)/2,behavior:'smooth'})},6000);
document.addEventListener('keydown',e=>{if(!$('#reader').classList.contains('on'))return;if(/^Arrow(Left|Right)$/.test(e.key)&&$('#qview.qpm #qbook')){if(!/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)&&!$('#sheet.on')&&!document.querySelector('.pnl.on')){e.preventDefault();qTurn(e.key==='ArrowLeft'?1:-1)}return}if(e.key==='ArrowLeft')turn(1);else if(e.key==='ArrowRight')turn(-1);else if(e.key==='Escape')closeReader()});
{const nv0=$('#nav');if(window.ResizeObserver){const ro=new ResizeObserver(()=>movePill());ro.observe(nv0);nv0.querySelectorAll('button').forEach(b=>ro.observe(b))}nv0.addEventListener('transitionend',movePill)}
/* الشريط يصغر عند النزول ويكبر عند الصعود — بالتحويل فقط (transform) حتى ما يعيد ترتيب الصفحة ويبقى المؤشر بمكانه */
{let lastY=0,scT=0;const v=$('#view'),nv=$('#nav');v.addEventListener('scroll',()=>{const y=v.scrollTop;if(!scT)nv.classList.add('scr');clearTimeout(scT);scT=setTimeout(()=>{scT=0;nv.classList.remove('scr')},180);const cur=nv.classList.contains('mini');let m=cur;if(y>lastY+6&&y>90)m=true;else if(y<lastY-6||y<40)m=false;if(m!==cur)nv.classList.toggle('mini',m);lastY=y},{passive:true})}
render();
setTimeout(()=>lqLoad().catch(()=>{}),2500);
setTimeout(()=>{const sp=$('#splash');sp.classList.add('off');setTimeout(()=>sp.remove(),700)},1000);
/* منع تكبير واجهة التطبيق كلها بالقرص (يسبب ثقل وإعادة تشغيل على الآيفون)؛ التكبير متاح داخل عارض الصفحات */
document.addEventListener('gesturestart',e=>{if(!e.target.closest||!e.target.closest('.pdfv'))e.preventDefault()},{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1&&!(e.target.closest&&e.target.closest('.pdfv')))e.preventDefault()},{passive:false});
/* كل فتح للتطبيق يبدأ من الرئيسية. مكان القراءة محفوظ، ويرجع له من يفتح السورة أو الكتاب بنفسه */
if(S.qOpen||S.lastOpen){delete S.qOpen;S.lastOpen=null;save()}
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){
 const hadCtl=!!navigator.serviceWorker.controller;let reloading=false,pendingReload=false;
 const doReload=()=>{if(reloading)return;const qa=$('#qaudio');if((qa&&(!qa.paused||qWantPlay||(isReal(qa)&&qa._pt&&Date.now()-qa._pt<15*6e4)))||(MFDA&&!MFDA.paused)){pendingReload=true;return}if($('#reader.on')||Object.keys(dlProg||{}).length){pendingReload=true;window.__pendingSW=!Object.keys(dlProg||{}).length;return}reloading=true;location.reload()};
 navigator.serviceWorker.register('sw.js').then(reg=>{
  /* تحديث تلقائي: يفحص عند الرجوع للتطبيق وكل ٣٠ دقيقة */
  let lastChk=Date.now();const chk=()=>{lastChk=Date.now();reg.update().catch(()=>{})};document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){if(Date.now()-lastChk>20*60*1000)setTimeout(()=>{if(!document.hidden)chk()},4000);if(pendingReload)setTimeout(doReload,1500)}});setInterval(()=>{if(!document.hidden)chk()},30*60*1000)}).catch(()=>{});
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadCtl)doReload()});
}
}
