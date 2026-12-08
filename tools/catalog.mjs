/**
 * Catalog all `.DIR` / `.DAT` archives in `original/` using the shared pure archive decoder.
 *
 * Usage:
 *   node tools/catalog.mjs           # Print summary & full table to stdout
 *   node tools/catalog.mjs --md      # Print Markdown tables suitable for docs/RESOURCES.md
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readArchive } from '../src/decoders/archive.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIGINAL_DIR = path.join(ROOT_DIR, 'original');
const markdownMode = process.argv.includes('--md');

function hexByte(value) {
  return `0x${value.toString(16).toUpperCase().padStart(2, '0')}`;
}

function hexWord(value) {
  return `0x${value.toString(16).toUpperCase().padStart(4, '0')}`;
}

async function catalogAll() {
  const names = (await fs.readdir(ORIGINAL_DIR)).filter((f) => f.endsWith('.DIR')).sort();
  let totalEntries = 0;

  for (const dirFile of names) {
    const baseName = dirFile.slice(0, -4);
    const dirPath = path.join(ORIGINAL_DIR, dirFile);
    const datPath = path.join(ORIGINAL_DIR, `${baseName}.DAT`);

    const [dirBytes, datBytes] = await Promise.all([
      fs.readFile(dirPath),
      fs.readFile(datPath),
    ]);

    const entries = readArchive(new Uint8Array(dirBytes), new Uint8Array(datBytes));
    totalEntries += entries.length;

    if (markdownMode) {
      console.log(`### ${baseName} (${entries.length} entries, ${datBytes.length.toLocaleString('en-US')} bytes)\n`);
      console.log('| # | Filename | Offset | Size (bytes) | Flags | First 8 Payload Bytes |');
      console.log('| -: | :--- | -: | -: | :---: | :--- |');
      for (const e of entries) {
        const preview = Array.from(e.data.subarray(0, 8), (b) => b.toString(16).padStart(2, '0')).join(' ');
        console.log(
          `| ${e.index} | \`${e.name}\` | \`0x${e.offset.toString(16).toUpperCase().padStart(5, '0')}\` | ${e.size} | \`${hexByte(e.flags)}\` | \`${preview}\` |`
        );
      }
      console.log('');
    } else {
      console.log(`=== ${baseName} (${entries.length} entries, ${datBytes.length} bytes) ===`);
      for (const e of entries) {
        const head4 =
          e.data.length >= 4
            ? `head=${Array.from(e.data.subarray(0, 4), (b) => b.toString(16).padStart(2, '0')).join(' ')}`
            : '';
        console.log(
          `  [${String(e.index).padStart(3)}] ${e.name.padEnd(14)} off=${hexWord(e.offset).padStart(7)} size=${String(e.size).padStart(5)} flags=${hexByte(e.flags)} ${head4}`
        );
      }
    }
  }

  if (!markdownMode) {
    console.log(`\nTotal archives: ${names.length}, total entries: ${totalEntries}`);
  }
}

catalogAll().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
