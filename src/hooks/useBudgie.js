import { useState, useCallback } from 'react'
import { pickRandom, LOAD_LINES, COMPLETION_LINES, NUDGE_LINES, END_OF_DAY_LINES, PRIORITY_LINES, CLEAR_LINE, TIMER_BREAK_LINE, TIMER_RESUME_LINE } from '../lib/budgieLines.js'

export function useBudgie() {
  const [state, setState] = useState('idle')
  const [speech, setSpeech] = useState(() => pickRandom(LOAD_LINES))
  const [speechKey, setSpeechKey] = useState(0)

  const say = useCallback((line) => {
    setSpeech(line)
    setSpeechKey(k => k + 1)
  }, [])

  const onTaskComplete = useCallback(() => {
    setState('celebrating')
    say(pickRandom(COMPLETION_LINES))
    setTimeout(() => setState('idle'), 3000)
  }, [say])

  const onAllTasksDone = useCallback(() => {
    setState('endOfDay')
    say(pickRandom(END_OF_DAY_LINES))
    setTimeout(() => setState('idle'), 5000)
  }, [say])

  const onIdle = useCallback(() => {
    setState('nudging')
    say(pickRandom(NUDGE_LINES))
    setTimeout(() => setState('idle'), 3000)
  }, [say])

  const onPriority = useCallback(() => {
    say(pickRandom(PRIORITY_LINES))
  }, [say])

  const onClear = useCallback(() => {
    say(CLEAR_LINE)
  }, [say])

  const onTimerBreak = useCallback(() => {
    setState('nudging')
    say(TIMER_BREAK_LINE)
    setTimeout(() => setState('idle'), 3000)
  }, [say])

  const onTimerResume = useCallback(() => {
    setState('idle')
    say(TIMER_RESUME_LINE)
  }, [say])

  const onBlink = useCallback(() => {
    setState('blinking')
    setTimeout(() => setState('idle'), 150)
  }, [])

  return {
    state,
    speech,
    speechKey,
    onTaskComplete,
    onAllTasksDone,
    onIdle,
    onPriority,
    onClear,
    onTimerBreak,
    onTimerResume,
    onBlink,
  }
}
