import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { TaskItem } from './TaskItem.jsx'

/**
 * @param {{
 *   tasks: Array,
 *   onComplete: (id: string) => void,
 *   onTogglePriority: (id: string) => void,
 *   onReorderPriority: (activeId: string, overId: string) => void,
 *   onReorderRegular: (activeId: string, overId: string) => void,
 * }} props
 */
export function TaskList({ tasks, onComplete, onTogglePriority, onReorderPriority, onReorderRegular }) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const priorityTasks = tasks
    .filter(t => t.priority)
    .sort((a, b) => a.priorityOrder - b.priorityOrder)

  const regularTasks = tasks
    .filter(t => !t.priority)
    .sort((a, b) => a.order - b.order)

  function handleDragEnd(event, section) {
    const { active, over } = event
    if (!over || active.id === over.id) return
    if (section === 'priority') {
      onReorderPriority(active.id, over.id)
    } else {
      onReorderRegular(active.id, over.id)
    }
  }

  return (
    <div className="px-2 pb-32">
      {/* Priority section */}
      {priorityTasks.length > 0 && (
        <div className="mb-4">
          <div className="section-label mb-2 px-1">▓ PRIORITY</div>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={e => handleDragEnd(e, 'priority')}
          >
            <SortableContext
              items={priorityTasks.map(t => t.id)}
              strategy={verticalListSortingStrategy}
            >
              {priorityTasks.map(task => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onComplete={onComplete}
                  onTogglePriority={onTogglePriority}
                />
              ))}
            </SortableContext>
          </DndContext>
        </div>
      )}

      {/* Divider between sections */}
      {priorityTasks.length > 0 && regularTasks.length > 0 && (
        <div className="border-t border-dashed border-[rgba(0,255,65,0.15)] my-3" />
      )}

      {/* Regular tasks section */}
      {regularTasks.length > 0 && (
        <div>
          <div className="section-label mb-2 px-1">▓ TASKS</div>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={e => handleDragEnd(e, 'regular')}
          >
            <SortableContext
              items={regularTasks.map(t => t.id)}
              strategy={verticalListSortingStrategy}
            >
              {regularTasks.map(task => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onComplete={onComplete}
                  onTogglePriority={onTogglePriority}
                />
              ))}
            </SortableContext>
          </DndContext>
        </div>
      )}

      {/* Empty state */}
      {tasks.length === 0 && (
        <div className="text-center py-16 text-[#333] font-mono text-sm">
          <div className="mb-2">&gt; no tasks loaded</div>
          <div>&gt; add one below_<span className="cursor-blink" /></div>
        </div>
      )}
    </div>
  )
}
