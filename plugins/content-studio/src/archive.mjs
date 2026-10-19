import { inflateRawSync } from 'node:zlib';

const LOCAL = 0x04034b50;
const CENTRAL = 0x02014b50;
const EOCD = 0x06054b50;
const DESCRIPTOR = 0x08074b50;
const MAX32 = 0xffffffff;
const decoder = new TextDecoder('utf-8', { fatal: true });
const CRC_TABLE = new Uint32Array(256);
for (let index = 0; index < 256; index++) {
  let value = index;
  for (let bit = 0; bit < 8; bit++) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  CRC_TABLE[index] = value >>> 0;
}

class ArchiveError extends Error {
  constructor(reason, code = 'archive-invalid') {
    super(reason);
    this.name = 'StudioError';
    this.code = `oldaai/${code}`;
    this.publicMessage = `备份 ZIP 无效：${reason}`;
  }
}

function fail(reason, code) { throw new ArchiveError(reason, code); }

function crc32(bytes) {
  let crc = MAX32;
  for (const byte of bytes) crc = CRC_TABLE[(crc ^ byte) & 255] ^ (crc >>> 8);
  return (crc ^ MAX32) >>> 0;
}

function view(bytes) {
  if (!(bytes instanceof Uint8Array)) fail('archive bytes must be a Uint8Array');
  return Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
}

