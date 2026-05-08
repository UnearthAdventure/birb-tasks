import { useEffect, useRef } from 'react'
import {
  drawIdle,
  drawBlinking,
  drawCelebrating,
  drawNudging,
  drawEndOfDay,
} from '../lib/budgieSprite.js'

const SCALE = 2
const CANVAS_SIZE = 48 * SCALE // 96px

const STATE_CONFIG = {
  idle: { fps: 4, frames: 3, draw: drawIdle },
  blinking: { fps: 12, frames: 2, draw: drawBlinking },
  celebrating: { fps: 12, frames: 6, draw: drawCelebrating },
  nudging: { fps: 6, frames: 3, draw: drawNudging },
  endOfDay: { fps: 16, frames: 8, draw: drawEndOfDay },
}

/**
 * @param {{ state: string, size?: number }} props
 */
export function BudgieCanvas({ state, size = CANVAS_SIZE }) {
  const canvasRef = useRef(null)
  const rafRef = useRef(null)
  const frameRef = useRef(0)
  const lastTimeRef = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const config = STATE_CONFIG[state] ?? STATE_CONFIG.idle
    const msPerFrame = 1000 / config.fps
    frameRef.current = 0

    function loop(timestamp) {
      if (timestamp - lastTimeRef.current >= msPerFrame) {
        lastTimeRef.current = timestamp
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        config.draw(ctx, frameRef.current, SCALE)
        frameRef.current = (frameRef.current + 1) % config.frames
      }
      rafRef.current = requestAnimationFrame(loop)
    }

    rafRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafRef.current)
  }, [state])

  const displayScale = size / CANVAS_SIZE

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_SIZE}
      height={CANVAS_SIZE}
      style={{
        width: CANVAS_SIZE,
        height: CANVAS_SIZE,
        imageRendering: 'pixelated',
        transform: `scale(${displayScale})`,
        transformOrigin: 'top left',
      }}
    />
  )
}
