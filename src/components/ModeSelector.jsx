const MODES = [
  { id: 'flow', label: 'Flow Field', icon: '∿' },
  { id: 'particles', label: 'Gravity Orbits', icon: '⊚' },
  { id: 'fractal', label: 'Julia Set', icon: '❋' },
]

export default function ModeSelector({ current, onChange }) {
  return (
    <div className="panel-bg rounded-2xl px-3 py-2 flex gap-2">
      {MODES.map(m => (
        <button
          key={m.id}
          onClick={() => onChange(m.id)}
          className={`mode-btn flex items-center gap-1.5 ${current === m.id ? 'mode-btn-active' : 'mode-btn-inactive'}`}
        >
          <span className="text-base leading-none">{m.icon}</span>
          <span>{m.label}</span>
        </button>
      ))}
    </div>
  )
}
