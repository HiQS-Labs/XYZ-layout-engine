#!/usr/bin/env node
// Local custodian inventory, seeded split, and derivation checkpoint.
import { constants, readdirSync, lstatSync, openSync, fstatSync, readFileSync, closeSync, writeFileSync, renameSync, unlinkSync, existsSync, realpathSync } from 'node:fs';
import { resolve, join, relative, sep, dirname, basename } from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';

const LIMIT = 32 * 1024 * 1024;
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
function pngReadable(bytes) {
  const signature = Buffer.from('89504e470d0a1a0a', 'hex');
  if (!bytes.subarray(0, 8).equals(signature)) throw Error('invalid PNG signature');
  let pos = 8, header, ended = false, data = [], seenData = false, afterData = false;
  while (pos + 12 <= bytes.length) {
    const len = bytes.readUInt32BE(pos), end = pos + 12 + len;
    if (end > bytes.length) throw Error('truncated PNG chunk');
    const type = bytes.toString('ascii', pos + 4, pos + 8), chunk = bytes.subarray(pos + 8, pos + 8 + len);
    let crc = 0xffffffff;
    for (const byte of bytes.subarray(pos + 4, pos + 8 + len)) { crc ^= byte; for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1)); }
    if (((crc ^ 0xffffffff) >>> 0) !== bytes.readUInt32BE(pos + 8 + len)) throw Error('PNG CRC mismatch');
    if (!header && type !== 'IHDR') throw Error('missing PNG header');
    if (type === 'IHDR') {
      if (header || len !== 13) throw Error('invalid PNG header');
      const width = chunk.readUInt32BE(0), height = chunk.readUInt32BE(4), color = chunk[9];
      if (!width || !height || chunk[8] !== 8 || ![2, 6].includes(color) || chunk[10] || chunk[11] || chunk[12]) throw Error('unsupported PNG encoding');
      const stride = width * (color === 2 ? 3 : 4);
      if ((stride + 1) * height > LIMIT) throw Error('decoded PNG size limit');
      header = { stride, height };
    } else if (type === 'IDAT') { if (afterData) throw Error('noncontiguous PNG data'); seenData = true; data.push(chunk); }
    else if (type === 'IEND') { if (len || !seenData || end !== bytes.length) throw Error('invalid PNG end'); ended = true; break; }
    else { if (seenData) afterData = true; if (type[0] === type[0].toUpperCase() && type !== 'PLTE') throw Error('unsupported critical PNG chunk'); }
    pos = end;
  }
  if (!ended) throw Error('missing PNG end');
  const raw = inflateSync(Buffer.concat(data), { maxOutputLength: LIMIT });
  if (raw.length !== (header.stride + 1) * header.height) throw Error('invalid PNG data length');
  for (let row = 0; row < header.height; row++) if (raw[row * (header.stride + 1)] > 4) throw Error('invalid PNG filter');
}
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
        if (!rel.toLowerCase().endsWith('.png')) entries.push({ id, path: rel, sha256: hash, status: 'skipped', reason: 'unsupported format' });
        else { try { pngReadable(bytes); entries.push({ id, path: rel, sha256: hash, status: 'eligible' }); } catch (e) { entries.push({ id, path: rel, sha256: hash, status: 'unreadable', reason: e.message }); } }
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
// Custodian provides adjudicated groups and family labels; all eligible IDs must occur once.
export function split(manifest, groups, seed) {
  if (typeof seed !== 'string' || !seed) throw Error('seed required');
  const eligible = manifest.entries.filter(e => e.status === 'eligible');
  const byId = new Map(eligible.map(e => [e.id, e]));
  const seen = new Set(), hashes = new Map(), groupIds = new Set();
  for (const group of groups) {
    if (!group.id || !group.family || !Array.isArray(group.ids) || !group.ids.length || groupIds.has(group.id)) throw Error('invalid group');
    groupIds.add(group.id);
    for (const id of group.ids) {
      const entry = byId.get(id);
      if (!entry || seen.has(id)) throw Error('unknown or repeated eligible ID');
      seen.add(id);
      if (hashes.has(entry.sha256) && hashes.get(entry.sha256) !== group.id) throw Error('duplicate content crosses groups');
      hashes.set(entry.sha256, group.id);
    }
  }
  if (seen.size !== eligible.length) throw Error('eligible IDs not fully grouped');
  const families = new Map();
  for (const g of groups) { if (!families.has(g.family)) families.set(g.family, []); families.get(g.family).push(g); }
  const order = (a, b) => compare(digest(Buffer.from(JSON.stringify([seed, a.id]))), digest(Buffer.from(JSON.stringify([seed, b.id])))) || compare(a.id, b.id);
  const holdout = [], queues = [];
  for (const family of [...families.keys()].sort(compare)) {
    const rows = families.get(family).sort(order);
    if (rows.length < 3) throw Error('family needs two holdout groups and a derivation group');
    holdout.push(...rows.slice(0, 2)); queues.push(rows.slice(2));
  }
  const derivation = [];
  while (queues.some(q => q.length)) for (const q of queues) if (q.length) derivation.push(q.shift());
  return { version: 1, seed, holdout, derivation };
}
// Only anonymous derivation records belong in this file. Re-inventory on every operation.
export function checkpoint(root, config, existing) {
  const pins = inventory(root);
  const eligible = pins.entries.filter(e => e.status === 'eligible');
  const ids = new Set(eligible.map(e => e.id)), grouped = new Set();
  if (!config || Object.keys(config).some(k => k !== 'groups') || !Array.isArray(config.groups)) throw Error('groups required');
  const names = new Set();
  for (const g of config.groups) {
    if (!g || Object.keys(g).some(k => !['id', 'ids'].includes(k)) || !g.id || names.has(g.id) || !Array.isArray(g.ids) || !g.ids.length) throw Error('invalid derivation group');
    names.add(g.id);
    for (const id of g.ids) { if (!ids.has(id) || grouped.has(id)) throw Error('invalid derivation ID'); grouped.add(id); }
  }
  if (grouped.size !== ids.size) throw Error('derivation IDs not fully grouped');
  const owners = new Map();
  for (const g of config.groups) for (const id of g.ids) {
    const hash = eligible.find(e => e.id === id).sha256;
    if (owners.has(hash) && owners.get(hash) !== g.id) throw Error('duplicate content crosses groups');
    owners.set(hash, g.id);
  }
  const fingerprint = digest(Buffer.from(JSON.stringify({ pins, config })));
  if (existing !== undefined) {
    if (!existing || typeof existing !== 'object' || Array.isArray(existing) || Object.keys(existing).some(k => !['version', 'fingerprint', 'pins', 'config', 'batches'].includes(k))) throw Error('corrupt checkpoint');
    if (existing.fingerprint !== fingerprint) throw Error('inputs or configuration changed; reconcile before resume');
    if (existing.version !== 1 || JSON.stringify(existing.pins) !== JSON.stringify(pins) || JSON.stringify(existing.config) !== JSON.stringify(config) || !Array.isArray(existing.batches)) throw Error('corrupt checkpoint');
    const replay = { version: 1, fingerprint, pins, config, batches: [] };
    try {
      for (const b of existing.batches) {
        commitBatch(replay, b.index, b.observations, b.decisions);
        if (JSON.stringify(replay.batches.at(-1)) !== JSON.stringify(b)) throw Error('invalid batch');
      }
    } catch { throw Error('corrupt checkpoint'); }
    return existing;
  }
  return { version: 1, fingerprint, pins, config, batches: [] };
}
export function commitBatch(state, batchIndex, observations, decisions) {
  const expected = state.batches.length;
  if (batchIndex !== expected || batchIndex * 2 >= state.config.groups.length) throw Error('batch out of order or already complete');
  const groups = state.config.groups.slice(batchIndex * 2, batchIndex * 2 + 2);
  const ids = new Set(groups.flatMap(g => g.ids));
  if (!Array.isArray(observations) || !Array.isArray(decisions)) throw Error('observations and decisions required');
  const inspected = new Set(observations.map(o => o.id));
  if (observations.length !== ids.size || inspected.size !== ids.size || [...ids].some(id => !inspected.has(id)) || observations.some(o => !ids.has(o.id) || typeof o.observation !== 'string' || !o.observation.trim())) throw Error('each batch file requires an inspection observation');
  state.batches.push({ index: batchIndex, groups: groups.map(g => g.id), observations, decisions });
  return state;
}
function outside(root, output) {
  const actualRoot = realpathSync(root), actualOutput = join(realpathSync(dirname(output)), basename(output));
  if (actualOutput === actualRoot || actualOutput.startsWith(actualRoot + sep)) throw Error('output must be outside input root');
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const [command, ...args] = process.argv.slice(2);
    const read = f => JSON.parse(readFileSync(f, 'utf8'));
    if (command === 'inventory' && args.length === 2) {
      const root = resolve(args[0]), output = resolve(args[1]);
      outside(root, output);
      atomicWrite(output, inventory(root));
    } else if (command === 'split' && args.length === 4) {
      atomicWrite(args[3], split(read(args[0]), read(args[1]), args[2]));
    } else if (command === 'init' && args.length === 3) {
      const root = resolve(args[0]), output = resolve(args[2]);
      outside(root, output);
      if (existsSync(output)) throw Error('checkpoint already exists; resume with commit');
      atomicWrite(output, checkpoint(root, read(args[1])));
    } else if (command === 'status' && args.length === 3) {
      const state = checkpoint(resolve(args[0]), read(args[1]), read(args[2]));
      const entries = state.pins.entries.filter(e => e.status === 'eligible');
      const inspected = new Set(state.batches.flatMap(b => b.observations.map(o => o.id)));
      console.log(JSON.stringify({ eligibleUniqueFiles: new Set(entries.map(e => e.sha256)).size,
        inspectedUniqueFiles: new Set(entries.filter(e => inspected.has(e.id)).map(e => e.sha256)).size,
        eligibleGroups: state.config.groups.length, completedGroups: state.batches.reduce((n, b) => n + b.groups.length, 0) }, null, 2));
    } else if (command === 'commit' && args.length === 5) {
      const root = resolve(args[0]), file = resolve(args[2]);
      outside(root, file);
      const state = checkpoint(root, read(args[1]), read(file));
      if (!/^\d+$/.test(args[3]) || !Number.isSafeInteger(Number(args[3]))) throw Error('invalid batch index');
      const result = read(args[4]);
      atomicWrite(file, commitBatch(state, Number(args[3]), result.observations, result.decisions));
    } else throw Error('usage: inventory ROOT OUTPUT | split INVENTORY GROUPS SEED OUTPUT | init ROOT CONFIG CHECKPOINT | status ROOT CONFIG CHECKPOINT | commit ROOT CONFIG CHECKPOINT BATCH_INDEX RESULT');
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
