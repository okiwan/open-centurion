# Open Centurion — Agent Guide & User Preferences

This file is automatically read by the agent on every turn in `open-centurion`.
Edit the **My Personal Preferences** section anytime to teach the agent how you like to work.

---

## Project Priorities & Order of Work

1. **Follow the staged order in `docs/ROADMAP.md`:**
   - **Stage 0–1 (First):** Identify, extract, decode, and visually verify graphics & data resources.
   - **Stage 2–3 (Second):** Build the core JS engine and reverse-engineer/implement gameplay modules one by one.
   - **Stage 4 (Last):** Reverse-engineer and implement AdLib/sound/music via Web Audio.
2. **Never modify `original/`:** Treat `original/` as strictly read-only. Put reverse-engineering notes and format specs in `docs/`, unpacked/intermediate binary dumps in `assets/_unpacked/`, and extracted local game assets in `assets/`.
3. **Update tracking docs:** Whenever a format is decoded or a task is completed, update `docs/RESOURCES.md` (and any format/logic docs in `docs/`), and check off items in `docs/ROADMAP.md`.

## Technical & Coding Rules

- **Vanilla JS first:** Use clean, readable ES Modules (`type="module"`) with zero runtime frameworks or build steps unless explicitly agreed otherwise.
- **Educational clarity:** Prefer clear, well-structured, well-commented functions over overly clever one-liners. Explain *why* a binary format, palette trick, or game formula works the way it does.
- **Shared pure decoders:** Keep binary decoders in `src/decoders/` pure (working on `Uint8Array` / `DataView` with no DOM or Node `fs` imports) so both `tools/` (Node CLI) and `src/` (browser) reuse the exact same parsing code.
- **Keep original copyright boundaries:** Never commit `original/` or extracted `assets/` binaries if publishing to a public repository. Keep them gitignored.
- **Verify everything:** For every new decoder or mechanic, verify against real bytes in `original/` (and visual inspection for graphics) rather than guessing.

## Execution Scope & Autonomy

- **Strict project enclosure:** Keep all file reads, writes, edits, and generated artifacts strictly enclosed inside the `open-centurion` project folder (except invoking standard local runtimes such as `node` or `python3`). Never read or modify files outside `open-centurion`.
- **Autonomous non-destructive execution:** Do not stop to ask for confirmation before running non-destructive inspection/test commands, creating or editing code/docs inside `open-centurion`, or implementing the next agreed step.
- **Confirm before destructive actions:** Always ask for confirmation before any destructive or irreversible action—including deleting files or folders, overwriting uncommitted changes, modifying `original/`, rewriting/pushing git history, or changing anything outside `open-centurion`.

---

## My Personal Preferences (Edit Freely)

> Add or adjust rules below to shape how the agent collaborates with you.

- **Explanation depth:** Explain binary structures, algorithms, and architectural trade-offs clearly so I can learn the implementation details—not just get working code.
- **Step-by-step collaboration:** Implement one module/feature at a time and explain format discoveries or design trade-offs in your summary so I can review and test each piece without unnecessary back-and-forth confirmations.
- **Code style:** *(Add your preferences here — e.g., JSDoc types, naming style, test style, commit conventions, language preference, etc.)*
- **Communication style:** *(Add your preferences here — e.g., concise summaries vs detailed walkthroughs, ask before changing architecture, etc.)*
