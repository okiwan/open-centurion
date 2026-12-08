# Original Game Resources (`original/`)

Inventory and Stage 0 findings verified directly against `original/`. **Do not modify files in `original/`.**

---

## 1. Executables & Overlays

| File | Size (bytes) | Observed Type / Structure |
| :--- | ---: | :--- |
| `CENTURIO.EXE` | 32,413 | MS-DOS MZ executable compressed with **LZEXE v0.90** (`LZ09` signature at `0x1C`). Unpacks cleanly via `tools/unlzexe.mjs` to `assets/_unpacked/CENTURIO.EXE` (**45,552 bytes**; 45,296 bytes code+data, 56 relocations, entry `0a78:0322`). Built with **PLINK86** overlay loader (`Phoenix Software Associates Ltd.`). |
| `OVL0.OVL` | 96,272 | Main Microsoft C 1990 (`Version 1.00A 5/25/90`) overlay loaded by `CENTURIO.EXE`:<br>• `0x00000..~0x0B400`: Compiled 16-bit x86 game/overlay code (`55 8b ec` prologues)<br>• `0x0B408..~0x15400`: C `DGROUP` data segment (`MS Run-Time Library`, game menus, events, diplomacy dialogue, error strings, `speaker`/`adlib`/`roland`/`tandy` driver strings)<br>• `0x15400..0x17810`: Bitmap/table data followed by zero-padded BSS up to EOF |

---

## 2. Campaign Save Files (`0.CSV`, `1.CSV`, `2.CSV`)

Each `.CSV` file is **1,780 bytes** (`0x06F4` bytes — matching the uncompressed size header of `CENT/NEWGAME.LZW`!).
- `0x00..0x03`: ASCII version tag `10A\0` (matching `Version 1.00A`)
- `0x04..0x37` (52 bytes): Null-padded save/leader name (`Falcon2` in `0.CSV`, `Falcon` in `1.CSV`, `Sky` in `2.CSV`)
- `0x38..0x6F3`: Binary campaign state (legion strengths, province stats, diplomacy/turn values; 1,163 of 1,780 bytes are identical across the three saves while 617 bytes vary)

---

## 3. Resource Archives (`.DIR` / `.DAT` Pairs)

**Total: 9 archives, 213 entries.** Verified with `src/decoders/archive.js` and `tools/catalog.mjs`:
- Every `.DAT` begins with the 4-byte magic signature `CA CA D0 D0`.
- Every `.DIR` consists of fixed **20-byte records**:
  - `0x00..0x03` (`uint32 LE`): byte offset inside `.DAT` (`>= 4`)
  - `0x04..0x05` (`uint16 LE`): payload byte length inside `.DAT`
  - `0x06..0x12` (`13 bytes`): null-terminated DOS `8.3` filename
  - `0x13` (`uint8`): flags byte (`0x00` = raw/uncompressed `CMAP.BIN`; `0x80` = `.LZW` with `uint32 LE` uncompressed size header; `0xC0` = `.CBM` bitmap/image)
- All 9 `.DAT` files are packed back-to-back from offset `4` to `EOF` with zero gaps or overlaps.

| Archive | `.DIR` Size | Entries | `.DAT` Size | Suspected Module |
| :--- | ---: | ---: | ---: | :--- |
| `BATL` | 440 B | 22 | 96,479 B | Land Battles |
| `CENT` | 240 B | 12 | 14,770 B | Core engine, audio drivers, palettes, menus, `NEWGAME.LZW` |
| `MGLAD` | 480 B | 24 | 72,758 B | Gladiatorial Arena |
| `MINIT` | 140 B | 7 | 41,349 B | Intro / Title / Initialization |
| `MMAP` | 40 B | 2 | 23,516 B | Strategic Mediterranean Map |
| `MNAVAL` | 500 B | 25 | 34,713 B | Naval Battles (projectiles, sinking, effects) |
| `MNEGO` | 2,040 B | 102 | 196,775 B | Diplomacy, Leader Portraits & Negotiations |
| `MRACE` | 280 B | 14 | 49,309 B | Chariot Races (Circus Maximus) |
| `NAVL` | 100 B | 5 | 34,705 B | Naval Battles (galleys, oars) |

---

## 4. Complete Archive Entry Catalog (213 Entries)

Generated via `node tools/catalog.mjs --md`:

### BATL (22 entries, 96,479 bytes)

