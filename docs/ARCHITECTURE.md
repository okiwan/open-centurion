# Architecture & Key Decisions

This document records the foundational technical decisions for **Open Centurion**.

---

## 1. Runtime & Framework Choice: Vanilla JavaScript (No Framework)

**Decision:** Use **Vanilla JavaScript (ES Modules)** with **HTML5 `<canvas>`** (`ImageData` software framebuffer) and **Web Audio API**, with **zero runtime frameworks** (no React, Vue, Phaser, or PixiJS).

### Why Vanilla JS fits best here
- **Educational clarity:** Every subsystem—archive decoding, LZW decompression, 320×200 indexed-color rendering, palette fades, hitboxes, AI, and audio—remains explicit and easy to study.
- **Retro architecture match:** *Centurion* is a 320×200 mouse-driven strategy/minigame title with custom bitmap fonts, palette effects, and fixed-coordinate screens. Rendering into a `320×200` pixel buffer (`Uint8Array` color indices + RGB palette → `ImageData`) and integer-scaling the `<canvas>` with `image-rendering: pixelated` gives pixel-exact MS-DOS fidelity and trivial palette-cycling/fade effects.
- **No build step required:** Modern browsers load ES modules natively over HTTP. Node.js is only used for offline extraction/inspection scripts in `tools/` and a minimal static dev server.

### When we *might* reconsider
- Only if we later build rich external developer/modding dashboards outside the 320×200 canvas (which can still live in a separate debug/inspector page without coupling the game engine to a framework).

---

## 2. Asset Loading, Distribution & Copyright

**Important distinction:**
- **Our code** (`src/`, `tools/`) is freshly written JavaScript and can be freely shared/open-sourced.
- **Original game files** (`original/*.DAT`, `*.DIR`, `CENTURIO.EXE`, `OVL0.OVL`) and any **graphics, portraits, maps, text, or music extracted directly from them** remain copyrighted by the original rights holders (Electronic Arts / Bits of Magic, 1990). Reimplementing the engine does **not** transfer or clear copyright on the original art and audio assets.

### Hybrid Loading Strategy (Best of Both Worlds)
Because our binary decoders (`src/decoders/`) are written in **pure JavaScript** (working in both Node.js and the browser):

1. **Local / Personal Play (Zero Friction):**
   - Run an extraction script in `tools/` once to decode `original/` into `assets/` (PNGs/JSON/binary tables).
   - `assets/` and `original/` are listed in `.gitignore` so copyrighted assets stay strictly local.
   - Opening the local web server loads straight from `assets/` and plays immediately.

2. **Public Web Hosting (If Deployed to a Domain):**
   - Do **not** host copyrighted `.DAT` or extracted art assets publicly without rights/permission.
   - Instead, when `assets/` is absent, the browser prompts the user once to **drop or select their own `original/` files**, decodes them client-side using `src/decoders/`, and caches the decoded resources in **IndexedDB** so subsequent visits launch straight into the game.
   - Long-term, custom/open-licensed replacement asset packs could also be supported in `assets/`.

---

## 3. Code Organization Principles

- **Pure Decoders (`src/decoders/`):** No DOM or Node `fs` dependencies—operate purely on `Uint8Array` / `DataView`. This allows both `tools/` (Node) and the browser engine (`src/`) to share the exact same `.DIR`, `.LZW`, and `.CBM` parsers.
- **Engine (`src/engine/`):**
  - `Screen`: 320×200 indexed framebuffer, palette management, fades, dirty-rect or full blit to `<canvas>`.
  - `AssetManager`: Unified loader (reads from pre-extracted `assets/` or browser IndexedDB cache).
  - `Input`: Scaled mouse coordinates (mapping viewport clicks back to 320×200 game coordinates) + keyboard state.
  - `SceneManager`: Clean state machine transitioning between game screens (`init`, `map`, `diplomacy`, `battle`, `naval`, `race`, `gladiator`).
  - `GameState`: Central campaign state (year, treasury, legions, provinces, diplomacy standings, save/load).
- **Scenes (`src/scenes/`):** Each MS-DOS overlay/module maps cleanly to a modular scene folder.
