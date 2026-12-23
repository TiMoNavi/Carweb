// YOLO Motor 首页长镜头（粗剪）。纯 2D 画布，不用 WebGL、视频和 3D。
// 画面顺序：Logo 的 O → 外观 → 车窗 → 内饰 → 方向盘 → 驾驶位 → 挡风玻璃 → 公路
const $ = s => document.querySelector(s), root = document.documentElement, cv = $('#cv'), g = cv.getContext('2d', { alpha: false });
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, seg = (v, a, b) => clamp((v - a) / (b - a));
const io = t => t * t * (3 - 2 * t), out = t => 1 - (1 - t) ** 3, inn = t => t * t * t, zoom = (a, b, t) => Math.exp(mix(Math.log(a), Math.log(b), t)), bell = t => Math.sin(Math.PI * clamp(t));
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FONT = 'Inter,"PingFang SC","Noto Sans SC","Microsoft YaHei",system-ui,sans-serif';

const TEXT = {
  zh: { more: '更', words: ['好看', '智能', '经济', '自由'], subs: ['中国好车，不止一种样子', '一上车，就懂你', '每一程，都更省', '想去哪，就去哪'], cars: '查看车辆', sales: '联系销售', menu: '菜单', next: '下一幕', theme: '切换黑白主题', replay: '重播开场', slow: '模拟慢网重播', tilt: '用手机倾斜带动画面',
    links: ['首页', '车辆中心', '关于我们', '客户故事与反馈', '新闻动态', '联系我们'], suv: 'SUV', pickup: '皮卡', sedan: '轿车', energy: '纯电 · 混动 · 燃油', cond: '新车 · 二手车', cool: '先降温', nav: '导航', voice: '语音', go: '出发', dest: '海岸角', e1: '纯电', e2: '混动', e3: '燃油',
    about: '把中国好车，带到加纳', aboutp: '企业简介占位：公司介绍、服务城市和当地服务能力，等客户提供后替换。', aboutl: '关于我们', contact: '找到适合你的那一台', note: '粗剪版：图片、标语和车型均为占位。' },
  en: { more: 'More', words: ['style', 'tech', 'savings', 'freedom'], subs: ['Every kind of car', 'It knows you', 'Spend less, drive more', 'Go where you want'], cars: 'View vehicles', sales: 'Contact sales', menu: 'Menu', next: 'Next scene', theme: 'Switch theme', replay: 'Replay intro', slow: 'Replay on slow network', tilt: 'Tilt phone to move the scene',
    links: ['Home', 'Vehicles', 'About us', 'Stories & feedback', 'News', 'Contact'], suv: 'SUV', pickup: 'Pickup', sedan: 'Sedan', energy: 'Electric · Hybrid · Petrol', cond: 'New · Used', cool: 'Pre-cool', nav: 'Maps', voice: 'Voice', go: 'Go', dest: 'Cape Coast', e1: 'Electric', e2: 'Hybrid', e3: 'Petrol',
    about: 'Great cars from China, here in Ghana', aboutp: 'Company introduction placeholder: background, cities served and local support, to be supplied by the client.', aboutl: 'About us', contact: 'Find the one that fits you', note: 'Rough cut: images, slogans and models are placeholders.' }
};
let lang = /^zh/i.test(navigator.language) ? 'zh' : 'en', tx = TEXT[lang];

/* ---------- 图片：先到先用，没到的镜头前面会停住 ---------- */
const FILES = ['s1-bg', 's1-car', 't-suv', 't-pickup', 't-sedan', 's2-cabin', 's2-glow', 's4-road', 's3-cockpit', 's4-car'], FIRST = 5, I = {}, has = {};
const load = n => new Promise(r => { const im = new Image(); im.onload = () => (im.decode ? im.decode().catch(() => { }) : Promise.resolve()).then(() => { I[n] = im; has[n] = true; r(true); }); im.onerror = () => r(false); im.src = `img/${n}.webp`; });
const sure = async n => { for (let i = 0; !await load(n) && i < 6; i++) await new Promise(r => setTimeout(r, 800 * 2 ** i)); };   // 断网时自动重试
const HOLD = [0, .465, .68, 1], CUT = { a: [.10, .30], pan: [.27, .47], b: [.47, .63], c: [.72, .92] };
const gate = () => !(has['s2-cabin'] && has['s4-road']) ? .10 : !has['s3-cockpit'] ? .49 : !has['s4-car'] ? .74 : 1;

