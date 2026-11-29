"""Local GH108 control-pair diagnostic. Run from repository root."""
import pathlib, json, math, glob, collections, hashlib
from png_helper import png, ids
root=pathlib.Path('temp/gh108-current')
for backend in ('satori','playwright'):
 paths=[glob.glob(str(root/f'{c}-{backend}-1/runs/*/render.png')) for c in ('red','green')]
 assert all(len(x)==1 for x in paths), paths
 r,g=(png(x[0]) for x in paths)
 ev=[json.loads((root/f'{c}-{backend}-1-evidence.json').read_text()) for c in ('red','green')]
 assert all(e['verified']['valid'] for e in ev)
 assert ev[0]['textBoxes']==ev[1]['textBoxes']
 boxes={i:ev[0]['textBoxes'][i]['box'] for i in ids}
 def inside(x,y,b,pad=0):
  return math.floor(b['x'])-pad<=x<math.ceil(b['x']+b['width'])+pad and math.floor(b['y'])-pad<=y<math.ceil(b['y']+b['height'])+pad
 # Differences of at least two levels avoid a one-level quantization discrepancy.
 mask=[]; bad=[]; outside=[]
 for y in range(len(r)):
  for x in range(len(r[0])):
   a,b=r[y][x],g[y][x]; dr=a[0]-b[0]; dg=b[1]-a[1]; db=abs(a[2]-b[2])
   if max(abs(a[k]-b[k]) for k in range(3))<2: continue
   if dr<0 or dg<0 or abs(dr-dg)>2 or db>1: bad.append((x,y,a,b))
   mask.append((x,y))
   if not any(inside(x,y,v,2) for v in boxes.values()): outside.append((x,y))
 print('\n',backend, 'control sha256',*[hashlib.sha256(pathlib.Path(x[0]).read_bytes()).hexdigest() for x in paths])
 print('mask',len(mask),'nonuniform channel differential',len(bad),'outside padded boxes',len(outside),'examples',bad[:3],outside[:3])
 assigned={i:[] for i in boxes}
 for x,y in mask:
  matches=[i for i,b in boxes.items() if inside(x,y,b,2)]
  assert matches, (x,y)
  def distance(i):
   b=boxes[i]; return max(b['x']-x,0,x-(b['x']+b['width']-1))**2 + max(b['y']-y,0,y-(b['y']+b['height']-1))**2
  assigned[min(matches,key=distance)].append((x,y))
 assert sum(map(len,assigned.values()))==len(mask)
 for i,b in boxes.items():
  points=assigned[i]
  assert points, i
  spill=[(x,y) for x,y in points if not inside(x,y,b)]
  print(i,'support',len(points),'outside box',len(spill),'extent', (min(x for x,y in points),min(y for x,y in points),max(x for x,y in points),max(y for x,y in points)))
 for side in ('baseline','candidate'):
  path=root/f'stage/{side}-fixture-{backend}.png'; img=png(path)
  colors=((138,59,32),(47,93,39)); counts=collections.Counter()
  for x,y in mask:
   d=[sum((img[y][x][k]-c[k])**2 for k in range(3))**.5 for c in colors]
   counts[('rust','green')[d.index(min(d))] if min(d)<=40 else 'edge_or_other']+=1
  print(side,'sha256',hashlib.sha256(path.read_bytes()).hexdigest(),dict(counts))
