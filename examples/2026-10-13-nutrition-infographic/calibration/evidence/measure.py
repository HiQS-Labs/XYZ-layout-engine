import zlib,struct,json,math,collections,glob,os
ids=['header_headline','header_subtitle','callout_1_title','callout_2_title',*[f'item_{i}_title' for i in range(1,5)],*[f'benefit_{i}' for i in range(1,5)],'footer_text']
def png(path):
 d=open(path,'rb').read(); p=8; data=b''
 while p<len(d):
  n=struct.unpack('>I',d[p:p+4])[0]; t=d[p+4:p+8]; v=d[p+8:p+8+n]; p+=12+n
  if t==b'IHDR': w,h,depth,typ,*_=struct.unpack('>IIBBBBB',v)
  if t==b'IDAT': data+=v
  if t==b'IEND': break
 assert depth==8 and typ in (2,6),(depth,typ)
 c={2:3,6:4}[typ]; raw=zlib.decompress(data); stride=w*c; rows=[]; prev=[0]*stride
 for y in range(h):
  a=list(raw[y*(stride+1)+1:(y+1)*(stride+1)]); filt=raw[y*(stride+1)]; row=[]
  for i,v in enumerate(a):
   x=row[i-c] if i>=c else 0; u=prev[i]; ul=prev[i-c] if i>=c else 0
   if filt==1: v+=x
   if filt==2: v+=u
   if filt==3: v+=(x+u)//2
   if filt==4:
    q=x+u-ul; ds=[abs(q-x),abs(q-u),abs(q-ul)]; v+=[x,u,ul][ds.index(min(ds))]
   row.append(v%256)
  rows.append([tuple(row[i:i+3]) for i in range(0,stride,c)]); prev=row
 return rows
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
