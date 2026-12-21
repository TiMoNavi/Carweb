import asyncio
from playwright.async_api import async_playwright
BASE="http://127.0.0.1:8810/carweb/"
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch(channel='chrome')
  p=await b.new_page(viewport={'width':1440,'height':900})
  for route in ['', 'index.html?lang=zh','vehicles.html','vehicle-detail.html?id=YM-GH-001','about.html','stories.html','news.html','contact.html']:
   await p.goto(BASE+route,wait_until='domcontentloaded')
   await p.locator('main h1').first.wait_for()
   ims=await p.evaluate("""async()=>{
   const all=[...document.querySelectorAll('img')];
   for (const i of all){i.loading='eager';try{await i.decode()}catch{}}
   return all.filter(i=>!i.naturalWidth||!i.getAttribute('src')?.trim()).map(i=>({src:i.getAttribute('src'),current:i.currentSrc,alt:i.alt,el:i.outerHTML.slice(0,180)}));
   }""")
   print(route or 'home','bad=',ims,flush=True)
  await b.close()
asyncio.run(main())

