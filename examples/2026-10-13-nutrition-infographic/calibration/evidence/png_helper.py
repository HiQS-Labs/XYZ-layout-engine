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
