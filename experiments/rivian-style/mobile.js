// YOLO Motor 手机首页原型。没有逐帧重画：动效全部交给浏览器自带的滚动和过渡，脚本只负责开关。
{
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches, wait = ms => new Promise(r => setTimeout(r, ms));
let lang = /^zh/i.test(navigator.language) ? 'zh' : 'en'; const L = (zh, en) => lang === 'zh' ? zh : en;

/* ---------- 内容（占位，等客户资料） ---------- */
const NAV = [['首页', 'Home', 'top'], ['车辆中心', 'Vehicles', 'cars'], ['关于我们', 'About us', 'about'], ['客户故事与反馈', 'Stories', 'stories'], ['新闻动态', 'News', 'news'], ['联系我们', 'Contact', 'contact']];
const CARS = [
  { id: 'suv', zh: 'SUV', en: 'SUV', w: 960, h: 489, a: '一家人，都坐得下。', b: 'Room for the whole family.' },
  { id: 'pickup', zh: '皮卡', en: 'Pickup', w: 960, h: 646, a: '白天干活，晚上回家。', b: 'Works all day. Drives you home.' },
  { id: 'sedan', zh: '轿车', en: 'Sedan', w: 960, h: 421, a: '每天开，都舒服。', b: 'Comfortable, every single day.' }];
const SERVICE = [['选车', 'Choose', '新车和二手车，先聊需求再推荐。', 'New or used. We start with what you need.'], ['采购与出口', 'Source and export', '在中国找车、验车、办出口。', 'Found, checked and exported from China.'], ['到港交付', 'Deliver', '到加纳后，约时间看车提车。', 'See it and collect it in Ghana.'], ['配件与服务', 'Parts and service', '开走以后，有问题找得到人。', 'Someone to call after you drive away.']];
const QUOTES = [['客户的第一段话放这里。', 'The first customer quote goes here.'], ['客户的第二段话放这里。', 'The second customer quote goes here.'], ['客户的第三段话放这里。', 'The third customer quote goes here.']];
const NEWS = [['第一条新闻标题', 'First news headline'], ['第二条新闻标题', 'Second news headline'], ['第三条新闻标题', 'Third news headline']];
const WAYS = [['WhatsApp', 'WhatsApp', '号码待提供', 'Number to come'], ['电话', 'Phone', '号码待提供', 'Number to come'], ['到店看车', 'Visit us', '展厅地址待提供', 'Address to come']];
const PAINT = [['银', 'Silver', '#b9c6cf', ''], ['红', 'Red', '#c8202b', '#d8101c'], ['蓝', 'Blue', '#2456d6', '#2a5fe8'], ['黑', 'Black', '#1b1d20', '#34373c']];
const MOOD = [['青', 'Cyan', '#25d8e6', 0], ['紫', 'Violet', '#8f5bff', 85], ['橙', 'Amber', '#ff9a3d', 205], ['粉', 'Rose', '#ff4f8b', 155]];
const FUEL = [['纯电', 'Electric', '充电就走，不进加油站。', 'Charge up. Skip the pump.', '#4ade80'], ['混动', 'Hybrid', '短途用电，长途用油。', 'Electric in town, petrol for distance.', '#38bdf8'], ['燃油', 'Petrol', '加满就走，哪都方便。', 'Fill up and go, anywhere.', '#fbbf24']];

/* ---------- 语言 ---------- */
$$('[data-en]').forEach(e => { e.dataset.zh = e.innerHTML; });
let fuel = 0, ask = null;
function words() {
  root.lang = L('zh-CN', 'en'); $$('[data-en]').forEach(e => { e.innerHTML = L(e.dataset.zh, e.dataset.en); }); $('.lang').textContent = L('EN', '中文');
  $$('header nav,#menu nav,footer nav').forEach(n => { n.innerHTML = NAV.map(([z, e, id]) => `<a href="#${id}">${L(z, e)}</a>`).join(''); });
  CARS.forEach(c => { const v = $('#' + c.id), h = $('h3', v); h.textContent = L(c.zh, c.en); h.className = L(c.zh.length < 3 ? 'zh' : '', c.en.length > 3 ? 'long' : ''); $('.line1', v).textContent = L(c.a, c.b); $('.name', v).textContent = L('示例车型，名称待定', 'Sample model, name to come'); $('dl', v).innerHTML = [['年款', 'Year', '2026', '2026'], ['车况', 'Condition', '新车', 'New'], ['价格', 'Price', '询价', 'Ask us']].map(r => `<div><dt>${L(r[0], r[1])}</dt><dd>${L(r[2], r[3])}</dd></div>`).join(''); $('.btn', v).textContent = L('查看详情', 'Details'); $('.line', v).textContent = L('咨询这款车', 'Ask about it'); });
  $('#service ol').innerHTML = SERVICE.map(s => `<li><b>${L(s[0], s[1])}</b><span>${L(s[2], s[3])}</span></li>`).join('');
  $('.quotes').innerHTML = QUOTES.map(q => `<article><p>${L(q[0], q[1])}</p><span>${L('姓名、城市、车型，授权后公开', 'Name, city and car, shown with consent')}</span></article>`).join('');
  $('.rows').innerHTML = NEWS.map(n => `<a href="#news"><b>${L(n[0], n[1])}</b><span>${L('日期待定', 'Date to come')}</span></a>`).join('');
  $('.ways').innerHTML = WAYS.map(w => `<a href="#contact"><b>${L(w[0], w[1])}</b><span>${L(w[2], w[3])}</span></a>`).join('');
  // 企业简介：滚到哪，亮到哪
  const big = $('.big'); big.innerHTML = (lang === 'zh' ? big.innerHTML.split('<wbr>') : big.textContent.match(/\S+\s*/g)).map(w => `<span>${w}</span>`).join(''); $$('span', big).forEach(s => lit.observe(s));
  $('#c-save .seg').innerHTML = FUEL.map((f, i) => `<button data-i="${i}">${L(f[0], f[1])}</button>`).join(''); setFuel(fuel); setAsk(ask);
  const label = (s, z, e) => $(s).setAttribute('aria-label', L(z, e)); label('.lang', '切换到英文', 'Switch to Chinese'); label('header .theme', '切换黑白主题', 'Switch theme'); label('#burger', '菜单', 'Menu'); label('[data-go="-1"]', '上一张', 'Previous'); label('[data-go="1"]', '下一张', 'Next'); label('#more .rail', '四个理由', 'Four reasons'); label('#c-style .dots', '车漆颜色', 'Paint colour'); label('#c-tech .dots', '座舱灯光', 'Cabin light'); label('#c-save .seg', '能源类型', 'Energy type');
  [['#c-style', PAINT], ['#c-tech', MOOD]].forEach(([s, list]) => $$(s + ' .dots button').forEach((b, i) => b.setAttribute('aria-label', L(list[i][0], list[i][1]))));
}
const lit = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('on', e.isIntersecting || e.boundingClientRect.top < 0)), { rootMargin: '0px 0px -34% 0px' });

