# Development Roadmap

Development follows a **Resources First → Core Engine & Gameplay → Audio Last** approach:
1. Identify, extract, and visually verify graphical & data resources from `original/`.
2. Reverse-engineer game logic and implement the JS engine and playable modules one by one.
3. Reverse-engineer and implement sound effects and AdLib/OPL2 music last.

Update checkboxes (`[ ]` → `[x]`) as tasks are completed.

---

## Stage 0: Project Setup & Binary Reconnaissance
**Goal:** Establish workspace, tooling, and a complete map of what lives inside `original/`.

- [x] Create folder structure (`docs/`, `src/`, `tools/`, `assets/`) and `GEMINI.md`
- [x] Build a `.DIR` / `.DAT` cataloger script in `tools/` to dump all archive entries (names, offsets, sizes, flags) into `docs/RESOURCES.md`
- [x] Unpack `CENTURIO.EXE` (LZEXE v0.90 compressed) into a working copy in `assets/_unpacked/` (never modifying `original/`)
- [x] Inspect `OVL0.OVL` structure and string tables to map overlay code sections to game modules
- [x] Inspect `0.CSV`, `1.CSV`, `2.CSV` (1,780-byte save files) to understand saved campaign structure

---

## Stage 1: Asset Identification, Extraction & Preparation (Graphics & Data First)
**Goal:** Decode every archive, image, font, palette, map, and data table; verify visually in an Asset Inspector.

- [ ] **Archive Reader (`src/decoders/archive.js`):** Implement parser for `.DIR` (20-byte entries) + `.DAT` payloads
- [ ] **Decompression (`src/decoders/lzw.js`):** Reverse-engineer `.LZW` variant(s) (`INIT2DAT.LZW`, `CN2.LZW`, `GALLEYS.LZW`, etc.)
- [ ] **Bitmap/Sprite Format (`src/decoders/cbm.js`):** Reverse-engineer `.CBM` headers, palettes, EGA/VGA bitplanes or RLE encoding (`MAP.CBM`, `LEADERA.CBM`, `CIRCUS.CBM`, `BATTLENW.CBM`, etc.)
- [ ] **Palettes & Fonts:** Identify global & per-scene palettes, bitmap fonts, and UI frames (`CENT.DAT`, `CMAP.BIN`)
- [ ] **Resource Classification:** Catalog every extracted file in `docs/RESOURCES.md` by module, type (background, sprite sheet, portrait, font, table, audio), dimensions, and palette
- [ ] **Asset Inspector Page (`tools/inspector/` or `src/inspector.html`):** Simple browser viewer to preview every decoded graphic, palette, and text table side-by-side
- [ ] **Local Exporter (`tools/extract.mjs`):** Export verified graphics (PNG) and structured tables (JSON) to `assets/`

---

## Stage 2: Core Engine & Web Shell (Code Foundation)
**Goal:** Build the minimal Vanilla JS game runtime capable of rendering 320×200 graphics, text, and handling input.

- [ ] **Display & Framebuffer (`src/engine/screen.js`):** 320×200 indexed framebuffer + RGB palette + fade in/out + crisp integer scaling
- [ ] **Input (`src/engine/input.js`):** Mouse position mapping (viewport → 320×200), left/right click, hover, keyboard events
- [ ] **Bitmap Text & UI (`src/engine/ui.js`):** Font renderer, dialog boxes, buttons, cursors, hit-region helper
- [ ] **Asset Loader (`src/engine/assets.js`):** Load from `assets/` in local dev (with optional browser IndexedDB BYO-files loader for standalone web hosting)
- [ ] **Scene Manager & Loop (`src/engine/scene.js`):** Scene lifecycle (`enter`, `update`, `render`, `exit`) and transitions
- [ ] **Campaign State & Save/Load (`src/engine/state.js`):** Core state model + import/export compatible with `0.CSV`–`2.CSV`

---

## Stage 3: Game Modules (One by One)
**Goal:** Reverse-engineer game mechanics from disassembled `CENTURIO.EXE` / `OVL0.OVL` and data tables, implementing each module cleanly.

### 3A. Intro, Title & Setup (`MINIT`)
- [ ] Title screen, credits/intro sequence, New Game / Load Game menu, difficulty & initial legion setup

### 3B. Strategic Campaign Map (`MMAP`, `CENT`)
- [ ] Mediterranean map rendering, province borders/ownership, hit-testing provinces
- [ ] Turn loop (year progression, taxes, population/morale, legion recruitment & movement, fleets)
- [ ] Province management UI (tax rate, bread & circuses, building legions/fleets)
- [ ] AI expansion & strategic turn resolution

### 3C. Diplomacy & Negotiations (`MNEGO`)
- [ ] Leader portraits, dialogue trees, personality/disposition tables
- [ ] Tribute, alliances, ultimatum/surrender, war declarations, Cleopatra/special events

### 3D. Land Battles (`BATL`)
- [ ] Battlefield terrain rendering & unit sprite animations
- [ ] Formation setup (Scutum/Testudo, Line, Wedge, Skirmish, Cavalry flanks)
- [ ] Real-time unit movement, morale/fatigue, cavalry charges, missile fire, casualty formulas, victory/retreat

### 3E. Naval Battles (`NAVL`, `MNAVAL`)
- [ ] Sea combat view, galley movement, oarsmen/ramming/boarding/catapults (`BOMBS*`)
- [ ] Fleet combat resolution and transport interactions

### 3F. Circus Maximus & Arena (`MRACE`, `MGLAD`)
- [ ] **Chariot Racing (`MRACE`):** Track projection/perspective, lane steering, whipping, collisions, betting/prizes
- [ ] **Gladiatorial Combat (`MGLAD`):** Arena view, fighter animations, attack/block controls, betting & morale impact

---

## Stage 4: Audio & Music (Last)
**Goal:** Decode original sound/music data and reproduce it faithfully in the browser via Web Audio API.

- [ ] Analyze `ADLIB.LZW` and sound tables across `.DAT` files
- [ ] Identify music score format, instrument patches, and SFX triggers
- [ ] Implement Web Audio synthesizer (e.g., JS OPL2/FM synth or custom Web Audio voice engine)
- [ ] Wire music and SFX triggers to scenes, battles, and UI actions + add mute/volume controls

---

## Stage 5: Parity Verification, Polish & Extensions
**Goal:** Validate gameplay against the original DOS version and prepare for future enhancements.

- [ ] Side-by-side gameplay & formula verification against DOSBox
- [ ] Save-game round-trip testing (`0.CSV`–`2.CSV`)
- [ ] Optional modern QoL toggles (fullscreen, tooltips, speed control, touch support)
- [ ] Future feature backlog (custom campaigns, scenario editor, AI improvements)
