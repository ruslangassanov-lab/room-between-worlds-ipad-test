"""Bundle the playable pages offline. Usage: python3 build.py [output directory]."""
import base64
import hashlib
from pathlib import Path
import re
import sys
import zipfile

src = Path(__file__).resolve().parent
out = Path(sys.argv[1]).resolve() if len(sys.argv)>1 else src / 'dist'
out.mkdir(parents=True, exist_ok=True)
page = (src / 'index.html').read_text(encoding='utf-8')
allowed = []


def local(name):
    file = (src / name).resolve()
    if not file.is_relative_to(src) or '.sources' in file.parts:
        raise ValueError(name)
    return file


def uri(name, mime):
    return 'data:' + mime + ';base64,' + base64.b64encode(local(name).read_bytes()).decode()


def inline(match):
    code = local(match[1]).read_text(encoding='utf-8')
    # The single-file edition has no dependency on the separate original game.
    code = re.sub(r'<a href="classic.html">[^<]*</a>', '', code)
    if match[1]=='quay/game.js':
        for name in ('quay/clock.mp4', 'quay/crossing.mp4'):
            if code.count(name)!=1:
                raise ValueError(f'Expected one video reference to {name}')
            code = code.replace(name, uri(name,'video/mp4'))
    if '</script' in code.lower():
        raise ValueError(match[1] + ' contains a script terminator')
    digest = hashlib.sha256(code.encode()).digest()
    allowed.append("'sha256-" + base64.b64encode(digest).decode() + "'")
    return '<script>' + code + '</script>'


standalone = re.sub(r'<script src="([^"]+)"></script>', inline, page)
css = (src / 'quay/screen.css').read_text(encoding='utf-8')
css = re.sub(r'url\((vendor/[^)]+)\)', lambda m: 'url(' + uri('quay/'+m[1], 'font/woff2') + ')', css)
standalone = standalone.replace('<link rel="stylesheet" href="quay/screen.css">','<style>'+css+'</style>')
standalone = standalone.replace('assets/midnight.svg',uri('assets/midnight.svg','image/svg+xml'))
standalone = standalone.replace("script-src 'self'", "img-src data:; script-src " + ' '.join(allowed))
for file in sorted((src / 'quay/vendor').glob('*.LICENSE')):
    standalone += '\n<!--\n' + file.read_text(encoding='utf-8').replace('--','- -') + '\n-->\n'
if 'classic.html' in standalone or '<script src=' in standalone or not allowed:
    raise ValueError('Unresolved page dependencies')
(out / 'Девятый.html').write_text(standalone,encoding='utf-8')

# Do not copy the repository, development notes or reference photography.
names = {'.nojekyll', 'index.html', 'classic.html', 'style.css', 'title.css', 'compact-hud.css','quay/clock.mp4','quay/crossing.mp4'}
for pattern in ('src/*.js','src/*.css','quay/*.js','quay/*.css','quay/vendor/*.LICENSE',
                'quay/vendor/*.woff2','quay/vendor/three.js','assets/*.mp3','assets/*.webp','assets/*.svg'):
    names.update(str(p.relative_to(src)) for p in src.glob(pattern))
for name in ['index.html','classic.html']:
    for url in re.findall(r'(?:src|href)="([^"#]+)"',local(name).read_text(encoding='utf-8')):
        if url not in names:
            raise ValueError(url)
release = out / 'Девятый.zip'
with zipfile.ZipFile(release,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as archive:
    for name in sorted(names):
        archive.write(local(name),name)
with zipfile.ZipFile(release) as archive:
    assert not archive.testzip()
    assert set(archive.namelist()) == names
    for name in names:
        assert archive.read(name)==local(name).read_bytes(), name
for file in [out / 'Девятый.html',release]:
    print(file, file.stat().st_size, hashlib.sha256(file.read_bytes()).hexdigest())
