"""手机首页素材。在仓库根目录运行 python3 experiments/rivian-style/build_assets.py
只读取 legacy 占位图与上一版分层图，不改动原图。"""
import shutil
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

M, C, J, OUT = "legacy/frontend/assets/media/", "legacy/frontend/assets/cars/", "experiments/long-shot/img/", "experiments/rivian-style/img/"
G = ImageFilter.GaussianBlur
arr = lambda im: np.asarray(im.convert("RGB"), float) / 255
img = lambda a: Image.fromarray(np.uint8(np.clip(a, 0, 1) * 255 + .5))
step = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1)
save = lambda im, n, q=70: im.save(OUT + n + ".webp", "WEBP", quality=q, alpha_quality=85, method=6)
sharp = lambda im: im.filter(ImageFilter.UnsharpMask(1.6, 70, 2))

# 首屏：货轮卸车。竖版向上补夜空、向下补湿地面；横版给电脑
port = Image.open(M + "atelier-hero-port.jpg").convert("RGB"); a = arr(port)
X0, PW, TOP, BOT = 500, 600, 236, 75
c = a[:, X0:X0 + PW]; night = np.array([.022, .034, .056])
row = c[:10].mean(0); up = np.zeros((TOP, PW, 3))
for y in range(TOP):
    d = TOP - y; r = arr(img(np.repeat(row[None], 3, 0)).filter(G(2 + d * .35)))[1]; r = r.mean(1, keepdims=True) * np.array([.55, .72, 1.05]) if d > 60 else r * (1 - d / 60) + r.mean(1, keepdims=True) * np.array([.55, .72, 1.05]) * d / 60; up[y] = r
down = c[-BOT:][::-1]
full = np.concatenate([up, c, down]); h = full.shape[0]; yy = np.arange(h)[:, None, None]
k = step(yy, 40, TOP + 150) ** 1.25; full = full * k + night * (1 - k)                   # 船楼上半截融进夜色，正好放标题
k = 1 - step(yy, h - 330, h - 20) * .82; full = full * k
full += np.random.default_rng(1).normal(0, .006, full.shape[:2])[..., None]
save(sharp(img(full).resize((900, round(900 * h / PW)), Image.LANCZOS)), "hero", 66)
print("hero h", h)
save(sharp(port.resize((1760, 990), Image.LANCZOS)), "hero-wide", 64)
# 图到之前的模糊底图：把 hero 缩到 18×32，已直接写进 mobile.css

# 四张“更”卡片
save(Image.open(M + "cinema-smart-suv.jpg").convert("RGB").transpose(0), "style", 74)
# 车漆范围：沿车身手工描边，去掉玻璃、轮拱、车灯、进气口
car = Image.open(J + "s1-car.webp").convert("RGBA"); r = np.asarray(car, float) / 255
m = Image.new("L", (2688, 1512)); d = ImageDraw.Draw(m); D = lambda pts, v: d.polygon([(x * 2, y * 2) for x, y in pts], fill=v)
D([(262, 370), (280, 338), (300, 326), (345, 280), (400, 257), (450, 243), (500, 238), (535, 240), (556, 252), (580, 280), (600, 305), (624, 338), (880, 338), (960, 345), (1000, 357), (1040, 382), (1062, 405), (1069, 450), (1070, 512), (1062, 518), (1050, 490), (1040, 483), (900, 490), (880, 498), (850, 518), (824, 530), (735, 530), (600, 516), (582, 512), (545, 498), (480, 484), (400, 476), (358, 482), (355, 482), (278, 465), (262, 450)], 255)
D([(341, 305), (360, 287), (400, 268), (440, 257), (480, 252), (510, 252), (535, 259), (560, 280), (580, 308), (600, 337), (560, 336), (500, 332), (420, 327), (370, 322)], 0)                     # 侧窗
D([(504, 322), (512, 312), (530, 305), (545, 304), (560, 310), (568, 322), (566, 332), (520, 324)], 255); D([(505, 325), (520, 326), (566, 334), (596, 340), (580, 350), (556, 348), (545, 340), (516, 338)], 0)
d.ellipse((277 * 2, 397 * 2, 358 * 2, 560 * 2), fill=0); d.ellipse((598 * 2, 403 * 2, 735 * 2, 640 * 2), fill=0)
D([(724, 381), (735, 381), (815, 392), (860, 399), (886, 410), (860, 409), (780, 402), (745, 397)], 0); D([(765, 418), (785, 418), (802, 428), (809, 445), (805, 462), (785, 490), (772, 495), (766, 480)], 0)
D([(1040, 392), (1046, 384), (1060, 402), (1062, 408), (1044, 405)], 0); D([(1054, 425), (1066, 415), (1068, 480), (1062, 478)], 0); D([(262, 352), (268, 343), (280, 345), (276, 358), (264, 358)], 0); D([(588, 380), (610, 380), (600, 390), (590, 390)], 0)
body = np.asarray(m.resize(car.size, Image.LANCZOS).filter(G(.8)), float) / 255 * r[..., 3]
save(Image.fromarray(np.uint8(np.dstack([np.ones(body.shape + (3,)), body]) * 255), "RGBA").resize((896, 504), Image.LANCZOS), "style-paint", 60)
save(Image.open(M + "cinema-smart-cabin.jpg").convert("RGB"), "tech", 72); shutil.copy(J + "s2-glow.webp", OUT + "tech-glow.webp")
sea = Image.open(J + "s4-road.webp").convert("RGB"); shutil.copy(J + "s4-road.webp", OUT + "road.webp"); shutil.copy(J + "s4-car.webp", OUT + "road-car.webp")
cock = Image.open(J + "s3-cockpit.webp").convert("RGBA"); s = cock.width / 1344
back = sea.resize((round(1344 * s * .82), round(756 * s * .82))); base = Image.new("RGBA", cock.size); base.paste(back, (90, -5)); base.alpha_composite(cock)
save(base.convert("RGB").crop((250, 60, 1130, 1113)), "save", 72)                          # 左舵驾驶位