/* ---------- 舞台 ---------- */
let W = 0, H = 0, phone = true, q = 1, dpr = 1, p = 0, goal = 0, mx = 0, my = 0, ax = 0, ay = 0, last = 0, now = 0, ready = false, k = 0, iris = 0, clock = 0;
function size() { W = cv.clientWidth; H = cv.clientHeight; phone = W < 760 || W / H < .9; dpr = Math.min(devicePixelRatio || 1, 2) * q; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); g.imageSmoothingQuality = 'high'; cards(); }
const T = (a = 1, b = 0, c = 0, d = 1, e = 0, f = 0) => g.setTransform(a * dpr, b * dpr, c * dpr, d * dpr, e * dpr, f * dpr);
/** 画一张图，只取屏幕内的部分，放得再大也不浪费 */
function put(im, s, x, y, nat) {
  if (!im) return; nat ||= im.naturalWidth || im.width; const r = (im.naturalWidth || im.width) / nat, iw = nat, ih = (im.naturalHeight || im.height) / r;
  const x0 = Math.max(0, -x / s), y0 = Math.max(0, -y / s), x1 = Math.min(iw, (W - x) / s), y1 = Math.min(ih, (H - y) / s); if (x1 <= x0 || y1 <= y0) return;
  g.drawImage(im, x0 * r, y0 * r, (x1 - x0) * r, (y1 - y0) * r, x + x0 * s, y + y0 * s, (x1 - x0) * s, (y1 - y0) * s);
}
const at = (fx, fy, sx, sy, s) => ({ s, x: sx - fx * s, y: sy - fy * s });
const shade = (c, a) => { if (a > .003) { g.globalAlpha = clamp(a); g.fillStyle = c; g.fillRect(0, 0, W, H); g.globalAlpha = 1; } };
function fade(y0, y1, c, a0, a1) { const l = g.createLinearGradient(0, y0, 0, y1); l.addColorStop(0, `rgba(${c},${a0})`); l.addColorStop(1, `rgba(${c},${a1})`); g.fillStyle = l; g.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0)); }

/* ---------- 全息卡片：提前画好，运行时只贴图 ---------- */
const spr = {};
function sprite(w, h, draw) { const c = document.createElement('canvas'), z = 2.5; c.width = w * z; c.height = h * z; const x = c.getContext('2d'); x.scale(z, z); draw(x, w, h); c.w = w; c.h = h; return c; }
function glass(x, w, h, r = 16) {
  const f = x.createLinearGradient(0, 0, w, h); f.addColorStop(0, 'rgba(210,235,255,.30)'); f.addColorStop(.45, 'rgba(150,190,220,.10)'); f.addColorStop(1, 'rgba(190,220,245,.20)');
  x.beginPath(); x.roundRect(1, 1, w - 2, h - 2, r); x.fillStyle = 'rgba(10,18,26,.56)'; x.fill(); x.fillStyle = f; x.fill(); const e = x.createLinearGradient(0, 0, w, h); e.addColorStop(0, 'rgba(255,255,255,.85)'); e.addColorStop(.4, 'rgba(255,255,255,.14)'); e.addColorStop(1, 'rgba(200,235,255,.6)'); x.strokeStyle = e; x.lineWidth = 1; x.stroke();
}
function cards() {
  const chip = (t, ic) => sprite(0, 0, () => { }) && (() => { const m = document.createElement('canvas').getContext('2d'); m.font = `550 15px ${FONT}`; const w = Math.ceil(m.measureText(t).width) + (ic ? 58 : 34); return sprite(w, 44, x => { glass(x, w, 44, 22); if (ic) { x.save(); x.translate(26, 22); x.strokeStyle = '#d9f6ff'; x.lineWidth = 1.6; x.lineCap = 'round'; x.lineJoin = 'round'; ic(x); x.restore(); } x.font = m.font; x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.fillText(t, ic ? 43 : 17, 23); }); })();
  for (const n of ['suv', 'pickup', 'sedan']) spr[n] = sprite(168, 124, (x, w, h) => { glass(x, w, h, 18); const im = I['t-' + n]; if (im) { const s = Math.min(140 / im.width, 74 / im.height); x.drawImage(im, (w - im.width * s) / 2, 84 - im.height * s, im.width * s, im.height * s); } x.font = `550 15px ${FONT}`; x.fillStyle = '#fff'; x.fillText(tx[n], 15, 109); });
  spr.energy = chip(tx.energy); spr.cond = chip(tx.cond);
  spr.cool = chip(tx.cool, x => { x.beginPath(); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; x.moveTo(-8 * Math.cos(a), -8 * Math.sin(a)); x.lineTo(8 * Math.cos(a), 8 * Math.sin(a)); } x.stroke(); });
  spr.nav = chip(tx.nav, x => { x.beginPath(); x.moveTo(0, -8); x.lineTo(7, 7); x.lineTo(0, 3); x.lineTo(-7, 7); x.closePath(); x.stroke(); });
  spr.voice = chip(tx.voice, x => { x.beginPath(); [[-8, 3], [-4, 7], [0, 9], [4, 6], [8, 3]].forEach(([a, b]) => { x.moveTo(a, -b); x.lineTo(a, b); }); x.stroke(); });
  spr.e1 = chip(tx.e1); spr.e2 = chip(tx.e2); spr.e3 = chip(tx.e3);
}
function card(c, x, y, s, a, turn = 0) { if (a < .01 || !c) return; g.globalAlpha = a; T(s * Math.cos(turn), s * Math.sin(turn) * .16, 0, s, x, y); g.drawImage(c, -c.w / 2, -c.h / 2, c.w, c.h); T(); g.globalAlpha = 1; }
/** 从车里的某一点升起的卡片，带一根细线 */
function pop(c, x, y, h, t, a = 1) { t = out(clamp(t)); if (t < .01) return; const y1 = y - h * t; g.globalAlpha = .7 * t * a; g.strokeStyle = '#cfeeff'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y1 + 20); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); g.globalAlpha = 1; card(c, x + ax * 9, y1 + ay * 5, mix(.6, phone ? .9 : 1, t), t * a, ax * .25); }

