"""长镜头粗剪素材。在仓库根目录运行 python3 experiments/long-shot/build_assets.py
把四张占位图拆成前后几层：车与背景分开、玻璃挖空、清掉车标和贴纸。只读取原图，不改动。"""
import io, re
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

M, OUT = "legacy/frontend/assets/media/", "experiments/long-shot/img/"
PDF = "独立站/BYD YUAN UP 2027 Model Year Fly Edition 501KM Beyond Edition(1).pdf"
G = ImageFilter.GaussianBlur
arr = lambda im: np.asarray(im.convert("RGB"), float) / 255
img = lambda a: Image.fromarray(np.uint8(np.clip(a, 0, 1) * 255 + .5))
step = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1)
save = lambda im, n, q=74: im.save(OUT + n + ".webp", "WEBP", quality=q, alpha_quality=85, method=6)


def poly(size, pts, feather=1.2, ellipse=None):
    m = Image.new("L", size); d = ImageDraw.Draw(m)
    if pts: d.polygon(pts, fill=255)
    if ellipse: d.ellipse(ellipse, fill=255)
    return np.asarray(m.filter(G(feather)), float) / 255


def fill(a, m, radii=(120, 60, 30, 14, 6, 3)):
    """用周围颜色由粗到细填补 m 区域（适合平滑背景）"""
    hole = m > .02; out = a.copy(); w = (~hole).astype(float)
    acc = np.zeros_like(a); got = np.zeros(m.shape)
    for r in radii[::-1]:
        wb = np.asarray(img(w).filter(G(r)), float) / 255
        cb = np.dstack([np.asarray(img(a[..., i] * w).filter(G(r)), float) / 255 for i in range(3)])
        ok = step(wb, .04, .25) * (1 - got); acc += ok[..., None] * cb / np.maximum(wb, .02)[..., None]; got += ok
    acc /= np.maximum(got, .01)[..., None]; out[hole] = acc[hole]
    sm = arr(img(out).filter(G(5))); k = np.asarray(img(hole * 1.).filter(G(3)), float)[..., None] / 255
    out = np.where(hole[..., None], sm * k + out * (1 - k), out)
    return out + hole[..., None] * np.random.default_rng(3).normal(0, .006, a.shape[:2])[..., None]


# 1 外观：水平翻转，让车头朝向与内饰一致；车和背景分开
S = (1344, 756)
car = Image.open(M + "cinema-smart-suv.jpg"); a = arr(car)
P = [(272, 508), (275, 440), (279, 405), (300, 377), (340, 354), (400, 345), (464, 337), (477, 317), (520, 291), (580, 261), (640, 246), (662, 239), (700, 237), (830, 237), (890, 244), (950, 259), (999, 277), (1004, 291), (1040, 319), (1077, 344), (1081, 380), (1084, 450), (1069, 482), (1061, 521), (1041, 547), (1000, 551), (974, 536), (960, 516), (770, 541), (737, 551), (721, 581), (690, 597), (650, 593), (620, 576), (605, 556), (560, 553), (440, 549), (420, 571), (370, 574), (335, 563), (314, 541), (274, 523)]
m = poly(S, P, 1.1)
bg = fill(a, poly(S, P, 5)); save(img(bg).transpose(0), "s1-bg", 70)
fg = Image.fromarray(np.uint8(np.dstack([a, m]) * 255), "RGBA").transpose(0); save(fg, "s1-car", 82)

# 2 内饰：玻璃挖空，灯带单独成层
cab = Image.open(M + "cinema-smart-cabin.jpg"); a = arr(cab); r, g, b = a[..., 0], a[..., 1], a[..., 2]
glass = np.zeros(a.shape[:2]); strict = np.asarray(img(step(b - g, .02, .06) * step(a.mean(2), .13, .22)).filter(ImageFilter.MedianFilter(5)).filter(G(.9)), float) / 255
for pts in ([(196, 50), (330, 18), (430, 0), (888, 0), (889, 22), (852, 137), (428, 151)], [(58, 188), (172, 206), (172, 284), (58, 284)], [(384, 282), (392, 235), (430, 208), (476, 212), (476, 284)],
            [(512, 296), (516, 200), (706, 193), (716, 303)], [(762, 302), (760, 194), (830, 192), (930, 222), (1002, 268), (1004, 306)], [(938, 188), (1000, 150), (1062, 84), (1112, 48), (1344, 152), (1344, 303), (1090, 299), (1000, 236)]):
    glass = np.maximum(glass, poly(S, pts, 1.4))
