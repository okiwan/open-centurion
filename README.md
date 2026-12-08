# Open Centurion

![Open Centurion Banner](docs/banner.jpg)

An AI-assisted JavaScript reimplementation and reverse-engineering study of the 1990 MS-DOS game *Centurion: Defender of Rome*.

## Goals

1. **Learn by building:** Recreate the game in readable, dependency-free Vanilla JavaScript (ES Modules) so every pixel, data structure, and game mechanic is transparent.
2. **Preserve original fidelity first:** Extract, inspect, and understand the original MS-DOS resources in `original/` (graphics, maps, game tables, code logic, and finally AdLib/sound).
3. **Room to grow:** Once parity is reached, enable modern QoL improvements and new features.

## Project Layout

```text
open-centurion/
├── GEMINI.md             # Agent instructions & your personal workflow/coding preferences
├── original/             # Original MS-DOS game files (read-only reference, never modified)
├── docs/
│   ├── banner.jpg        # Project README banner
│   ├── ARCHITECTURE.md   # Technical decisions (Vanilla JS, Canvas, asset loading, copyright)
│   ├── ROADMAP.md        # Staged development plan and task tracker
│   └── RESOURCES.md      # Inventory, format specs, and RE notes for original/ files
├── tools/                # CLI scripts (Node/Python) for inspecting & extracting original/
├── assets/               # Extracted & prepared assets + _unpacked/ binaries (gitignored)
└── src/                  # Browser application (Vanilla ES Modules)
    ├── index.html
    ├── main.js
    ├── decoders/         # Pure JS binary decoders (.DIR/.DAT, .LZW, .CBM) shared with tools/
    ├── engine/           # Framebuffer, palette, input, asset loader, scene manager, audio
    └── scenes/           # Game modules (init, map, diplomacy, battle, naval, race, gladiator)
```

## Quick Start (Local Development)

Requires Node.js (no `npm install` needed):

```bash
npm run dev
```

Then open the printed `http://localhost:8080` URL in your browser.

## Documentation

- [Architecture & Key Decisions](docs/ARCHITECTURE.md)
- [Development Roadmap & Tasks](docs/ROADMAP.md)
- [Original Resource Inventory](docs/RESOURCES.md)
- [Agent Preferences & Rules](GEMINI.md)

## License & Disclaimer

- **Code & Documentation:** Licensed under the [GNU General Public License v3.0](LICENSE) (`GPL-3.0`).
- **Original Game Assets:** *Centurion: Defender of Rome* and all original game binaries, graphics, text, and audio (`original/`, `assets/`) are copyright © 1990 Electronic Arts / Bits of Magic. They are **not** included in this repository and are excluded via `.gitignore`. This project is an independent, non-affiliated reimplementation and educational study—you must supply your own legally obtained copy of the original MS-DOS game files.