| # | Filename | Offset | Size (bytes) | Flags | First 8 Payload Bytes |
| -: | :--- | -: | -: | :---: | :--- |
| 0 | `BATTLENW.CBM` | `0x09E88` | 23465 | `0xC0` | `40 01 00 00 00 00 a0 c8` |
| 1 | `BB1.CBM` | `0x0FA31` | 6316 | `0xC0` | `40 01 00 00 00 00 a0 c8` |
| 2 | `BB2.CBM` | `0x112DD` | 7244 | `0xC0` | `40 01 00 00 00 00 a0 c8` |
| 3 | `BGDAT.LZW` | `0x00004` | 3774 | `0x80` | `47 2a 00 00 cd dd ee f0` |
| 4 | `BGHDR.LZW` | `0x00EC2` | 489 | `0x80` | `0c 04 00 00 fb 13 00 ef` |
| 5 | `BIDAT.LZW` | `0x010AB` | 3836 | `0x80` | `69 2a 00 00 67 8d 08 dd` |
| 6 | `BIHDR.LZW` | `0x01FA7` | 436 | `0x80` | `76 02 00 00 ff 17 00 01` |
| 7 | `CN7A.LZW` | `0x0215B` | 307 | `0x80` | `62 01 00 00 2b 7f 00 ef` |
| 8 | `CN7B.LZW` | `0x0228E` | 1657 | `0x80` | `ed 0b 00 00 af 7f 00 00` |
| 9 | `CN8A.LZW` | `0x02907` | 609 | `0x80` | `27 03 00 00 2f 7f 00 00` |
| 10 | `CN8B.LZW` | `0x02B68` | 2922 | `0x80` | `9b 13 00 00 af 7f 00 00` |
| 11 | `DESERT.CBM` | `0x12F29` | 17749 | `0xC0` | `40 01 00 00 00 00 a0 c8` |
| 12 | `EEDAT.LZW` | `0x036D2` | 9743 | `0x80` | `0d 4f 00 00 e5 22 ee f1` |
| 13 | `EEHDR.LZW` | `0x05CE1` | 520 | `0x80` | `60 04 00 00 fb 16 00 ef` |
| 14 | `RCDAT.LZW` | `0x05EE9` | 6913 | `0x80` | `18 44 00 00 a5 22 ee f4` |
| 15 | `RCHDR.LZW` | `0x079EA` | 479 | `0x80` | `f0 03 00 00 fb 1b 00 ef` |
| 16 | `RGDAT.LZW` | `0x07BC9` | 3692 | `0x80` | `93 29 00 00 a5 22 ee f0` |
| 17 | `RGHDR.LZW` | `0x08A35` | 498 | `0x80` | `0c 04 00 00 fb 13 00 ef` |
| 18 | `RIDAT.LZW` | `0x08C27` | 3972 | `0x80` | `6f 28 00 00 a5 22 ee f1` |
| 19 | `RIHDR.LZW` | `0x09BAB` | 297 | `0x80` | `76 02 00 00 fb 17 00 ef` |
| 20 | `TACTICS.LZW` | `0x09CD4` | 436 | `0x80` | `75 02 00 00 2d ce ee fb` |
| 21 | `WATER.CBM` | `0x1747E` | 1121 | `0xC0` | `64 00 24 ff 00 00 32 2f` |

### CENT (12 entries, 14,770 bytes)

| # | Filename | Offset | Size (bytes) | Flags | First 8 Payload Bytes |
| -: | :--- | -: | -: | :---: | :--- |
| 0 | `ADLIB.LZW` | `0x002F2` | 2108 | `0x80` | `7a 09 00 00 ff e9 e5 03` |
| 1 | `CMAP.BIN` | `0x00004` | 750 | `0x00` | `00 00 00 00 00 2a 00 2a` |
| 2 | `CN1.LZW` | `0x00B2E` | 6780 | `0x80` | `d6 31 00 00 2f 7f 00 00` |
| 3 | `EMENUDAT.LZW` | `0x025AA` | 210 | `0x80` | `d7 04 00 00 87 87 88 00` |
| 4 | `EMENUHDR.LZW` | `0x0267C` | 60 | `0x80` | `38 00 00 00 ff 98 00 00` |
| 5 | `MMENUDAT.LZW` | `0x026B8` | 307 | `0x80` | `86 05 00 00 87 ba aa ee` |
| 6 | `MMENUHDR.LZW` | `0x027EB` | 56 | `0x80` | `38 00 00 00 ff 97 00 00` |
| 7 | `NEWGAME.LZW` | `0x02823` | 863 | `0x80` | `f4 06 00 00 ff 31 30 41` |
| 8 | `PLACES.LZW` | `0x02B82` | 706 | `0x80` | `28 05 00 00 7f 00 60 52` |
| 9 | `ROLAND.LZW` | `0x02E44` | 813 | `0x80` | `74 03 00 00 ff e9 91 00` |
| 10 | `SPEAKER.LZW` | `0x03171` | 687 | `0x80` | `da 02 00 00 ff e9 f0 00` |
| 11 | `TANDY.LZW` | `0x03420` | 1426 | `0x80` | `af 06 00 00 ff e9 1a 02` |

