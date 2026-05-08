import { useState, useRef } from 'react'

/**
 * @param {{ onAdd: (text: string) => void }} props
 */
export function TaskInput({ onAdd }) {
  const [value, setValue] = useState('')
  const inputRef = useRef(null)

  function handleSubmit(e) {
    e.preventDefault()
    if (!value.trim()) return
    onAdd(value)
    setValue('')
    inputRef.current?.focus()
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') handleSubmit(e)
  }

  return (
    <div className="flex gap-2 mt-4 px-2">
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={e => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="type a task... (paste multiple lines for bulk add)"
        className="
          flex-1 bg-transparent border border-[rgba(0,255,65,0.3)]
          text-[#00ff41] placeholder-[#444444] font-mono text-sm
          px-3 py-2 outline-none
          focus:border-[#00ff41] focus:shadow-[0_0_8px_rgba(0,255,65,0.3)]
          transition-all duration-150
        "
        autoComplete="off"
        spellCheck="false"
      />
      <button
        onClick={handleSubmit}
        className="
          border border-[#00ff41] text-[#00ff41] font-pixel text-[9px]
          px-4 py-2 tracking-widest
          hover:bg-[rgba(0,255,65,0.1)] hover:shadow-[0_0_8px_rgba(0,255,65,0.5)]
          active:bg-[rgba(0,255,65,0.2)]
          transition-all duration-100
        "
      >
        ADD
      </button>
    </div>
  )
}
