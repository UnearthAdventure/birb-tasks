import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { usePomodoro } from '../hooks/usePomodoro.js'

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

describe('usePomodoro', () => {
  it('starts in idle state with 25:00', () => {
    const { result } = renderHook(() => usePomodoro({ onBreak: vi.fn(), onResume: vi.fn() }))
    expect(result.current.isRunning).toBe(false)
    expect(result.current.display).toBe('25:00')
    expect(result.current.mode).toBe('work')
  })

  it('starts countdown on toggle', () => {
    const { result } = renderHook(() => usePomodoro({ onBreak: vi.fn(), onResume: vi.fn() }))
    act(() => { result.current.toggle() })
    expect(result.current.isRunning).toBe(true)
    act(() => { vi.advanceTimersByTime(60000) })
    expect(result.current.display).toBe('24:00')
  })

  it('pauses on second toggle', () => {
    const { result } = renderHook(() => usePomodoro({ onBreak: vi.fn(), onResume: vi.fn() }))
    act(() => { result.current.toggle() })
    act(() => { vi.advanceTimersByTime(30000) })
    act(() => { result.current.toggle() })
    expect(result.current.isRunning).toBe(false)
    const displayAfterPause = result.current.display
    act(() => { vi.advanceTimersByTime(30000) })
    expect(result.current.display).toBe(displayAfterPause)
  })

  it('calls onBreak when work session ends', () => {
    const onBreak = vi.fn()
    const { result } = renderHook(() => usePomodoro({ onBreak, onResume: vi.fn() }))
    act(() => { result.current.toggle() })
    act(() => { vi.advanceTimersByTime(25 * 60 * 1000) })
    expect(onBreak).toHaveBeenCalledOnce()
    expect(result.current.mode).toBe('break')
    expect(result.current.display).toBe('05:00')
  })
})
