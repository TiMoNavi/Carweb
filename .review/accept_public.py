from pathlib import Path
import asyncio
from playwright.async_api import async_playwright
BASE="http://127.0.0.1:8810/carweb/"
OUT=Path("preview")
errors=[]
fail=[]
async def main():
  async with async_playwright() as pw:
    browser=await pw.chromium.launch(channel='chrome')
    context=await browser.new_context(viewport={'width':1440,'height':900})
    page=await context.new_page()
    page.set_default_timeout(9000)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda e:errors.append('console '+e.text[:180]) if e.type=='error' else None)
    page.on('response',lambda r: errors.append(f'HTTP {r.status}: {r.url}') if r.status>=400 else None)
    for route,expect in [('','en'),('index.html?lang=zh','zh'),('vehicles.html?lang=en','en'),('vehicle-detail.html?id=YM-GH-001&lang=en','en'),('about.html?lang=en','en'),('stories.html?lang=en','en'),('news.html?lang=en','en'),('contact.html?lang=en','en')]:
      await page.goto(BASE+route,wait_until='domcontentloaded')
      await page.locator('main h1').first.wait_for()
      assert await page.evaluate('document.documentElement.lang')==('zh-CN' if expect=='zh' else 'en')
      audit=await page.evaluate("""async()=> {
        const imgs=[...document.querySelectorAll('img[src]')].filter(i=>i.getAttribute('src').trim());
        for(const img of imgs){img.loading='eager';try{await img.decode()}catch{}}
        return {bad:imgs.filter(i=>!i.naturalWidth).map(i=>i.currentSrc),
          width:document.documentElement.scrollWidth,inner:innerWidth,
          title:document.title,main:document.querySelector('main h1')?.innerText};
      }""")
      if audit['bad'] or audit['width']>audit['inner']+2: fail.append([route,audit])
      print('SERVER',route or 'home',audit,flush=True)
      if route=='':
        await page.screenshot(path=str(OUT/'deployed-home.jpg'),quality=96)
        await page.locator('.auto-toggle').click()
        assert await page.locator('.showcase').evaluate("el=>el.classList.contains('is-paused')")
        await page.locator('#next-slide').click()
        assert await page.locator('#scene-number').inner_text()=='02'
        await page.locator('.auto-toggle').click()
        await page.locator('#next-slide').click()
        assert await page.locator('#scene-number').inner_text()=='03'
        await page.locator('#home-cat-tabs [data-category=SUV]').click()
        assert await page.locator('#home-featured-grid article').count()==3
        await page.locator('#home-featured-grid [data-open-inquiry]').first.click()
        await page.locator('#inquiry-modal').wait_for(state='visible')
        await page.locator('#inquiry-close-btn').click()
        await page.locator('.header-cta-desktop').click()
        await page.locator('#inquiry-modal').wait_for(state='visible')
        await page.locator('#inquiry-close-btn').click()
      if route=='index.html?lang=zh':
        await page.screenshot(path=str(OUT/'deployed-home-zh.jpg'),quality=96)
    await page.set_viewport_size({'width':390,'height':844})
    await page.goto(BASE+'index.html?lang=zh')
    await page.wait_for_timeout(500)
    await page.screenshot(path=str(OUT/'deployed-mobile-zh.jpg'),quality=95)
    await page.locator('#drawer-open').click()
    assert await page.locator('#mobile-drawer').evaluate("e=>e.open")
    await page.locator('#drawer-close').click()
    await page.wait_for_function("!document.querySelector(\x27#mobile-drawer\x27).open")
    await page.set_viewport_size({'width':1440,'height':900})
    await page.goto(BASE+'index.html?lang=en')
    await page.locator('.film-trigger').click()
    await page.wait_for_function("document.querySelector('.film-player video').currentTime>.12",timeout=18000)
    assert await page.locator('.film-player video').evaluate('v=>!v.paused')
    await page.locator('#close-film').click()
    assert await page.locator('.film-player video').evaluate('v=>v.paused')
    print('SERVER film playback and pause passed',flush=True)
    await context.close()
    await browser.close()
  print('SERVER ERRORS',errors)
  print('SERVER FAILURES',fail)
  assert not errors and not fail
asyncio.run(main())

