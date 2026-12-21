from pathlib import Path
source=Path('.review/accept_public.py').read_text()
old='BASE="http://127.0.0.1:8810/carweb/"'
new='BASE="http://39.106.114.152/carweb/"'
assert source.count(old)==1
Path('.review/accept_direct_public.py').write_text(source.replace(old,new))