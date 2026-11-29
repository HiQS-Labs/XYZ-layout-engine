import pathlib, hashlib, secrets, json, subprocess, struct, shutil
root=pathlib.Path.cwd(); out=pathlib.Path('/tmp/visual-evaluation-rooms'); private=pathlib.Path('/tmp/gh108-eval-private'); out.mkdir(exist_ok=False); private.mkdir(parents=True, exist_ok=True)
stage=root/'temp/gh108-current/stage'; ref=root/'PROJECT/2-WORKING/layout-engine-reference.png'
expected={'baseline-satori':'078a393d191a621fca5bfb94f92fa4bc71fd41742f0460d37ea05e22e5e98bfa','candidate-satori':'3a1c1b94587b4106490844bdf5aa0cc00b68fc2518f0eaf22b2231a5c8d7d361','baseline-playwright':'f29aba1a5b59e09c992ba157665de54622db927a5705dc39c1ebc2eaec9b3a55','candidate-playwright':'beb611be040c9c22023b6db51ded8619aa0a12395864a566fb16e94897e37fb0'}
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def clean(src,dst,width=None):
 tmp=private/'working.png'; shutil.copyfile(src,tmp)
 if width: subprocess.run(['sips','--resampleWidth',str(width),str(tmp)],stdout=subprocess.DEVNULL,check=True)
 b=tmp.read_bytes(); assert b[:8]==b'\x89PNG\r\n\x1a\n'; o=bytearray(b[:8]); i=8
 while i<len(b):
  n=struct.unpack('>I',b[i:i+4])[0]; typ=b[i+4:i+8]; chunk=b[i:i+12+n]; i+=12+n
  if typ in (b'IHDR',b'PLTE',b'IDAT',b'IEND',b'tRNS'): o.extend(chunk)
 assert i==len(b); dst.write_bytes(o)
for key,h in expected.items():
 side,backend=key.split('-'); assert sha(stage/f'{side}-fixture-{backend}.png')==h
mapping={}; receipt={'candidate_commit':'961fda37d963e0b5139a17f7fb085fc69382809d','baseline_commit':'b9a7ee187b9325f207346c62e7da963783931582','source_sha256':{**expected,'reference':sha(ref)},'method':'Random first order via secrets.randbelow; second order reverses it. PNG critical chunks retained; 400px width via macOS sips. SHA-256 of all room files below.','rooms':{}}
for backend in ('satori','playwright'):
 first=['baseline','candidate'];
 if secrets.randbelow(2): first.reverse()
 for index,order in enumerate((first,first[::-1]),1):
  room=out/f'{backend}-order-{index}'; room.mkdir(); mapping[room.name]={'A':order[0],'B':order[1]}
  for label,side in zip(('A','B'),order):
   src=stage/f'{side}-fixture-{backend}.png'
   clean(src,room/f'{label}-native.png'); clean(src,room/f'{label}-400.png',400)
  clean(ref,room/'reference-native.png'); clean(ref,room/'reference-400.png',400)
  (room/'BRIEF.txt').write_text('Independently compare A and B with the supplied reference. Criterion: which image better matches the reference in its use of color across the typography? Examine native and 400px images. Choose A, B, tie, or abstain, and cite concrete visible locations and evidence. Judge this room independently, without author context or consultation. Record a separate answer for each room.\n')
  receipt['rooms'][room.name]={p.name:sha(p) for p in sorted(room.iterdir())}
(private/'mapping.json').write_text(json.dumps(mapping,indent=2,sort_keys=True)+'\n'); (private/'receipt.json').write_text(json.dumps(receipt,indent=2,sort_keys=True)+'\n'); (private/'working.png').unlink()
print('Created',out); print('Private mapping and receipt:',private)