/* ---------- 镜头 1：外观 ---------- */
const WIN = [[473, 254], [439, 257], [404, 267], [385, 290], [376, 322], [455, 330]], WC = [427, 294];
function exterior(t) {
  const s0 = phone ? W * .97 / 812 : Math.max(W / 1344, H / 756) * .92, cx = phone ? W * .5 : W * .6, cy = phone ? H * .54 : H * .53;
  const e = inn(t) * .35 + io(t) * .65, z = zoom(1, Math.max(W / 66, H / 48) * 1.2 / s0, e), drift = 1 + p * .5, s = s0 * z * drift;
  const wx = cx + (WC[0] - 666) * s0, wy = cy + (WC[1] - 415) * s0, m = io(clamp(t * 1.5)), px = mix(wx, W / 2, m) - ax * 10 * (1 - t), py = mix(wy, H * .5, m) - ay * 5 * (1 - t), c = at(...WC, px, py, s);
  // 背景比车慢半拍
  const sb0 = phone ? (cy + 145 * s0) / 560 : Math.max(W / 1344, H / 756) * 1.04, zb = zoom(1, z, .8), gx = px + (672 - WC[0]) * s0 * z, gy = py + (560 - WC[1]) * s0 * z, sb = sb0 * zb;
  g.fillStyle = '#04070a'; g.fillRect(0, 0, W, H); const b = at(672, 560, mix(phone ? W * .5 : W * .5, gx, .8 * m) + ax * 7, gy + ay * 3, sb); if (!phone && t === 0) b.x = clamp(b.x, W - 1344 * sb, 0); put(I['s1-bg'], b.s, b.x, b.y);
  const fl = b.y + 756 * b.s; if (fl < H) { fade(fl - 90, fl, '4,7,10', 0, 1); g.fillStyle = '#04070a'; g.fillRect(0, fl - 1, W, H - fl + 1); }
  const list = ['suv', 'energy', 'pickup', 'cond', 'sedan'], rx = phone ? W * .4 : Math.min(W * .36, 520) * 1.05, ry = phone ? 104 : 96, gone = clamp(1 - t * 3.2) * out(seg(iris, .55, 1));
  const orbit = front => list.forEach((n, i) => {
    const a = clock * .22 + i / list.length * Math.PI * 2 + ax * .5, d = Math.sin(a), near = d > 0; if (near !== front) return; const sc = mix(.56, 1, (d + 1) / 2) * (phone ? .84 : 1.12) * (1 + t * 2.4);
    card(spr[n], cx + Math.cos(a) * rx * (1 + t * 1.8) + ax * 16 * d, cy - (phone ? 48 : 40) * (1 - d * .5) + d * ry + ay * 9 * d + (front ? 26 : -46), sc, gone * mix(.42, 1, (d + 1) / 2), Math.cos(a) * .62);
  });
  orbit(false); put(I['s1-car'], c.s, c.x, c.y);
  // 车灯呼吸
  const lx = c.x + 787 * c.s, ly = c.y + 455 * c.s, lr = 150 * c.s, pw = (.26 + .08 * Math.sin(clock * 1.7)) * (1 - t); if (pw > .01 && t < .6) { g.globalCompositeOperation = 'lighter'; const r = g.createRadialGradient(lx, ly, 0, lx, ly, lr); r.addColorStop(0, `rgba(150,225,255,${pw})`); r.addColorStop(1, 'rgba(60,120,160,0)'); g.fillStyle = r; g.fillRect(lx - lr, ly - lr, lr * 2, lr * 2); g.globalCompositeOperation = 'source-over'; }
  orbit(true);
  if (t > 0) { // 车窗：玻璃渐渐变透明，内饰从里面长出来
    const pts = WIN.map(([x, y]) => [c.x + x * c.s, c.y + y * c.s]), path = () => { g.beginPath(); pts.forEach((v, i) => { const n = pts[(i + 1) % pts.length], mxp = (v[0] + n[0]) / 2, myp = (v[1] + n[1]) / 2; const rr = 9 * c.s; i ? 0 : g.moveTo(mxp, myp); const w = pts[(i + 2) % pts.length]; g.arcTo(n[0], n[1], (n[0] + w[0]) / 2, (n[1] + w[1]) / 2, rr); }); g.closePath(); };
    shade('#04070a', t * .55); path(); g.save(); g.clip(); const f = cabinView(0), wh = 76 * c.s, need = wh * 1.35 / 756; cabin(Math.min(f.s, Math.max(need, zoom(wh * 1.6 / 756, f.s, io(t)))), mix(px, W / 2, t), mix(py, H * f.fy, t), f, 0); shade('#0a1218', 1 - io(seg(t, .08, .5)));
    const rl = g.createLinearGradient(px - wh, py - wh, px + wh, py + wh); rl.addColorStop(.3, 'rgba(190,220,240,0)'); rl.addColorStop(.48, `rgba(190,220,240,${.3 * (1 - t)})`); rl.addColorStop(.62, 'rgba(190,220,240,0)'); g.fillStyle = rl; g.fillRect(0, 0, W, H); g.restore();
    path(); g.lineJoin = 'round'; g.strokeStyle = '#05080b'; g.globalAlpha = io(seg(t, .03, .25)); g.lineWidth = 3.4 * c.s; g.stroke(); g.globalAlpha = 1; const cl = g.createLinearGradient(px - wh, py - wh, px + wh, py + wh); cl.addColorStop(0, 'rgba(225,240,250,.9)'); cl.addColorStop(.5, 'rgba(160,190,210,.12)'); cl.addColorStop(1, 'rgba(225,240,250,.55)'); g.strokeStyle = cl; g.globalAlpha = io(seg(t, .15, .5)); g.lineWidth = Math.max(1, .35 * c.s); g.stroke(); g.globalAlpha = 1;
  }
}

