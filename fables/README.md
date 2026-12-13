# Ealdforn — Fable Library prototype

Place this folder at `fables/` in the `kairos-coder/ealdforn` repository.

Open `fables/index.html` through GitHub Pages at `/fables/`.

## What this prototype does
- Presents a small catalogue with genre filters.
- Supports linear, atmospheric reading and branching scenes.
- Keeps story content separate from the rendering functions in the prototype.
- Works without a build system or JavaScript framework.

## Preserve the old systems
This is a parallel first slice. Do not delete or overwrite:
- `stage.js`, `play.html`, `show.html`, `studio.html`, `script/*.json`
- `telume/ealdor/js/scene-loader.js` (the separate visual-world loader)
- Existing `images/`, `actors/`, and `set/` assets

## Next round
1. Extract each tale into `fables/stories/*.json`.
2. Add a formal schema and validator.
3. Audit old scripts and sagas, then port one as a compatibility test.
4. Map existing image assets to scenes by relative path; avoid duplicating binaries.
5. Add chronicle/state features only for stories that actually need persistent worlds.

## v0.2.0 — scene pictures
Nine public-domain plates (3 per tale: shelf/hero + two scene breaks), in `images/`, credited in place; provenance in `CREDITS.md` and `catalog.json`.
