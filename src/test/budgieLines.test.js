import { describe, it, expect } from 'vitest'
import {
  LOAD_LINES,
  COMPLETION_LINES,
  NUDGE_LINES,
  END_OF_DAY_LINES,
  PRIORITY_LINES,
  CLEAR_LINE,
  TIMER_BREAK_LINE,
  TIMER_RESUME_LINE,
  pickRandom,
} from '../lib/budgieLines.js'

describe('budgieLines', () => {
  it('all line arrays are non-empty', () => {
    expect(LOAD_LINES.length).toBeGreaterThan(0)
    expect(COMPLETION_LINES.length).toBeGreaterThan(0)
    expect(NUDGE_LINES.length).toBeGreaterThan(0)
    expect(END_OF_DAY_LINES.length).toBeGreaterThan(0)
    expect(PRIORITY_LINES.length).toBeGreaterThan(0)
  })

  it('all entries are non-empty strings', () => {
    const all = [...LOAD_LINES, ...COMPLETION_LINES, ...NUDGE_LINES, ...END_OF_DAY_LINES, ...PRIORITY_LINES]
    all.forEach(line => {
      expect(typeof line).toBe('string')
      expect(line.length).toBeGreaterThan(0)
    })
  })

  it('single-value exports are strings', () => {
    expect(typeof CLEAR_LINE).toBe('string')
    expect(typeof TIMER_BREAK_LINE).toBe('string')
    expect(typeof TIMER_RESUME_LINE).toBe('string')
  })

  it('pickRandom returns an item from the array', () => {
    const arr = ['a', 'b', 'c']
    const result = pickRandom(arr)
    expect(arr).toContain(result)
  })
})