### MGLAD (24 entries, 72,758 bytes)

| # | Filename | Offset | Size (bytes) | Flags | First 8 Payload Bytes |
| -: | :--- | -: | -: | :---: | :--- |
| 0 | `ARENABTM.CBM` | `0x0B702` | 5788 | `0xC0` | `40 01 00 00 00 00 a0 4a` |
| 1 | `ARENADAT.LZW` | `0x00004` | 12030 | `0x80` | `80 67 00 00 01 aa ee ff` |
| 2 | `ARENAHDR.LZW` | `0x02F02` | 56 | `0x80` | `38 00 00 00 f7 40 01 00` |
| 3 | `CN4A.LZW` | `0x02F3A` | 774 | `0x80` | `2a 04 00 00 2f 7f 00 00` |
| 4 | `CN4B.LZW` | `0x03240` | 2326 | `0x80` | `4a 13 00 00 2f 7f 00 00` |
| 5 | `CN4C.LZW` | `0x03B56` | 1555 | `0x80` | `8e 0d 00 00 2f 7f 00 00` |
| 6 | `CN4D.LZW` | `0x04169` | 1252 | `0x80` | `a7 09 00 00 2f 7f 00 00` |
| 7 | `COLOSEUM.CBM` | `0x0CD9E` | 20120 | `0xC0` | `40 01 00 00 00 00 a0 c8` |
| 8 | `LCAT0DAT.LZW` | `0x0464D` | 1778 | `0x80` | `6a 17 00 00 bf 99 9c cc` |
| 9 | `LCAT0HDR.LZW` | `0x04D3F` | 76 | `0x80` | `46 00 00 00 ff 52 00 41` |
| 10 | `LCAT1DAT.LZW` | `0x04D8B` | 2936 | `0x80` | `6a 17 00 00 bf 88 83 33` |
| 11 | `LCAT1HDR.LZW` | `0x05903` | 76 | `0x80` | `46 00 00 00 ff 52 00 41` |
| 12 | `LCAT2DAT.LZW` | `0x0594F` | 2277 | `0x80` | `6a 17 00 00 bf 99 9f ff` |
| 13 | `LCAT2HDR.LZW` | `0x06234` | 76 | `0x80` | `46 00 00 00 ff 51 00 41` |
| 14 | `LMANDAT.LZW` | `0x06280` | 5070 | `0x80` | `4e 34 00 00 9d 00 ee fd` |
| 15 | `LMANHDR.LZW` | `0x0764E` | 169 | `0x80` | `a8 00 00 00 ff 3b 00 30` |
| 16 | `LWIMPDAT.LZW` | `0x076F7` | 3464 | `0x80` | `e3 1e 00 00 9d 88 ee f9` |
| 17 | `LWIMPHDR.LZW` | `0x0847F` | 145 | `0x80` | `8c 00 00 00 ff 31 00 29` |
| 18 | `RMANDAT.LZW` | `0x08510` | 5145 | `0x80` | `4e 34 00 00 9d 00 ee f6` |
| 19 | `RMANHDR.LZW` | `0x09929` | 171 | `0x80` | `a8 00 00 00 ff 3b 00 0e` |
| 20 | `RWIMPDAT.LZW` | `0x099D4` | 3456 | `0x80` | `e3 1e 00 00 cd 88 ee f5` |
| 21 | `RWIMPHDR.LZW` | `0x0A754` | 148 | `0x80` | `8c 00 00 00 ff 31 00 0b` |
| 22 | `SHOWDAT.LZW` | `0x0A7E8` | 3781 | `0x80` | `84 1f 00 00 9d 00 ee f6` |
| 23 | `SHOWHDR.LZW` | `0x0B6AD` | 85 | `0x80` | `62 00 00 00 ff 3b 00 0e` |

### MINIT (7 entries, 41,349 bytes)

