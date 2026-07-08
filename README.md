# Flowfield Studio

A generative art playground with real-time, interactive algorithms rendered on HTML Canvas. Built with React + Vite + Tailwind CSS.

## Algorithms

### ∿ Flow Field
Particles follow a noise-driven vector field built from layered sine harmonics (a hand-rolled Perlin-like function). Each particle's direction is sampled from the field at its current position; long trails fade slowly so the canvas accumulates silk-like ribbons over time.

**Controls:** Speed · Particle count · Field scale · Turbulence (octaves) · Trail persistence

### ⊚ Gravity Orbits
An N-body gravity simulation. Three attractors are placed in a triangle by default; particles orbiting them form emergent patterns. **Click anywhere on the canvas** to place a new attractor (maximum 5). Attractor strength, turbulence, and trail length are all tunable live.

**Controls:** Speed · Particle count · Gravity strength · Turbulence · Trail persistence

### ❋ Julia Set
The Julia set rendered pixel-by-pixel into an `ImageData` buffer each frame with smooth (escape-time) coloring. The Julia parameter **C** animates along a Lissajous path, morphing the fractal continuously. Scroll to zoom, drag to pan.

**Controls:** Iterations · Zoom · Animation speed · Julia orbit radius

## Color Palettes

All three algorithms share four palettes switchable at runtime:

| Palette | Vibe |
|---------|------|
| **Plasma** | Dark indigo → violet → orange → yellow |
| **Ocean** | Deep navy → cyan → ice white |
| **Fire** | Black → ember red → orange → pale yellow |
| **Mono** | Cool steel-blue greyscale |

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Build

```bash
npm run build    # outputs to dist/
npm run preview  # serve the production build locally
```

## Tech Stack

| Layer | Choice |
|-------|--------|
| Framework | React 18 |
| Build | Vite 6 |
| Styling | Tailwind CSS 3 |
| Rendering | HTML Canvas 2D API |
| Fonts | JetBrains Mono |

## Project Structure

```
src/
├── algorithms/
│   ├── flowField.js   # Noise vector field + particle stepping
│   ├── particles.js   # N-body gravity attractor system
│   └── fractal.js     # Julia set pixel renderer + pan/zoom
├── canvases/
│   ├── FlowFieldCanvas.jsx
│   ├── ParticlesCanvas.jsx
│   └── FractalCanvas.jsx
├── components/
│   ├── ControlPanel.jsx  # Sliders + palette switcher
│   ├── ModeSelector.jsx  # Top mode tabs
│   └── Slider.jsx
└── App.jsx
```

Each algorithm is a pure function module (`create*State`, `init*`, `step*`) with no React dependency — the canvas components own the `requestAnimationFrame` loop and wire state updates in.

## License

GPL-3.0-or-later. See [LICENSE](LICENSE).
