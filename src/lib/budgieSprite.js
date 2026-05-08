/**
 * Budgie sprite drawing functions.
 * All functions draw onto a 2D canvas context.
 * The budgie is drawn in a 48×48 logical pixel space.
 * Call with scale=2 to render at 96×96px.
 */

const C = {
  bodyGreen: '#3a8a4a',
  wingDark: '#1a3a1a',
  faceYellow: '#ffdd00',
  faceLight: '#ffe566',
  beak: '#ff8800',
  eye: '#000000',
  eyeHL: '#ffffff',
  belly: '#5cb85c',
}

/**
 * Draw the budgie body — shared across all frames.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} s - scale factor
 * @param {number} headYOffset - pixels to shift the head (positive = down)
 * @param {number} wingSpread - 0 (closed) to 1 (fully open)
 */
function drawBudgie(ctx, s, headYOffset = 0, wingSpread = 0) {
  ctx.clearRect(0, 0, 48 * s, 48 * s)

  // --- Body ---
  ctx.fillStyle = C.bodyGreen
  ctx.beginPath()
  ctx.ellipse(24 * s, 32 * s, 9 * s, 13 * s, 0, 0, Math.PI * 2)
  ctx.fill()

  // --- Belly (lighter) ---
  ctx.fillStyle = C.belly
  ctx.beginPath()
  ctx.ellipse(24 * s, 34 * s, 5 * s, 8 * s, 0, 0, Math.PI * 2)
  ctx.fill()

  // --- Wings ---
  const wingY = 30 * s
  // wingOpen values are in logical pixels (NOT pre-scaled) so they can be
  // multiplied by s correctly in the lineTo calls below
  const wingOpenLeft = wingSpread * 14
  const wingOpenRight = wingSpread * 14

  // Left wing
  ctx.fillStyle = C.wingDark
  ctx.beginPath()
  ctx.moveTo(15 * s, wingY)
  ctx.lineTo((15 - wingOpenLeft) * s, wingY + 10 * s * (1 + wingSpread))
  ctx.lineTo(18 * s, wingY + 14 * s)
  ctx.closePath()
  ctx.fill()

  // Right wing
  ctx.fillStyle = C.wingDark
  ctx.beginPath()
  ctx.moveTo(33 * s, wingY)
  ctx.lineTo((33 + wingOpenRight) * s, wingY + 10 * s * (1 + wingSpread))
  ctx.lineTo(30 * s, wingY + 14 * s)
  ctx.closePath()
  ctx.fill()

  // --- Head ---
  const headX = 24 * s
  const headY = (12 + headYOffset) * s

  ctx.fillStyle = C.bodyGreen
  ctx.beginPath()
  ctx.arc(headX, headY, 8 * s, 0, Math.PI * 2)
  ctx.fill()

  // --- Face (yellow) ---
  ctx.fillStyle = C.faceYellow
  ctx.beginPath()
  ctx.arc(headX + 1 * s, headY, 6 * s, 0, Math.PI * 2)
  ctx.fill()

  // --- Eye ---
  ctx.fillStyle = C.eye
  ctx.beginPath()
  ctx.arc(headX + 3 * s, headY - 2 * s, 1.8 * s, 0, Math.PI * 2)
  ctx.fill()

  // Eye highlight
  ctx.fillStyle = C.eyeHL
  ctx.beginPath()
  ctx.arc(headX + 3.6 * s, headY - 2.5 * s, 0.6 * s, 0, Math.PI * 2)
  ctx.fill()

  // --- Beak ---
  ctx.fillStyle = C.beak
  ctx.beginPath()
  ctx.moveTo(headX + 6 * s, headY)
  ctx.lineTo(headX + 10 * s, headY - 1 * s)
  ctx.lineTo(headX + 6 * s, headY + 2 * s)
  ctx.closePath()
  ctx.fill()
}

/**
 * IDLE — 3 frames, gentle head bob.
 * Frame 0: neutral, Frame 1: head up (-1px), Frame 2: head down (+1px)
 */
export function drawIdle(ctx, frame, scale = 2) {
  const offsets = [0, -1, 1]
  drawBudgie(ctx, scale, offsets[frame % 3], 0)
}

/**
 * BLINKING — 2 frames: eyes open (frame 0) and eyes closed (frame 1).
 */
export function drawBlinking(ctx, frame, scale = 2) {
  drawBudgie(ctx, scale, 0, 0)
  if (frame % 2 === 1) {
    ctx.fillStyle = C.faceYellow
    ctx.beginPath()
    ctx.ellipse(24 * scale + 3 * scale, 12 * scale - 2 * scale, 2 * scale, 0.8 * scale, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = C.eye
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(24 * scale + 1 * scale, 12 * scale - 2 * scale)
    ctx.lineTo(24 * scale + 5 * scale, 12 * scale - 2 * scale)
    ctx.stroke()
  }
}

/**
 * CELEBRATING — 6 frames, wings spread wide, body bouncing.
 */
export function drawCelebrating(ctx, frame, scale = 2) {
  const spreads = [0.4, 0.8, 1.0, 1.0, 0.8, 0.4]
  const bounces = [0, -3, -5, -3, 0, 2]
  const f = frame % 6
  ctx.save()
  ctx.translate(0, bounces[f] * scale)
  drawBudgie(ctx, scale, 0, spreads[f])
  ctx.restore()
}

/**
 * NUDGING — 3 frames: tilting head to look at user.
 */
export function drawNudging(ctx, frame, scale = 2) {
  const headOffsets = [0, -1, -2]
  drawBudgie(ctx, scale, headOffsets[frame % 3], 0)
  if (frame % 3 === 2) {
    ctx.save()
    ctx.translate(24 * scale, 10 * scale)
    ctx.rotate(0.25)
    ctx.translate(-24 * scale, -10 * scale)
    ctx.fillStyle = C.faceYellow
    ctx.beginPath()
    ctx.arc(24 * scale + 1 * scale, 10 * scale, 3 * scale, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
}

/**
 * END OF DAY — 8 frames, full chaos: rapid wing flap + spinning.
 */
export function drawEndOfDay(ctx, frame, scale = 2) {
  const spreads = [0.2, 1.0, 0.2, 1.0, 0.2, 1.0, 0.2, 1.0]
  const bounces = [-6, -2, -6, -2, -6, -2, -6, -2]
  const f = frame % 8
  ctx.save()
  ctx.translate(0, bounces[f] * scale)
  ctx.translate(24 * scale, 24 * scale)
  ctx.rotate((f % 2) * 0.15)
  ctx.translate(-24 * scale, -24 * scale)
  drawBudgie(ctx, scale, 0, spreads[f])
  ctx.restore()
}
