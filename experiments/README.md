# 首页实验版本

这里是 YOLO Motor 首页的几版**风格实验**，只用来比较效果，不是正式代码。

| 文件夹 | 风格 | 现状 |
|---|---|---|
| [rivian-style](rivian-style/) | 参考 Rivian 的手机竖屏排法 | 最新一版，待确认 |
| [long-shot](long-shot/) | 参考 Autopilot 的长镜头运镜 | 未采用：卡顿，不适合竖屏 |
| [light-beam](light-beam/) | “一道光”照出车辆 | 未采用：好看，但没讲清经销商首页的重点 |
| [legacy-site](legacy-site/) | 旧版静态网站（复制自 `legacy/frontend/`） | 仅作对照 |

## 怎么打开

在仓库根目录运行，然后访问 http://localhost:8000/experiments/ ，点进对应文件夹：

```bash
python3 -m http.server 8000
```

手机要看的话，让手机和电脑在同一个网络，把 `localhost` 换成电脑的局域网 IP。

## 注意

- 车型、价格、公司信息、评价和新闻都是占位内容。
- 图片来自 `legacy/` 旧站素材和客户提供的车型手册，**版权未核实**，正式上线前要换掉。
- `build_assets.py` 是生成图片的脚本（需要 Pillow 和 NumPy），在仓库根目录运行。