/* ---------- 车辆 ---------- */
$('#list').innerHTML = CARS.map(c => `<article class="v" id="${c.id}"><h3></h3><div class="shot"><img data-src="img/${c.id}.webp" width="${c.w}" height="${c.h}" alt=""></div><div class="info"><p class="line1"></p><p class="name"></p><dl></dl><div class="two"><a class="btn" href="#${c.id}"></a><a class="btn line" href="#contact" data-ask="${c.id}"></a></div></div></article>`).join('');
function setAsk(id) { ask = id; const c = CARS.find(c => c.id === id); $('#ask').hidden = !c; if (c) $('#ask').textContent = L('想咨询：', 'Asking about: ') + L(c.zh, c.en); }
$('#list').addEventListener('click', e => { const a = e.target.closest('[data-ask]'); if (a) setAsk(a.dataset.ask); });

/* ---------- 图片：快到屏幕时才下载，断了自动再试 ---------- */
let slow = 0;
async function pull(im) { const src = im.dataset.src; if (!src) return; delete im.dataset.src; if (slow) await wait(slow); for (let i = 0; i < 6; i++) { const ok = await new Promise(r => { im.onload = () => r(true); im.onerror = () => r(false); im.src = src + (i ? '?' + i : ''); }); if (ok) return im.classList.add('ok'); await wait(700 * 2 ** i); } }
const near = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { near.unobserve(e.target); pull(e.target); } }), { rootMargin: '900px 500px' });

