import { describe, it, expect, beforeEach, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useTasks } from '../hooks/useTasks.js'

// Mock localStorage
const localStorageMock = (() => {
  let store = {}
  return {
    getItem: (key) => store[key] ?? null,
    setItem: (key, value) => { store[key] = String(value) },
    removeItem: (key) => { delete store[key] },
    clear: () => { store = {} },
  }
})()

Object.defineProperty(window, 'localStorage', { value: localStorageMock })

beforeEach(() => {
  localStorageMock.clear()
})

describe('useTasks', () => {
  it('starts with empty task list', () => {
    const { result } = renderHook(() => useTasks())
    expect(result.current.tasks).toEqual([])
  })

  it('addTask adds a single task', () => {
    const { result } = renderHook(() => useTasks())
    act(() => { result.current.addTask('Write report') })
    expect(result.current.tasks).toHaveLength(1)
    expect(result.current.tasks[0].text).toBe('Write report')
    expect(result.current.tasks[0].priority).toBe(false)
  })

  it('addTasks splits bulk text by newlines', () => {
    const { result } = renderHook(() => useTasks())
    act(() => { result.current.addTasks('Task one\nTask two\nTask three') })
    expect(result.current.tasks).toHaveLength(3)
    expect(result.current.tasks.map(t => t.text)).toEqual(['Task one', 'Task two', 'Task three'])
  })

  it('addTasks ignores empty lines', () => {
    const { result } = renderHook(() => useTasks())
    act(() => { result.current.addTasks('Task one\n\n\nTask two') })
    expect(result.current.tasks).toHaveLength(2)
  })

  it('togglePriority stars and unstars a task', () => {
    const { result } = renderHook(() => useTasks())
    act(() => { result.current.addTask('Write report') })
    const id = result.current.tasks[0].id
    act(() => { result.current.togglePriority(id) })
    expect(result.current.tasks[0].priority).toBe(true)
    act(() => { result.current.togglePriority(id) })
    expect(result.current.tasks[0].priority).toBe(false)
  })

  it('completeTask removes the task', () => {
    const { result } = renderHook(() => useTasks())
    act(() => { result.current.addTask('Write report') })
    const id = result.current.tasks[0].id
    act(() => { result.current.completeTask(id) })
    expect(result.current.tasks).toHaveLength(0)
  })

  it('clearTasks empties the list', () => {
    const { result } = renderHook(() => useTasks())
    act(() => { result.current.addTask('Task one') })
    act(() => { result.current.addTask('Task two') })
    act(() => { result.current.clearTasks() })
    expect(result.current.tasks).toHaveLength(0)
  })

  it('persists tasks to localStorage', () => {
    const { result } = renderHook(() => useTasks())
    act(() => { result.current.addTask('Persisted task') })
    const stored = JSON.parse(localStorageMock.getItem('birb-tasks'))
    expect(stored).toHaveLength(1)
    expect(stored[0].text).toBe('Persisted task')
  })

  it('loads tasks from localStorage on mount', () => {
    const seed = [{ id: 'abc', text: 'Seeded task', priority: false, priorityOrder: 0, order: 0, createdAt: Date.now() }]
    localStorageMock.setItem('birb-tasks', JSON.stringify(seed))
    const { result } = renderHook(() => useTasks())
    expect(result.current.tasks[0].text).toBe('Seeded task')
  })

  it('reorderPriorityTasks updates priorityOrder', () => {
    const { result } = renderHook(() => useTasks())
    act(() => {
      result.current.addTask('A')
      result.current.addTask('B')
    })
    const [idA, idB] = result.current.tasks.map(t => t.id)
    act(() => { result.current.togglePriority(idA) })
    act(() => { result.current.togglePriority(idB) })
    // Reorder: put B before A
    act(() => { result.current.reorderPriorityTasks(idB, idA) })
    const priorityTasks = result.current.tasks
      .filter(t => t.priority)
      .sort((a, b) => a.priorityOrder - b.priorityOrder)
    expect(priorityTasks[0].id).toBe(idB)
  })
})
