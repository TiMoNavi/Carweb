from pathlib import Path
import shutil
p=Path('/etc/nginx/sites-enabled/xiaoan.conf')
s=p.read_text()
old='''    location / {
        return 301 https://xiaoan.aitoolhub.cloud$request_uri;
    }'''
new='''    location / {
        return 301 /carweb/;
    }'''
assert s.count(old)==1, 'expected exact IP-vhost root redirect once'
backup=Path('/etc/nginx/sites-enabled/xiaoan.conf.bak-carweb-ip-root-20261215')
assert not backup.exists(), 'backup already exists, refusing to overwrite'
shutil.copy2(p,backup)
p.write_text(s.replace(old,new))
print('Updated IP-only root route. Backup:',backup)