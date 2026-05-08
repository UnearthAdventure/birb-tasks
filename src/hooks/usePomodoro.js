import { useState, useEffect, useRef, useCallback } from 'react'

const WORK_SECONDS = 25 * 60
const BREAK_SECONDS = 5 * 60

function formatTime(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0')
  const s = (seconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

/**
 * @param {{ onBreak: () => void, onResume: () => void }} callbacks
 */
export function usePomodoro({ onBreak, onResume }) {
  const [mode, setMode] = useState('work')
  const [secondsLeft, setSecondsLeft] = useState(WORK_SECONDS)
  const [isRunning, setIsRunning] = useState(false)
  const intervalRef = useRef(null)
  const onBreakRef = useRef(onBreak)
  const onResumeRef = useRef(onResume)

  useEffect(() => { onBreakRef.current = onBreak }, [onBreak])
  useEffect(() => { onResumeRef.current = onResume }, [onResume])

  useEffect(() => {
    if (!isRunning) return

    intervalRef.current = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current)
          setIsRunning(false)
          setMode(m => {
            if (m === 'work') {
              onBreakRef.current?.()
              setSecondsLeft(BREAK_SECONDS)
              return 'break'
            } else {
              onResumeRef.current?.()
              setSecondsLeft(WORK_SECONDS)
              return 'work'
            }
          })
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(intervalRef.current)
  }, [isRunning])

  const toggle = useCallback(() => {
    setIsRunning(r => !r)
  }, [])

  return {
    mode,
    display: formatTime(secondsLeft),
    isRunning,
    toggle,
  }
}
