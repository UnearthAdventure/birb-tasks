/**
 * @param {{
 *   display: string,
 *   isRunning: boolean,
 *   mode: 'work' | 'break',
 *   onToggle: () => void,
 * }} props
 */
export function PomodoroTimer({ display, isRunning, mode, onToggle }) {
  return (
    <div className="border-t border-[rgba(0,255,65,0.2)] pt-2 mt-2">
      <div
        onClick={onToggle}
        className="
          flex items-center justify-between px-1 cursor-pointer
          hover:bg-[rgba(0,255,65,0.05)] transition-colors rounded
        "
        title={isRunning ? 'Pause timer' : 'Start timer'}
      >
        <span className="font-pixel text-[7px] text-[#444] tracking-wider">
          {mode === 'work' ? 'FOCUS' : 'BREAK'}
        </span>
        <span className={`font-pixel text-[9px] ${isRunning ? 'text-[#00ff41] crt-glow' : 'text-[#444]'}`}>
          {display}
        </span>
        <span className="font-pixel text-[7px] text-[#333]">
          {isRunning ? '⏸' : '▶'}
        </span>
      </div>
    </div>
  )
}
