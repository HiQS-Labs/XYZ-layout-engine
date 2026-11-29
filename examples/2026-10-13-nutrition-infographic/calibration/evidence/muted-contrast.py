"""Measure muted glyph positions against an otherwise identical text-absent render."""
import os
import glob, hashlib, json, math
from pathlib import Path
from png_helper import png
root=Path('temp/gh108-current'); bgroot=Path(os.environ.get('GH108_BG_ROOT', '/tmp/gh108-background/temp/gh108-current'))
ids=['callout_1_text','callout_2_text',*[f'item_{i}_caption' for i in range(1,5)],'footer_tagline']
def lum(rgb):
 c=[v/255 for v in rgb]; c=[v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in c]
 return .2126*c[0]+.7152*c[1]+.0722*c[2]
def ratio(a,b):
 a,b=lum(a),lum(b); return (max(a,b)+.05)/(min(a,b)+.05)
def inside(x,y,b): return math.floor(b['x'])-2<=x<math.ceil(b['x']+b['width'])+2 and math.floor(b['y'])-2<=y<math.ceil(b['y']+b['height'])+2
for fixture in ('fixture','transfer'):
 for backend in ('satori','playwright'):
  paths=glob.glob(str(bgroot/f'{fixture}-{backend}-muted/runs/*/render.png')); assert len(paths)==1
  bp=Path(paths[0]); op=root/f'stage/baseline-{fixture}-{backend}.png'; b,o=png(bp),png(op)
  ev=json.loads((root/f'{fixture}-{backend}-1-evidence.json').read_text()); bg=json.loads((bgroot/f'{fixture}-{backend}-muted-evidence.json').read_text())
  assert bg['verified']['valid'] and ev['textBoxes']==bg['textBoxes'] and ev['bounds']==bg['bounds']
  boxes={i:ev['textBoxes'][i]['box'] for i in ids}; groups={i:[] for i in ids}; outside=[]
  for y in range(len(b)):
   for x in range(len(b[0])):
    delta=max(abs(a-c) for a,c in zip(b[y][x],o[y][x]))
    if not delta: continue
    matches=[i for i in ids if inside(x,y,boxes[i])]
    if not matches: outside.append((x,y,delta)); continue
    assert len(matches)==1,(x,y,matches)
    groups[matches[0]].append((x,y))
  assert all(d<=1 for x,y,d in outside),outside[:10]
  color=tuple(bytes.fromhex(json.loads((root/f'{fixture}.json').read_text())['theme']['palette']['muted'][1:]))
  print(fixture,backend,'sha256',hashlib.sha256(op.read_bytes()).hexdigest(),hashlib.sha256(bp.read_bytes()).hexdigest(),'outside one-level',len(outside))
  for i,points in groups.items():
   assert points
   minimum=min((ratio(color,b[y][x]),x,y,b[y][x]) for x,y in points)
   assert minimum[0]>=4.5,(i,minimum)
   print(i,'size 19px weight 400','pixels',len(points),'minimum',minimum)
