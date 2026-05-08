import { BudgieCanvas } from './BudgieCanvas.jsx'
import { PomodoroTimer } from './PomodoroTimer.jsx'

/**
 * @param {{
 *   budgieState: string,
 *   speech: string,
 *   speechKey: number,
 *   pomodoroDisplay: string,
 *   pomodoroRunning: boolean,
 *   pomodoroMode: string,
 *   onPomodoroToggle: () => void,
 * }} props
 */
export function BudgieWidget({
  budgieState,
  speech,
  speechKey,
  pomodoroDisplay,
  pomodoroRunning,
  pomodoroMode,
  onPomodoroToggle,
}) {
  return (
    <div
      className="
        fixed bottom-6 right-6 z-50
        w-[140px] pixel-border-bright bg-[#0a0a1a]
        p-3 flex flex-col items-center gap-2
        shadow-[0_0_20px_rgba(0,255,65,0.15)]
      "
    >
      {/* Label */}
      <div className="font-pixel text-[7px] text-[rgba(0,255,65,0.5)] tracking-widest self-start">
        BIRB.EXE
      </div>

      {/* Canvas sprite — fixed container size to prevent layout shift */}
      <div className="w-[96px] h-[96px] overflow-hidden">
        <BudgieCanvas state={budgieState} size={96} />
      </div>

      {/* Speech bubble */}
      <div
        key={speechKey}
        className="
          speech-fade w-full border border-[rgba(0,255,65,0.2)]
          bg-[rgba(0,255,65,0.04)] px-2 py-1
          font-mono text-[9px] text-[#00ff41]
          leading-tight min-h-[28px]
        "
      >
        &gt; {speech}
      </div>

      {/* Pomodoro timer */}
      <PomodoroTimer
        display={pomodoroDisplay}
        isRunning={pomodoroRunning}
        mode={pomodoroMode}
        onToggle={onPomodoroToggle}
      />
    </div>
  )
}
