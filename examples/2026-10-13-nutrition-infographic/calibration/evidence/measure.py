from png_helper import *
# Classification uses each image independently, never the changed-pixel set.
colors = ((138,59,32), (47,93,39))
def classify(p):
 d=[sum((a-b)**2 for a,b in zip(p,c))**.5 for c in colors]
 return None if min(d)>40 else d.index(min(d))
assert classify(colors[0]) == 0 and classify(colors[1]) == 1
assert classify((255,255,255)) is None
for fixture in ['fixture','transfer']:
 for backend in ['satori','playwright']:
  ev=json.load(open(f'temp/gh108-current/{fixture}-{backend}-1-evidence.json'))
  boxes=[ev['textBoxes'][i]['box'] for i in ids]
  images=[png(f'temp/gh108-current/stage/{side}-{fixture}-{backend}.png') for side in ['baseline','candidate']]
  mask=set()
  for r in boxes:
   for y in range(max(0,math.floor(r['y'])),min(len(images[0]),math.ceil(r['y']+r['height']))):
    for x in range(max(0,math.floor(r['x'])),min(len(images[0][0]),math.ceil(r['x']+r['width']))): mask.add((x,y))
  print(fixture,backend)
  for side,img in zip(['baseline','candidate'],images):
   counts=collections.Counter(classify(img[y][x]) for x,y in mask)
   print(side,'rust',counts[0],'green',counts[1],'unclassified',counts[None], 'denominator',counts[0]+counts[1])