/* ---------- 四张卡的互动 ---------- */
const press = (box, i) => $$('button', box).forEach((b, k) => b.setAttribute('aria-pressed', k === i));
const dots = (s, list, fn) => { const box = $(s + ' .dots'); box.innerHTML = list.map((p, i) => `<button data-i="${i}" style="--c:${p[2]}"><i></i></button>`).join(''); press(box, 0); box.onclick = e => { const b = e.target.closest('button'); if (b) { press(box, +b.dataset.i); fn(+b.dataset.i); } }; };
const skins = $$('#c-style canvas'); let top = 0, mask = null, touched = false;
async function paint(i) {
  const color = PAINT[i][3], old = skins[top]; old.className = old.className === 'on' ? 'off' : ''; if (!color) return;
  mask ||= new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => { mask = null; r(null); }; im.src = 'img/style-paint.webp'; }); const im = await mask; if (!im) return;
  top ^= 1; const c = skins[top], g = c.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 896, 504); g.drawImage(im, 0, 0, 896, 504); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, 896, 504);
  c.className = ''; void c.offsetWidth; c.className = 'on';
}
dots('#c-style', PAINT, i => { touched = true; paint(i); });
dots('#c-tech', MOOD, i => { const f = $('#c-tech .fit'); f.style.setProperty('--h', MOOD[i][3] + 'deg'); f.style.setProperty('--w', MOOD[i][2]); });
function setFuel(i) { fuel = i; const f = FUEL[i], s = $('#c-save .screen'); press($('#c-save .seg'), i); $('#fuel-line').textContent = L(f[2], f[3]); $('b', s).textContent = L(f[0], f[1]); s.style.setProperty('--k', f[4]); const bar = $('i', s), n = bar.cloneNode(); bar.replaceWith(n); }
$('#c-save .seg').onclick = e => { const b = e.target.closest('button'); if (b) setFuel(+b.dataset.i); };
$('#go').onclick = () => { const c = $('#c-free'); c.classList.remove('on'); void c.offsetWidth; c.classList.add('on'); };
const rail = $('#more .rail'), cards = $$('.card');
const seen = new IntersectionObserver(es => es.forEach(async e => { if (!e.isIntersecting) return; seen.unobserve(e.target); for (const im of $$('img', e.target)) if (!im.complete || !im.naturalWidth) await new Promise(r => { im.addEventListener('load', r, { once: true }); setTimeout(r, 15000); }); e.target.classList.add('on'); if (e.target.id === 'c-style') { await wait(700); if (!touched) { press($('#c-style .dots'), 1); paint(1); } } }), { threshold: .55 });
const at = () => { const x = rail.scrollLeft + rail.clientWidth / 2; return rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 8 ? cards.length - 1 : cards.reduce((b, c, i) => Math.abs(c.offsetLeft + c.offsetWidth / 2 - x) < Math.abs(cards[b].offsetLeft + cards[b].offsetWidth / 2 - x) ? i : b, 0); };
rail.addEventListener('scroll', () => { $('#count').textContent = at() + 1 + '/4'; }, { passive: true });
const step = d => { const c = cards[Math.max(0, Math.min(3, at() + d))]; rail.scrollTo({ left: c.offsetLeft - parseFloat(getComputedStyle(rail).paddingLeft), behavior: still ? 'auto' : 'smooth' }); };
$('.arrows').onclick = e => { const b = e.target.closest('button'); if (b) step(+b.dataset.go); };
rail.addEventListener('keydown', e => { if (e.target === rail && /Arrow(Left|Right)/.test(e.key)) { e.preventDefault(); step(e.key === 'ArrowLeft' ? -1 : 1); } });

