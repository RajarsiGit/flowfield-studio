import { useState, useCallback } from 'react'
import ModeSelector from './components/ModeSelector'
import ControlPanel from './components/ControlPanel'
import Loader from './components/Loader'
import FlowFieldCanvas from './canvases/FlowFieldCanvas'
import ParticlesCanvas from './canvases/ParticlesCanvas'
import FractalCanvas from './canvases/FractalCanvas'

const DEFAULTS = {
  flow: {
    particleCount: 2000,
    speed: 1,
    fieldScale: 1.5,
    turbulence: 1,
    trailLength: 0.97,
    colorScheme: 'plasma',
  },
  particles: {
    particleCount: 800,
    speed: 1.2,
    gravity: 1.5,
    turbulence: 0.5,
    trailLength: 0.92,
    colorScheme: 'plasma',
  },
  fractal: {
    iterations: 0.5,
    zoom: 0.5,
    speed: 1,
    turbulence: 0.5,
    colorScheme: 'plasma',
  },
}

const TIPS = {
  flow: 'Particles follow a noise-driven vector field.',
  particles: 'Click the canvas to place gravity attractors (max 5).',
  fractal: 'Scroll to zoom · Drag to pan · Julia C animates over time.',
}

export default function App() {
  const [loading, setLoading] = useState(true)
  const [mode, setMode] = useState('flow')
  const [params, setParams] = useState({ ...DEFAULTS.flow })
  const [clearSignal, setClearSignal] = useState(0)
  const [paused, setPaused] = useState(false)
  const [saveSignal, setSaveSignal] = useState(0)
  const [removeAttractorSignal, setRemoveAttractorSignal] = useState(0)

  const handleModeChange = useCallback(m => {
    setMode(m)
    setParams({ ...DEFAULTS[m] })
    setPaused(false)
  }, [])

  const handleParam = useCallback((key, value) => {
    setParams(p => ({ ...p, [key]: value }))
  }, [])

  const handleReset = useCallback(() => {
    setParams({ ...DEFAULTS[mode] })
  }, [mode])

  const handleClear = useCallback(() => {
    setClearSignal(s => s + 1)
  }, [])

  const handlePause = useCallback(() => setPaused(p => !p), [])
  const handleSave = useCallback(() => setSaveSignal(s => s + 1), [])
  const handleRemoveAttractor = useCallback(() => setRemoveAttractorSignal(s => s + 1), [])

  return (
    <div className="flex flex-col w-screen h-screen overflow-hidden bg-[#0a0a0f]">
      {loading && <Loader onFinish={() => setLoading(false)} />}

      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 shrink-0">
        <div className="flex flex-col">
          <span className="text-sm font-mono text-white/90 tracking-tight">Flowfield Studio</span>
          <span className="text-[10px] text-white/30 font-mono">generative art playground</span>
        </div>
        <ModeSelector current={mode} onChange={handleModeChange} />
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[10px] text-white/30 font-mono">live</span>
        </div>
      </div>

      {/* Main layout */}
      <div className="flex flex-1 gap-4 px-4 pb-4 overflow-hidden">
        {/* Canvas */}
        <div className="flex-1 rounded-2xl overflow-hidden border border-white/5 relative">
          {mode === 'flow' && <FlowFieldCanvas params={params} clearSignal={clearSignal} paused={paused} saveSignal={saveSignal} />}
          {mode === 'particles' && <ParticlesCanvas params={params} clearSignal={clearSignal} paused={paused} saveSignal={saveSignal} removeAttractorSignal={removeAttractorSignal} />}
          {mode === 'fractal' && <FractalCanvas params={params} paused={paused} saveSignal={saveSignal} />}

          {/* Corner watermark */}
          <div className="absolute bottom-3 left-4 pointer-events-none">
            <span className="text-[9px] text-white/15 font-mono tracking-widest uppercase">
              {mode === 'flow' ? 'Perlin Flow Field' : mode === 'particles' ? 'N-Body Gravity' : 'Julia Set'}
            </span>
          </div>
        </div>

        {/* Controls */}
        <ControlPanel
          mode={mode}
          params={params}
          onParam={handleParam}
          onReset={handleReset}
          onClear={handleClear}
          onPause={handlePause}
          onSave={handleSave}
          onRemoveAttractor={handleRemoveAttractor}
          paused={paused}
          tip={TIPS[mode]}
        />
      </div>
    </div>
  )
}