function canonicalPath(name, allowDirectory = false) {
  if (typeof name !== 'string' || !name || /[\\:\u0000-\u001f\u007f]/.test(name) || name.startsWith('/')) fail('unsafe archive path');
  const canonical = name.normalize('NFC');
  const directory = canonical.endsWith('/');
  if (directory && !allowDirectory) fail('directory path is not a file');
  const parts = (directory ? canonical.slice(0, -1) : canonical).split('/');
  if (parts.some(part => !part || part === '.' || part === '..')) fail('unsafe archive path');
  // Windows treats trailing dots/spaces as aliases and has device paths even in subdirectories.
  if (parts.some(part => /[. ]$/.test(part) || /^(?:CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i.test(part))) fail('unsafe archive path alias');
  return canonical;
}

function takeName(seen, name) {
  const key = name.replace(/\/$/, '').toLowerCase();
  if (seen.has(key)) fail('duplicate archive path');
  seen.add(key);
}

function decodeName(bytes) {
  try { return decoder.decode(bytes); }
  catch { fail('invalid UTF-8 archive path'); }
}

function checkedEnd(start, length, limit) {
  const end = start + length;
  if (!Number.isSafeInteger(start) || start < 0 || !Number.isSafeInteger(end) || end > limit) fail('invalid or truncated archive record');
  return end;
}

function inspectExtra(bytes, start, length, limit) {
  const end = checkedEnd(start, length, limit);
  let cursor = start;
  while (cursor < end) {
    checkedEnd(cursor, 4, end);
    const id = bytes.readUInt16LE(cursor);
    const size = bytes.readUInt16LE(cursor + 2);
    if (id === 1) fail('ZIP64 archives are unsupported');
    cursor = checkedEnd(cursor + 4, size, end);
  }
}

/** Create an ordinary UTF-8 ZIP32 archive with stored file entries. No files are written to disk. */
export function createArchive(entries) {
  if (!Array.isArray(entries) || entries.length >= 0xffff) fail('archive entry limit exceeded', 'archive-limit');
  const seen = new Set();
  const localParts = [];
  const centralParts = [];
  let offset = 0;
  let centralSize = 0;
  for (const entry of entries) {
    const name = canonicalPath(entry?.name);
    takeName(seen, name);
    const filename = Buffer.from(name, 'utf8');
    const bytes = view(entry.bytes);
    if (filename.length > 0xffff || bytes.length >= MAX32) fail('ZIP32 size limit exceeded', 'archive-limit');
    const crc = crc32(bytes);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(LOCAL, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(0x0021, 12); // 1980-01-01; stable output independent of machine timezone.
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(bytes.length, 18);
    local.writeUInt32LE(bytes.length, 22);
    local.writeUInt16LE(filename.length, 26);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(CENTRAL, 0);
    central.writeUInt16LE(0x0314, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(0x0021, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(bytes.length, 20);
    central.writeUInt32LE(bytes.length, 24);
    central.writeUInt16LE(filename.length, 28);
    central.writeUInt32LE((0o100600 * 0x10000) >>> 0, 38);
    central.writeUInt32LE(offset, 42);
    localParts.push(local, filename, bytes);
    centralParts.push(central, filename);
    offset += local.length + filename.length + bytes.length;
    centralSize += central.length + filename.length;
    if (offset + centralSize + 22 >= MAX32) fail('ZIP32 size limit exceeded', 'archive-limit');
  }
  const end = Buffer.alloc(22);
  end.writeUInt32LE(EOCD, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(centralSize, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...localParts, ...centralParts, end], offset + centralSize + end.length);
}

function findEnd(bytes) {
  if (bytes.length < 22) fail('invalid or truncated archive end');
  const first = Math.max(0, bytes.length - 22 - 0xffff);
  for (let offset = bytes.length - 22; offset >= first; offset--) {
    if (bytes.readUInt32LE(offset) === EOCD && offset + 22 + bytes.readUInt16LE(offset + 20) === bytes.length) return offset;
  }
  fail('invalid or truncated archive end');
}

function readLocal(bytes, record, centralOffset) {
  const offset = record.offset;
  checkedEnd(offset, 30, centralOffset);
  if (bytes.readUInt32LE(offset) !== LOCAL) fail('invalid local archive record');
  const flags = bytes.readUInt16LE(offset + 6);
  const method = bytes.readUInt16LE(offset + 8);
  const crc = bytes.readUInt32LE(offset + 14);
  const compressedSize = bytes.readUInt32LE(offset + 18);
  const size = bytes.readUInt32LE(offset + 22);
  const nameLength = bytes.readUInt16LE(offset + 26);
  const extraLength = bytes.readUInt16LE(offset + 28);
  const nameEnd = checkedEnd(offset + 30, nameLength, centralOffset);
  const dataStart = checkedEnd(nameEnd, extraLength, centralOffset);
  inspectExtra(bytes, nameEnd, extraLength, centralOffset);
  if (flags !== record.flags || method !== record.method || !bytes.subarray(offset + 30, nameEnd).equals(record.nameBytes)) fail('local and central metadata mismatch');
  const descriptor = Boolean(flags & 8);
  if ((!descriptor && (crc !== record.crc || compressedSize !== record.compressedSize || size !== record.size))
    || (descriptor && ((crc !== 0 && crc !== record.crc) || (compressedSize !== 0 && compressedSize !== record.compressedSize) || (size !== 0 && size !== record.size)))) fail('local and central sizes mismatch');
  const dataEnd = checkedEnd(dataStart, record.compressedSize, centralOffset);
  let end = dataEnd;
  if (descriptor) {
    checkedEnd(end, 12, centralOffset);
    if (bytes.readUInt32LE(end) === DESCRIPTOR) end += 4;
    checkedEnd(end, 12, centralOffset);
    if (bytes.readUInt32LE(end) !== record.crc || bytes.readUInt32LE(end + 4) !== record.compressedSize || bytes.readUInt32LE(end + 8) !== record.size) fail('data descriptor metadata mismatch');
    end += 12;
  }
  return { dataStart, dataEnd, start: offset, end };
}

/** Read bounded stored/deflate ZIP32 entries into memory; never extracts filesystem paths. */
export function readArchive(input, { maxEntries = 10000, maxTotalBytes = 512 * 1024 * 1024 } = {}) {
  if (!Number.isSafeInteger(maxEntries) || maxEntries < 0 || !Number.isSafeInteger(maxTotalBytes) || maxTotalBytes < 0) fail('invalid archive limit', 'archive-limit');
  const bytes = view(input);
  const eocd = findEnd(bytes);
  const disk = bytes.readUInt16LE(eocd + 4);
  const centralDisk = bytes.readUInt16LE(eocd + 6);
  const diskEntries = bytes.readUInt16LE(eocd + 8);
  const count = bytes.readUInt16LE(eocd + 10);
  const centralSize = bytes.readUInt32LE(eocd + 12);
  const centralOffset = bytes.readUInt32LE(eocd + 16);
  if (disk !== 0 || centralDisk !== 0 || diskEntries !== count) fail('multi-disk archive is unsupported');
  if (count === 0xffff || centralSize === MAX32 || centralOffset === MAX32) fail('ZIP64 archives are unsupported');
  if (count > maxEntries) fail('archive entry limit exceeded', 'archive-limit');
  if (centralOffset + centralSize !== eocd) fail('invalid archive central directory size');
  const records = [];
  const seen = new Set();
  let totalSize = 0;
  let cursor = centralOffset;
  for (let index = 0; index < count; index++) {
    checkedEnd(cursor, 46, eocd);
    if (bytes.readUInt32LE(cursor) !== CENTRAL) fail('invalid central archive record');
    const flags = bytes.readUInt16LE(cursor + 8);
    const method = bytes.readUInt16LE(cursor + 10);
    const crc = bytes.readUInt32LE(cursor + 16);
    const compressedSize = bytes.readUInt32LE(cursor + 20);
    const size = bytes.readUInt32LE(cursor + 24);
    const nameLength = bytes.readUInt16LE(cursor + 28);
    const extraLength = bytes.readUInt16LE(cursor + 30);
    const commentLength = bytes.readUInt16LE(cursor + 32);
    const fileDisk = bytes.readUInt16LE(cursor + 34);
    const attributes = bytes.readUInt32LE(cursor + 38);
    const offset = bytes.readUInt32LE(cursor + 42);
    if (flags & ~0x080e) fail('encrypted or unsupported archive flags');
    if (method !== 0 && method !== 8) fail('unsupported archive compression');
    if (fileDisk !== 0) fail('multi-disk archive is unsupported');
    if (compressedSize === MAX32 || size === MAX32 || offset === MAX32) fail('ZIP64 archives are unsupported');
    const mode = (attributes >>> 16) & 0xf000;
    if (mode === 0xa000) fail('symbolic link archive entry is forbidden');
    if (mode !== 0 && mode !== 0x8000 && mode !== 0x4000) fail('special archive entry is forbidden');
    const nameEnd = checkedEnd(cursor + 46, nameLength, eocd);
    const nameBytes = bytes.subarray(cursor + 46, nameEnd);
    const name = canonicalPath(decodeName(nameBytes), true);
    takeName(seen, name);
    const directory = name.endsWith('/') || mode === 0x4000 || Boolean(attributes & 0x10);
    if (directory && size !== 0) fail('directory archive entry has file content');
    const extraEnd = checkedEnd(nameEnd, extraLength, eocd);
    inspectExtra(bytes, nameEnd, extraLength, eocd);
    cursor = checkedEnd(extraEnd, commentLength, eocd);
    totalSize += size;
    if (totalSize > maxTotalBytes) fail('inflated archive byte limit exceeded', 'archive-limit');
    if (method === 0 && size !== compressedSize) fail('stored archive sizes mismatch');
    records.push({ name, nameBytes, directory, flags, method, crc, compressedSize, size, offset });
  }
  if (cursor !== eocd) fail('invalid archive central directory count');
  const intervals = [];
  for (const record of records) {
    record.local = readLocal(bytes, record, centralOffset);
    intervals.push(record.local);
  }
  intervals.sort((a, b) => a.start - b.start);
  let previousEnd = 0;
  for (const interval of intervals) {
    if (interval.start < previousEnd) fail('overlapping archive records');
    previousEnd = interval.end;
  }
  const output = new Map();
  for (const record of records) {
    const compressed = bytes.subarray(record.local.dataStart, record.local.dataEnd);
    let data;
    if (record.method === 0) data = Buffer.from(compressed);
    else {
      try {
        const inflated = inflateRawSync(compressed, { maxOutputLength: Math.max(1, record.size), info: true });
        if (inflated.engine.bytesWritten !== compressed.length) fail('trailing compressed archive data');
        data = inflated.buffer;
      } catch (error) {
        if (error instanceof ArchiveError) throw error;
        fail('inflate size limit or compressed data invalid', 'archive-limit');
      }
    }
    if (data.length !== record.size) fail('inflated archive size mismatch');
    if (crc32(data) !== record.crc) fail('archive CRC mismatch');
    if (!record.directory) output.set(record.name, data);
  }
  return output;
}