/* ---------- 镜头 2：内饰 ---------- */
function cabinView(pan) { const s = phone ? H * 1.02 / 756 : Math.max(W / 1344, H / 756) * 1.14, half = W / 2 / s; return { s, fx: clamp(phone ? mix(330, 985, pan) : mix(600, 760, pan), half + 14, 1344 - half - 14), fy: phone ? .5 : .52, cy: phone ? 378 : 380 }; }
function cabin(s, sx, sy, f, lights) {
  const c = at(f.fx, f.cy, sx - ax * 12, sy - ay * 7, s), ws = s * 1.22, hz = c.y + 300 * s; g.fillStyle = '#0a1018'; g.fillRect(0, 0, W, H);
  const sk = I['s4-road']; if (sk) put(sk, ws, clamp(sx - 760 * ws - (f.fx - 660) * s * .3 + ax * 14, W - 1344 * ws, 0), hz - 296 * ws + ay * 8);
  put(I['s2-cabin'], c.s, c.x, c.y);
  { // 灯光从后排一路亮到中控
    const e = mix(-.3, 1.35, lights), l = g.createLinearGradient(c.x, 0, c.x + 1344 * s, 0), a0 = .56; for (let i = 0; i <= 8; i++) { const u = i / 8; l.addColorStop(u, `rgba(3,6,10,${(a0 * io(seg(u, e - .3, e))).toFixed(3)})`); } if (lights < 1) { g.fillStyle = l; g.fillRect(0, 0, W, H); }
    if (I['s2-glow'] && lights > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = seg(lights, .25, .8) * (.8 + .2 * Math.sin(clock * 2)) * .8; put(I['s2-glow'], s, c.x, c.y, 1344); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  }
  return c;
}

/* ---------- 镜头 3：驾驶位 ---------- */
function cockpit(sx, sy, s, day, dash, view) {
  const c = at(phone ? 650 : 836, phone ? 500 : 476, sx - ax * 13, sy - ay * 8, s), sk = I['s4-road'], hz = c.y + 385 * s; g.fillStyle = '#04070a'; g.fillRect(0, 0, W, H);
  if (view) road(view, false); else if (sk) { const so = outside(); put(sk, so.s, so.x + ax * 16, hz - 282 * so.s + ay * 9); }
  shade('#04070a', .93 * (1 - day));
  put(I['s3-cockpit'], c.s, c.x, c.y); const im = I['s3-cockpit'], b = c.y + 1113 * s; if (im && c.y > 0) { g.drawImage(im, 500, 2, 700, 2, 0, 0, W, c.y + 1.5); fade(0, c.y + 60 * s, '4,6,9', .8, 0); } if (b < H) { fade(b - 160 * s, b, '4,6,9', 0, 1); g.fillStyle = '#040609'; g.fillRect(0, b - 1, W, H - b + 1); } return c;
}
const outside = () => { const s = phone ? W * 1.02 / 330 : W * 1.03 / 760; return { s, x: W + 22 - 1344 * s }; };
function screen(c, t, a) { // 中控屏：地图画出一条路线
  const w = 250, h = 151; g.save(); g.transform(c.s, .012 * c.s, -.016 * c.s, c.s, c.x + 702 * c.s, c.y + 496.5 * c.s); g.beginPath(); g.roundRect(5, 5, w - 11, h - 10, 5); g.clip(); g.globalAlpha = a * seg(t, 0, .2);
  g.fillStyle = '#0a141b'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(150,190,215,.22)'; g.lineWidth = 3; g.beginPath(); [[0, 38, 250, 20], [0, 92, 250, 120], [60, 0, 88, 151], [150, 0, 130, 151], [205, 0, 226, 151], [0, 140, 250, 60]].forEach(v => { g.moveTo(v[0], v[1]); g.lineTo(v[2], v[3]); }); g.stroke();
  g.fillStyle = 'rgba(70,140,175,.35)'; g.beginPath(); g.moveTo(0, 151); g.lineTo(0, 118); g.quadraticCurveTo(110, 128, 170, 151); g.fill();
  const u = io(seg(t, .15, .8)); g.strokeStyle = '#8fe9ff'; g.lineWidth = 5; g.lineCap = 'round'; g.setLineDash([260 * u, 400]); g.beginPath(); g.moveTo(36, 124); g.bezierCurveTo(70, 70, 96, 112, 126, 78); g.bezierCurveTo(150, 48, 176, 66, 206, 34); g.stroke(); g.setLineDash([]); g.fillStyle = '#fff'; g.beginPath(); g.arc(36, 124, 6, 0, 7); g.fill();
  if (u > .9) { g.beginPath(); g.arc(206, 34, 7 + 2 * Math.sin(clock * 4), 0, 7); g.fill(); } g.font = `600 19px ${FONT}`; g.fillStyle = '#fff'; g.fillText(tx.dest, 16, 32); g.restore(); g.globalAlpha = 1;
}

/* ---------- 镜头 4：公路 ---------- */
function road(v, withCar, k2 = 1) {
  const im = I['s4-road'], s = v.s, x = v.x, y = v.y; put(im, s, x, y);
  if (y > 0) { g.drawImage(im, Math.max(0, -x / s), 0, Math.min(1344, W / s), 3, 0, 0, W, y + 1); fade(0, y, '6,14,30', .62, 0); }
  const b = y + 756 * s; if (b < H) { fade(b - 150 * s, b, '9,11,14', 0, 1); g.fillStyle = 'rgb(9,11,14)'; g.fillRect(0, b - 1, W, H - b + 1); }
  if (!withCar || !I['s4-car']) return; const sc = 1 / (1 + (1 - k2) * 9), vx = 1236, vy = 322, gx = mix(vx, 712, sc), gy = mix(vy, 592, sc) + Math.sin(clock * 9) * .5 * sc, cs = s * sc, X = x + gx * s, Y = y + gy * s, a = seg(k2, .02, .2);
  g.globalAlpha = a; g.save(); g.translate(X - 10 * cs, Y - 26 * cs); g.scale(1, .16); const sh = g.createRadialGradient(0, 0, 60 * cs, 0, 0, 330 * cs); sh.addColorStop(0, 'rgba(3,5,8,.9)'); sh.addColorStop(1, 'rgba(3,5,8,0)'); g.fillStyle = sh; g.fillRect(-340 * cs, -340 * cs, 680 * cs, 680 * cs); g.restore();
  put(I['s4-car'], cs, X - (712 - 390) * cs + ax * 5, Y - (592 - 296) * cs);
  g.globalCompositeOperation = 'lighter'; for (const [lx, ly, r] of [[640, 459, 120], [416, 446, 90]]) { const hx = X + (lx - 712) * cs + ax * 5, hy = Y + (ly - 592) * cs, hr = r * (cs + s * .12 * (1 - k2)), l = g.createRadialGradient(hx, hy, 0, hx, hy, hr); l.addColorStop(0, 'rgba(190,235,255,.5)'); l.addColorStop(.3, 'rgba(120,190,230,.16)'); l.addColorStop(1, 'rgba(80,140,190,0)'); g.fillStyle = l; g.fillRect(hx - hr, hy - hr, hr * 2, hr * 2); }
  const sx = x + 1338 * s, sy = y + 170 * s, sr = 560 * s, su = g.createRadialGradient(sx, sy, 0, sx, sy, sr); su.addColorStop(0, `rgba(255,196,150,${.55 * k2})`); su.addColorStop(1, 'rgba(255,150,120,0)'); g.fillStyle = su; g.fillRect(sx - sr, sy - sr, sr * 2, sr * 2); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}
const finale = () => { const s = phone ? W * .89 / 622 : Math.max(W / 1344, H / 756) * 1.05; return phone ? { s, x: W * .5 - 712 * s, y: H * .60 - 455 * s } : { s, x: clamp(W * .55 - 690 * s, W - 1344 * s, 0), y: clamp(H * .5 - 400 * s, H - 756 * s, 0) }; };
const RAY = Array.from({ length: 46 }, (_, i) => ({ a: i * 2.399, r: .12 + (i * .618 % 1) * .5, w: .6 + (i * .37 % 1) * 1.6, v: .5 + (i * .73 % 1) }));
function rush(x, y, a) { if (a < .02) return; const R = Math.hypot(W, H); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (const r of RAY) { const d = (r.r + clock * r.v) % 1, d0 = d * d * R, d1 = d0 + (40 + d * 260) * a; g.strokeStyle = `rgba(200,228,250,${(.34 * a * d).toFixed(3)})`; g.lineWidth = r.w * (.5 + d * 1.5); g.beginPath(); g.moveTo(x + Math.cos(r.a) * d0, y + Math.sin(r.a) * d0); g.lineTo(x + Math.cos(r.a) * d1, y + Math.sin(r.a) * d1); g.stroke(); } g.globalCompositeOperation = 'source-over'; }

/* ---------- Logo：矢量重绘，推进 O 时始终清晰 ---------- */
const O2 = [1123, 357], ring = (c, x, y, a, b, i) => { c.ellipse(x, y, a, b, 0, 0, 7); c.moveTo(x + i, y); c.ellipse(x, y, i, i, 0, 0, 7, true); }, pl = (c, v) => { v.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); };
const MARK = new Path2D(), OO = new Path2D();
pl(MARK, [[49, 197], [161, 197], [241, 311], [321, 197], [434, 197], [292, 398], [292, 518], [189, 518], [189, 397]]); MARK.moveTo(731, 357); ring(MARK, 555, 357, 176, 168, 89);
MARK.moveTo(747, 197); MARK.lineTo(845, 197); MARK.lineTo(845, 438); MARK.lineTo(941, 438); MARK.quadraticCurveTo(966, 486, 1012, 516); MARK.lineTo(747, 518); MARK.closePath();
pl(MARK, [[747, 565], [798, 565], [861, 641], [925, 565], [979, 565], [979, 757], [926, 757], [926, 646], [861, 724], [799, 646], [799, 757], [747, 757]]); MARK.moveTo(1200, 661); ring(MARK, 1095, 661, 105, 97, 54); pl(MARK, [[1197, 565], [1367, 565], [1367, 610], [1309, 610], [1309, 757], [1255, 757], [1255, 610], [1197, 610]]); MARK.moveTo(1567, 661); ring(MARK, 1462, 661, 105, 97, 54);
MARK.moveTo(1578, 565); MARK.lineTo(1675, 565); MARK.bezierCurveTo(1728, 565, 1755, 592, 1755, 630); MARK.bezierCurveTo(1755, 660, 1737, 681, 1710, 690); MARK.lineTo(1770, 757); MARK.lineTo(1700, 757); MARK.lineTo(1647, 697); MARK.lineTo(1631, 697); MARK.lineTo(1631, 757); MARK.lineTo(1578, 757); MARK.closePath(); MARK.moveTo(1631, 609); MARK.lineTo(1631, 654); MARK.lineTo(1675, 654); MARK.bezierCurveTo(1712, 654, 1712, 609, 1675, 609); MARK.closePath();
OO.moveTo(1299, 357); ring(OO, ...O2, 176, 168, 89);
function logo(t) {
  const dark = root.classList.contains('dark'), bg = dark ? '#000' : '#fff', ink = dark ? '#fff' : '#0b0b0b', s0 = (phone ? 252 : 340) / 1721, e = inn(t) * .5 + io(t) * .5, s = s0 * zoom(1, Math.hypot(W, H) / 2 / 86 / s0 * 1.05, e), m = io(clamp(t * 1.7)), x = mix(W / 2 + (O2[0] - 910) * s0, W / 2, m), y = mix(H * .5 + (O2[1] - 477) * s0, H * .5, m);
  g.fillStyle = bg; g.beginPath(); g.rect(0, 0, W, H); if (t > 0) { g.moveTo(x + 89 * s, y); g.arc(x, y, 89 * s, 0, 7, true); } g.fill('evenodd');
  g.save(); g.translate(x, y); g.scale(s, s); g.translate(-O2[0], -O2[1]); g.fillStyle = ink; g.globalAlpha = k >= 1 ? 1 : .16; g.fill(MARK, 'nonzero'); g.globalAlpha = .16; if (k < 1) g.fill(OO); g.globalAlpha = 1;
  if (k >= 1) g.fill(OO); else { g.save(); g.clip(OO); g.beginPath(); g.moveTo(...O2); g.arc(...O2, 200, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); g.closePath(); g.fill(); g.restore(); } g.restore();
}