yy, xx = np.mgrid[:756, :1344]
key = step(b - g, -.03, .012) * step(a.mean(2), .13, .22); key = np.asarray(img(key).filter(ImageFilter.MedianFilter(5)).filter(G(.9)), float) / 255
near = (xx < 500) & (yy > 160); al = 1 - glass * np.where(near, strict, key) * .93
save(Image.fromarray(np.uint8(np.dstack([a, al]) * 255), "RGBA"), "s2-cabin", 78)
low = (yy > 312) & (xx > 480)
cy = step(np.minimum(g, b) - r, .08, .25) * low; am = step(r - b, .3, .5) * step(r, .6, .85) * low * (xx > 880)
gl = cy[..., None] * np.array([.25, .95, 1]) + am[..., None] * np.array([1, .6, .22])
bloom = sum(arr(img(gl).filter(G(s))) * k for s, k in ((2, .9), (12, 1.3), (44, 1.7)))
save(img(bloom).resize((672, 378)), "s2-glow", 70)

# 3 驾驶位：来自客户车型手册，去车标、贴纸，挖空玻璃，屏幕留给网页绘制
d = open(PDF, "rb").read(); best = None
for h in re.finditer(rb"<<(?:(?!stream).){0,900}?/Subtype\s*/Image(?:(?!stream).){0,900}?>>\s*stream\r?\n", d, re.S):
    if b"DCTDecode" not in h.group(0): continue
    try: im = Image.open(io.BytesIO(d[h.end():d.find(b"endstream", h.end())])); im.load()
    except Exception: continue
    if im.size == (2508, 1670): best = im; break                                              # 第一张大图就是正面驾驶位
S3 = (1672, 1113); a = arr(best.resize(S3, Image.LANCZOS))
for pts in ([(1094, 98), (1256, 98), (1246, 150), (1096, 150)], [(450, 596), (502, 596), (500, 672), (452, 672)]): a = fill(a, poly(S3, pts, 3), (40, 20, 10, 5))
L = a @ [.3, .59, .11]; sat = a.max(2) - a.min(2); blue = step(a[..., 2] - a[..., 0], .05, .16)[..., None]
a = a * (1 - blue) + (L[..., None] * np.array([.62, .63, .66])) * blue                          # 蓝色车身改成深灰
wind = poly(S3, [(253, 183), (262, 175), (735, 190), (915, 190), (1385, 171), (1397, 180), (1386, 290), (1342, 420), (1306, 497), (1100, 490), (950, 489), (700, 489), (610, 492), (365, 496), (322, 385), (272, 255)], 1.3)
keep = np.maximum(poly(S3, [(735, 188), (916, 188), (916, 221), (929, 226), (934, 240), (930, 274), (920, 280), (832, 285), (828, 294), (814, 294), (810, 286), (724, 286), (714, 276), (715, 238), (724, 229), (737, 222)], 1.1), poly(S3, None, 1.2, (303, 468, 657, 790)))
wind = np.asarray(img(wind).filter(ImageFilter.MaxFilter(9)), float) / 255 * (1 - keep)
left = poly(S3, [(0, 102), (48, 126), (78, 178), (196, 392), (190, 470), (140, 420), (95, 402), (0, 405)], 1.3); right = poly(S3, [(1672, 92), (1584, 118), (1518, 250), (1450, 398), (1460, 480), (1520, 415), (1570, 402), (1672, 408)], 1.3)
quarter = np.maximum(poly(S3, [(203, 400), (212, 402), (246, 516), (194, 513)], 1), poly(S3, [(1448, 398), (1445, 516), (1408, 513)], 1))
al = 1 - np.maximum.reduce([wind, left, right, quarter])
sx = np.mgrid[:1113, :1672]; mir = ((sx[0] > 395) & (sx[0] < 540) & ((sx[1] < 192) | (sx[1] > 1468)))[..., None]
a = np.where(mir, L[..., None] ** 1.5 * np.array([.42, .46, .54]), a)                           # 后视镜里的绿树改成暗蓝
clus = poly(S3, [(447, 526), (560, 526), (612, 536), (626, 594), (560, 592), (540, 578), (430, 582)], 1) * step(a[..., 2] - a[..., 1], .02, .08)
a = a * (1 - clus[..., None]) + clus[..., None] * (step(L, .5, 1)[..., None] * np.array([.10, .30, .36]) + .02)
scr = poly(S3, [(702, 496), (950, 500), (950, 650), (697, 647)], .8)[..., None]; a = a * (1 - scr) + scr * np.array([.012, .016, .022])
a = np.clip(a, 0, 1) ** 1.45 * np.array([.70, .69, .72]); a *= (1 - .5 * step(np.mgrid[:1113, :1672][0], 640, 1113))[..., None]
save(Image.fromarray(np.uint8(np.clip(np.dstack([a, al]), 0, 1) * 255), "RGBA"), "s3-cockpit", 76)

