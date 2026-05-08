import { useEffect, useState, useRef } from 'react'
import { BudgieCanvas } from './BudgieCanvas.jsx'

const CONFETTI_COLORS = ['#00ff41', '#ffff00', '#00aaff', '#ff44aa', '#ffffff']

function makeConfetti(count = 30) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    delay: Math.random() * 0.8,
    duration: 1.5 + Math.random() * 1.5,
    color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
    size: 4 + Math.floor(Math.random() * 6),
  }))
}

/**
 * @param {{
 *   visible: boolean,
 *   isEndOfDay: boolean,
 *   completionLine: string,
 *   remainingCount: number,
 *   onDismiss: () => void,
 * }} props
 */
export function CelebrationOverlay({ visible, isEndOfDay, completionLine, remainingCount, onDismiss }) {
  const [line1, setLine1] = useState(false)
  const [line2, setLine2] = useState(false)
  const [line3, setLine3] = useState(false)
  const [confetti] = useState(() => makeConfetti(isEndOfDay ? 50 : 20))
  const timerRef = useRef(null)

  useEffect(() => {
    if (!visible) {
      setLine1(false); setLine2(false); setLine3(false)
      return
    }

    setLine1(false); setLine2(false); setLine3(false)
    const t1 = setTimeout(() => setLine1(true), 100)
    const t2 = setTimeout(() => setLine2(true), 500)
    const t3 = setTimeout(() => setLine3(true), 900)

    const duration = isEndOfDay ? 5000 : 2500
    timerRef.current = setTimeout(onDismiss, duration)

    return () => {
      clearTimeout(t1); clearTimeout(t2); clearTimeout(t3)
      clearTimeout(timerRef.current)
    }
  }, [visible, isEndOfDay, onDismiss])

  useEffect(() => {
    if (!visible) return
    function handleKey() { onDismiss() }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [visible, onDismiss])

  if (!visible) return null

  return (
    <div
      className="fixed inset-0 z-[100] bg-[#0a0a1a] flex flex-col items-center justify-center cursor-pointer"
      onClick={onDismiss}
      style={{ border: '2px solid #00ff41', boxShadow: '0 0 40px rgba(0,255,65,0.3) inset' }}
    >
      {/* Confetti */}
      {confetti.map(p => (
        <div
          key={p.id}
          className="confetti-particle"
          style={{
            left: `${p.x}%`,
            top: 0,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}

      {/* Budgie — large, centred */}
      <div className="mb-8">
        <BudgieCanvas state={isEndOfDay ? 'endOfDay' : 'celebrating'} size={128} />
      </div>

      {/* Text sequence */}
      <div className="font-mono text-center space-y-3">
        {line1 && (
          <div className="font-pixel text-[14px] text-[#ffff00] crt-glow-yellow tracking-widest">
            TASK_DESTROY: SUCCESS
          </div>
        )}
        {line2 && (
          <div className="text-[#00ff41] text-lg crt-glow">
            {completionLine}
          </div>
        )}
        {line3 && !isEndOfDay && (
          <div className="text-[#444] text-sm">
            {remainingCount === 0
              ? '> all tasks complete'
              : `> ${remainingCount} task${remainingCount === 1 ? '' : 's'} remaining`}
          </div>
        )}
        {line3 && isEndOfDay && (
          <div className="text-[#444] text-sm">
            {'> ALL SYSTEMS CLEAR. birb.exe is emotional.'}
          </div>
        )}
      </div>

      <div className="mt-12 text-[#333] font-mono text-xs">
        [click or press any key to continue]
      </div>
    </div>
  )
}