/* ---------- 总镜头 ---------- */
function render() {
  T(); const a = seg(p, ...CUT.a), pan = io(seg(p, ...CUT.pan)), b = seg(p, ...CUT.b), c = seg(p, ...CUT.c), haze = d => { fade(0, phone ? 300 : 380, '3,6,10', d, 0); fade(H * .74, H, '3,6,10', 0, d + .16); };
  if (ready || iris > 0 || k >= 1) {
    if (a < 1) { exterior(a); haze(.28 + a * .3); if (a > 0) rush(W / 2, H / 2, bell(a) * .55); }
    else if (b < 1) {
      const f = cabinView(pan), eb = io(b), z = zoom(1, phone ? 3.4 : 5, eb), w0 = [W / 2 + (950 - f.fx) * f.s, H * f.fy + (335 - f.cy) * f.s], wx = mix(w0[0], W / 2, eb), wy = mix(w0[1], H * .5, eb);
      const s = f.s * z, cc = cabin(s, wx + (f.fx - 950) * s, wy + (f.cy - 335) * s, f, seg(p, .25, .41)), h = seg(p, .36, .46), off = 1 - seg(b, 0, .3), P = (x, y) => [cc.x + x * cc.s, cc.y + y * cc.s];
      if (phone) { pop(spr.nav, ...P(1080, 338), 96, h * 1.3, off); pop(spr.cool, ...P(1052, 396), -70, h * 1.3 - .15, off); pop(spr.voice, ...P(872, 385), -112, h * 1.3 - .3, off); }
      else { pop(spr.nav, ...P(1120, 330), 100, h * 1.3, off); pop(spr.cool, ...P(1050, 396), -96, h * 1.3 - .15, off); pop(spr.voice, ...P(800, 440), 150, h * 1.3 - .3, off); }
      haze(.62 - .2 * b);
      if (b > .12 && has['s3-cockpit']) { // 方向盘变成一个圆，圆里就是驾驶位
        const t = seg(b, .12, 1), R = Math.hypot(W, H) * .56, r = zoom(phone ? 34 : 40, R, inn(t) * .4 + io(t) * .6), sP = phone ? W / 690 : Math.max(W / 1672, H / 1113) * 1.05, r0 = phone ? 34 : 40, sc = zoom(r0 / 150, sP, inn(t) * .4 + io(t) * .6), fx = phone ? 650 : 836, fy = phone ? 500 : 476, m = io(seg(t, .25, 1));
        const X = mix(wx + (fx - 480) * sc, W / 2, m), Y = mix(wy + (fy - 625) * sc, H * (phone ? .52 : .5), m); g.save(); g.beginPath(); g.arc(wx, wy, r, 0, 7); g.clip(); cockpit(X, Y, sc, .04); g.fillStyle = '#04070a'; g.globalAlpha = .35 * (1 - t); g.fillRect(0, 0, W, H); g.globalAlpha = 1; g.restore();
        const lw = mix(3, 16, t), gl = io(seg(b, .12, .24)) * (1 - seg(t, .72, 1)); g.beginPath(); g.arc(wx, wy, r, 0, 7); g.strokeStyle = `rgba(150,225,255,${.16 * gl})`; g.lineWidth = lw * 5; g.stroke(); g.strokeStyle = `rgba(150,225,255,${.3 * gl})`; g.lineWidth = lw * 2.2; g.stroke(); g.strokeStyle = `rgba(255,255,255,${gl})`; g.lineWidth = lw; g.stroke();
      }
    } else if (c < 1) {
      const t = c, sP = phone ? W / 690 : Math.max(W / 1672, H / 1113) * 1.05, day = io(seg(p, .625, .73)), e = inn(t) * .45 + io(t) * .55, z = zoom(1, phone ? 11 : 8, seg(e, 0, .72)), fx = phone ? 650 : 836, fy = phone ? 500 : 476, X = W / 2, Y = H * (phone ? .52 : .5), tx0 = X + ((phone ? 720 : 836) - fx) * sP, ty0 = Y + (392 - fy) * sP, m = io(seg(e, 0, .5)), qx = mix(tx0, W / 2, m), qy = mix(ty0, H * .5, m), sc = sP * z;
      const o = outside(), F = finale(), hz0 = Y + (385 - fy) * sP, u = io(seg(e, .2, 1)), s = zoom(o.s * (1 + .25 * bell(e * 1.6) * (e < .625)), F.s, u), hy = mix(hz0, F.y + 282 * F.s, u), rx = mix(o.x + 1190 * o.s, F.x + 1190 * F.s, u) + ax * mix(16, 5, u), v = { s, x: clamp(rx - 1190 * s, W - 1344 * s, 0), y: hy - 282 * s };
      if (e < .72) { const cc = cockpit(qx + (fx - (phone ? 720 : 836)) * sc, qy + (fy - 392) * sc, sc, day, 0, t > 0 ? v : null); if (z < 8) screen(cc, seg(p, .60, .72), 1); shade('#04070a', .30 * (1 - day) * (1 - t));
        const h = seg(p, .63, .70), off = 1 - seg(t, 0, .16), P = (x, y) => [cc.x + x * cc.s, cc.y + y * cc.s]; [['e1', phone ? 560 : 640], ['e2', phone ? 735 : 830], ['e3', phone ? 905 : 1015]].forEach(([n, x], i) => pop(spr[n], ...P(x, 500), phone ? 46 : 62, h * 1.4 - i * .2, off)); haze(mix(.55, .2, e)); }
      else { road(v, true, seg(e, .72, 1) * .75); haze(.24); }
      rush(W / 2, mix(H * .5, hy, u), bell(t) * .95);
    } else { road(finaleMove(), true, .75 + .25 * out(seg(p, CUT.c[1], 1))); haze(.24); }
  }
  if (iris < 1) logo(iris);
}
const finaleMove = () => { const F = finale(), z = 1 + .035 * seg(p, CUT.c[1], 1), cx = W / 2, cy = H * .5; return { s: F.s * z, x: clamp(cx + (F.x - cx) * z + ax * 5, W - 1344 * F.s * z, 0), y: cy + (F.y - cy) * z }; };