# 4 公路：车单独成层；背景按左右两列内容插值补全（海平线、护栏、路面各自对齐）
sea = Image.open(M + "cinema-coastal-gt.jpg"); a = arr(sea)
P = [(399, 545), (403, 500), (409, 440), (420, 427), (470, 407), (569, 384), (573, 362), (610, 334), (650, 315), (700, 307), (830, 306), (890, 315), (940, 334), (986, 374), (1016, 394), (1023, 440), (1019, 490), (1001, 523), (975, 528), (950, 513), (805, 549), (790, 591), (765, 604), (735, 601), (712, 581), (700, 579), (560, 581), (470, 569), (415, 553)]
m = poly(S, P, 1.1); x0, x1 = 392, 1032
Lk, Rk = np.array([0, 282, 430, 492, 545, 755]), np.array([0, 282, 388, 412, 434, 755])
Lc = arr(sea.filter(G(1)))[:, x0 - 6:x0 + 1].mean(1); Rc = arr(sea.filter(G(1)))[:, x1:x1 + 7].mean(1); syn = a.copy(); ys = np.arange(756)
base = fill(a, poly(S, P, 6)); detail = a - arr(sea.filter(G(14)))
for x in range(x0, x1):
    t = (x - x0) / (x1 - x0); k = Lk * (1 - t) + Rk * t; lv = np.interp(ys, k, Lk); rv = np.interp(ys, k, Rk)
    top = int(k[2]) - 10; srcx = max(4, x - 575)
    pick = lambda c, v: np.stack([np.interp(v, ys, c[:, i]) for i in range(3)], 1); syn[:, x] = pick(Lc, lv) * (1 - t) + pick(Rc, rv) * t
    syn[284:top, x] = np.clip(base[284:top, x] + detail[284:top, srcx] * .9, 0, 1)            # 海面：周围的颜色 + 左侧真实海浪的纹理
sf = np.asarray(img(np.maximum(m, poly(S, [(395, 540), (1022, 500), (1000, 530), (800, 625), (560, 600), (420, 575)], 8))).filter(ImageFilter.MaxFilter(9)).filter(G(4)), float)[..., None] / 255
bg = a * (1 - sf) + syn * sf; save(img(bg), "s4-road", 74)
save(Image.fromarray(np.uint8(np.dstack([a, m]) * 255), "RGBA").crop((390, 296, 1034, 614)), "s4-car", 82)

for n, i in (("suv", "005"), ("pickup", "002"), ("sedan", "006")):                              # 环绕卡片里的小车
    c = Image.open(f"legacy/frontend/assets/cars/YM-GH-{i}.webp").convert("RGBA"); c = c.crop(c.getchannel("A").point(lambda v: 255 * (v > 200)).getbbox()); c.thumbnail((380, 220)); save(c, "t-" + n, 74)
