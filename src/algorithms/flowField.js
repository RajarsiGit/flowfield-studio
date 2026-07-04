// Perlin-noise flow field — particles follow a vector field sampled from layered sine noise
export function createFlowFieldState(params) {
  const { particleCount, speed, fieldScale, turbulence, trailLength, colorScheme } = params
  return {
    particles: [],
    time: 0,
    params,
    initialized: false,
    _colorScheme: colorScheme,
  }
}

function noise2d(x, y, t, octaves) {
  let v = 0, amp = 1, freq = 1, max = 0
  for (let i = 0; i < octaves; i++) {
    v += Math.sin(x * freq + t * 0.3) * Math.cos(y * freq * 0.8 + t * 0.2) * amp
    v += Math.sin(x * freq * 1.3 + y * freq * 0.7 + t * 0.15) * amp * 0.5
    max += amp
    amp *= 0.5
    freq *= 2.1
  }
  return v / max
}

function getFieldAngle(x, y, t, scale, turbulence) {
  const nx = x * scale * 0.003
  const ny = y * scale * 0.003
  return noise2d(nx, ny, t, Math.max(1, Math.round(turbulence * 4))) * Math.PI * 2 * turbulence
}

function colorForParticle(p, scheme) {
  const age = Math.min(1, p.age / 200)
  switch (scheme) {
    case 'plasma': {
      const h = (p.angle / (Math.PI * 2) * 360 + 260 + age * 60) % 360
      return `hsla(${h}, 90%, ${55 + age * 20}%, ${(1 - age) * 0.7 + 0.1})`
    }
    case 'ocean': {
      const h = 180 + Math.sin(p.angle) * 40
      return `hsla(${h}, 80%, ${40 + age * 30}%, ${(1 - age) * 0.8 + 0.1})`
    }
    case 'fire': {
      const h = 30 - age * 30
      return `hsla(${h}, 100%, ${50 + age * 20}%, ${(1 - age) * 0.85 + 0.1})`
    }
    case 'mono':
    default: {
      const l = 60 + age * 30
      return `hsla(240, 10%, ${l}%, ${(1 - age) * 0.6 + 0.1})`
    }
  }
}

export function initFlowField(state, canvas) {
  const { particleCount } = state.params
  state.particles = Array.from({ length: particleCount }, () => spawnParticle(canvas))
  state.initialized = true
}

function spawnParticle(canvas) {
  return {
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    vx: 0, vy: 0,
    age: Math.random() * 200,
    maxAge: 200 + Math.random() * 300,
    angle: 0,
  }
}

export function stepFlowField(state, ctx, canvas) {
  const { speed, fieldScale, turbulence, trailLength, colorScheme } = state.params
  const { width, height } = canvas

  // Fade trail
  ctx.fillStyle = `rgba(10, 10, 15, ${1 - trailLength})`
  ctx.fillRect(0, 0, width, height)

  state.time += 0.005 * speed

  for (const p of state.particles) {
    p.angle = getFieldAngle(p.x, p.y, state.time, fieldScale, turbulence)
    p.vx = p.vx * 0.9 + Math.cos(p.angle) * speed * 0.8
    p.vy = p.vy * 0.9 + Math.sin(p.angle) * speed * 0.8

    const px = p.x, py = p.y
    p.x += p.vx
    p.y += p.vy
    p.age++

    ctx.beginPath()
    ctx.moveTo(px, py)
    ctx.lineTo(p.x, p.y)
    ctx.strokeStyle = colorForParticle(p, colorScheme)
    ctx.lineWidth = 1
    ctx.stroke()

    if (p.age > p.maxAge || p.x < 0 || p.x > width || p.y < 0 || p.y > height) {
      Object.assign(p, spawnParticle(canvas), { age: 0 })
    }
  }
}
