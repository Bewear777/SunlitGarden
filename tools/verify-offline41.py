"""Audit generated self-contained runtime (including added feature modules)."""
from html.parser import HTMLParser
from pathlib import Path
import base64, json, re
root=Path(__file__).resolve().parents[1]
src=(root/'index.html').read_text(encoding='utf-8')
offline=(root/'offline'/'晴日小筑-4.3云上花房-完全离线版.html').read_text(encoding='utf-8')
class Audit(HTMLParser):
    def __init__(self): super().__init__();self.external=[];self.script_count=0;self.iframe_count=0
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='script':
            self.script_count+=1
            if a.get('src'):self.external.append(a['src'])
        if tag=='link' and a.get('rel')=='stylesheet':self.external.append(a.get('href'))
        if tag=='iframe':self.iframe_count+=1
a=Audit();a.feed(offline)
runtime=re.findall(r'<script\s+src="([^"]+)"[^>]*>\s*</script>',src)
assert not a.external,a.external
assert a.script_count >= len(runtime)+1,(a.script_count,len(runtime))
assert a.iframe_count>=1
assert '<title>晴日小筑 · 4.3' in offline
assert 'sunlit-garden-life-v35' in offline
for module in ['levels.js','atrium.js','farm41.js','pond41.js','shop41.js','pets.js','tutorial.js','decor-pack.js','render4.js','garden4.js']:
    if (root/module).exists():
        assert any(p.split('?')[0]==module for p in runtime),module
        assert (root/module).read_text(encoding='utf-8').replace('</script>',r'<\/script>') in offline,module
audio=re.search(r'window\.GARDEN_AUDIO=(\{[^;]+\});</script>',offline)
assert audio
tracks=json.loads(audio.group(1));assert len(tracks)==24
for k,b64 in tracks.items():
    assert base64.b64decode(b64)==(root/'music'/f'{k}.mp3').read_bytes(),k
print('PASS standalone HTML with',a.script_count,'inline scripts, 24 original embedded tracks, classic street iframe')