# 推荐车辆：去掉车标、车牌字样
def clean(n, boxes, out, w, crop=None):
    c = Image.open(f"{C}YM-GH-{n}.webp").convert("RGBA")
    for (x0, y0, x1, y1), mode in boxes:                                                    # 比例坐标
        x0, x1, y0, y1 = [round(v * c.width) for v in (x0, x1, y0, y1)]; p = c.crop((x0, y0, x1, y1)); q = np.asarray(p, float)
        if mode == "h":                                                                     # 左右两侧颜色插值
            t = np.linspace(0, 1, q.shape[1])[None, :, None]; q = q[:, :3].mean(1, keepdims=True) * (1 - t) + q[:, -3:].mean(1, keepdims=True) * t
        elif mode == "v":
            t = np.linspace(0, 1, q.shape[0])[:, None, None]; q = q[:3].mean(0, keepdims=True) * (1 - t) + q[-3:].mean(0, keepdims=True) * t
        else: q = np.broadcast_to(np.array(mode + (255,), float), q.shape)
        c.paste(Image.fromarray(np.uint8(q), "RGBA"), (x0, y0))
    c = c.resize((w, round(c.height * w / c.width)), Image.LANCZOS); q = np.asarray(c, float).copy(); u = np.arange(w)[None]; v = np.arange(c.height)[:, None]
    soft = np.minimum(np.minimum(step(u, 0, 60), step(w - 1 - u, 0, 60)), step(c.height - 1 - v, 0, 40)); low = q[..., 3] < 235
    q[..., 3] = np.where(low, q[..., 3] * soft, q[..., 3]); c = Image.fromarray(np.uint8(q), "RGBA"); save(c, out, 74); print(out, c.size)  # 影子边缘淡出，不留硬边
clean("003", [((.174, .189, .243, .217), "v"), ((.139, .281, .265, .333), (24, 26, 28))], "suv", 960)
clean("002", [((.145, .206, .295, .236), "v"), ((.122, .400, .282, .442), (17, 17, 17)), ((.752, .200, .785, .222), "h")], "pickup", 960)
clean("006", [((.178, .194, .205, .214), "h"), ((.129, .245, .245, .293), (24, 25, 27))], "sedan", 960)
save(Image.open(M + "atelier-hero-showroom.jpg").convert("RGB").resize((1280, 720), Image.LANCZOS), "about", 68)
shutil.copy(J + "inter-latin.woff2", OUT + "inter-latin.woff2")
