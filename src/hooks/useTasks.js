import { useState, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'birb-tasks'

function createTask(text, order) {
  return {
    id: crypto.randomUUID(),
    text: text.trim(),
    priority: false,
    priorityOrder: 0,
    order,
    createdAt: Date.now(),
  }
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function save(tasks) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  } catch {
    // localStorage full — silently fail, keep in-memory state
  }
}

export function useTasks() {
  const [tasks, setTasks] = useState(load)

  useEffect(() => {
    save(tasks)
  }, [tasks])

  const addTask = useCallback((text) => {
    if (!text.trim()) return
    setTasks(prev => {
      const maxOrder = prev.filter(t => !t.priority).reduce((m, t) => Math.max(m, t.order), -1)
      return [...prev, createTask(text, maxOrder + 1)]
    })
  }, [])

  const addTasks = useCallback((bulkText) => {
    const lines = bulkText.split('\n').map(l => l.trim()).filter(Boolean)
    if (lines.length === 0) return
    setTasks(prev => {
      let maxOrder = prev.filter(t => !t.priority).reduce((m, t) => Math.max(m, t.order), -1)
      const newTasks = lines.map(line => {
        maxOrder += 1
        return createTask(line, maxOrder)
      })
      return [...prev, ...newTasks]
    })
  }, [])

  const togglePriority = useCallback((id) => {
    setTasks(prev => {
      const task = prev.find(t => t.id === id)
      if (!task) return prev

      if (!task.priority) {
        const maxPriorityOrder = prev
          .filter(t => t.priority)
          .reduce((m, t) => Math.max(m, t.priorityOrder), -1)
        return prev.map(t =>
          t.id === id ? { ...t, priority: true, priorityOrder: maxPriorityOrder + 1 } : t
        )
      } else {
        const maxOrder = prev
          .filter(t => !t.priority)
          .reduce((m, t) => Math.max(m, t.order), -1)
        return prev.map(t =>
          t.id === id ? { ...t, priority: false, priorityOrder: 0, order: maxOrder + 1 } : t
        )
      }
    })
  }, [])

  const completeTask = useCallback((id) => {
    setTasks(prev => prev.filter(t => t.id !== id))
  }, [])

  const clearTasks = useCallback(() => {
    setTasks([])
  }, [])

  const reorderPriorityTasks = useCallback((activeId, overId) => {
    setTasks(prev => {
      const priorityTasks = prev
        .filter(t => t.priority)
        .sort((a, b) => a.priorityOrder - b.priorityOrder)

      const activeIndex = priorityTasks.findIndex(t => t.id === activeId)
      const overIndex = priorityTasks.findIndex(t => t.id === overId)
      if (activeIndex === -1 || overIndex === -1) return prev

      const reordered = [...priorityTasks]
      const [moved] = reordered.splice(activeIndex, 1)
      reordered.splice(overIndex, 0, moved)

      const orderMap = {}
      reordered.forEach((t, i) => { orderMap[t.id] = i })

      return prev.map(t =>
        t.priority ? { ...t, priorityOrder: orderMap[t.id] } : t
      )
    })
  }, [])

  const reorderRegularTasks = useCallback((activeId, overId) => {
    setTasks(prev => {
      const regularTasks = prev
        .filter(t => !t.priority)
        .sort((a, b) => a.order - b.order)

      const activeIndex = regularTasks.findIndex(t => t.id === activeId)
      const overIndex = regularTasks.findIndex(t => t.id === overId)
      if (activeIndex === -1 || overIndex === -1) return prev

      const reordered = [...regularTasks]
      const [moved] = reordered.splice(activeIndex, 1)
      reordered.splice(overIndex, 0, moved)

      const orderMap = {}
      reordered.forEach((t, i) => { orderMap[t.id] = i })

      return prev.map(t =>
        !t.priority ? { ...t, order: orderMap[t.id] } : t
      )
    })
  }, [])

  return {
    tasks,
    addTask,
    addTasks,
    togglePriority,
    completeTask,
    clearTasks,
    reorderPriorityTasks,
    reorderRegularTasks,
  }
}
