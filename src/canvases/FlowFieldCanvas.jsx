import { useEffect, useRef } from 'react'
import { createFlowFieldState, initFlowField, stepFlowField } from '../algorithms/flowField'

export default function FlowFieldCanvas({ params, clearSignal, paused, saveSignal }) {
  const canvasRef = useRef(null)
  const stateRef = useRef(null)
  const rafRef = useRef(null)
  const pausedRef = useRef(false)

  // Init / reinit when particleCount changes
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const state = createFlowFieldState(params)
    stateRef.current = state
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#0a0a0f'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    initFlowField(state, canvas)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.particleCount])

  // Sync live params without reinit
  useEffect(() => {
    if (stateRef.current) stateRef.current.params = params
  }, [params])

  useEffect(() => { pausedRef.current = paused }, [paused])

  // Clear signal
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#0a0a0f'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }, [clearSignal])

  // Save signal
  useEffect(() => {
    if (!saveSignal) return
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = `flowfield-${Date.now()}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }, [saveSignal])

  // Animation loop
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const loop = () => {
      const state = stateRef.current
      if (state?.initialized && !pausedRef.current) {
        stepFlowField(state, canvas.getContext('2d'), canvas)
      }
      rafRef.current = requestAnimationFrame(loop)
    }
    rafRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  // Resize
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ro = new ResizeObserver(() => {
      canvas.width = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
      const state = stateRef.current
      if (state) initFlowField(state, canvas)
    })
    ro.observe(canvas)
    return () => ro.disconnect()
  }, [])

  return <canvas ref={canvasRef} className="w-full h-full" />
}
