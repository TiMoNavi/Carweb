/* 一道光：不用 3D、不用 WebGL、不用视频。
   每辆车只有一张照片，外加一张很小的“表面朝向图”。每一帧先在小图上算出光照强度，再当作蒙版盖到照片上。 */
const $ = s => document.querySelector(s), root = document.documentElement, D = window.CARS, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, ramp = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const TEXT = {
  zh: { sales: '联系销售', cars: '查看车辆', theme: '切换黑白主题', replay: '重播开场', slow: '模拟慢网重播', tilt: '用手机倾斜控制光', h1: '先看清，再上路', hint: '拖动这道光', menu: '菜单', enq: '咨询这款车', rec: '推荐车辆', contact: '联系销售', cn: '以下联系方式等待客户提供', note: '原型：标语、车型、图片均为占位，等客户提供后替换。', detail: '查看详情', nav: ['首页', '车辆中心', '关于我们', '客户故事与反馈', '新闻动态', '联系我们'], ways: ['WhatsApp', '电话', '邮箱', '展厅地址'], tbc: '待提供', n2: '示例 SUV', m2: '新车 · 询价', n3: '示例轿车', m3: '二手车 · 询价', items: ['示例 SUV', '示例轿车', '示例皮卡'], meta: '年款待定 · 询价' },
  en: { sales: 'Contact sales', cars: 'View vehicles', theme: 'Switch theme', replay: 'Replay intro', slow: 'Replay on slow network', tilt: 'Tilt phone to move the light', h1: 'See it clearly, then drive', hint: 'Drag the light', menu: 'Menu', enq: 'Enquire about this car', rec: 'Recommended vehicles', contact: 'Contact sales', cn: 'Contact details are waiting for the client', note: 'Prototype: slogan, models and photos are placeholders until the client supplies them.', detail: 'View details', nav: ['Home', 'Vehicles', 'About us', 'Stories & feedback', 'News', 'Contact us'], ways: ['WhatsApp', 'Phone', 'Email', 'Showroom'], tbc: 'To be provided', n2: 'Sample SUV', m2: 'New · Price on request', n3: 'Sample sedan', m3: 'Used · Price on request', items: ['Sample SUV', 'Sample sedan', 'Sample pickup'], meta: 'Model year TBC · Price on request' },
};
let lang = /^zh/i.test(navigator.language) ? 'zh' : 'en';

/* ---------- 素材 ---------- */
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => ok(i)); i.onerror = no; i.src = src; }), wait = ms => new Promise(r => setTimeout(r, ms));
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: w < 400 })]; };
const cars = D.list.map(c => ({ ...c, img: null, sharp: 0 })); let wall, MW, MH;
async function prepare(c) {
  c.lowImg = await load(c.low); const n = await load(c.nrm); MW = n.naturalWidth; MH = n.naturalHeight; const [, x] = canvas(MW, MH); x.drawImage(n, 0, 0); const d = x.getImageData(0, 0, MW, MH).data, N = MW * MH;
  c.nx = new Float32Array(N); c.nz = new Float32Array(N); c.ny = new Float32Array(N); c.l = new Float32Array(N);
  for (let i = 0; i < N; i++) { let a = d[i * 4] / 127.5 - 1, b = d[i * 4 + 1] / 127.5 - 1; const z = .62, k = 1 / Math.hypot(a, b * .6, z); c.nx[i] = a * k; c.ny[i] = b * k; c.nz[i] = z * k; c.l[i] = d[i * 4 + 2] / 255; }
  [c.m1, c.x1] = canvas(MW, MH); [c.m2, c.x2] = canvas(MW, MH); c.d1 = c.x1.createImageData(MW, MH); c.d2 = c.x2.createImageData(MW, MH);
}
let batch = 0; async function photos(slow) { const id = ++batch; for (const c of cars) { c.img = null; c.sharp = 0; } for (const c of cars) try { const i = await load(c.src); if (slow) await wait(3500); if (id !== batch) return; c.img = i; if (still) { c.sharp = 1; render(0); } } catch { /* 大图失败时继续用小图 */ } }

