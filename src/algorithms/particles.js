// Gravity-attractor particle system — particles orbit/fall toward mouse-placed attractors
export function createParticleState(params) {
  return {
    particles: [],
    attractors: [],
    time: 0,
    params,
    initialized: false,
  }
}

function spawnParticle(canvas, speed) {
  const angle = Math.random() * Math.PI * 2
  const r = 20 + Math.random() * 60
  const cx = canvas.width / 2
  const cy = canvas.height / 2
  return {
    x: cx + Math.cos(angle) * r * 8,
    y: cy + Math.sin(angle) * r * 8,
    vx: (Math.random() - 0.5) * speed * 0.5,
    vy: (Math.random() - 0.5) * speed * 0.5,
    mass: 0.5 + Math.random() * 1.5,
    hue: Math.random() * 360,
    age: 0,
    maxAge: 400 + Math.random() * 600,
    trail: [],
  }
}

export function initParticles(state, canvas) {
  const { particleCount } = state.params
  // Default 3 attractors in a triangle
  const cx = canvas.width / 2, cy = canvas.height / 2
  const r = Math.min(canvas.width, canvas.height) * 0.22
  state.attractors = [0, 1, 2].map(i => {
    const a = (i / 3) * Math.PI * 2 - Math.PI / 2
    return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, strength: 80, id: i }
  })
  state.particles = Array.from({ length: particleCount }, () => spawnParticle(canvas, state.params.speed))
  state.initialized = true
}

export function stepParticles(state, ctx, canvas) {
  const { speed, gravity, trailLength, colorScheme, turbulence } = state.params
  const { width, height } = canvas

  ctx.fillStyle = `rgba(10, 10, 15, ${1 - trailLength})`
  ctx.fillRect(0, 0, width, height)

  state.time += 0.016

  // Draw attractors
  for (const att of state.attractors) {
    const pulse = 0.5 + 0.5 * Math.sin(state.time * 3 + att.id)
    const g = ctx.createRadialGradient(att.x, att.y, 0, att.x, att.y, 20 + pulse * 10)
    g.addColorStop(0, `rgba(255,255,255,${0.6 + pulse * 0.3})`)
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.beginPath()
    ctx.arc(att.x, att.y, 20 + pulse * 10, 0, Math.PI * 2)
    ctx.fillStyle = g
    ctx.fill()
  }

  for (const p of state.particles) {
    // Gravity toward attractors
    for (const att of state.attractors) {
      const dx = att.x - p.x
      const dy = att.y - p.y
      const dist2 = dx * dx + dy * dy
      const dist = Math.sqrt(dist2) + 1
      const force = (att.strength * gravity) / (dist2 * 0.01 + 500)
      p.vx += (dx / dist) * force * p.mass
      p.vy += (dy / dist) * force * p.mass
    }

    // Turbulence
    p.vx += (Math.random() - 0.5) * turbulence * 0.3
    p.vy += (Math.random() - 0.5) * turbulence * 0.3

    const maxV = speed * 3
    const v = Math.sqrt(p.vx * p.vx + p.vy * p.vy)
    if (v > maxV) { p.vx = (p.vx / v) * maxV; p.vy = (p.vy / v) * maxV }

    p.x += p.vx
    p.y += p.vy
    p.age++

    // Color
    let color
    const norm = p.age / p.maxAge
    switch (colorScheme) {
      case 'plasma': color = `hsla(${(p.hue + state.time * 30) % 360}, 90%, 65%, ${0.7 - norm * 0.4})`; break
      case 'ocean': color = `hsla(${180 + Math.sin(p.hue) * 40}, 80%, 55%, ${0.7 - norm * 0.4})`; break
      case 'fire': color = `hsla(${30 - norm * 30}, 100%, 55%, ${0.8 - norm * 0.4})`; break
      default: color = `hsla(${p.hue}, 60%, 70%, ${0.6 - norm * 0.3})`
    }

    const spd = Math.sqrt(p.vx * p.vx + p.vy * p.vy)
    ctx.beginPath()
    ctx.arc(p.x, p.y, Math.min(2.5, 0.5 + spd * 0.1), 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()

    if (p.age > p.maxAge || p.x < -100 || p.x > width + 100 || p.y < -100 || p.y > height + 100) {
      Object.assign(p, spawnParticle(canvas, speed))
    }
  }
}

export function addAttractor(state, x, y) {
  state.attractors.push({ x, y, strength: 80, id: Date.now() })
  if (state.attractors.length > 5) state.attractors.shift()
}

export function removeLastAttractor(state) {
  state.attractors.pop()
}
