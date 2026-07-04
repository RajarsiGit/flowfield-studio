import { useEffect, useRef } from 'react'
import { createFractalState, initFractal, stepFractal, fractalZoom, fractalPan } from '../algorithms/fractal'

export default function FractalCanvas({ params, paused, saveSignal }) {
  const canvasRef = useRef(null)
  const stateRef = useRef(null)
  const rafRef = useRef(null)
  const dragRef = useRef(null)
  const pausedRef = useRef(false)

  useEffect(() => {
    const state = createFractalState(params)
    stateRef.current = state
    initFractal(state)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (stateRef.current) {
      stateRef.current.params = params
    }
  }, [params])

  useEffect(() => { pausedRef.current = paused }, [paused])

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
    const canvas = canvasRef.current
    if (!canvas) return
    const loop = () => {
      const state = stateRef.current
      if (state?.initialized && !pausedRef.current) stepFractal(state, canvas.getContext('2d'), canvas)
      rafRef.current = requestAnimationFrame(loop)
    }
    rafRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  // Scroll to zoom
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const onWheel = e => {
      e.preventDefault()
      fractalZoom(stateRef.current, e.deltaY)
    }
    canvas.addEventListener('wheel', onWheel, { passive: false })
    return () => canvas.removeEventListener('wheel', onWheel)
  }, [])

  // Drag to pan
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const onDown = e => { dragRef.current = { x: e.clientX, y: e.clientY } }
    const onMove = e => {
      if (!dragRef.current) return
      const dx = e.clientX - dragRef.current.x
      const dy = e.clientY - dragRef.current.y
      fractalPan(stateRef.current, -dx, -dy, canvas)
      dragRef.current = { x: e.clientX, y: e.clientY }
    }
    const onUp = () => { dragRef.current = null }
    canvas.addEventListener('mousedown', onDown)
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    return () => {
      canvas.removeEventListener('mousedown', onDown)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ro = new ResizeObserver(() => {
      canvas.width = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
    })
    ro.observe(canvas)
    return () => ro.disconnect()
  }, [])

  return <canvas ref={canvasRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
}
