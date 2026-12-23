"""把同机位的车图处理成可打光的素材。在仓库根目录运行 python3 experiments/light-beam/build_assets.py
每辆车输出：受光照片（webp），以及写进 cars.js 的小图（低清颜色 + 表面朝向），后者最先到达。"""
import base64, io, json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SRC, OUT = "legacy/frontend/assets/cars/YM-GH-", "experiments/light-beam/"
W, H, BASE = 1440, 760, 712
CARS = [("003", 688, (200, 404, 381, 481), 1.25), ("005", 615, (207, 370, 366, 441), 1.75), ("006", 584, (186, 354, 353, 421), 1.95)]
LW = 280; LH = round(LW * H / W)
logo = Image.open("独立站/透明logo.png").convert("RGBA").getchannel("A"); logo = logo.crop(logo.getbbox())


def blur(a, r):
    return np.asarray(Image.fromarray(np.uint8(np.clip(a, 0, 1) * 255)).filter(ImageFilter.GaussianBlur(r)), float) / 255


def b64(im, q):
    b = io.BytesIO(); im.save(b, "WEBP", quality=q, alpha_quality=90, method=6)
    return "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()


data = []
for name, bottom, plate, gamma in CARS:
    im = Image.open(f"{SRC}{name}.webp").convert("RGBA"); d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = plate; d.rounded_rectangle((x0 - 3, y0 - 3, x1 + 3, y1 + 3), 6, fill=(16, 17, 18, 255), outline=(70, 72, 74, 255), width=2)
    lw = round((x1 - x0) * .5); lg = logo.resize((lw, round(lw * logo.height / logo.width)), Image.LANCZOS)
    im.paste((215, 217, 219, 255), ((x0 + x1 - lw) // 2, (y0 + y1 - lg.height) // 2), lg)
    c = Image.new("RGBA", (W, H)); c.paste(im, (0, BASE - bottom)); a = np.asarray(c, float) / 255
    ex = np.arange(W); ey = np.arange(H)[:, None]                                           # 自带的投影在画布边缘淡出，避免硬边
    fade = np.clip(ex / 70, 0, 1) * np.clip((W - 1 - ex) / 66, 0, 1) * np.clip((H - 1 - ey) / 40, 0, 1)
    rgb, al = a[..., :3], a[..., 3] * fade; lum = rgb @ [.3, .59, .11]
    k = np.where(lum > .001, lum ** gamma / np.maximum(lum, .001), 0)[..., None]                 # 压暗漆面，给高光留余量
    lit = np.clip((rgb * .62 + lum[..., None] * .38) * k * np.array([.97, 1., 1.05]) * 1.06, 0, 1)
    out = Image.fromarray(np.uint8(np.dstack([lit, al]) * 255), "RGBA")
    out.save(f"{OUT}img/lit-{name}.webp", "WEBP", quality=80, alpha_quality=88, method=6)

    # 表面朝向：侧影鼓起 + 前脸/侧面的转角 + 照片明暗里的上下朝向
    s = c.resize((LW, LH), Image.LANCZOS); t = np.asarray(s, float) / 255; m = (t[..., 3] > .8) * 1.; L = (t[..., :3] @ [.3, .59, .11]) * m
    hgt = blur(m, 16) * .6 + blur(m, 6) * .4; gy, gx = np.gradient(hgt)
    detail = blur(L, 1.6) - blur(L, 9); dgy, dgx = np.gradient(blur(L, 2.2))
    u = np.linspace(0, 1, LW)[None, :].repeat(LH, 0); side = 1 / (1 + np.exp(-(u - .475) / .035))
    nx = -.62 + 1.12 * side - gx * 9 - dgx * 2.2; ny = -gy * 12 * -1 + detail * 2.4 - dgy * -1.5
    n = np.dstack([np.clip(nx, -1, 1) * .5 + .5, np.clip(ny, -1, 1) * .5 + .5, np.clip(L, 0, 1)])
    nm = Image.fromarray(np.uint8(n * 255), "RGB").filter(ImageFilter.GaussianBlur(.8))
    data.append({"id": name, "src": f"img/lit-{name}.webp", "low": b64(out.resize((LW, LH), Image.LANCZOS), 62), "nrm": b64(nm, 82)})
open(OUT + "cars.js", "w").write("// 由 build_assets.py 生成，不要手改\nwindow.CARS = " + json.dumps({"w": W, "h": H, "base": BASE, "list": data}, indent=1) + ";\n")
print([(c["id"], len(c["low"]), len(c["nrm"])) for c in data])
