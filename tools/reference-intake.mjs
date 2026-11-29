#!/usr/bin/env node
// Local inventory foundation. This does not establish PNG readability or a blind split.
import { constants, readdirSync, lstatSync, openSync, fstatSync, readFileSync, closeSync, writeFileSync, renameSync, unlinkSync } from 'node:fs';
import { resolve, join, relative, sep } from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const LIMIT = 32 * 1024 * 1024;
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;
export function inventory(root) {
  root = resolve(root);
  if (!lstatSync(root).isDirectory() || lstatSync(root).isSymbolicLink()) throw Error('root must be a real directory');
  const entries = [];
  function walk(dir) {
    for (const name of readdirSync(dir).sort(compare)) {
      const file = join(dir, name), rel = relative(root, file).split(sep).join('/');
      const id = digest(Buffer.from(rel));
      let stat;
      try { stat = lstatSync(file); } catch { entries.push({ id, path: rel, status: 'unreadable', reason: 'stat failed' }); continue; }
      if (stat.isDirectory()) { walk(file); continue; }
      if (!stat.isFile()) { entries.push({ id, path: rel, status: 'skipped', reason: 'not a regular file' }); continue; }
      if (stat.size > LIMIT) { entries.push({ id, path: rel, status: 'skipped', reason: 'size limit' }); continue; }
      let fd;
      try {
        fd = openSync(file, constants.O_RDONLY | (constants.O_NOFOLLOW || 0));
        const current = fstatSync(fd);
        if (!current.isFile() || current.dev !== stat.dev || current.ino !== stat.ino || current.size !== stat.size) throw Error('changed during open');
        const bytes = Buffer.alloc(current.size); let offset = 0;
        while (offset < bytes.length) { const n = readSyncBound(fd, bytes, offset); if (!n) throw Error('short read'); offset += n; }
        const hash = digest(bytes);
        entries.push({ id, path: rel, sha256: hash, status: 'skipped', reason: rel.toLowerCase().endsWith('.png') ? 'PNG decoding not implemented' : 'unsupported format' });
      } catch { entries.push({ id, path: rel, status: 'unreadable', reason: 'read failed or changed' }); }
      finally { if (fd !== undefined) closeSync(fd); }
    }
  }
  walk(root);
  return { version: 1, entries };
}
import { readSync } from 'node:fs';
function readSyncBound(fd, bytes, offset) { return readSync(fd, bytes, offset, bytes.length - offset, offset); }
export function atomicWrite(file, value) {
  const temporary = `${file}.${randomUUID()}.tmp`;
  try { writeFileSync(temporary, JSON.stringify(value, null, 2) + '\n', { flag: 'wx', mode: 0o600 }); renameSync(temporary, file); }
  finally { try { unlinkSync(temporary); } catch (e) { if (e.code !== 'ENOENT') throw e; } }
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    if (process.argv.length !== 5 || process.argv[2] !== 'inventory') throw Error('usage: node tools/reference-intake.mjs inventory INPUT_ROOT OUTPUT_JSON');
    const root = resolve(process.argv[3]), output = resolve(process.argv[4]);
    if (output === root || output.startsWith(root + sep)) throw Error('output must be outside input root');
    atomicWrite(output, inventory(root));
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
