import { useState, useCallback, useEffect } from 'react'
import { useTasks } from './hooks/useTasks.js'
import { useBudgie } from './hooks/useBudgie.js'
import { usePomodoro } from './hooks/usePomodoro.js'
import { useInactivity } from './hooks/useInactivity.js'
import { Header } from './components/Header.jsx'
import { TaskList } from './components/TaskList.jsx'
import { TaskInput } from './components/TaskInput.jsx'
import { BudgieWidget } from './components/BudgieWidget.jsx'
import { CelebrationOverlay } from './components/CelebrationOverlay.jsx'
import { BrainDumpPanel } from './components/BrainDumpPanel.jsx'

export default function App() {
  const {
    tasks,
    addTask,
    addTasks,
    togglePriority,
    completeTask,
    clearTasks,
    reorderPriorityTasks,
    reorderRegularTasks,
  } = useTasks()

  const budgie = useBudgie()

  const pomodoro = usePomodoro({
    onBreak: budgie.onTimerBreak,
    onResume: budgie.onTimerResume,
  })

  const [brainDumpOpen, setBrainDumpOpen] = useState(false)
  const [celebration, setCelebration] = useState({
    visible: false,
    isEndOfDay: false,
    completionLine: '',
    remainingCount: 0,
  })

  // Random blink every ~4–6s
  useEffect(() => {
    const interval = setInterval(() => {
      budgie.onBlink()
    }, 4000 + Math.random() * 2000)
    return () => clearInterval(interval)
  }, [budgie.onBlink])

  useInactivity(budgie.onIdle)

  const handleComplete = useCallback((id) => {
    const remaining = tasks.filter(t => t.id !== id)
    const isEndOfDay = remaining.length === 0

    if (isEndOfDay) {
      budgie.onAllTasksDone()
    } else {
      budgie.onTaskComplete()
    }

    // Capture the speech line that was just set by the budgie hook
    // (speech is updated synchronously in state, but React batches renders,
    //  so we read it after the budgie callbacks have been called)
    setCelebration({
      visible: true,
      isEndOfDay,
      completionLine: budgie.speech,
      remainingCount: remaining.length,
    })

    completeTask(id)
  }, [tasks, budgie, completeTask])

  const handleDismissCelebration = useCallback(() => {
    setCelebration(prev => ({ ...prev, visible: false }))
  }, [])

  const handleTogglePriority = useCallback((id) => {
    togglePriority(id)
    budgie.onPriority()
  }, [togglePriority, budgie])

  const handleClear = useCallback(() => {
    budgie.onClear()
    clearTasks()
  }, [budgie, clearTasks])

  const handleAddFromBrainDump = useCallback((taskTexts) => {
    taskTexts.forEach(t => addTask(t))
    setBrainDumpOpen(false)
  }, [addTask])

  const handleAddTask = useCallback((text) => {
    if (text.includes('\n')) {
      addTasks(text)
    } else {
      addTask(text)
    }
  }, [addTask, addTasks])

  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a1a]">
      <Header
        brainDumpOpen={brainDumpOpen}
        onToggleBrainDump={() => setBrainDumpOpen(o => !o)}
        onClear={handleClear}
        taskCount={tasks.length}
      />

      <BrainDumpPanel
        isOpen={brainDumpOpen}
        onAddTasks={handleAddFromBrainDump}
      />

      <main className="flex-1 max-w-2xl w-full mx-auto pt-6">
        <TaskList
          tasks={tasks}
          onComplete={handleComplete}
          onTogglePriority={handleTogglePriority}
          onReorderPriority={reorderPriorityTasks}
          onReorderRegular={reorderRegularTasks}
        />
        <TaskInput onAdd={handleAddTask} />
      </main>

      <BudgieWidget
        budgieState={budgie.state}
        speech={budgie.speech}
        speechKey={budgie.speechKey}
        pomodoroDisplay={pomodoro.display}
        pomodoroRunning={pomodoro.isRunning}
        pomodoroMode={pomodoro.mode}
        onPomodoroToggle={pomodoro.toggle}
      />

      <CelebrationOverlay
        visible={celebration.visible}
        isEndOfDay={celebration.isEndOfDay}
        completionLine={celebration.completionLine}
        remainingCount={celebration.remainingCount}
        onDismiss={handleDismissCelebration}
      />
    </div>
  )
}
