# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # start Vite dev server at http://localhost:5173
npm run build    # production build → dist/
npm run preview  # serve the production build locally
```

There are no tests or linters configured.

## Architecture

The app is a single-page React app. All rendering happens on `<canvas>` elements driven by `requestAnimationFrame` loops — React is only used for the UI shell and parameter state.

### Data flow

```
App.jsx  →  params (useState)  →  Canvas component  →  algorithm module
                ↓
         ControlPanel.jsx (sliders mutate params via onParam callback)
```

`App.jsx` owns all parameter state. When sliders change, `setParams` triggers a re-render; canvas components receive the new `params` object and sync it into a mutable `stateRef` (via a `useEffect`) **without** re-initialising the animation loop. This means algorithm state (particle positions, time) survives slider drags. Only `particleCount` changes trigger a full re-init.

### Algorithm modules (`src/algorithms/`)

Each algorithm is a pure-JS module with no React dependency. The pattern is:

- `create*State(params)` — returns a plain-object state snapshot
- `init*(state, canvas)` — seeds particles / marks ready
- `step*(state, ctx, canvas)` — called once per frame; mutates state in place and draws to ctx

**flowField.js** — layered sine noise replaces Perlin noise. `noise2d` stacks octaves; `getFieldAngle` maps (x, y, t) to an angle that particles follow. Particles respawn at a random position when they leave the canvas or exceed `maxAge`.

**particles.js** — N-body gravity toward up to 5 attractors. Force is `strength * gravity / (dist² * 0.01 + 500)` — the softening term `500` prevents singularity at zero distance. `addAttractor` / `removeLastAttractor` are called directly on the mutable state ref from the canvas component's click handler.

**fractal.js** — Julia set computed into `ImageData` every frame (CPU, no WebGL). Julia parameter C animates along a Lissajous path keyed to `state.time`. `state.zoom` (scroll wheel) and `state.pan` (drag) are maintained separately from the slider-controlled `params.zoom` and are combined as `totalZoom = Math.pow(2, zoomParam * 3 - 1.5) * state.zoom`. Color uses `stopColor` (linear lerp through 5 RGB stops); interior pixels always map to `[0, 0, 0, 255]`.

### Canvas components (`src/canvases/`)

Each canvas component owns:
- A `stateRef` holding the mutable algorithm state
- A `useEffect` that runs the `requestAnimationFrame` loop (never torn down except on unmount)
- A `ResizeObserver` that resizes the canvas element and re-inits the algorithm

The `useCanvas` hook in `src/hooks/` is defined but not currently used by the canvas components — they manage their own RAF loops directly.

### Adding a new algorithm

1. Create `src/algorithms/myAlgo.js` with `createMyAlgoState`, `initMyAlgo`, `stepMyAlgo` exports.
2. Create `src/canvases/MyAlgoCanvas.jsx` following the pattern of the existing three.
3. Add the mode to `MODES` in `ModeSelector.jsx`, `DEFAULTS` and `TIPS` in `App.jsx`, and render the canvas in `App.jsx`'s mode switch.
4. Add mode-specific slider blocks to `ControlPanel.jsx`.
