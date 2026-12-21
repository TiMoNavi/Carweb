from pathlib import Path
from playwright.sync_api import sync_playwright
base="http://127.0.0.1:8810/carweb/"
out=Path("preview")
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 p=b.new_page(viewport={'width':1440,'height':900},reduced_motion='reduce',device_scale_factor=1.3)
 for lang,name in [('en','deployed-home'),('zh','deployed-home-zh')]:
  p.goto(base+f"index.html?lang={lang}",wait_until="networkidle")
  p.evaluate("""async()=> {
   await document.fonts.ready;
   await Promise.allSettled([...document.querySelectorAll('img[src]')].filter(i=>i.getAttribute('src').trim()).map(i=>i.decode()));
  }""")
  p.screenshot(path=str(out/f'{name}.jpg'),quality=95)
 p.set_viewport_size({'width':390,'height':844})
 p.goto(base+'index.html?lang=zh',wait_until='networkidle')
 p.evaluate("()=>document.fonts.ready")
 p.screenshot(path=str(out/'deployed-mobile-zh.jpg'),quality=96)
 print('Published site snapshots saved')
 b.close()

