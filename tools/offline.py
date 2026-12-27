"""Generate a standalone copy of the seasonal 3D game, including music and street view."""
from pathlib import Path
import base64
import json

root = Path(__file__).resolve().parents[1]
read = lambda name: (root / name).read_text(encoding="utf-8")
template = read("offline/晴日小筑-3.0四季田园-完全离线版.html")
page = read("index.html")
# Preserve all new dialogs (plot manager and art editor included).
street = template[template.index('<iframe id="offline-street"'):template.index('<script>console.warn(')]
street = street.replace("window.offlineActiveMode='street';",
    "window.offlineActiveMode='street';window.dispatchEvent(new Event('garden-mode'));")
street = street.replace("f.hidden=true;", "f.hidden=true;window.dispatchEvent(new Event('garden-mode'));")
body = page[:page.index('<script src="three.min.js">')]
body = body.replace('href="street/"', 'href="#street" onclick="document.getElementById(\'life-dialog\').close();offlineSwitch(\'street\');return false"')
body = body.replace(' <a class="button mode-link" href="classic/">经典 3D</a>','')
css = read("style.css") + "\n" + template[template.index("#offline-street{"):template.index("</style>")]
body = body.replace('<link rel="stylesheet" href="style.css?v=402">','<style>' + css + '</style>') + street
tracks = {}
for i in range(4):
    for j in range(6):
        name = f"{i}{j}"
        tracks[name] = base64.b64encode((root / "music" / (name + ".mp3")).read_bytes()).decode("ascii")
game = read("game.js").replace("requestAnimationFrame(animate);environment.animate(t);if(soft)", 
                             "requestAnimationFrame(animate);if(window.offlineActiveMode!=='3d')return;environment.animate(t);if(soft)")
scripts = [read("three.min.js"), read("fine-model.js"), read("materials.js"), read("builder.js"), read("decor-pack.js"), read("templates.js"), read("environment.js"), "window.GARDEN_AUDIO="+json.dumps(tracks)+";",
           read("music.js"), read("art-editor.js"), read("pets.js"), read("relocate.js"), read("render4.js"), read("garden4.js"), game]
for script in scripts:
    body += "<script>" + script.replace("</script>", r"<\/script>") + "</script>\n"
body += "<!-- " + read("THREE-LICENSE.txt") + " -->\n</body></html>\n"
target = root / 'offline' / '晴日小筑-4.0山水画境-完全离线版.html'
target.write_text(body, encoding="utf-8")
print(target)
