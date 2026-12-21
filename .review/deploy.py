from pathlib import Path
import zipfile,hashlib
source=Path('frontend')
target=Path('preview/YOLO-Motor-site.zip')
with zipfile.ZipFile(target,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=7) as archive:
    for file in sorted(source.rglob('*')):
        if file.is_file() and file.name != 'sources.txt':
            archive.write(file,file.relative_to(source))
with zipfile.ZipFile(target) as archive:
    bad=archive.testzip()
    names=archive.namelist()
    assert not bad, bad
    assert 'assets/cars/sources.txt' not in names
    assert all(not Path(name).name.lower().endswith(('.pem','.key','.env','.bak')) for name in names)
    assert all(not part.startswith('.') for name in names for part in Path(name).parts)
    assert 'index.html' in names
    print('Bundle files',len(names))
    print('Bundle MB',round(target.stat().st_size/1024/1024,2))
    print('SHA256',hashlib.sha256(target.read_bytes()).hexdigest())

