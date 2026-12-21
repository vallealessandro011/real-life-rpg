"""Ricostruisce un HTML autonomo. Richiede solo Python 3.8 o successivo."""
import base64
from pathlib import Path

root = Path(__file__).resolve().parent
src = root / 'src'
html = (src / 'layout.html').read_bytes()
parts = sorted((src / 'js').glob('*.js'))
if not parts:
    raise SystemExit('Mancano i sorgenti JavaScript')
for tag, content in [
    (b'@@CSS@@', (src / 'app.css').read_bytes()),
    (b'@@MAPPA_CSS@@', (src / 'mappa.css').read_bytes()),
    (b'@@MAPPA_HTML@@', (src / 'mappa.html').read_bytes()),
    (b'@@SPRITES@@', (src / 'sprites.svg.inc').read_bytes()),
    (b'@@GAME@@', b''.join(p.read_bytes() for p in parts)),
]:
    if html.count(tag) != 1:
        raise SystemExit('Segnaposto mancante o ripetuto ' + tag.decode())
    html = html.replace(tag, content)
for asset in sorted((root / 'assets').iterdir()):
    if asset.is_file():
        tag = ('@@' + asset.name + '@@').encode()
        if tag in html:
            html = html.replace(tag, base64.b64encode(asset.read_bytes()))
if b'@@' in html:
    raise SystemExit('Segnaposto non risolto. Controlla assets e sorgenti.')
out = root / 'dist' / 'Real-Life-RPG.html'
out.parent.mkdir(exist_ok=True)
out.write_bytes(html)
print(out)

# Cartella pronta da pubblicare (GitHub Pages o altro hosting statico): index.html + file dell'app installabile
import shutil
site = root / 'dist' / 'sito'
if site.exists():
    shutil.rmtree(site)
site.mkdir(parents=True)
(site / 'index.html').write_bytes(html)
for f in sorted((root / 'web').iterdir()):
    if f.is_file():
        shutil.copy(f, site / f.name)
print(site)