| # | Filename | Offset | Size (bytes) | Flags | First 8 Payload Bytes |
| -: | :--- | -: | -: | :---: | :--- |
| 0 | `INIT2DAT.LZW` | `0x00004` | 2997 | `0x80` | `cf 11 00 00 c5 00 ee fd` |
| 1 | `INIT2HDR.LZW` | `0x00BB9` | 63 | `0x80` | `38 00 00 00 ff 39 00 1d` |
| 2 | `INITDAT.LZW` | `0x00BF8` | 1119 | `0x80` | `d9 0e 00 00 ab 0d dd ef` |
| 3 | `INITHDR.LZW` | `0x01057` | 147 | `0x80` | `c4 00 00 00 fb 0b 00 ef` |
| 4 | `ROMULUS.CBM` | `0x06DAD` | 9371 | `0xC0` | `40 01 00 00 00 00 a0 c8` |
| 5 | `TITLE.CBM` | `0x09248` | 3901 | `0xC0` | `39 01 fc ff f6 ff 9d 33` |
| 6 | `WORLD.LZW` | `0x010EA` | 23747 | `0x80` | `00 fa 00 00 15 a9 ee f9` |

### MMAP (2 entries, 23,516 bytes)

| # | Filename | Offset | Size (bytes) | Flags | First 8 Payload Bytes |
| -: | :--- | -: | -: | :---: | :--- |
| 0 | `CN2.LZW` | `0x05A0E` | 462 | `0x80` | `2d 04 00 00 3b 7f 00 ef` |
| 1 | `MAP.CBM` | `0x00004` | 23050 | `0xC0` | `40 01 00 00 00 00 a0 c8` |

### MNAVAL (25 entries, 34,713 bytes)

| # | Filename | Offset | Size (bytes) | Flags | First 8 Payload Bytes |
| -: | :--- | -: | -: | :---: | :--- |
| 0 | `BOMBSDAT.LZW` | `0x00004` | 1399 | `0x80` | `a3 0f 00 00 ff de ed e4` |
| 1 | `BOMBSHDR.LZW` | `0x0057B` | 588 | `0x80` | `9c 03 00 00 ff 04 00 01` |
| 2 | `CN9A.LZW` | `0x007C7` | 445 | `0x80` | `26 02 00 00 1b 7f 00 ef` |
| 3 | `CN9B.LZW` | `0x00984` | 1134 | `0x80` | `82 06 00 00 9f 7f 00 00` |
| 4 | `CN9C.LZW` | `0x00DF2` | 1208 | `0x80` | `32 07 00 00 df 7f 00 00` |
| 5 | `CN9D.LZW` | `0x012AA` | 1426 | `0x80` | `11 0a 00 00 1f 7f 00 00` |
| 6 | `COLLIDE.LZW` | `0x0183C` | 543 | `0x80` | `30 03 00 00 fd 00 ee f1` |
| 7 | `FLAGDAT.LZW` | `0x01A5B` | 214 | `0x80` | `58 02 00 00 bf 30 00 00` |
| 8 | `FLAGHDR.LZW` | `0x01B31` | 53 | `0x80` | `38 00 00 00 ff 1e 00 00` |
| 9 | `LRGDAT.LZW` | `0x01B66` | 4539 | `0x80` | `33 1e 00 00 65 00 ee f1` |
| 10 | `LRGHDR.LZW` | `0x02D21` | 193 | `0x80` | `e0 00 00 00 ff 13 00 0a` |
| 11 | `LSINKDAT.LZW` | `0x02DE2` | 4016 | `0x80` | `d9 2d 00 00 3d 00 ee f0` |
| 12 | `LSINKHDR.LZW` | `0x03D92` | 281 | `0x80` | `50 01 00 00 ff 2f 00 16` |
| 13 | `MEDDAT.LZW` | `0x03EAB` | 4046 | `0x80` | `4e 1b 00 00 a5 00 ee f0` |
| 14 | `MEDHDR.LZW` | `0x04E79` | 181 | `0x80` | `e0 00 00 00 ff 11 00 08` |
| 15 | `MSINKDAT.LZW` | `0x04F2E` | 4831 | `0x80` | `10 2d 00 00 fd 00 ee f3` |
| 16 | `MSINKHDR.LZW` | `0x0620D` | 320 | `0x80` | `7a 01 00 00 ff 2d 00 1a` |
| 17 | `SHARKDAT.LZW` | `0x0634D` | 36 | `0x80` | `34 00 00 00 ff 71 00 10` |
| 18 | `SHARKHDR.LZW` | `0x06371` | 81 | `0x80` | `70 00 00 00 ff 02 00 01` |
| 19 | `SMLDAT.LZW` | `0x063C2` | 3022 | `0x80` | `b3 15 00 00 ef 00 00 00` |
| 20 | `SMLHDR.LZW` | `0x06F90` | 199 | `0x80` | `e0 00 00 00 ff 0d 00 06` |
| 21 | `SMOKDAT.LZW` | `0x07057` | 2508 | `0x80` | `af 11 00 00 cd 00 ee f9` |
| 22 | `SMOKHDR.LZW` | `0x07A23` | 50 | `0x80` | `2a 00 00 00 ff 36 00 1b` |
| 23 | `SSINKDAT.LZW` | `0x07A55` | 3130 | `0x80` | `79 28 00 00 e5 00 ee f8` |
| 24 | `SSINKHDR.LZW` | `0x0868F` | 266 | `0x80` | `34 01 00 00 ff 2b 00 18` |

