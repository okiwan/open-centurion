/**
 * Unpacker for LZEXE v0.90-compressed MS-DOS executables (`LZ09` signature).
 *
 * Verified directly against `original/CENTURIO.EXE` stub (`0x7C70..0x7E9D`).
 * Writes the unpacked MZ executable to `assets/_unpacked/CENTURIO.EXE` without
 * touching `original/`.
 *
 * Usage:
 *   node tools/unlzexe.mjs [inputExe] [outputExe]
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function unpackLzexe09(exeBytes) {
  const view = new DataView(exeBytes.buffer, exeBytes.byteOffset, exeBytes.byteLength);

  if (view.getUint16(0, true) !== 0x5a4d) {
    throw new Error('Not a valid MZ executable');
  }
  const sig = String.fromCharCode(...exeBytes.subarray(0x1c, 0x20));
  if (sig !== 'LZ09') {
    throw new Error(`Expected LZ09 signature at 0x1C, found "${sig}"`);
  }

  const hdrParas = view.getUint16(0x08, true);
  const packedCs = view.getUint16(0x16, true);
  const infoOffset = (hdrParas + packedCs) * 16;

  // LZEXE v0.90 info header at CS:0000
  const initIp = view.getUint16(infoOffset + 0x00, true);
  const initCs = view.getUint16(infoOffset + 0x02, true);
  const initSp = view.getUint16(infoOffset + 0x04, true);
  const initSs = view.getUint16(infoOffset + 0x06, true);
  const compParas = view.getUint16(infoOffset + 0x08, true);
  const extraParas = view.getUint16(infoOffset + 0x0a, true);
  const stubSize = view.getUint16(infoOffset + 0x0c, true);

  const compStart = hdrParas * 16;
  const compEnd = compStart + compParas * 16;
  const compData = exeBytes.subarray(compStart, compEnd);
  const compView = new DataView(compData.buffer, compData.byteOffset, compData.byteLength);

  // Bitstream reader (16-bit LE words, LSB-first)
  let srcPos = 0;
  let bitBuf = 0;
  let bitsLeft = 0;

  function readByte() {
    if (srcPos >= compData.length) {
      throw new Error(`Unexpected EOF in compressed stream at ${srcPos}`);
    }
    return compData[srcPos++];
  }

  function readWord() {
    if (srcPos + 2 > compData.length) {
      throw new Error(`Unexpected EOF reading 16-bit word at ${srcPos}`);
    }
    const w = compView.getUint16(srcPos, true);
    srcPos += 2;
    return w;
  }

  function getBit() {
    const bit = bitBuf & 1;
    bitBuf >>>= 1;
    bitsLeft--;
    if (bitsLeft === 0) {
      // LZEXE 0.90 refills the 16-bit bit buffer immediately when `dx` reaches 0,
      // *before* any literal/match bytes for the just-consumed bit are read.
      bitBuf = readWord();
      bitsLeft = 16;
    }
    return bit;
  }

  // Initial prime of bit buffer matches `lodsw; mov bp, ax; mov dx, 16`
  bitBuf = readWord();
  bitsLeft = 16;

  const out = [];
  while (true) {
    if (getBit() === 1) {
      out.push(readByte());
      continue;
    }

    let length;
    let offset; // negative offset relative to current output length

    if (getBit() === 0) {
      // Short match: 2-bit length + 2 (range 2..5), 8-bit negative distance (-256..-1)
      const b1 = getBit();
      const b0 = getBit();
      length = ((b1 << 1) | b0) + 2;
      offset = readByte() - 256;
    } else {
      // Long match: 16-bit word encodes 13-bit negative distance and 3-bit length
      const word = readWord();
      const lo = word & 0xff;
      const hi = (word >>> 8) & 0xff;
      const distSigned16 = ((0xe0 | (hi >>> 3)) << 8) | lo;
      offset = distSigned16 - 0x10000;
      const len3 = hi & 0x07;

      if (len3 !== 0) {
        length = len3 + 2;
      } else {
        const ext = readByte();
        if (ext === 0) {
          break; // End of compressed stream
        }
        if (ext === 1) {
          // Segment normalization marker in 16-bit real-mode decompressor (no output)
          continue;
        }
        length = ext + 1;
      }
    }

    for (let i = 0; i < length; i++) {
      const refIdx = out.length + offset;
      if (refIdx < 0) {
        throw new Error(`Invalid LZ77 back-reference ${refIdx} at output byte ${out.length}`);
      }
      out.push(out[refIdx]);
    }
  }

  // Parse uncompressed LZ09 relocation table starting at stub + 0x19D
  const relocStart = infoOffset + 0x19d;
  const relocEnd = infoOffset + stubSize;
  const relocs = [];
  let rPos = relocStart;
  let segChunk = 0;

  while (rPos + 2 <= relocEnd) {
    const count = view.getUint16(rPos, true);
    rPos += 2;
    for (let i = 0; i < count; i++) {
      const off = view.getUint16(rPos, true);
      rPos += 2;
      relocs.push({ seg: segChunk, off });
    }
    if (segChunk === 0xf000) break;
    segChunk += 0x1000;
  }

  // Build standard unpacked MZ executable
  const relocBytes = relocs.length * 4;
  const headerSize = Math.ceil((0x1c + relocBytes) / 16) * 16;
  const newHdrParas = headerSize / 16;
  const totalSize = headerSize + out.length;
  const pages = Math.ceil(totalSize / 512);
  const lastPageBytes = totalSize % 512;

  const result = new Uint8Array(totalSize);
  const outView = new DataView(result.buffer);

  outView.setUint16(0x00, 0x5a4d, true); // 'MZ'
  outView.setUint16(0x02, lastPageBytes, true);
  outView.setUint16(0x04, pages, true);
  outView.setUint16(0x06, relocs.length, true);
  outView.setUint16(0x08, newHdrParas, true);
  // Preserve minimum extra memory requirement (compressed extraParas + unpacked growth)
  outView.setUint16(0x0a, extraParas, true);
  outView.setUint16(0x0c, view.getUint16(0x0c, true), true); // maxalloc
  outView.setUint16(0x0e, initSs, true);
  outView.setUint16(0x10, initSp, true);
  outView.setUint16(0x12, 0, true); // checksum
  outView.setUint16(0x14, initIp, true);
  outView.setUint16(0x16, initCs, true);
  outView.setUint16(0x18, 0x1c, true); // relocation table offset
  outView.setUint16(0x1a, 0, true); // overlay number

  for (let i = 0; i < relocs.length; i++) {
    outView.setUint16(0x1c + i * 4, relocs[i].off, true);
    outView.setUint16(0x1c + i * 4 + 2, relocs[i].seg, true);
  }

  result.set(out, headerSize);

  return {
    exe: result,
    meta: {
      unpackedCodeSize: out.length,
      relocCount: relocs.length,
      headerSize,
      initCs,
      initIp,
      initSs,
      initSp,
    },
  };
}

async function main() {
  const inputPath = process.argv[2] || path.join(ROOT_DIR, 'original', 'CENTURIO.EXE');
  const outputPath =
    process.argv[3] || path.join(ROOT_DIR, 'assets', '_unpacked', 'CENTURIO.EXE');

  const inputBytes = new Uint8Array(await fs.readFile(inputPath));
  const { exe, meta } = unpackLzexe09(inputBytes);

  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await fs.writeFile(outputPath, exe);

  console.log(`Unpacked ${path.relative(ROOT_DIR, inputPath)} -> ${path.relative(ROOT_DIR, outputPath)}`);
  console.log(
    `Size: ${inputBytes.length} -> ${exe.length} bytes (code+data: ${meta.unpackedCodeSize} bytes, relocs: ${meta.relocCount}, entry: ${meta.initCs.toString(16).padStart(4, '0')}:${meta.initIp.toString(16).padStart(4, '0')})`
  );
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
