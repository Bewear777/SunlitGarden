"""Generate a standalone copy of the seasonal 3D game, including music and street view."""
from pathlib import Path
import base64
import json
import re

root = Path(__file__).resolve().parents[1]
read = lambda name: (root / name).read_text(encoding="utf-8")
template = read("offline/晴日小筑-3.0四季田园-完全离线版.html")
page = read("index.html")
# Preserve all new dialogs (plot manager and art editor included).
street = template[template.index('<iframe id="offline-street"'):template.index('<script>console.warn(')]
street = street.replace("window.offlineActiveMode='street';",
    "window.offlineActiveMode='street';window.dispatchEvent(new Event('garden-mode'));")
street = street.replace("f.hidden=true;", "f.hidden=true;window.dispatchEvent(new Event('garden-mode'));")
# Runtime order follows index.html, so new modules cannot be forgotten in the offline edition.
runtime = re.findall(r'<script\s+src="([^"]+)"[^>]*>\s*</script>', page)
assert runtime and runtime[0].split('?')[0] == "three.min.js" and runtime[-1].split('?')[0] == "game.js", runtime
body = page[:page.index('<script src="three.min.js">')]
body = body.replace('href="street/"', 'href="#street" onclick="document.getElementById(\'life-dialog\').close();offlineSwitch(\'street\');return false"')
body = body.replace(' <a class="button mode-link" href="classic/">经典 3D</a>','')
css = read("style.css") + "\n" + template[template.index("#offline-street{"):template.index("</style>")]
body = re.sub(r'<link rel="stylesheet" href="style\.css(?:\?[^"]*)?">',lambda _: '<style>'+css+'</style>',body,count=1) + street
tracks = {}
for i in range(4):
    for j in range(6):
        name = f"{i}{j}"
        tracks[name] = base64.b64encode((root / "music" / (name + ".mp3")).read_bytes()).decode("ascii")
game = read("game.js")
game = game.replace("requestAnimationFrame(animate);", "requestAnimationFrame(animate);if(window.offlineActiveMode!=='3d')return;", 1)
scripts = []
for src in runtime:
    name = src.split('?')[0]
    assert '/' not in name and not name.startswith('.'), name
    if name == 'music.js':
        scripts.append("window.GARDEN_AUDIO="+json.dumps(tracks)+";")
    scripts.append(game if name == 'game.js' else read(name))
for script in scripts:
    body += "<script>" + script.replace("</script>", r"<\/script>") + "</script>\n"
body += "<!-- " + read("THREE-LICENSE.txt") + " -->\n</body></html>\n"
target = root / 'offline' / '晴日小筑-4.2爪印花园-完全离线版.html'
target.write_text(body, encoding="utf-8")
print(target)
