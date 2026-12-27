"""Download public-domain PBR material sources from Poly Haven's official API.
Derived WebP maps embedded in materials.js are intentionally 512px for mobile.
The original CC0 source URLs and actual transformations are listed in MATERIALS.md.
"""
import base64, io, json, urllib.request, pathlib, hashlib
from PIL import Image,ImageEnhance,ImageOps
from concurrent.futures import ThreadPoolExecutor
root=pathlib.Path(__file__).resolve().parents[1]
assets={'brick':'brick_wall_13','plaster':'white_plaster_02','wood':'wooden_planks','roof':'roof_tiles','stone':'cobblestone_pavement'}
def fetch(url):
 req=urllib.request.Request(url,headers={'User-Agent':'SunlitGarden/3.2 (CC0 texture import)'})
 return urllib.request.urlopen(req,timeout=45).read()
def build(item):
 key,asset=item
 j=json.loads(fetch('https://api.polyhaven.com/files/'+asset))
 maps={}
 for prop,kind in [('Diffuse','color'),('nor_gl','normal'),('Rough','rough')]:
  f=j[prop]['1k']['jpg']; raw=fetch(f['url']);assert hashlib.md5(raw).hexdigest()==f['md5']
  img=Image.open(io.BytesIO(raw)).convert('RGB')
  img=img.resize((512,512),Image.Resampling.LANCZOS)
  if kind=='color':
   # Lightly posterize, preserving photo-scale grain for cohesive pixel-art direction.
   img=ImageEnhance.Color(img).enhance(.88)
   # Art direction: clean sunlit coastal palette, preserving fine departures from mean.
   pastel={'brick':((246,218,184),.45),'plaster':((249,237,209),.60),'wood':((222,190,143),.42),'roof':((226,132,90),.21),'stone':((222,216,193),.45)}
   col,strength=pastel[key]
   img=Image.blend(ImageEnhance.Brightness(img).enhance(1.14),Image.new('RGB',img.size,col),strength)
   img=ImageOps.posterize(img,6)
  out=io.BytesIO();img.save(out,'WEBP',quality=88 if kind=='color' else 78,method=6)
  maps[kind]='data:image/webp;base64,'+base64.b64encode(out.getvalue()).decode()
 return key,asset,maps
with ThreadPoolExecutor(max_workers=5) as ex: results=list(ex.map(build,assets.items()))
maps={k:m for k,a,m in results}
roof=Image.open(io.BytesIO(base64.b64decode(maps['roof']['color'].split(',')[1]))).convert('RGB')
slate=ImageOps.colorize(ImageOps.grayscale(roof),(46,82,91),(210,230,220))
buf=io.BytesIO();slate.save(buf,'WEBP',quality=86,method=6)
maps['slate']={'color':'data:image/webp;base64,'+base64.b64encode(buf.getvalue()).decode()}
(root/'materials.js').write_text('/* Poly Haven CC0 PBR, see MATERIALS.md */\nwindow.GARDEN_MATERIALS='+json.dumps(maps,separators=(',',':'))+';\n')
(root/'MATERIALS.md').write_text('# Public-domain material sources\n\nAll five source assets: Poly Haven, CC0 public domain (https://polyhaven.com/license). 1K JPEG Diffuse, OpenGL Normal and Roughness maps were downloaded and checksum verified; converted to embedded 512×512 WebP for offline/mobile use. Color maps lightly desaturated, color-graded to sunlit coastal pastel tones and posterized, normal and roughness maps preserved. No game or screenshot assets copied.\n\n'+'\n'.join(f'- {k}: https://polyhaven.com/a/{a}' for k,a,m in results)+'\n')
print('embedded map bytes', (root/'materials.js').stat().st_size)
