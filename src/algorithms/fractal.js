// Julia set rendered into an ImageData buffer with smooth coloring
export function createFractalState(params) {
  return {
    params,
    initialized: false,
    pan: { x: 0, y: 0 },
    zoom: 1,
    juliaC: { re: -0.7, im: 0.27 },
    needsRedraw: true,
    animating: true,
    // Start at an offset so the Lissajous path opens on a visually rich Julia C
    time: 1.2,
  }
}

export function initFractal(state) {
  state.initialized = true
  state.needsRedraw = true
}

function smoothColor(iter, maxIter, zr, zi, scheme) {
  if (iter === maxIter) return [0, 0, 0, 255]
  // Smooth iteration count
  const log2 = Math.log(zr * zr + zi * zi) / 2
  const nu = Math.log(log2 / Math.log(2)) / Math.log(2)
  const t = (iter + 1 - nu) / maxIter
  return schemeColor(t, scheme)
}

// Lerp between two [r,g,b] stops
function lerpColor(a, b, t) {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ]
}

function stopColor(stops, t) {
  const n = stops.length - 1
  const i = Math.min(Math.floor(t * n), n - 1)
  return [...lerpColor(stops[i], stops[i + 1], t * n - i), 255]
}

function schemeColor(t, scheme) {
  const s = Math.pow(t, 0.5)
  switch (scheme) {
    case 'plasma':
      // matplotlib plasma: dark-indigo → violet → magenta → orange → yellow
      return stopColor([
        [13, 8, 135], [126, 3, 168], [204, 71, 120], [248, 149, 64], [240, 249, 33],
      ], s)
    case 'ocean':
      return stopColor([
        [8, 16, 80], [10, 60, 140], [20, 140, 180], [80, 200, 200], [220, 240, 255],
      ], s)
    case 'fire':
      return stopColor([
        [10, 0, 0], [140, 10, 0], [220, 80, 0], [255, 200, 30], [255, 255, 200],
      ], s)
    default: {
      // cool blue-white mono
      const v = Math.floor(255 * s)
      return [Math.floor(v * 0.6), Math.floor(v * 0.8), v, 255]
    }
  }
}

export function stepFractal(state, ctx, canvas) {
  const { iterations, zoom: zoomParam, colorScheme, speed, turbulence } = state.params
  const { width, height } = canvas

  if (state.animating) {
    state.time += 0.008 * speed
    // Animate Julia C parameter in a Lissajous-like path
    const r = 0.3 + turbulence * 0.4
    state.juliaC = {
      re: r * Math.sin(state.time * 1.13),
      im: r * Math.sin(state.time * 0.85 + 0.5),
    }
  }

  const totalZoom = Math.pow(2, zoomParam * 3 - 1.5) * state.zoom
  const maxIter = Math.round(iterations * 150)

  const imageData = ctx.createImageData(width, height)
  const data = imageData.data

  const aspectX = 3.5 / (width * totalZoom)
  const aspectY = 2.5 / (height * totalZoom)
  const offX = state.pan.x
  const offY = state.pan.y

  for (let py = 0; py < height; py++) {
    const ci = (py / height - 0.5) * 2.5 / totalZoom + offY
    for (let px = 0; px < width; px++) {
      const cr = (px / width - 0.5) * 3.5 / totalZoom + offX
      let zr = cr, zi = ci
      let iter = 0
      // Julia set
      while (iter < maxIter && zr * zr + zi * zi < 16) {
        const tmp = zr * zr - zi * zi + state.juliaC.re
        zi = 2 * zr * zi + state.juliaC.im
        zr = tmp
        iter++
      }
      const idx = (py * width + px) * 4
      const [r, g, b, a] = smoothColor(iter, maxIter, zr, zi, colorScheme)
      data[idx] = r; data[idx + 1] = g; data[idx + 2] = b; data[idx + 3] = a
    }
  }

  ctx.putImageData(imageData, 0, 0)
}

export function fractalZoom(state, delta) {
  state.zoom *= delta > 0 ? 1.15 : 0.87
}

export function fractalPan(state, dx, dy, canvas) {
  const totalZoom = Math.pow(2, state.params.zoom * 3 - 1.5) * state.zoom
  state.pan.x += dx / (canvas.width * 0.35 * totalZoom)
  state.pan.y += dy / (canvas.height * 0.35 * totalZoom)
}
