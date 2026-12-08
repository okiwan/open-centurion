/**
 * Pure binary decoder for Centurion `.DIR` / `.DAT` archive pairs.
 *
 * Format specification (verified against all 9 original archives):
 * - `.DAT` files begin with a 4-byte magic signature: `CA CA D0 D0`.
 * - `.DIR` files consist of fixed 20-byte records:
 *   - `0x00..0x03` (uint32 LE): byte offset inside `.DAT` (>= 4)
 *   - `0x04..0x05` (uint16 LE): payload byte length inside `.DAT`
 *   - `0x06..0x12` (13 bytes):  null-terminated ASCII filename (DOS 8.3)
 *   - `0x13`       (uint8):     flags byte (observed: 0x00, 0x80, 0xC0)
 *
 * No DOM or Node `fs` dependencies so both CLI tools and the browser share this code.
 */

export const DIR_ENTRY_SIZE = 20;
export const DAT_MAGIC = [0xca, 0xca, 0xd0, 0xd0];

/**
 * Check whether a `.DAT` buffer begins with the expected `CA CA D0 D0` header.
 * @param {Uint8Array} datBytes
 * @returns {boolean}
 */
export function hasValidDatMagic(datBytes) {
  if (datBytes.length < 4) return false;
  return (
    datBytes[0] === DAT_MAGIC[0] &&
    datBytes[1] === DAT_MAGIC[1] &&
    datBytes[2] === DAT_MAGIC[2] &&
    datBytes[3] === DAT_MAGIC[3]
  );
}

/**
 * Decode a null-terminated ASCII string from a fixed byte slice.
 * @param {Uint8Array} bytes
 * @param {number} start
 * @param {number} length
 * @returns {string}
 */
function readNullTerminatedAscii(bytes, start, length) {
  let end = start;
  const limit = start + length;
  while (end < limit && bytes[end] !== 0) {
    end++;
  }
  let out = '';
  for (let i = start; i < end; i++) {
    out += String.fromCharCode(bytes[i]);
  }
  return out;
}

/**
 * Parse a `.DIR` file into an array of directory entry descriptors.
 * @param {Uint8Array} dirBytes
 * @returns {Array<{index: number, name: string, offset: number, size: number, flags: number}>}
 */
export function parseDirEntries(dirBytes) {
  if (dirBytes.length % DIR_ENTRY_SIZE !== 0) {
    throw new Error(
      `Invalid .DIR length ${dirBytes.length}: expected a multiple of ${DIR_ENTRY_SIZE} bytes`
    );
  }

  const view = new DataView(dirBytes.buffer, dirBytes.byteOffset, dirBytes.byteLength);
  const count = dirBytes.length / DIR_ENTRY_SIZE;
  const entries = [];

  for (let i = 0; i < count; i++) {
    const base = i * DIR_ENTRY_SIZE;
    const offset = view.getUint32(base, true);
    const size = view.getUint16(base + 4, true);
    const name = readNullTerminatedAscii(dirBytes, base + 6, 13);
    const flags = dirBytes[base + 19];

    entries.push({ index: i, name, offset, size, flags });
  }

  return entries;
}

/**
 * Extract the raw payload bytes for a single directory entry from a `.DAT` buffer.
 * @param {Uint8Array} datBytes
 * @param {{name: string, offset: number, size: number}} entry
 * @returns {Uint8Array}
 */
export function extractEntryBytes(datBytes, entry) {
  if (!hasValidDatMagic(datBytes)) {
    throw new Error('Invalid .DAT header: expected CA CA D0 D0');
  }
  const end = entry.offset + entry.size;
  if (entry.offset < 4 || end > datBytes.length) {
    throw new RangeError(
      `Entry "${entry.name}" range [${entry.offset}, ${end}) out of bounds for .DAT size ${datBytes.length}`
    );
  }
  return datBytes.subarray(entry.offset, end);
}

/**
 * Parse an entire `.DIR` / `.DAT` pair and validate every entry range.
 * @param {Uint8Array} dirBytes
 * @param {Uint8Array} datBytes
 * @returns {Array<{index: number, name: string, offset: number, size: number, flags: number, data: Uint8Array}>}
 */
export function readArchive(dirBytes, datBytes) {
  if (!hasValidDatMagic(datBytes)) {
    throw new Error('Invalid .DAT header: expected CA CA D0 D0');
  }
  const entries = parseDirEntries(dirBytes);
  return entries.map((entry) => ({
    ...entry,
    data: extractEntryBytes(datBytes, entry),
  }));
}
