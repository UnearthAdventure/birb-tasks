import { useState } from 'react'
import { extractTasks } from '../lib/anthropic.js'

const API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY ?? ''

/**
 * @param {{
 *   isOpen: boolean,
 *   onAddTasks: (tasks: string[]) => void,
 * }} props
 */
export function BrainDumpPanel({ isOpen, onAddTasks }) {
  const [dump, setDump] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [extracted, setExtracted] = useState([])
  const [selected, setSelected] = useState([])
  const [phase, setPhase] = useState('input') // 'input' | 'review'

  if (!isOpen) return null

  async function handleExtract() {
    if (!API_KEY) {
      setError('> ERROR: VITE_ANTHROPIC_API_KEY not set')
      return
    }
    if (!dump.trim()) return
    setLoading(true)
    setError(null)
    try {
      const tasks = await extractTasks(dump, API_KEY)
      setExtracted(tasks)
      setSelected(tasks.slice())
      setPhase('review')
    } catch (err) {
      setError(`> API_FAIL: birb could not parse ur dump. try again?\n${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  function toggleSelected(task) {
    setSelected(prev =>
      prev.includes(task) ? prev.filter(t => t !== task) : [...prev, task]
    )
  }

  function handleAddSelected() {
    if (selected.length === 0) return
    onAddTasks(selected)
    setDump('')
    setExtracted([])
    setSelected([])
    setPhase('input')
  }

  return (
    <div className="border-b border-[rgba(0,255,65,0.2)] bg-[rgba(0,255,65,0.02)] px-4 py-4">
      {phase === 'input' && (
        <>
          <div className="font-pixel text-[8px] text-[rgba(0,255,65,0.5)] mb-2 tracking-widest">
            BRAIN DUMP
          </div>
          <textarea
            value={dump}
            onChange={e => setDump(e.target.value)}
            placeholder="dump ur thoughts here... tasks, ideas, random stuff. birb will sort it out."
            rows={5}
            className="
              w-full bg-transparent border border-[rgba(0,255,65,0.2)]
              text-[#00ff41] placeholder-[#333] font-mono text-sm
              p-3 resize-none outline-none
              focus:border-[rgba(0,255,65,0.5)]
              transition-colors
            "
          />
          {error && (
            <div className="mt-2 font-mono text-sm text-[#ff4444] whitespace-pre-line">{error}</div>
          )}
          <button
            onClick={handleExtract}
            disabled={loading || !dump.trim()}
            className="
              mt-3 border border-[#00ff41] text-[#00ff41] font-pixel text-[8px]
              px-4 py-2 tracking-widest
              hover:bg-[rgba(0,255,65,0.1)] disabled:opacity-30 disabled:cursor-not-allowed
              transition-all
            "
          >
            {loading ? 'EXTRACTING...' : 'EXTRACT TASKS'}
          </button>
        </>
      )}

      {phase === 'review' && (
        <>
          <div className="font-pixel text-[8px] text-[rgba(0,255,65,0.5)] mb-3 tracking-widest">
            SELECT TASKS TO ADD
          </div>
          <div className="space-y-1 mb-4">
            {extracted.map((task, i) => (
              <label key={i} className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={selected.includes(task)}
                  onChange={() => toggleSelected(task)}
                  className="accent-[#00ff41]"
                />
                <span className={`font-mono text-sm ${selected.includes(task) ? 'text-[#00ff41]' : 'text-[#444]'}`}>
                  {task}
                </span>
              </label>
            ))}
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleAddSelected}
              disabled={selected.length === 0}
              className="
                border border-[#00ff41] text-[#00ff41] font-pixel text-[8px]
                px-4 py-2 tracking-widest
                hover:bg-[rgba(0,255,65,0.1)] disabled:opacity-30 disabled:cursor-not-allowed
                transition-all
              "
            >
              ADD SELECTED ({selected.length})
            </button>
            <button
              onClick={() => { setPhase('input'); setExtracted([]); setSelected([]) }}
              className="
                border border-[#444] text-[#444] font-pixel text-[8px]
                px-4 py-2 tracking-widest
                hover:border-[#666] hover:text-[#666]
                transition-all
              "
            >
              BACK
            </button>
          </div>
        </>
      )}
    </div>
  )
}