### MNEGO (102 entries, 196,775 bytes)

| # | Filename | Offset | Size (bytes) | Flags | First 8 Payload Bytes |
| -: | :--- | -: | -: | :---: | :--- |
| 0 | `CN6.LZW` | `0x24D38` | 1911 | `0x80` | `f0 09 00 00 1f 7f 00 00` |
| 1 | `LEADERA.CBM` | `0x00004` | 1265 | `0xC0` | `60 00 00 00 00 00 30 42` |
| 2 | `LEADERB.CBM` | `0x004F5` | 1766 | `0xC0` | `60 00 00 00 00 00 30 42` |
| 3 | `LEADERC.CBM` | `0x00BDB` | 1411 | `0xC0` | `60 00 00 00 00 00 30 42` |
| 4 | `LEADERD.CBM` | `0x0115E` | 1356 | `0xC0` | `60 00 00 00 00 00 30 42` |
| 5 | `LEADERE.CBM` | `0x016AA` | 1379 | `0xC0` | `60 00 00 00 00 00 30 42` |
| 6 | `LEADERF.CBM` | `0x01C0D` | 1445 | `0xC0` | `60 00 00 00 00 00 30 42` |
| 7 | `LEADERG.CBM` | `0x021B2` | 1699 | `0xC0` | `60 00 00 00 00 00 30 42` |
| 8 | `LEADERH.CBM` | `0x02855` | 1531 | `0xC0` | `60 00 00 00 00 00 30 42` |
| 9 | `LEADERI.CBM` | `0x02E50` | 1509 | `0xC0` | `60 00 00 00 00 00 30 42` |
| 10 | `LEADERJ.CBM` | `0x03435` | 1517 | `0xC0` | `60 00 00 00 00 00 30 42` |
| 11 | `LEADERK.CBM` | `0x03A22` | 1315 | `0xC0` | `60 00 00 00 00 00 30 42` |
| 12 | `LEADERL.CBM` | `0x03F45` | 1363 | `0xC0` | `60 00 00 00 00 00 30 42` |
| 13 | `LEADERM.CBM` | `0x04498` | 1457 | `0xC0` | `60 00 00 00 00 00 30 42` |
| 14 | `LEADERN.CBM` | `0x04A49` | 1635 | `0xC0` | `60 00 00 00 00 00 30 42` |
| 15 | `LEADERO.CBM` | `0x050AC` | 1435 | `0xC0` | `60 00 00 00 00 00 30 42` |
| 16 | `LEADERP.CBM` | `0x05647` | 1366 | `0xC0` | `60 00 00 00 00 00 30 42` |
| 17 | `LEADERQ.CBM` | `0x05B9D` | 1513 | `0xC0` | `60 00 00 00 00 00 30 42` |
| 18 | `LEADERR.CBM` | `0x06186` | 1756 | `0xC0` | `60 00 00 00 00 00 30 42` |
| 19 | `LEADERS.CBM` | `0x06862` | 1439 | `0xC0` | `60 00 00 00 00 00 30 42` |
| 20 | `LEADERT.CBM` | `0x06E01` | 1679 | `0xC0` | `60 00 00 00 00 00 30 42` |
| 21 | `LEADERU.CBM` | `0x07490` | 1486 | `0xC0` | `60 00 00 00 00 00 30 42` |
| 22 | `LEADERV.CBM` | `0x07A5E` | 1574 | `0xC0` | `60 00 00 00 00 00 30 42` |
| 23 | `LEADERW.CBM` | `0x08084` | 1791 | `0xC0` | `60 00 00 00 00 00 30 42` |
| 24 | `LEADERX.CBM` | `0x08783` | 1967 | `0xC0` | `60 00 00 00 00 00 30 42` |
| 25 | `LEADERY.CBM` | `0x08F32` | 1691 | `0xC0` | `60 00 00 00 00 00 30 42` |
| 26 | `LEADERZ.CBM` | `0x095CD` | 1476 | `0xC0` | `60 00 00 00 00 00 30 42` |
| 27 | `LOVE1DAT.LZW` | `0x254AF` | 9519 | `0x80` | `c3 51 00 00 01 77 ee ff` |
| 28 | `LOVE1HDR.LZW` | `0x279DE` | 205 | `0x80` | `e0 00 00 00 fb e0 00 ef` |
| 29 | `LOVE2DAT.LZW` | `0x27AAB` | 12894 | `0x80` | `d1 65 00 00 f1 ee ee ff` |
| 30 | `LOVE2HDR.LZW` | `0x2AD09` | 56 | `0x80` | `38 00 00 00 fb 60 00 ef` |
| 31 | `NEGBGA.CBM` | `0x09B91` | 669 | `0xC0` | `40 01 00 00 ed ff a0 0c` |
| 32 | `NEGBGB.CBM` | `0x09E2E` | 1014 | `0xC0` | `40 01 00 00 ed ff a0 0c` |
| 33 | `NEGBGC.CBM` | `0x0A224` | 1271 | `0xC0` | `40 01 00 00 ed ff a0 0c` |
| 34 | `NEGBGD.CBM` | `0x0A71B` | 1298 | `0xC0` | `40 01 00 00 ed ff a0 0c` |
| 35 | `NEGBGE.CBM` | `0x0AC2D` | 317 | `0xC0` | `40 01 00 00 eb ff a0 0a` |
| 36 | `NEGBGF.CBM` | `0x0AD6A` | 303 | `0xC0` | `40 01 00 00 ed ff a0 0c` |
| 37 | `NEGBGG.CBM` | `0x0AE99` | 1189 | `0xC0` | `40 01 00 00 ea ff a0 0b` |
| 38 | `NEGBGH.CBM` | `0x0B33E` | 1240 | `0xC0` | `40 01 00 00 ed ff a0 0c` |
| 39 | `NEGBGI.CBM` | `0x0B816` | 889 | `0xC0` | `40 01 00 00 ed ff a0 0c` |
| 40 | `NEGBGJ.CBM` | `0x0BB8F` | 755 | `0xC0` | `40 01 00 00 ec ff a0 0b` |
| 41 | `NEGBGK.CBM` | `0x0BE82` | 547 | `0xC0` | `40 01 00 00 f1 ff a0 10` |
| 42 | `NEGFGA.CBM` | `0x0C0A5` | 2966 | `0xC0` | `40 01 00 00 00 00 a0 20` |
| 43 | `NEGFGB.CBM` | `0x0CC3B` | 2609 | `0xC0` | `40 01 00 00 00 00 a0 20` |
| 44 | `NEGFGC.CBM` | `0x0D66C` | 4645 | `0xC0` | `40 01 00 00 00 00 a0 20` |
| 45 | `NEGFGD.CBM` | `0x0E891` | 4154 | `0xC0` | `40 01 00 00 00 00 a0 20` |
| 46 | `NEGFGE.CBM` | `0x0F8CB` | 4179 | `0xC0` | `40 01 00 00 00 00 a0 20` |
| 47 | `NEGFGF.CBM` | `0x1091E` | 4309 | `0xC0` | `40 01 00 00 00 00 a0 20` |
| 48 | `NEGFGG.CBM` | `0x119F3` | 3965 | `0xC0` | `40 01 00 00 00 00 a0 20` |
| 49 | `NEGFGH.CBM` | `0x12970` | 4232 | `0xC0` | `40 01 00 00 00 00 a0 20` |
| 50 | `NEGFGI.CBM` | `0x139F8` | 2999 | `0xC0` | `40 01 00 00 00 00 a0 20` |
| 51 | `NEGFGJ.CBM` | `0x145AF` | 3095 | `0xC0` | `40 01 00 00 00 00 a0 20` |
| 52 | `NEGFGK.CBM` | `0x151C6` | 3967 | `0xC0` | `40 01 00 00 00 00 a0 20` |
| 53 | `NEGFGL.CBM` | `0x16145` | 4059 | `0xC0` | `40 01 00 00 00 00 a0 20` |
| 54 | `NEGFGM.CBM` | `0x17120` | 3635 | `0xC0` | `40 01 00 00 00 00 a0 20` |
| 55 | `NEGFGN.CBM` | `0x17F53` | 2767 | `0xC0` | `40 01 00 00 00 00 a0 20` |
| 56 | `NEGFGO.CBM` | `0x18A22` | 3990 | `0xC0` | `40 01 00 00 00 00 a0 20` |
| 57 | `NEGFGP.CBM` | `0x199B8` | 3880 | `0xC0` | `40 01 00 00 00 00 a0 20` |
| 58 | `NEGFGQ.CBM` | `0x1A8E0` | 1797 | `0xC0` | `40 01 00 00 00 00 a0 20` |
| 59 | `NEGFGR.CBM` | `0x1AFE5` | 3225 | `0xC0` | `40 01 00 00 00 00 a0 20` |
| 60 | `NEGFGS.CBM` | `0x1BC7E` | 3380 | `0xC0` | `40 01 00 00 00 00 a0 20` |
| 61 | `NEGFGT.CBM` | `0x1C9B2` | 3661 | `0xC0` | `40 01 00 00 00 00 a0 20` |
| 62 | `NEGFGU.CBM` | `0x1D7FF` | 4700 | `0xC0` | `40 01 00 00 00 00 a0 20` |
| 63 | `NEGFGV.CBM` | `0x1EA5B` | 3186 | `0xC0` | `40 01 00 00 00 00 a0 20` |
| 64 | `NEGFGW.CBM` | `0x1F6CD` | 4057 | `0xC0` | `40 01 00 00 00 00 a0 20` |
| 65 | `NEGFGX.CBM` | `0x206A6` | 2885 | `0xC0` | `40 01 00 00 00 00 a0 20` |
| 66 | `NEGFGY.CBM` | `0x211EB` | 3558 | `0xC0` | `40 01 00 00 00 00 a0 20` |
| 67 | `NEGFGZ.CBM` | `0x21FD1` | 3218 | `0xC0` | `40 01 00 00 00 00 a0 20` |
| 68 | `ROME.CBM` | `0x22C63` | 6035 | `0xC0` | `40 01 00 00 00 00 a0 3f` |
| 69 | `SCOUT.LZW` | `0x2AD41` | 2441 | `0x80` | `97 10 00 00 ff 38 00 39` |
| 70 | `SKY0.CBM` | `0x243F6` | 292 | `0xC0` | `40 01 00 00 00 00 a0 0c` |
| 71 | `SKY1.CBM` | `0x2451A` | 1074 | `0xC0` | `40 01 00 00 00 00 a0 1f` |
| 72 | `SKY2.CBM` | `0x2494C` | 399 | `0xC0` | `40 01 00 00 00 00 a0 0d` |
| 73 | `SKY3.CBM` | `0x24ADB` | 605 | `0xC0` | `40 01 00 00 00 00 a0 10` |
| 74 | `TABDAT.LZW` | `0x2B6CA` | 479 | `0x80` | `46 09 00 00 07 aa 9e ee` |
| 75 | `TABHDR.LZW` | `0x2B8A9` | 103 | `0x80` | `70 00 00 00 ff c8 00 00` |
| 76 | `TEXTA.LZW` | `0x2B910` | 664 | `0x80` | `33 03 00 00 ff 1c 00 f5` |
| 77 | `TEXTB.LZW` | `0x2BBA8` | 1086 | `0x80` | `f7 05 00 00 ff 2c 00 8c` |
| 78 | `TEXTC.LZW` | `0x2BFE6` | 717 | `0x80` | `87 03 00 00 ff 1c 00 79` |
| 79 | `TEXTD.LZW` | `0x2C2B3` | 651 | `0x80` | `75 03 00 00 ff 20 00 49` |
| 80 | `TEXTE.LZW` | `0x2C53E` | 602 | `0x80` | `ef 02 00 00 ff 1c 00 c9` |
| 81 | `TEXTF.LZW` | `0x2C798` | 722 | `0x80` | `80 03 00 00 ff 1e 00 a7` |
| 82 | `TEXTG.LZW` | `0x2CA6A` | 679 | `0x80` | `44 03 00 00 ff 1c 00 8a` |
| 83 | `TEXTH.LZW` | `0x2CD11` | 648 | `0x80` | `fd 02 00 00 ff 1e 00 96` |
| 84 | `TEXTI.LZW` | `0x2CF99` | 647 | `0x80` | `05 03 00 00 ff 1e 00 9a` |
| 85 | `TEXTJ.LZW` | `0x2D220` | 640 | `0x80` | `24 03 00 00 ff 1c 00 53` |
| 86 | `TEXTK.LZW` | `0x2D4A0` | 574 | `0x80` | `2b 03 00 00 ff 20 00 a4` |
| 87 | `TEXTL.LZW` | `0x2D6DE` | 623 | `0x80` | `59 03 00 00 ff 20 00 62` |
| 88 | `TEXTM.LZW` | `0x2D94D` | 875 | `0x80` | `2b 04 00 00 ff 1c 00 be` |
| 89 | `TEXTN.LZW` | `0x2DCB8` | 575 | `0x80` | `80 02 00 00 ff 1c 00 cc` |
| 90 | `TEXTO.LZW` | `0x2DEF7` | 731 | `0x80` | `66 03 00 00 ff 1a 00 a6` |
| 91 | `TEXTP.LZW` | `0x2E1D2` | 770 | `0x80` | `8c 03 00 00 ff 1a 00 b6` |
| 92 | `TEXTQ.LZW` | `0x2E4D4` | 728 | `0x80` | `82 03 00 00 ff 1c 00 ae` |
| 93 | `TEXTR.LZW` | `0x2E7AC` | 768 | `0x80` | `0b 04 00 00 ff 1a 00 c1` |
| 94 | `TEXTS.LZW` | `0x2EAAC` | 860 | `0x80` | `05 04 00 00 ff 1c 00 98` |
| 95 | `TEXTT.LZW` | `0x2EE08` | 788 | `0x80` | `cc 03 00 00 ff 1c 00 8c` |
| 96 | `TEXTU.LZW` | `0x2F11C` | 698 | `0x80` | `52 03 00 00 ff 1a 00 a3` |
| 97 | `TEXTV.LZW` | `0x2F3D6` | 645 | `0x80` | `fb 02 00 00 ff 1e 00 8e` |
| 98 | `TEXTW.LZW` | `0x2F65B` | 898 | `0x80` | `44 04 00 00 ff 1c 00 a7` |
| 99 | `TEXTX.LZW` | `0x2F9DD` | 386 | `0x80` | `f6 01 00 00 ff 1c 00 37` |
| 100 | `TEXTY.LZW` | `0x2FB5F` | 780 | `0x80` | `2e 04 00 00 ff 1c 00 aa` |
| 101 | `TEXTZ.LZW` | `0x2FE6B` | 572 | `0x80` | `dd 02 00 00 ff 1c 00 4e` |

