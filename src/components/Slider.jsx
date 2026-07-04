export default function Slider({ label, value, min, max, step = 0.01, onChange, format }) {
  const display = format ? format(value) : value.toFixed(2)
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between items-baseline">
        <span className="text-[10px] text-white/50 uppercase tracking-widest">{label}</span>
        <span className="text-[11px] text-indigo-300 font-mono tabular-nums">{display}</span>
      </div>
      <input
        type="range"
        className="slider-track"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
      />
    </div>
  )
}
