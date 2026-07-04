import { useEffect, useState } from 'react'

const MIN_VISIBLE_MS = 900
const FADE_MS = 400

export default function Loader({ onFinish }) {
  const [fading, setFading] = useState(false)

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFading(true), MIN_VISIBLE_MS)
    const doneTimer = setTimeout(() => onFinish(), MIN_VISIBLE_MS + FADE_MS)
    return () => {
      clearTimeout(fadeTimer)
      clearTimeout(doneTimer)
    }
  }, [onFinish])

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-[#0a0a0f] transition-opacity duration-[400ms]"
      style={{ opacity: fading ? 0 : 1 }}
    >
      <div
        className="w-10 h-10 rounded-full animate-spin"
        style={{
          border: '2px solid rgba(255,255,255,0.08)',
          borderTopColor: '#a855f7',
          borderRightColor: '#6366f1',
        }}
      />
      <div className="flex flex-col items-center">
        <span className="text-sm font-mono text-white/90 tracking-tight">Flowfield Studio</span>
        <span className="text-[10px] text-white/30 font-mono">warming up the particles</span>
      </div>
    </div>
  )
}
