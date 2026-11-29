"""Draft classified-core diagnostic; see GH-108 receipt for setup and limitations."""
import os
from png_helper import png, ids
from pathlib import Path
import collections, hashlib, json, math
root=Path('temp/gh108-current')
bgroot=Path(os.environ.get('GH108_BG_ROOT', '/tmp/gh108-background/temp/gh108-current'))
colors=((138,59,32),(47,93,39))
def classify(p, palette=colors):
 d=[sum((a-b)**2 for a,b in zip(p,c)) for c in palette]
 return d.index(min(d)) if min(d)<=40**2 else None
def one(pattern):
 p=list(root.glob(pattern)); assert len(p)==1,(pattern,p); return p[0]
def inside(x,y,b):
 return math.floor(b['x'])-2<=x<math.ceil(b['x']+b['width'])+2 and math.floor(b['y'])-2<=y<math.ceil(b['y']+b['height'])+2
for fixture in ('fixture','transfer'):
 for backend in ('satori','playwright'):
  prefix='' if fixture=='fixture' else 'transfer-'
  bg=list(bgroot.glob(f'{fixture}-{backend}-bg/runs/*/render.png')); assert len(bg)==1
  paths=[one(f'{prefix}{c}-{backend}-1/runs/*/render.png') for c in ('red','green')]+[bg[0]]+[root/f'stage/{side}-{fixture}-{backend}.png' for side in ('baseline','candidate')]
  red,green,background,old,new=map(png,paths)
  ev=json.loads((root/f'{fixture}-{backend}-1-evidence.json').read_text())
  evs=[json.loads((root/f'{prefix}{c}-{backend}-1-evidence.json').read_text()) for c in ('red','green')] + [json.loads((bgroot/f'{fixture}-{backend}-bg-evidence.json').read_text()), ev]
  assert all(v['verified']['valid'] for v in evs)
  assert all(v['textBoxes']==evs[0]['textBoxes'] and v['bounds']==evs[0]['bounds'] for v in evs)
  boxes={i:ev['textBoxes'][i]['box'] for i in ids}; assigned={i:[] for i in ids}
  for y in range(len(old)):
   for x in range(len(old[0])):
    if max(abs(red[y][x][k]-green[y][x][k]) for k in range(3))<2: continue
    matches=[i for i in ids if inside(x,y,boxes[i])]; assert matches,(x,y)
    def distance(i):
     b=boxes[i]; return max(b['x']-x,0,x-(b['x']+b['width']-1))**2+max(b['y']-y,0,y-(b['y']+b['height']-1))**2
    assigned[min(matches,key=distance)].append((x,y))
  maskset={point for points in assigned.values() for point in points}
  assert all(max(abs(old[y][x][k]-new[y][x][k]) for k in range(3)) <= 1 and any(inside(x,y,b) for b in boxes.values()) for y in range(len(old)) for x in range(len(old[0])) if (x,y) not in maskset and old[y][x]!=new[y][x])
  print(fixture,backend,'sha256',*[hashlib.sha256(p.read_bytes()).hexdigest() for p in paths])
  for role,points in assigned.items():
   assert len(points)>=10,(role,len(points))
   # Saturated rendered controls must each supply a core and reject the opposite color.
   controls=[collections.Counter(classify(img[y][x],((255,0,0),(0,255,0))) for x,y in points) for img in (red,green)]
   assert controls[0][0]>=10 and controls[1][1]>=10 and controls[0][1]==0 and controls[1][0]==0,(role,controls)
   # The text-absent image must not itself contain classified target-color pixels.
   bgcounts=collections.Counter(classify(background[y][x]) for x,y in points)
   assert bgcounts[0]==0 and bgcounts[1]==0,(role,bgcounts)
   counts=[collections.Counter(classify(img[y][x]) for x,y in points) for img in (old,new)]
   for c in counts: assert c[0]+c[1]>=.90*min(controls[0][0],controls[1][1]),(role,c,controls)
   shares=[c[1]/(c[0]+c[1]) for c in counts]
   assert shares[0]<.95 and shares[1]>=.95 and shares[1]-shares[0]>=.80,(role,shares)
   def passes(baseline, candidate): return candidate >= .95 and candidate - baseline >= .80
   assert not passes(shares[0], shares[0]) and passes(*shares)
   print(role,'mask',len(points),'control red/green core',controls[0][0],controls[1][1],'background target',bgcounts[0]+bgcounts[1], 'baseline rust/green/excluded',counts[0][0],counts[0][1],counts[0][None], 'candidate rust/green/excluded',counts[1][0],counts[1][1],counts[1][None], 'shares',*[f'{s:.6f}' for s in shares])
