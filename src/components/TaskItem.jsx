import { useState } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

/**
 * @param {{
 *   task: { id: string, text: string, priority: boolean },
 *   onComplete: (id: string) => void,
 *   onTogglePriority: (id: string) => void,
 * }} props
 */
export function TaskItem({ task, onComplete, onTogglePriority }) {
  const [flashing, setFlashing] = useState(false)

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  }

  function handleComplete() {
    setFlashing(true)
    setTimeout(() => {
      onComplete(task.id)
    }, 120)
  }

  const isPriority = task.priority

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        flex items-center gap-3 px-3 py-2 mb-1 group
        border transition-all duration-100
        ${flashing ? 'task-flash' : ''}
        ${isPriority
          ? 'priority-accent border-[rgba(255,255,0,0.2)] bg-[rgba(255,255,0,0.04)]'
          : 'border-transparent hover:border-[rgba(0,255,65,0.15)]'
        }
      `}
    >
      {/* Star button */}
      <button
        onClick={() => onTogglePriority(task.id)}
        className={`
          text-sm flex-shrink-0 transition-all duration-100
          ${isPriority
            ? 'text-[#ffff00] crt-glow-yellow'
            : 'text-[#444] hover:text-[#888]'
          }
        `}
        title={isPriority ? 'Remove priority' : 'Mark as priority'}
      >
        ★
      </button>

      {/* Checkbox */}
      <button
        onClick={handleComplete}
        className={`
          w-4 h-4 flex-shrink-0 border transition-all duration-100
          ${isPriority
            ? 'border-[rgba(255,255,0,0.5)] hover:border-[#ffff00] hover:bg-[rgba(255,255,0,0.1)]'
            : 'border-[rgba(0,255,65,0.3)] hover:border-[#00ff41] hover:bg-[rgba(0,255,65,0.1)]'
          }
        `}
        title="Complete task"
        aria-label={`Complete: ${task.text}`}
      />

      {/* Task text */}
      <span
        className={`
          flex-1 font-mono text-sm
          ${isPriority ? 'text-[#ffff00]' : 'text-[rgba(0,255,65,0.8)]'}
        `}
      >
        {task.text}
      </span>

      {/* Drag handle */}
      <button
        {...attributes}
        {...listeners}
        className="
          text-[#333] hover:text-[#555] flex-shrink-0
          cursor-grab active:cursor-grabbing
          font-mono text-base leading-none px-1
          opacity-0 group-hover:opacity-100 transition-opacity
        "
        title="Drag to reorder"
      >
        ≡
      </button>
    </div>
  )
}
