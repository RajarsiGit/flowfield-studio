import { useEffect, useRef } from 'react'
import { createParticleState, initParticles, stepParticles, addAttractor, removeLastAttractor } from '../algorithms/particles'

export default function ParticlesCanvas({ params, clearSignal, paused, saveSignal, removeAttractorSignal }) {
  const canvasRef = useRef(null)
  const stateRef = useRef(null)
  const rafRef = useRef(null)
  const pausedRef = useRef(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const state = createParticleState(params)
    stateRef.current = state
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#0a0a0f'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    initParticles(state, canvas)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.particleCount])

  useEffect(() => {
    if (stateRef.current) stateRef.current.params = params
  }, [params])

  useEffect(() => { pausedRef.current = paused }, [paused])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#0a0a0f'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }, [clearSignal])

  useEffect(() => {
    if (!saveSignal) return
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = `flowfield-${Date.now()}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }, [saveSignal])

  useEffect(() => {
    if (!removeAttractorSignal) return
    removeLastAttractor(stateRef.current)
  }, [removeAttractorSignal])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const loop = () => {
      const state = stateRef.current
      if (state?.initialized && !pausedRef.current) stepParticles(state, canvas.getContext('2d'), canvas)
      rafRef.current = requestAnimationFrame(loop)
    }
    rafRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  // Click to add attractor
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const onClick = e => {
      const rect = canvas.getBoundingClientRect()
      addAttractor(stateRef.current, e.clientX - rect.left, e.clientY - rect.top)
    }
    canvas.addEventListener('click', onClick)
    return () => canvas.removeEventListener('click', onClick)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ro = new ResizeObserver(() => {
      canvas.width = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
      const state = stateRef.current
      if (state) initParticles(state, canvas)
    })
    ro.observe(canvas)
    return () => ro.disconnect()
  }, [])

  return <canvas ref={canvasRef} className="w-full h-full cursor-crosshair" />
}
