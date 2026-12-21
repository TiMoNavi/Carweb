from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path('preview')
base='http://127.0.0.1:8810/carweb/'
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    page=browser.new_page(viewport={'width':1440,'height':900}, device_scale_factor=1.3, reduced_motion='reduce')
    for lang,name in [('en','deployed-home'),('zh','deployed-home-zh')]:
        page.goto(base+f'index.html?lang={lang}',wait_until='domcontentloaded',timeout=30000)
        page.locator('main h1').first.wait_for(state='visible')
        page.wait_for_timeout(1500)
        page.evaluate('document.fonts.ready')
        page.screenshot(path=str(out/f'{name}.jpg'),quality=96)
    page.set_viewport_size({'width':390,'height':844})
    page.goto(base+'index.html?lang=zh',wait_until='domcontentloaded',timeout=30000)
    page.locator('main h1').first.wait_for(state='visible')
    page.wait_for_timeout(1500)
    page.evaluate('document.fonts.ready')
    page.screenshot(path=str(out/'deployed-mobile-zh.jpg'),quality=96)
    print('Saved settled English, Chinese and mobile snapshots')
    browser.close()