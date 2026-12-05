import fs from 'fs';
import path from 'path';
import { inflateRawSync } from 'zlib';

for (const f of process.argv.slice(2)) {
  console.log('\n###', path.basename(f), '###\n');
  const buf = fs.readFileSync(f);
  const entries = new Map();
  let offset = 0;
  while (offset < buf.length - 4) {
    if (buf.readUInt32LE(offset) !== 0x04034b50) {
      offset++;
      continue;
    }
    const compMethod = buf.readUInt16LE(offset + 8);
    const compSize = buf.readUInt32LE(offset + 18);
    const nameLen = buf.readUInt16LE(offset + 26);
    const extraLen = buf.readUInt16LE(offset + 28);
    const nameStart = offset + 30;
    const name = buf.subarray(nameStart, nameStart + nameLen).toString('utf8');
    const dataStart = nameStart + nameLen + extraLen;
    const data = buf.subarray(dataStart, dataStart + compSize);
    if (compMethod === 0) entries.set(name, data);
    else if (compMethod === 8) entries.set(name, inflateRawSync(data));
    offset = dataStart + compSize;
  }
  const xml = entries.get('word/document.xml')?.toString('utf8') ?? '';
  const paras = xml
    .split(/<\/w:p>/)
    .map((c) =>
      c
        .replace(/<[^>]+>/g, '')
        .replace(/&amp;/g, '&')
        .trim(),
    )
    .filter(Boolean);
  console.log(paras.join('\n---\n'));
}