/* ---------- 光照：在 280×148 的小图上逐点计算 ---------- */
function shade(c, lu, power, all, amb) {
  const a = c.d1.data, b = c.d2.data, { nx, ny, nz, l } = c, zL = .30;
  for (let j = 0, i = 0; j < MH; j++) { const v = j / MH, up = .16 * (1 - v); for (let k = 0; k < MW; k++, i++) {
    const dx = lu - k / MW, r2 = dx * dx + zL * zL, r = Math.sqrt(r2), Lx = dx / r, Lz = zL / r;
    let f = nx[i] * Lx + nz[i] * Lz + ny[i] * .3 + up; f = f > 0 ? f : 0; const att = .105 / (r2 + dx * dx * 2.4); let e = f * att * power;
    const hz = Lz + 1, hl = Math.sqrt(Lx * Lx + hz * hz); let s = (nx[i] * Lx + nz[i] * hz) / hl; s = s > 0 ? s : 0; s *= s; s *= s; s *= s; s *= s; s *= s;
    e = e * 1.05 * (1 - all * .72) + all * (.70 + .16 * f); e = amb + e * (1 - amb); a[i * 4 + 3] = e > 1 ? 255 : e * 255;
    const sp = (s * (.35 + 1.5 * l[i]) * att * 1.15 + Math.max(0, e - .8) * .35 * l[i]) * power * (1 - all * .6) * 1.6; b[i * 4 + 3] = sp > 1 ? 255 : sp * 255;
  } }
  c.x1.putImageData(c.d1, 0, 0); c.x2.putImageData(c.d2, 0, 0);
}