/* ---------- 首屏的灯：坐标按原图 1344×756 ---------- */
const LAMPS = [[976, 22, 90, 0, .55], [882, 141, 150, .1, .6], [1073, 114, 170, .25, .6], [773, 320, 90, .4, .5], [684, 339, 60, .5, .5], [798, 345, 60, .55, .5], [761, 416, 110, 1, .75], [862, 417, 190, 1.05, .8], [538, 420, 90, 1.4, .7], [622, 422, 150, 1.45, .75], [1058, 378, 120, 1.8, .7]];
const wideHero = matchMedia('(min-width:760px) and (min-aspect-ratio:1/1)');
function lamps() { const w = wideHero.matches; $('#lamps').innerHTML = LAMPS.map(([x, y, r, d, o], i) => { const px = w ? x / 1344 : (x - 500) / 600, py = w ? y / 756 : (y + 236) / 1067; return `<i style="left:${px * 100}%;top:${py * 100}%;width:${r / (w ? 1344 : 600) * 100}%;--d:${.5 + d}s;--o:${o};--c:${i < 6 ? '255 190 110' : '214 236 255'}"></i>`; }).join(''); }
wideHero.addEventListener('change', lamps); lamps();

/* ---------- 开场：图到了就亮灯；太慢先给文字和按钮 ---------- */
const shot = $('#shot'), pic = $('.pic'), bar = $('#bar');
async function open() {
  root.classList.remove('lit'); pic.classList.remove('got'); let done = false; const t0 = Date.now(); bar.style.strokeDashoffset = 100; await wait(30);
  const src = shot.getAttribute('src'), img = (async () => { if (slow) await wait(slow * 3); for (let i = 0; !(shot.complete && shot.naturalWidth) && i < 7; i++) { await new Promise(r => { shot.onload = shot.onerror = r; if (i || shot.complete) shot.src = src.split('?')[0] + '?' + i; }); if (!shot.naturalWidth) await wait(700 * 2 ** i); } try { await shot.decode(); } catch { } done = true; bar.style.strokeDashoffset = 0; })();
  const tick = setInterval(() => { if (!done) bar.style.strokeDashoffset = 100 - 88 * (1 - Math.exp(-(Date.now() - t0) / 900)); }, 200);
  await Promise.race([Promise.all([img, wait(still ? 0 : 750)]), wait(2200)]); clearInterval(tick); await wait(still ? 0 : 260); root.classList.add('lit'); img.then(() => pic.classList.add('got')); window.ok = 1;
}
$('#replay').onclick = () => { slow = 0; scrollTo({ top: 0, behavior: 'instant' }); open(); };
$('#slow').onclick = () => { slow = 1800; scrollTo({ top: 0, behavior: 'instant' }); $$('main img[src]:not(#shot)').forEach(im => { im.dataset.src = im.getAttribute('src').split('?')[0]; im.removeAttribute('src'); im.classList.remove('ok'); near.observe(im); }); open(); };

/* ---------- 菜单、主题、底部按钮 ---------- */
const menu = on => { $('#menu').hidden = !on; $('#burger').setAttribute('aria-expanded', on); root.classList.toggle('open', on); document.body.style.overflow = on ? 'hidden' : ''; };
$('#burger').onclick = () => menu($('#menu').hidden); $('#menu').onclick = e => { if (e.target.closest('a')) menu(false); }; addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
$$('.theme').forEach(b => { b.onclick = () => { root.dataset.theme = root.classList.contains('dark') ? 'light' : 'dark'; }; });
$('.lang').onclick = () => { lang = L('en', 'zh'); words(); };
let heroOn = true, endOn = false; const dock = () => { root.classList.toggle('past', !heroOn); root.classList.toggle('dock', !heroOn && !endOn); };
new IntersectionObserver(([e]) => { heroOn = e.isIntersecting; dock(); }, { rootMargin: '-70px 0px 0px 0px' }).observe($('.hero')); new IntersectionObserver(([e]) => { endOn = e.isIntersecting; dock(); }, { rootMargin: '0px 0px -30% 0px' }).observe($('#contact'));

words(); $$('img[data-src]').forEach(im => near.observe(im)); cards.forEach(c => seen.observe(c)); const roll = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('on')), { threshold: .3 }); $$('.v').forEach(v => roll.observe(v)); open();
}