/* ---------- 文案：“更”不动，后面的词滚动 ---------- */
let word = -1;
function say() { const n = p < .2 ? 0 : p < .545 ? 1 : p < .80 ? 2 : 3; $('#dial').style.setProperty('--p', p); if (n === word) return; word = n; document.querySelectorAll('#roll span,#subs span').forEach(e => { const i = +e.dataset.i; e.className = i === n ? 'on' : i < n ? 'up' : ''; }); fit(); }
function fit() { const e = document.querySelector(`#roll [data-i="${Math.max(0, word)}"]`); if (e) $('#roll').style.width = e.scrollWidth + 'px'; }

/* ---------- 循环 ---------- */
const stage = $('.stage'); let slow = 0;
const target = () => { const b = stage.getBoundingClientRect(); return clamp(-b.top / Math.max(1, b.height - H)); };
function frame(t) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; if (window.hold) return;
  const b = stage.getBoundingClientRect(); root.classList.toggle('past', b.bottom < 70); if (b.bottom < 0 || document.hidden) return; now = t; if (!still) clock += dt;
  goal = Math.min(target(), gate()); if (still) p = HOLD[Math.round(goal * 3)]; else { p += (goal - p) * (1 - Math.exp(-dt * 7)); if (Math.abs(goal - p) < .0002) p = goal; } ax += (mx - ax) * (1 - Math.exp(-dt * 5)); ay += (my - ay) * (1 - Math.exp(-dt * 5));
  root.classList.toggle('wait', target() > gate() + .01); render(); say();
  if (ready && dt > 0) { slow = slow * .95 + dt * 1000 * .05; if (slow > 26 && q > .55) { q *= .8; slow = 16; size(); } }
}
addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !still) { mx = e.clientX / W * 2 - 1; my = e.clientY / H * 2 - 1; } }, { passive: true });
let sx0 = 0, m0 = 0; cv.addEventListener('touchstart', e => { sx0 = e.touches[0].clientX; m0 = mx; }, { passive: true }); cv.addEventListener('touchmove', e => { if (!still) mx = clamp(m0 + (e.touches[0].clientX - sx0) / W * 2.4, -1, 1); }, { passive: true });
let base = null; const tilt = e => { if (e.gamma == null) return; base ??= [e.gamma, e.beta]; base[0] += (e.gamma - base[0]) * .006; base[1] += (e.beta - base[1]) * .006; mx = clamp((e.gamma - base[0]) / 16, -1, 1); my = clamp((e.beta - base[1]) / 18, -1, 1); };
if (window.DeviceOrientationEvent && !still) { addEventListener('deviceorientation', tilt); if (DeviceOrientationEvent.requestPermission) { $('#tilt').hidden = false; $('#tilt').onclick = () => DeviceOrientationEvent.requestPermission().then(() => menu(false)).catch(() => { }); } }
let fly = 0; const stopFly = () => { fly++; }; addEventListener('wheel', stopFly, { passive: true }); addEventListener('touchstart', stopFly, { passive: true });
$('#dial').onclick = () => { const cur = target(), n = HOLD.find(h => h > cur + .03), top = stage.offsetTop, L = stage.offsetHeight - H, y0 = scrollY, y1 = n == null ? top + stage.offsetHeight : top + n * L, id = ++fly, t0 = performance.now(), D = n == null ? 900 : 3000; if (still) return scrollTo(0, y1); const go = t => { if (id !== fly) return; const u = clamp((t - t0) / D); scrollTo({ top: mix(y0, y1, io(u)), behavior: 'instant' }); if (u < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); };

/* ---------- 语言、菜单、开场 ---------- */
function words() {
  tx = TEXT[lang]; root.lang = lang === 'zh' ? 'zh-CN' : 'en'; document.querySelectorAll('[data-t]').forEach(e => { e.textContent = tx[e.dataset.t]; }); $('.lang').textContent = lang === 'zh' ? 'EN' : '中文'; $('#dial').setAttribute('aria-label', tx.next);
  $('#roll').innerHTML = tx.words.map((w, i) => `<span data-i="${i}">${w}</span>`).join(''); $('#subs').innerHTML = tx.subs.map((w, i) => `<span data-i="${i}">${w}</span>`).join(''); $('#links').innerHTML = tx.links.map((w, i) => `<a href="${['#top', '#about', '#about', '#about', '#about', '#contact'][i]}">${w}</a>`).join(''); word = -1; cards(); say(); document.fonts?.ready.then(() => { cards(); fit(); });
}
function menu(on) { $('#menu').hidden = !on; $('#menu-btn').setAttribute('aria-expanded', on); root.classList.toggle('open', on); }
$('#menu-btn').onclick = () => menu($('#menu').hidden); $('#links').onclick = () => menu(false); addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); }); $('.lang').onclick = () => { lang = lang === 'zh' ? 'en' : 'zh'; words(); };
$('#theme').onclick = () => { root.dataset.theme = root.classList.contains('dark') ? 'light' : 'dark'; };
async function intro(slowNet) {
  ready = false; k = 0; iris = 0; p = 0; root.classList.remove('ready'); scrollTo({ top: 0, behavior: 'instant' }); const wait = ms => new Promise(r => setTimeout(r, ms)), t0 = performance.now(); let done = 0; if (slowNet) FILES.forEach(f => { has[f] = false; });
  const get = async f => { if (slowNet) await wait(700); if (I[f]) has[f] = true; else await sure(f); }, first = Promise.all(FILES.slice(0, FIRST).map(async (f, i) => { if (slowNet) await wait(i * 650); await get(f); done++; }));
  let all = false; first.then(() => { all = true; }); const need = still ? 0 : 900; await new Promise(r => { const f = t => { const real = done / FIRST, tm = clamp((t - t0) / need || 1); k = Math.min(.985, Math.min(real, tm)); all && tm >= 1 || t - t0 > 15000 ? r() : requestAnimationFrame(f); }; requestAnimationFrame(f); }); k = 1; cards();
  (async () => { for (const f of FILES.slice(FIRST)) { if (slowNet) await wait(1600); await get(f); } })(); await wait(still ? 0 : 260);
  if (!still) await new Promise(r => { const s = performance.now(), f = t => { iris = clamp((t - s) / 1700); iris > .8 && root.classList.add('ready'); iris < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); }); iris = 1; ready = true; root.classList.add('ready'); window.ok = 1;
}
$('#replay').onclick = () => { menu(false); intro(false); }; $('#slow').onclick = () => { menu(false); intro(true); };
addEventListener('resize', () => { size(); fit(); }); size(); words(); requestAnimationFrame(frame); intro(false);
// 检查用：定格到任意进度
window.shotAt = (v, i = 1, x = 0, y = 0, c = 2.2) => { window.hold = 1; p = v; iris = i; k = i >= 0 ? 1 : 0; ax = x; ay = y; clock = c; const t = performance.now(); render(); say(); return Math.round(performance.now() - t); };