### MRACE (14 entries, 49,309 bytes)

| # | Filename | Offset | Size (bytes) | Flags | First 8 Payload Bytes |
| -: | :--- | -: | -: | :---: | :--- |
| 0 | `CIRCUS.CBM` | `0x06D94` | 5171 | `0xC0` | `40 01 00 00 00 00 a0 3d` |
| 1 | `CN3A.LZW` | `0x00004` | 967 | `0x80` | `6a 05 00 00 2f 7f 00 00` |
| 2 | `CN3B.LZW` | `0x003CB` | 3145 | `0x80` | `45 19 00 00 4f 7f 00 00` |
| 3 | `GALLERY1.CBM` | `0x081C7` | 9410 | `0xC0` | `40 01 00 00 00 00 a0 82` |
| 4 | `GALLERY2.CBM` | `0x0A689` | 3338 | `0xC0` | `40 01 00 00 00 00 a0 46` |
| 5 | `LAPSDAT.LZW` | `0x01014` | 375 | `0x80` | `7e 02 00 00 7d 00 ee f7` |
| 6 | `LAPSHDR.LZW` | `0x0118B` | 55 | `0x80` | `38 00 00 00 f7 3b 00 04` |
| 7 | `MEDDAT.LZW` | `0x011C2` | 4674 | `0x80` | `94 29 00 00 cd 00 ee f6` |
| 8 | `MEDHDR.LZW` | `0x02404` | 260 | `0x80` | `a4 01 00 00 fb 1e 00 ef` |
| 9 | `RACE2DAT.LZW` | `0x02508` | 7467 | `0x80` | `9d 37 00 00 ff 00 00 a0` |
| 10 | `RACE2HDR.LZW` | `0x04233` | 230 | `0x80` | `5e 01 00 00 fb 0b 00 ef` |
| 11 | `RACEDAT.LZW` | `0x04319` | 10125 | `0x80` | `49 56 00 00 6d 00 ee f0` |
| 12 | `RACEEST.CBM` | `0x0B393` | 3338 | `0xC0` | `40 01 00 00 00 00 a0 46` |
| 13 | `RACEHDR.LZW` | `0x06AA6` | 750 | `0x80` | `08 05 00 00 ff 0c 00 00` |

### NAVL (5 entries, 34,705 bytes)

| # | Filename | Offset | Size (bytes) | Flags | First 8 Payload Bytes |
| -: | :--- | -: | -: | :---: | :--- |
| 0 | `GALLEYS.LZW` | `0x00004` | 12828 | `0x80` | `00 fa 00 00 01 80 ee ff` |
| 1 | `OARS1DAT.LZW` | `0x03220` | 10362 | `0x80` | `47 ac 00 00 e5 dd ee f2` |
| 2 | `OARS1HDR.LZW` | `0x05A9A` | 605 | `0x80` | `10 03 00 00 ff 1f 00 0f` |
| 3 | `OARS2DAT.LZW` | `0x05CF7` | 10297 | `0x80` | `a9 ab 00 00 c5 dd ee f3` |
| 4 | `OARS2HDR.LZW` | `0x08530` | 609 | `0x80` | `10 03 00 00 ff 1f 00 0f` |
