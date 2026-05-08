/**
 * @param {{
 *   brainDumpOpen: boolean,
 *   onToggleBrainDump: () => void,
 *   onClear: () => void,
 *   taskCount: number,
 * }} props
 */
export function Header({ brainDumpOpen, onToggleBrainDump, onClear, taskCount }) {
  function handleClear() {
    if (taskCount === 0) return
    onClear()
  }

  return (
    <header className="border-b border-[rgba(0,255,65,0.2)] px-4 py-3 flex items-center justify-between">
      {/* Logo / title */}
      <div className="font-pixel text-[11px] text-[#00ff41] crt-glow tracking-widest">
        ▓ BIRB.EXE
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4">
        {/* Task count */}
        <span className="font-mono text-[#444] text-xs">
          {taskCount} task{taskCount !== 1 ? 's' : ''}
        </span>

        {/* Brain dump toggle */}
        <button
          onClick={onToggleBrainDump}
          className={`
            font-pixel text-[8px] tracking-widest px-3 py-1 border transition-all
            ${brainDumpOpen
              ? 'border-[#00ff41] text-[#00ff41] bg-[rgba(0,255,65,0.1)]'
              : 'border-[rgba(0,255,65,0.3)] text-[rgba(0,255,65,0.5)] hover:border-[#00ff41] hover:text-[#00ff41]'
            }
          `}
        >
          brain dump {brainDumpOpen ? '▴' : '▾'}
        </button>

        {/* Clear button */}
        <button
          onClick={handleClear}
          disabled={taskCount === 0}
          className="
            font-pixel text-[8px] tracking-widest px-3 py-1 border
            border-[rgba(68,68,68,0.5)] text-[#444]
            hover:border-[rgba(255,68,68,0.5)] hover:text-[rgba(255,68,68,0.7)]
            disabled:opacity-20 disabled:cursor-not-allowed
            transition-all
          "
        >
          clear
        </button>
      </div>
    </header>
  )
}
