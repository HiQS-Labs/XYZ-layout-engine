import json, math, pathlib, glob, collections
# Reuse the PNG decoder without running the older diagnostic.
src = pathlib.Path(__file__).with_name('measure.py').read_text().split('# Classification uses')[0]
exec(src)
root=pathlib.Path('temp/gh108-current')
base=json.loads(pathlib.Path('examples/2026-10-13-nutrition-infographic/calibration/fixture.json').read_text())
for name,color in [('red','#ff0000'),('green','#00ff00')]:
 d=json.loads(json.dumps(base)); d['theme']['palette']['primaryOverride']=color
 (root/f'{name}.json').write_text(json.dumps(d,indent=2)+'\n')
print('Wrote control fixtures; render them before running with --measure')
if '--measure' not in __import__('sys').argv: raise SystemExit
for backend in ['satori','playwright']:
 ev=json.loads((root/f'red-{backend}-1-evidence.json').read_text())
 imgs={c:png(glob.glob(str(root/f'{c}-{backend}-1/runs/*/render.png'))[0]) for c in ['red','green']}
 print('\n',backend)
 for id in ids:
  b=ev['textBoxes'][id]['box']; coords=[(x,y) for y in range(max(0,math.floor(b['y'])-1),min(1000,math.ceil(b['y']+b['height'])+1)) for x in range(max(0,math.floor(b['x'])-1),min(1000,math.ceil(b['x']+b['width'])+1))]
  def red(p): return p[0]>220 and p[1]<80 and p[2]<80
  def green(p): return p[1]>220 and p[0]<80 and p[2]<80
  counts=[sum(fn(imgs[c][y][x]) for x,y in coords) for c,fn in [('red',red),('red',green),('green',green),('green',red)]]
  print(id, 'red positive/negative green positive/negative', *counts)
 # Control foreground at previously reported spill coordinates, independent of baseline/candidate differences.
 for x in range(648,657):
  r=imgs['red'][132][x]; g=imgs['green'][132][x]
  if red(r) or green(g): print('subtitle spill control', x, 132, r, g)
 # A deliberately conservative lower bound across every pixel, including text and artwork.
 def lum(p):
  v=[x/255 for x in p]; v=[x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in v]
  return .2126*v[0]+.7152*v[1]+.0722*v[2]
 fg=lum((47,93,39))
 for id in ids:
  b=ev['textBoxes'][id]['box']; vals=[]
  for y in range(max(0,math.floor(b['y'])),min(1000,math.ceil(b['y']+b['height']))):
   for x in range(max(0,math.floor(b['x'])),min(1000,math.ceil(b['x']+b['width']))):
    l=lum(imgs['red'][y][x]); vals.append((max(l,fg)+.05)/(min(l,fg)+.05))
  print(id,'conservative all-pixel contrast minimum',round(min(vals),3))
