import { useEffect, useRef, useCallback } from 'react'

const INACTIVITY_MS = 5 * 60 * 1000 // 5 minutes

/**
 * Calls `onIdle` after INACTIVITY_MS of no mouse/keyboard activity.
 * Resets the timer on any user interaction.
 */
export function useInactivity(onIdle) {
  const timerRef = useRef(null)
  const onIdleRef = useRef(onIdle)

  useEffect(() => {
    onIdleRef.current = onIdle
  }, [onIdle])

  const reset = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      onIdleRef.current?.()
    }, INACTIVITY_MS)
  }, [])

  useEffect(() => {
    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart']
    events.forEach(e => window.addEventListener(e, reset, { passive: true }))
    reset()

    return () => {
      events.forEach(e => window.removeEventListener(e, reset))
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [reset])
}