/* ---------- 画面 ---------- */
const cv = $('#cv'), ctx = cv.getContext('2d'), [off, ox] = canvas(500, 500), [wc, wx2] = canvas(500, 200);
let W = 1, H = 1, phone = true, dpr = 1, q = 1, dark = true;
function resize() { W = cv.clientWidth; H = cv.clientHeight; phone = W < 800; dpr = Math.min(devicePixelRatio || 1, phone ? 2 : 1.5) * q; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
let hintW = 120; const lamp = { x: 0, h: 0, power: 0, v: 0, tx: .5, hot: -1e9 }; let p = 0, last = 0, born = 0, slow = 0, ready = false, prog = 0, tiltOn = false;

function drawCar(c, x, y, w, h, clip0, clip1, lu, all, amb) {
  if (clip1 <= clip0) return; const pw = Math.min(1440, Math.round(w * dpr)), ph = Math.round(pw * D.h / D.w); if (off.width !== pw || off.height !== ph) { off.width = pw; off.height = ph; }
  shade(c, lu, lamp.power, all, amb); const photo = g => { g.globalAlpha = 1; if (c.sharp < 1) g.drawImage(c.lowImg, 0, 0, pw, ph); if (c.img) { g.globalAlpha = c.sharp; g.drawImage(c.img, 0, 0, pw, ph); g.globalAlpha = 1; } };
  ctx.save(); ctx.beginPath(); ctx.rect(clip0, 0, clip1 - clip0, H); ctx.clip();
  /* 剪影：把背后的灯管和字挡住；尺寸和主题不变就不重画 */
  const key = pw + '|' + dark + '|' + c.sharp; if (c.key !== key) { c.key = key; c.sil ??= document.createElement('canvas'); c.sil.width = pw; c.sil.height = ph; const k = c.sil.getContext('2d'); photo(k); k.globalCompositeOperation = 'source-in'; k.fillStyle = dark ? '#030303' : '#0c0c0d'; k.fillRect(0, 0, pw, ph); } ctx.drawImage(c.sil, x, y, w, h);
  const pass = (m, blend, a) => { ox.globalCompositeOperation = 'source-over'; ox.globalAlpha = 1; ox.clearRect(0, 0, pw, ph); photo(ox); ox.globalCompositeOperation = 'destination-in'; ox.imageSmoothingQuality = 'high'; ox.drawImage(m, 0, 0, pw, ph); ctx.globalCompositeOperation = blend; ctx.globalAlpha = a; ctx.drawImage(off, x, y, w, h); if (m === c.m1) { const f = y + D.base / D.h * h; ctx.save(); ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over'; ctx.globalAlpha = dark ? .17 : .10; ctx.beginPath(); ctx.rect(x, f - h * .02, w, h * .34); ctx.clip(); ctx.translate(0, 2 * f - h * .012); ctx.scale(1, -1); ctx.drawImage(off, x, y, w, h); ctx.restore(); } };
  pass(c.m1, 'source-over', 1); pass(c.m2, 'lighter', 1); ctx.restore();
}
function render(now) {
  const t = now / 1000, seg = p < .5 ? 0 : 1, a0 = [.22, .60][seg], a1 = a0 + .17, sw = clamp((p - a0) / (a1 - a0)), force = still ? 0 : ramp(a0 - .05, a0, p) * (1 - ramp(a1, a1 + .05, p)), all = still ? .8 : ramp(.88, .98, p);
  /* 光的位置：平时跟手，换车时由滚动接管 */
  const lx = mix(lamp.x, W * mix(1.12, -.12, sw), force), n = clamp(lx / W), swapping = sw > 0 && sw < 1 && !still, i0 = still ? 0 : p < a0 ? seg : sw < 1 ? seg : seg + 1;
  const wide = phone ? mix(1.72, 1.04, ramp(.86, .97, p)) * W : Math.min(W * .68, H * 1.35), h = wide * D.h / D.w, room = phone ? wide - W * .9 : wide * .05, mid = W * .645, x = phone ? (W - wide) / 2 - (n - .5) * room * (force ? mix(1, .55, force) : 1) : mid - wide / 2 - (n - .5) * room, floor = phone ? H * .665 : H * .82, y = floor - D.base / D.h * h;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; let g; if (dark) ctx.fillStyle = '#000'; else { g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#c9cbcd'); g.addColorStop(floor / H, '#d9dadb'); g.addColorStop(1, '#f3f3f1'); ctx.fillStyle = g; } ctx.fillRect(0, 0, W, H);
  const add = dark ? 'lighter' : 'source-over', col = a => dark ? `rgb(228 236 255/${a})` : `rgb(255 255 255/${Math.min(1, a * 1.9)})`, ink = a => dark ? col(a) : `rgb(20 20 24/${a})`;
  /* 墙上的光晕与大字 */
  const P = lamp.power, R = Math.max(W * .5, H * .36); g = ctx.createRadialGradient(lx, floor - h * .45, 0, lx, floor - h * .45, R); g.addColorStop(0, col(.20 * P)); g.addColorStop(.35, col(.07 * P)); g.addColorStop(1, col(0)); ctx.globalCompositeOperation = add; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (ready) { const ww = phone ? W * .94 : wide * .8, wh = ww * wall.height / wall.width, wx = phone ? W * .03 : mid - ww / 2, wy = phone ? floor - h * .80 - wh * .62 : floor - h * .98 - wh * .22; const pw = Math.round(ww * Math.min(dpr, 1.5)), ph = Math.round(wh * Math.min(dpr, 1.5)); if (wc.width !== pw || wc.height !== ph) { wc.width = pw; wc.height = ph; } wx2.globalCompositeOperation = 'source-over'; wx2.clearRect(0, 0, pw, ph); wx2.drawImage(wall, 0, 0, pw, ph); wx2.globalCompositeOperation = 'source-in'; const u = (lx - wx) / ww * pw, rg = wx2.createRadialGradient(u, ph * .8, 0, u, ph * .8, pw * .62); rg.addColorStop(0, ink(.62 * P)); rg.addColorStop(.3, ink(.24 * P)); rg.addColorStop(1, ink(dark ? all * .10 : .07)); wx2.fillStyle = rg; wx2.fillRect(0, 0, pw, ph); ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(wc, wx, wy, ww, wh); ctx.globalCompositeOperation = add; }
  /* 地面 */
  g = ctx.createLinearGradient(0, floor - h * .05, 0, H); g.addColorStop(0, col(0)); g.addColorStop(.12, col((dark ? .05 : .05) * (P + all))); g.addColorStop(1, col(0)); ctx.fillStyle = g; ctx.fillRect(0, floor - h * .05, W, H);
  /* 灯管本体 */
  const cy = ready ? mix(H / 2, H * .5, lamp.h) : H / 2, half = mix(phone ? 38 : 44, H * .62, lamp.h); const tube = (front) => { if (P <= 0) return; ctx.globalCompositeOperation = add; for (const [w, a] of [[phone ? 74 : 110, .10], [22, .22], [7, .5]]) { const gg = ctx.createLinearGradient(lx - w, 0, lx + w, 0); gg.addColorStop(0, col(0)); gg.addColorStop(.5, col(a * P * (front ? .8 : 1))); gg.addColorStop(1, col(0)); ctx.fillStyle = gg; ctx.fillRect(lx - w, cy - half, w * 2, half * 2); } ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = `rgb(255 255 255/${P})`; ctx.fillRect(lx - 1.1, cy - half, 2.2, half * 2); };
  tube(false); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  if (ready) { const amb = (dark ? .055 : .46) * clamp((now - born) / 1500) , lu = (lx - x) / wide; if (swapping) { drawCar(cars[seg], x, y, wide, h, 0, lx, lu, all, amb); drawCar(cars[seg + 1], x, y, wide, h, lx, W, lu, all, amb); } else drawCar(cars[i0], x, y, wide, h, 0, W, lu, all, amb);
    ctx.globalAlpha = 1; if (swapping || force > .5) { ctx.globalAlpha = still ? 0 : ramp(0, .06, sw) * (1 - ramp(.94, 1, sw)); tube(true); ctx.globalAlpha = 1; } }
  /* 地面向页面底色收尾：倒影和灯管都在这里淡掉，文字始终清楚 */
  if (ready) { const c = dark ? '0 0 0' : '243 243 241'; g = ctx.createLinearGradient(0, floor + h * .07, 0, H); g.addColorStop(0, `rgb(${c}/0)`); g.addColorStop(clamp(h * .27 / (H - floor - h * .07), .1, .8), `rgb(${c}/${phone ? .96 : .92})`); g.addColorStop(1, `rgb(${c}/1)`); ctx.fillStyle = g; ctx.fillRect(0, floor, W, H - floor); }
  /* 白主题：从黑场平滑亮起 */
  if (ready && !dark && now - born < 1100) { ctx.fillStyle = `rgb(0 0 0/${1 - ramp(0, 1100, now - born)})`; ctx.fillRect(0, 0, W, H); }
  root.style.setProperty('--lx', (lx > W * .58 ? lx - hintW - 16 : lx + 14).toFixed(1) + 'px'); root.classList.toggle('gone', p > .1);
}

/* ---------- 输入：鼠标、手指、倾斜 ---------- */
const aimAt = x => { lamp.tx = clamp(x / W, .02, .98); lamp.hot = performance.now(); root.classList.add('used'); };
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') aimAt(e.clientX); }, { passive: true });
let sx0 = null; cv.addEventListener('touchstart', e => { sx0 = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true }); cv.addEventListener('touchmove', e => { const t = e.touches[0]; if (sx0 && Math.abs(t.clientX - sx0[0]) > Math.abs(t.clientY - sx0[1]) * .8) aimAt(t.clientX); }, { passive: true }); cv.addEventListener('click', e => aimAt(e.clientX));
let base = null; function onTilt(e) { if (e.gamma == null) return; base ??= e.gamma; tiltOn = true; base += (e.gamma - base) * .006; if (performance.now() - lamp.hot > 900) lamp.tx = clamp(.5 + (e.gamma - base) / 34, .02, .98); }
if (window.DeviceOrientationEvent && !still) { addEventListener('deviceorientation', onTilt); if (DeviceOrientationEvent.requestPermission && matchMedia('(pointer: coarse)').matches && self === top) setTimeout(() => { if (tiltOn) return; const b = $('#tilt'); b.hidden = false; b.onclick = () => DeviceOrientationEvent.requestPermission().catch(() => 0).then(() => { b.hidden = true; menu(false); }); }, 1500); }

/* ---------- 循环 ---------- */
const stage = $('.stage'), beats = [...document.querySelectorAll('.copy')], WHEN = [[-2, -1, .15, .20], [.40, .45, .53, .58], [.80, .86, 2, 3]];
function say() { beats.forEach((el, i) => { const [a, b, c, d] = WHEN[i], I = i ? ramp(a, b, p) : ready ? ramp(900, 2100, performance.now() - born) : 0, O = ramp(c, d, p); el.style.visibility = I * (1 - O) > .01 ? 'visible' : 'hidden'; el.style.opacity = 1 - O; el.style.setProperty('--in', (1 - I).toFixed(3)); }); }
function frame(now) {
  requestAnimationFrame(frame); if (window.hold) { last = now; return; } const dt = Math.min(.05, (now - last) / 1000); last = now; const b = stage.getBoundingClientRect(), goal = clamp(-b.top / Math.max(1, b.height - H)); root.classList.toggle('past', b.bottom < 40); if (b.bottom < 0 || document.hidden || !$('#menu').hidden) { p = goal; return; }
  p += (goal - p) * (1 - Math.exp(-dt * 8)); if (Math.abs(goal - p) < 1e-5) p = goal;
  if (ready) { if (now - lamp.hot > 2600 && !tiltOn) lamp.tx = .5 + Math.sin((now - born) / 2300 + .5) * .40; const k = now - born < 1600 ? 9 : 46; lamp.v += ((lamp.tx * W - lamp.x) * k - lamp.v * (k > 20 ? 10.5 : 5.4)) * dt; lamp.x += lamp.v * dt; lamp.h += (1 - lamp.h) * (1 - Math.exp(-dt * 3.4)); }
  for (const c of cars) if (c.img && c.sharp < 1) c.sharp = Math.min(1, c.sharp + dt / .7);
  slow = dt > .028 ? slow + 1 : Math.max(0, slow - 2); if (slow > 50 && q > .6) { slow = 0; q -= .15; resize(); } render(now); say();
}

/* ---------- 页面 ---------- */
function words() { requestAnimationFrame(() => { hintW = $('.hint').offsetWidth || 120; });
  const c = TEXT[lang]; root.lang = lang === 'zh' ? 'zh-CN' : 'en'; document.querySelectorAll('[data-t]').forEach(e => { e.textContent = c[e.dataset.t]; }); document.querySelectorAll('.lang').forEach(e => { e.textContent = lang === 'zh' ? 'EN' : '中文'; });
  $('#links').innerHTML = c.nav.map((n, i) => `<a href="#${['top', 'cars', 'top', 'top', 'top', 'contact'][i]}">${n}</a>`).join(''); $('#rail').innerHTML = ['004', '006', '002'].map((n, i) => `<article class="item"><img loading="lazy" src="img/car-${n}.webp" alt=""><b>${c.items[i]}</b><span>${c.meta}</span><div><a class="line" href="#cars">${c.detail}</a><a class="solid" href="#contact">${c.enq}</a></div></article>`).join(''); $('#ways').innerHTML = c.ways.map(w => `<li><b>${w}</b><span>${c.tbc}</span></li>`).join('');
}
function menu(on) { $('#menu').hidden = !on; $('#menu-btn').setAttribute('aria-expanded', on); root.classList.toggle('open', on); }
$('#menu-btn').onclick = () => menu($('#menu').hidden); $('#links').onclick = () => menu(false); addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); }); document.querySelectorAll('.lang').forEach(b => { b.onclick = () => { lang = lang === 'zh' ? 'en' : 'zh'; words(); }; });
$('#theme').onclick = () => { root.dataset.theme = root.classList.contains('dark') ? 'light' : 'dark'; };
/* 开场永远是黑场；光亮起后才进入用户的主题 */
const theme = () => { dark = !ready || root.classList.contains('dark'); if (still && ready) render(0); }; new MutationObserver(theme).observe(root, { attributes: true, attributeFilter: ['class'] });
async function intro(slowNet) {
  ready = false; root.classList.remove('ready', 'used'); root.classList.add('go'); theme(); lamp.h = 0; lamp.v = 0; lamp.power = 1; scrollTo({ top: 0, behavior: 'instant' }); p = 0; const L = $('.load'), t0 = performance.now(), lw = $('.load').offsetWidth ? (phone ? 264 : 312) : 264; photos(slowNet);
  if (!still) await new Promise(done => { const go = () => { const k = clamp((performance.now() - t0) / 1500), have = cars[0].img || performance.now() - t0 > 2200 ? 1 : .86, e = Math.min(have, k * k * (3 - 2 * k)); prog += (e - prog) * .2; L.style.setProperty('--k', prog); lamp.x = W / 2 - lw / 2 + lw * prog; lamp.tx = lamp.x / W; if (prog > .992) { done(); return; } requestAnimationFrame(go); }; prog = 0; go(); });
  born = performance.now(); ready = true; root.classList.add('ready'); theme(); lamp.tx = phone ? .30 : .42; lamp.hot = born + 400; if (still) { lamp.x = W * .4; lamp.h = 1; born = -1e5; p = 0; render(0); say(); } prog = 0;
}
$('#replay').onclick = () => { menu(false); intro(false); }; $('#slow').onclick = () => { menu(false); intro(true); };
words(); resize(); let size = ''; addEventListener('resize', () => { const n = innerWidth + 'x' + cv.clientHeight; if (n !== size) { size = n; resize(); if (still && ready) render(0); } });
(async () => {
  const m = getComputedStyle(root).getPropertyValue('--logo').match(/url\(["']?(.*?)["']?\)/)[1]; [wall] = await Promise.all([load(m), ...cars.map(prepare)]);
  if (!still) requestAnimationFrame(frame); else say(); await intro(false); window.ok = 1;
  window.shotAt = (P, X, d) => { window.hold = 1; for (const c of cars) c.sharp = c.img ? 1 : 0; p = P; lamp.x = X * W; lamp.tx = X; lamp.v = 0; lamp.h = 1; lamp.hot = 1e12; born = -1e5; if (d != null) { dark = d; } const a = performance.now(); render(5000); say(); return +(performance.now() - a).toFixed(1); };
})();
