import Slider from './Slider'

const COLOR_SCHEMES = ['plasma', 'ocean', 'fire', 'mono']

const SCHEME_COLORS = {
  plasma: 'from-violet-500 to-pink-500',
  ocean: 'from-cyan-500 to-blue-600',
  fire: 'from-orange-500 to-red-600',
  mono: 'from-slate-400 to-slate-600',
}

export default function ControlPanel({ mode, params, onParam, onReset, onClear, onPause, onSave, onRemoveAttractor, paused, tip }) {
  const isFlow = mode === 'flow'
  const isPart = mode === 'particles'
  const isFrac = mode === 'fractal'

  return (
    <div className="panel-bg rounded-2xl p-4 flex flex-col gap-5 w-64 shrink-0">
      <div className="flex flex-col gap-1">
        <span className="text-[9px] uppercase tracking-widest text-white/30">Color Palette</span>
        <div className="grid grid-cols-4 gap-1">
          {COLOR_SCHEMES.map(s => (
            <button
              key={s}
              onClick={() => onParam('colorScheme', s)}
              className={`h-6 rounded text-[9px] font-mono bg-gradient-to-r ${SCHEME_COLORS[s]} transition-all duration-200 ${params.colorScheme === s ? 'ring-2 ring-white/60 scale-105' : 'opacity-50 hover:opacity-80'}`}
              title={s}
            />
          ))}
        </div>
        <div className="text-[10px] text-indigo-300/70 text-center">{params.colorScheme}</div>
      </div>

      <div className="flex flex-col gap-3">
        <Slider label="Speed" value={params.speed} min={0.1} max={3} onChange={v => onParam('speed', v)} />
        {(isFlow || isPart) && (
          <Slider label="Particles" value={params.particleCount} min={100} max={isFlow ? 5000 : 2000} step={50} onChange={v => onParam('particleCount', Math.round(v))} format={v => v.toFixed(0)} />
        )}
        {isFlow && (
          <>
            <Slider label="Field Scale" value={params.fieldScale} min={0.5} max={5} onChange={v => onParam('fieldScale', v)} />
            <Slider label="Turbulence" value={params.turbulence} min={0.1} max={3} onChange={v => onParam('turbulence', v)} />
            <Slider label="Trail" value={params.trailLength} min={0.01} max={0.99} onChange={v => onParam('trailLength', v)} />
          </>
        )}
        {isPart && (
          <>
            <Slider label="Gravity" value={params.gravity} min={0.1} max={5} onChange={v => onParam('gravity', v)} />
            <Slider label="Turbulence" value={params.turbulence} min={0} max={3} onChange={v => onParam('turbulence', v)} />
            <Slider label="Trail" value={params.trailLength} min={0.01} max={0.99} onChange={v => onParam('trailLength', v)} />
          </>
        )}
        {isFrac && (
          <>
            <Slider label="Iterations" value={params.iterations} min={0.1} max={1} onChange={v => onParam('iterations', v)} format={v => Math.round(v * 150).toString()} />
            <Slider label="Zoom" value={params.zoom} min={0} max={1} onChange={v => onParam('zoom', v)} format={v => (Math.pow(2, v * 3 - 1.5)).toFixed(2) + '×'} />
            <Slider label="Anim Speed" value={params.speed} min={0.1} max={3} onChange={v => onParam('speed', v)} />
            <Slider label="Julia Radius" value={params.turbulence} min={0.1} max={1} onChange={v => onParam('turbulence', v)} />
          </>
        )}
      </div>

      <div className="flex flex-col gap-2 mt-auto">
        {tip && (
          <p className="text-[9px] text-white/30 leading-relaxed text-center italic border-t border-white/10 pt-2">
            {tip}
          </p>
        )}
        <div className="grid grid-cols-2 gap-1.5">
          <button onClick={onPause} className="text-[10px] text-white/40 hover:text-white/70 transition-colors py-1 border border-white/10 rounded-lg hover:border-white/30">
            {paused ? 'Resume' : 'Pause'}
          </button>
          <button onClick={onSave} className="text-[10px] text-white/40 hover:text-white/70 transition-colors py-1 border border-white/10 rounded-lg hover:border-white/30">
            Save PNG
          </button>
        </div>
        {isPart && (
          <button onClick={onRemoveAttractor} className="text-[10px] text-white/40 hover:text-white/70 transition-colors py-1 border border-white/10 rounded-lg hover:border-white/30">
            Remove Attractor
          </button>
        )}
        {(isFlow || isPart) && (
          <button onClick={onClear} className="text-[10px] text-white/40 hover:text-white/70 transition-colors py-1 border border-white/10 rounded-lg hover:border-white/30">
            Clear Canvas
          </button>
        )}
        <button onClick={onReset} className="text-[10px] text-white/40 hover:text-white/70 transition-colors py-1 border border-white/10 rounded-lg hover:border-white/30">
          Reset Defaults
        </button>
      </div>
    </div>
  )
}
