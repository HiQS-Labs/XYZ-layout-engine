"""Measure local GH108 controls and text-absent baseline; see result document for setup."""
import os
import pathlib, glob, json, math, hashlib, collections
from png_helper import png, ids
root=pathlib.Path('temp/gh108-current'); bgroot=pathlib.Path(os.environ.get('GH108_BG_ROOT', '/tmp/gh108-background/temp/gh108-current'))
def path(pattern):
 a=glob.glob(str(pattern)); assert len(a)==1,a
 return pathlib.Path(a[0])
def lum(rgb):
 c=[v/255 for v in rgb]; c=[v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in c]
 return .2126*c[0]+.7152*c[1]+.0722*c[2]
def ratio(a,b):
 a,b=lum(a),lum(b); return (max(a,b)+.05)/(min(a,b)+.05)
def inside(x,y,b): return math.floor(b['x'])-2<=x<math.ceil(b['x']+b['width'])+2 and math.floor(b['y'])-2<=y<math.ceil(b['y']+b['height'])+2
for fixture in ('fixture','transfer'):
 for backend in ('satori','playwright'):
  prefix='' if fixture=='fixture' else 'transfer-'
  ps=[path(root/f'{prefix}{c}-{backend}-1/runs/*/render.png') for c in ('red','green')]
  bgp=path(bgroot/f'{fixture}-{backend}-bg/runs/*/render.png'); base=root/f'stage/baseline-{fixture}-{backend}.png'; cand=root/f'stage/candidate-{fixture}-{backend}.png'
  r,g,b,original,candidate=map(png,[*ps,bgp,base,cand])
  evs=[json.loads((root/f'{prefix}{c}-{backend}-1-evidence.json').read_text()) for c in ('red','green')]
  evs += [json.loads((bgroot/f'{fixture}-{backend}-bg-evidence.json').read_text()),json.loads((root/f'{fixture}-{backend}-1-evidence.json').read_text())]
  assert all(e['verified']['valid'] for e in evs)
  assert all(e['textBoxes']==evs[0]['textBoxes'] and e['bounds']==evs[0]['bounds'] for e in evs)
  boxes={i:evs[0]['textBoxes'][i]['box'] for i in ids}
  mask=[(x,y) for y in range(len(r)) for x in range(len(r[0])) if max(abs(r[y][x][k]-g[y][x][k]) for k in range(3))>=2]
  outside=[(x,y) for x,y in mask if not any(inside(x,y,v) for v in boxes.values())]
  maskset=set(mask); diff=[(x,y) for y in range(len(r)) for x in range(len(r[0])) if original[y][x]!=b[y][x] and (x,y) not in maskset]
  print('\n',fixture,backend,'hashes',*[hashlib.sha256(q.read_bytes()).hexdigest() for q in [*ps,bgp,base,cand]])
  print('mask',len(mask),'outside padded boxes',len(outside),'baseline/background differences outside mask',len(diff),'examples',diff[:8])
  assigned={i:[] for i in boxes}
  for x,y in mask:
   matches=[i for i,box in boxes.items() if inside(x,y,box)]
   assert matches, (x,y)
   # Closest unpadded box, then declaration order for deterministic ties.
   def distance(i):
    box=boxes[i]; return max(box['x']-x,0,x-(box['x']+box['width']-1))**2 + max(box['y']-y,0,y-(box['y']+box['height']-1))**2
   assigned[min(matches,key=distance)].append((x,y))
  assert sum(map(len,assigned.values())) == len(mask)
  assert all(max(abs(original[y][x][k]-b[y][x][k]) for k in range(3)) <= 1 and any(inside(x,y,v) for v in boxes.values()) for x,y in diff)
  for i,box in boxes.items():
   points=assigned[i]; assert points
   mins=[min((ratio(color,b[y][x]),x,y,b[y][x]) for x,y in points) for color in ((138,59,32),(47,93,39))]
   assert all(m[0] >= 4.5 for m in mins), (i, mins)
   counts=[]
   for image in (original,candidate):
    counter=collections.Counter()
    for x,y in points:
     ds=[sum((image[y][x][k]-c[k])**2 for k in range(3))**.5 for c in ((138,59,32),(47,93,39))]; counter[('rust','green')[ds.index(min(ds))] if min(ds)<=40 else 'edge_or_other']+=1
    counts.append(dict(counter))
   print(i,'size/weight', ('66px/700' if i=='header_headline' else '36px/400' if i=='header_subtitle' else '19px/700' if i.startswith('benefit_') else '23px/700'),'pixels',len(points),'rust/green minima',mins,'baseline/candidate counts',counts)
