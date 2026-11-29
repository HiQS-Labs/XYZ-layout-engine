import io, pathlib, subprocess, sys, tarfile
root = pathlib.Path(sys.argv[1])
commit = 'b9a7ee187b9325f207346c62e7da963783931582'
archive = subprocess.check_output(['git', 'archive', commit])
bad = []
count = 0
with tarfile.open(fileobj=io.BytesIO(archive)) as tar:
 for entry in tar:
  path = root / entry.name
  if entry.isfile():
   count += 1
   if not path.is_file() or path.is_symlink() or path.read_bytes() != tar.extractfile(entry).read(): bad.append(entry.name)
  elif entry.issym() and (not path.is_symlink() or path.readlink().as_posix() != entry.linkname): bad.append(entry.name)
print(f'{count} tracked files checked; {len(bad)} mismatches')
for path in bad: print(path)
sys.exit(bool(bad))
