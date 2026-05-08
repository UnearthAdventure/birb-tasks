# birb.exe Task Manager Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a retro terminal-hacker task management web app with a pixel-art budgie companion, full-screen dopamine celebrations, and drag-to-prioritise task management.

**Architecture:** Single-page React + Vite app. All state lives in `useTasks` (persisted to localStorage). The budgie is a canvas sprite driven by a state machine in `useBudgie`. Global state (tasks, budgie state, celebration) lives in `App.jsx` and is passed down as props — no context API needed at this scale.

**Tech Stack:** React 18, Vite 5, Tailwind CSS 3, @dnd-kit/core + @dnd-kit/sortable, Vitest, Anthropic API (client-side)

---

## File Map

| File | Responsibility |
|------|---------------|
| `src/App.jsx` | Root component, wires all state and handlers |
| `src/styles/index.css` | Tailwind base + CRT scanlines + color tokens + font imports |
| `src/lib/budgieLines.js` | All dialogue string arrays |
| `src/lib/budgieSprite.js` | Canvas drawing functions for each animation frame |
| `src/lib/anthropic.js` | Brain dump API call |
| `src/hooks/useTasks.js` | Task CRUD, priority, reorder, localStorage sync |
| `src/hooks/useBudgie.js` | Budgie state machine (idle/celebrating/nudging/endOfDay) |
| `src/hooks/usePomodoro.js` | 25/5 countdown timer logic |
| `src/hooks/useInactivity.js` | 5-minute idle detection |
| `src/components/Header.jsx` | App title, brain dump toggle, clear button |
| `src/components/TaskInput.jsx` | Single + bulk paste task entry |
| `src/components/TaskItem.jsx` | Individual task row (star, checkbox, drag handle, text) |
| `src/components/TaskList.jsx` | Priority + regular sections with dnd-kit drag contexts |
| `src/components/BudgieCanvas.jsx` | Canvas element + requestAnimationFrame loop |
| `src/components/BudgieWidget.jsx` | Fixed bottom-right widget container |
| `src/components/PomodoroTimer.jsx` | Timer display + start/pause controls |
| `src/components/CelebrationOverlay.jsx` | Full-screen task completion moment |
| `src/components/BrainDumpPanel.jsx` | Collapsible AI brain dump panel |
| `src/test/useTasks.test.js` | Unit tests for task hook |
| `src/test/budgieLines.test.js` | Structure tests for dialogue arrays |
| `src/test/anthropic.test.js` | API call tests with mocked fetch |
| `src/test/usePomodoro.test.js` | Timer logic tests |

---

## Task 1: Project Scaffolding

**Files:**
- Create: `package.json`, `vite.config.js`, `index.html`, `tailwind.config.js`, `postcss.config.js`, `vitest.config.js`, `.env.example`, `.gitignore`

- [ ] **Step 1: Scaffold the Vite + React project**

```bash
cd /Users/sonnyroyal/Claude/Projects/budgie-tasks
npm create vite@latest . -- --template react
```

When prompted: select `React`, then `JavaScript`.

- [ ] **Step 2: Install all dependencies**

```bash
npm install
npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
npm install -D tailwindcss postcss autoprefixer vitest @vitest/ui jsdom @testing-library/react @testing-library/jest-dom
npx tailwindcss init -p
```

- [ ] **Step 3: Configure Tailwind**

Replace `tailwind.config.js` with:

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        'crt-bg': '#0a0a1a',
        'crt-green': '#00ff41',
        'crt-yellow': '#ffff00',
        'crt-dim': '#444444',
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', 'monospace'],
        mono: ['"Courier New"', 'monospace'],
      },
    },
  },
  plugins: [],
}
```

- [ ] **Step 4: Configure Vitest**

Replace `vite.config.js` with:

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.js',
  },
})
```

Create `src/test/setup.js`:

```js
import '@testing-library/jest-dom'
```

- [ ] **Step 5: Create .env.example and .gitignore**

Create `.env.example`:

```
VITE_ANTHROPIC_API_KEY=your_api_key_here
```

Update `.gitignore` to include:

```
node_modules
dist
.env
.env.local
.superpowers/
```

- [ ] **Step 6: Update index.html with Google Font**

Replace the `<head>` content in `index.html`:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>birb.exe</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap" rel="stylesheet" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

- [ ] **Step 7: Verify dev server starts**

```bash
npm run dev
```

Expected: Vite dev server running at `http://localhost:5173`. Open it — you should see the default Vite + React page.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "chore: scaffold Vite React project with Tailwind and dnd-kit"
```

---

## Task 2: Global Styles + CRT Theme

**Files:**
- Modify: `src/styles/index.css`
- Modify: `src/main.jsx`

- [ ] **Step 1: Replace src/index.css with src/styles/index.css**

```bash
mkdir -p src/styles
mv src/index.css src/styles/index.css
```

- [ ] **Step 2: Write the CRT theme CSS**

Replace `src/styles/index.css` with:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --crt-bg: #0a0a1a;
  --crt-green: #00ff41;
  --crt-yellow: #ffff00;
  --crt-dim: #444444;
  --crt-border: rgba(0, 255, 65, 0.3);
}

* {
  box-sizing: border-box;
}

html, body, #root {
  height: 100%;
  margin: 0;
  padding: 0;
}

body {
  background-color: var(--crt-bg);
  color: var(--crt-green);
  font-family: 'Courier New', monospace;
  font-size: 14px;
  position: relative;
  overflow-x: hidden;
}

/* CRT scanlines overlay */
body::after {
  content: '';
  position: fixed;
  inset: 0;
  background: repeating-linear-gradient(
    0deg,
    transparent,
    transparent 2px,
    rgba(0, 0, 0, 0.08) 2px,
    rgba(0, 0, 0, 0.08) 4px
  );
  pointer-events: none;
  z-index: 9999;
}

/* CRT glow on key text */
.crt-glow {
  text-shadow: 0 0 8px var(--crt-green);
}

.crt-glow-yellow {
  text-shadow: 0 0 8px var(--crt-yellow);
}

/* Pixel border utility */
.pixel-border {
  border: 1px solid var(--crt-border);
}

.pixel-border-bright {
  border: 1px solid var(--crt-green);
}

.pixel-border-yellow {
  border: 1px solid rgba(255, 255, 0, 0.6);
}

/* Section label style */
.section-label {
  font-family: 'Press Start 2P', monospace;
  font-size: 9px;
  letter-spacing: 2px;
  color: var(--crt-green);
  opacity: 0.7;
}

/* Priority task left accent */
.priority-accent {
  border-left: 3px solid var(--crt-yellow);
}

/* Scrollbar styling */
::-webkit-scrollbar {
  width: 6px;
}
::-webkit-scrollbar-track {
  background: var(--crt-bg);
}
::-webkit-scrollbar-thumb {
  background: var(--crt-border);
}
::-webkit-scrollbar-thumb:hover {
  background: var(--crt-green);
}

/* Flash animation for task completion */
@keyframes taskFlash {
  0% { background-color: transparent; }
  50% { background-color: rgba(0, 255, 65, 0.3); }
  100% { background-color: transparent; }
}

.task-flash {
  animation: taskFlash 0.1s ease-in-out;
}

/* Typewriter cursor blink */
@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}

.cursor-blink::after {
  content: '_';
  animation: blink 1s step-end infinite;
}

/* Confetti particles */
@keyframes confettiFall {
  0% { transform: translateY(-20px) rotate(0deg); opacity: 1; }
  100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
}

.confetti-particle {
  position: fixed;
  width: 8px;
  height: 8px;
  animation: confettiFall linear forwards;
}

/* Speech bubble fade */
@keyframes speechFade {
  0% { opacity: 0; transform: translateY(4px); }
  100% { opacity: 1; transform: translateY(0); }
}

.speech-fade {
  animation: speechFade 0.2s ease-out forwards;
}
```

- [ ] **Step 3: Update src/main.jsx to use new path**

```jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

- [ ] **Step 4: Verify styles load**

```bash
npm run dev
```

Expected: Background is dark (`#0a0a1a`), scanlines visible across the page.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add CRT terminal theme with scanlines and color tokens"
```

---

## Task 3: Dialogue Library

**Files:**
- Create: `src/lib/budgieLines.js`
- Create: `src/test/budgieLines.test.js`

- [ ] **Step 1: Write the failing test**

Create `src/test/budgieLines.test.js`:

```js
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
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx vitest run src/test/budgieLines.test.js
```

Expected: FAIL — module not found.

- [ ] **Step 3: Create src/lib/budgieLines.js**

```js
export const LOAD_LINES = [
  "GOOD MORNING!! ur gonna SLAY today",
  "i believe in u (i am a bird)",
  "NEW DAY NEW TASKS LETS GOOO",
  "birb.exe has entered the chat",
  "rise and grind bestie (i don't sleep i'm a pixel)",
  "ok we're doing this. together. let's go.",
]

export const COMPLETION_LINES = [
  "YOOOO U DID IT!!!!",
  "*flaps wings aggressively*",
  "that was so fast omg",
  "ANOTHER ONE. ur unstoppable",
  "i screamed (internally) (i am a bird)",
  "TASK_DESTROY: SUCCESS. i'm so proud",
  "ok that one was FAST. who ARE u",
  "u ate that up. no crumbs.",
]

export const NUDGE_LINES = [
  "hey. HEY. tasks exist",
  "i'm not mad just disappointed",
  "*stares at u*",
  "the tasks arent gonna do themselves bestie",
  "helloooo?? birb is watching",
  "i have been waiting. i am a patient bird. but.",
]

export const END_OF_DAY_LINES = [
  "WAIT U DID ALL OF THEM??",
  "I AM SO PROUD. go touch grass.",
  "ALL TASKS OBLITERATED. ur a legend.",
  "birb.exe is CRYING (happy tears) (i am a bird)",
]

export const PRIORITY_LINES = [
  "ooh spicy priority",
  "putting that one at the TOP i see",
  "yes. that one. important. good call.",
  "PRIORITY ACTIVATED. i see u mean business",
]

export const CLEAR_LINE = "rly?? ok bye tasks"
export const TIMER_BREAK_LINE = "BREAK TIME!! u earned it"
export const TIMER_RESUME_LINE = "ok breaks over. BACK TO IT"

/**
 * Pick a random item from an array.
 * @param {string[]} arr
 * @returns {string}
 */
export function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npx vitest run src/test/budgieLines.test.js
```

Expected: PASS — 4 tests passing.

- [ ] **Step 5: Commit**

```bash
git add src/lib/budgieLines.js src/test/budgieLines.test.js
git commit -m "feat: add budgie dialogue library with pickRandom helper"
```

---

## Task 4: Budgie Sprite Drawing Functions

**Files:**
- Create: `src/lib/budgieSprite.js`

No unit tests for canvas drawing — browser canvas APIs aren't available in jsdom. Manual verification in Task 12.

- [ ] **Step 1: Create src/lib/budgieSprite.js**

```js
/**
 * Budgie sprite drawing functions.
 * All functions draw onto a 2D canvas context.
 * The budgie is drawn in a 48×48 logical pixel space.
 * Call with scale=2 to render at 96×96px.
 *
 * Colour palette:
 *   body green:    #3a8a4a
 *   wing dark:     #1a3a1a
 *   face yellow:   #ffdd00
 *   face light:    #ffe566
 *   beak orange:   #ff8800
 *   eye black:     #000000
 *   eye highlight: #ffffff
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
  const wingOpenLeft = wingSpread * 14 * s
  const wingOpenRight = wingSpread * 14 * s

  // Left wing
  ctx.fillStyle = C.wingDark
  ctx.beginPath()
  ctx.moveTo(15 * s, wingY)
  ctx.lineTo((15 - wingOpenLeft) * s, (wingY + 10 * s * (1 + wingSpread)))
  ctx.lineTo(18 * s, (wingY + 14 * s))
  ctx.closePath()
  ctx.fill()

  // Right wing
  ctx.fillStyle = C.wingDark
  ctx.beginPath()
  ctx.moveTo(33 * s, wingY)
  ctx.lineTo((33 + wingOpenRight) * s, (wingY + 10 * s * (1 + wingSpread)))
  ctx.lineTo(30 * s, (wingY + 14 * s))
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
    // Draw closed eye over the open one
    ctx.fillStyle = C.faceYellow
    ctx.beginPath()
    ctx.ellipse(24 * scale + 3 * scale, 12 * scale - 2 * scale, 2 * scale, 0.8 * scale, 0, 0, Math.PI * 2)
    ctx.fill()
    // Eyelid line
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
 * Frames 0-5: wings out at increasing spread, body bouncing ±3px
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
 * Simulate by rotating the head slightly.
 */
export function drawNudging(ctx, frame, scale = 2) {
  const headOffsets = [0, -1, -2]
  drawBudgie(ctx, scale, headOffsets[frame % 3], 0)
  // Add an extra tilt by drawing a rotated head overlay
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
  // Add slight rotation for spin effect
  ctx.translate(24 * scale, 24 * scale)
  ctx.rotate((f % 2) * 0.15)
  ctx.translate(-24 * scale, -24 * scale)
  drawBudgie(ctx, scale, 0, spreads[f])
  ctx.restore()
}
```

- [ ] **Step 2: Commit**

```bash
git add src/lib/budgieSprite.js
git commit -m "feat: add canvas-based budgie sprite drawing functions"
```

---

## Task 5: useTasks Hook

**Files:**
- Create: `src/hooks/useTasks.js`
- Create: `src/test/useTasks.test.js`

- [ ] **Step 1: Write the failing tests**

Create `src/test/useTasks.test.js`:

```js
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
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npx vitest run src/test/useTasks.test.js
```

Expected: FAIL — module not found.

- [ ] **Step 3: Create src/hooks/useTasks.js**

```js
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

  // Sync to localStorage whenever tasks change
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
        // Star: move to priority section
        const maxPriorityOrder = prev
          .filter(t => t.priority)
          .reduce((m, t) => Math.max(m, t.priorityOrder), -1)
        return prev.map(t =>
          t.id === id ? { ...t, priority: true, priorityOrder: maxPriorityOrder + 1 } : t
        )
      } else {
        // Un-star: drop back to regular section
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

  /**
   * Reorder within the priority section.
   * Moves `activeId` to be just before `overId`.
   */
  const reorderPriorityTasks = useCallback((activeId, overId) => {
    setTasks(prev => {
      const priorityTasks = prev
        .filter(t => t.priority)
        .sort((a, b) => a.priorityOrder - b.priorityOrder)

      const activeIndex = priorityTasks.findIndex(t => t.id === activeId)
      const overIndex = priorityTasks.findIndex(t => t.id === overId)
      if (activeIndex === -1 || overIndex === -1) return prev

      // Splice and reassign priorityOrder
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

  /**
   * Reorder within the regular (non-priority) section.
   * Moves `activeId` to be just before `overId`.
   */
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
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx vitest run src/test/useTasks.test.js
```

Expected: PASS — 10 tests passing.

- [ ] **Step 5: Commit**

```bash
git add src/hooks/useTasks.js src/test/useTasks.test.js
git commit -m "feat: add useTasks hook with localStorage persistence and reordering"
```

---

## Task 6: useInactivity Hook

**Files:**
- Create: `src/hooks/useInactivity.js`

No unit tests — relies on `setTimeout` and DOM events. Verified manually when integrated.

- [ ] **Step 1: Create src/hooks/useInactivity.js**

```js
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
    reset() // Start the timer immediately

    return () => {
      events.forEach(e => window.removeEventListener(e, reset))
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [reset])
}
```

- [ ] **Step 2: Commit**

```bash
git add src/hooks/useInactivity.js
git commit -m "feat: add useInactivity hook for 5-minute idle detection"
```

---

## Task 7: useBudgie Hook

**Files:**
- Create: `src/hooks/useBudgie.js`

- [ ] **Step 1: Create src/hooks/useBudgie.js**

```js
import { useState, useCallback } from 'react'
import { pickRandom, LOAD_LINES, COMPLETION_LINES, NUDGE_LINES, END_OF_DAY_LINES, PRIORITY_LINES, CLEAR_LINE, TIMER_BREAK_LINE, TIMER_RESUME_LINE } from '../lib/budgieLines.js'

/**
 * Budgie animation states.
 * @typedef {'idle'|'blinking'|'celebrating'|'nudging'|'endOfDay'} BudgieState
 */

export function useBudgie() {
  const [state, setState] = useState('idle')
  const [speech, setSpeech] = useState(() => pickRandom(LOAD_LINES))
  const [speechKey, setSpeechKey] = useState(0) // increment to trigger fade animation

  const say = useCallback((line) => {
    setSpeech(line)
    setSpeechKey(k => k + 1)
  }, [])

  const onTaskComplete = useCallback((remainingCount) => {
    setState('celebrating')
    say(pickRandom(COMPLETION_LINES))
    // Return to idle after celebration (CelebrationOverlay controls duration,
    // but we reset state here after a safe buffer)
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
```

- [ ] **Step 2: Commit**

```bash
git add src/hooks/useBudgie.js
git commit -m "feat: add useBudgie state machine hook"
```

---

## Task 8: usePomodoro Hook

**Files:**
- Create: `src/hooks/usePomodoro.js`
- Create: `src/test/usePomodoro.test.js`

- [ ] **Step 1: Write the failing test**

Create `src/test/usePomodoro.test.js`:

```js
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
    // Time should not advance while paused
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
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx vitest run src/test/usePomodoro.test.js
```

Expected: FAIL — module not found.

- [ ] **Step 3: Create src/hooks/usePomodoro.js**

```js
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
  const [mode, setMode] = useState('work') // 'work' | 'break'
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
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx vitest run src/test/usePomodoro.test.js
```

Expected: PASS — 4 tests passing.

- [ ] **Step 5: Commit**

```bash
git add src/hooks/usePomodoro.js src/test/usePomodoro.test.js
git commit -m "feat: add usePomodoro hook with work/break cycle"
```

---

## Task 9: Anthropic API Helper

**Files:**
- Create: `src/lib/anthropic.js`
- Create: `src/test/anthropic.test.js`

- [ ] **Step 1: Write the failing test**

Create `src/test/anthropic.test.js`:

```js
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { extractTasks } from '../lib/anthropic.js'

describe('extractTasks', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  it('returns task array on success', async () => {
    const mockResponse = {
      ok: true,
      json: async () => ({
        content: [{ text: '["Buy milk", "Call dentist", "Write report"]' }]
      })
    }
    fetch.mockResolvedValue(mockResponse)

    const tasks = await extractTasks('buy milk, call dentist, need to write report', 'test-key')
    expect(tasks).toEqual(['Buy milk', 'Call dentist', 'Write report'])
  })

  it('throws on API error', async () => {
    fetch.mockResolvedValue({ ok: false, status: 401 })
    await expect(extractTasks('dump', 'bad-key')).rejects.toThrow('API error: 401')
  })

  it('throws when no API key provided', async () => {
    await expect(extractTasks('dump', '')).rejects.toThrow('No API key')
  })

  it('handles malformed JSON from model gracefully', async () => {
    const mockResponse = {
      ok: true,
      json: async () => ({
        content: [{ text: 'not valid json' }]
      })
    }
    fetch.mockResolvedValue(mockResponse)
    await expect(extractTasks('dump', 'key')).rejects.toThrow('Could not parse')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx vitest run src/test/anthropic.test.js
```

Expected: FAIL — module not found.

- [ ] **Step 3: Create src/lib/anthropic.js**

```js
const SYSTEM_PROMPT = `You are a task extractor. The user will give you a brain dump of thoughts, notes, and things they need to do. Extract a clean, concise list of actionable tasks. Return ONLY a JSON array of strings, each string being one task. No explanations, no markdown, just the JSON array.`

/**
 * Call the Anthropic API to extract tasks from a brain dump.
 * @param {string} text - raw brain dump
 * @param {string} apiKey - VITE_ANTHROPIC_API_KEY value
 * @returns {Promise<string[]>} array of task strings
 */
export async function extractTasks(text, apiKey) {
  if (!apiKey) throw new Error('No API key provided')

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-5',
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: text }],
    }),
  })

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`)
  }

  const data = await response.json()
  const raw = data.content?.[0]?.text ?? ''

  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) throw new Error('Not an array')
    return parsed.filter(t => typeof t === 'string' && t.trim())
  } catch {
    throw new Error('Could not parse task list from model response')
  }
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx vitest run src/test/anthropic.test.js
```

Expected: PASS — 4 tests passing.

- [ ] **Step 5: Commit**

```bash
git add src/lib/anthropic.js src/test/anthropic.test.js
git commit -m "feat: add Anthropic API helper for brain dump task extraction"
```

---

## Task 10: TaskInput Component

**Files:**
- Create: `src/components/TaskInput.jsx`

- [ ] **Step 1: Create src/components/TaskInput.jsx**

```jsx
import { useState, useRef } from 'react'

/**
 * @param {{ onAdd: (text: string) => void }} props
 */
export function TaskInput({ onAdd }) {
  const [value, setValue] = useState('')
  const inputRef = useRef(null)

  function handleSubmit(e) {
    e.preventDefault()
    if (!value.trim()) return
    onAdd(value)
    setValue('')
    inputRef.current?.focus()
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') handleSubmit(e)
  }

  return (
    <div className="flex gap-2 mt-4 px-2">
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={e => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="type a task... (paste multiple lines for bulk add)"
        className="
          flex-1 bg-transparent border border-[rgba(0,255,65,0.3)]
          text-[#00ff41] placeholder-[#444444] font-mono text-sm
          px-3 py-2 outline-none
          focus:border-[#00ff41] focus:shadow-[0_0_8px_rgba(0,255,65,0.3)]
          transition-all duration-150
        "
        autoComplete="off"
        spellCheck="false"
      />
      <button
        onClick={handleSubmit}
        className="
          border border-[#00ff41] text-[#00ff41] font-pixel text-[9px]
          px-4 py-2 tracking-widest
          hover:bg-[rgba(0,255,65,0.1)] hover:shadow-[0_0_8px_rgba(0,255,65,0.5)]
          active:bg-[rgba(0,255,65,0.2)]
          transition-all duration-100
        "
      >
        ADD
      </button>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/TaskInput.jsx
git commit -m "feat: add TaskInput component with single and bulk paste support"
```

---

## Task 11: TaskItem Component

**Files:**
- Create: `src/components/TaskItem.jsx`

- [ ] **Step 1: Create src/components/TaskItem.jsx**

```jsx
import { useState } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

/**
 * @param {{
 *   task: import('../hooks/useTasks.js').Task,
 *   onComplete: (id: string) => void,
 *   onTogglePriority: (id: string) => void,
 * }} props
 */
export function TaskItem({ task, onComplete, onTogglePriority }) {
  const [flashing, setFlashing] = useState(false)

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  }

  function handleComplete() {
    setFlashing(true)
    setTimeout(() => {
      onComplete(task.id)
    }, 120)
  }

  const isPriority = task.priority

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        flex items-center gap-3 px-3 py-2 mb-1 group
        border transition-all duration-100
        ${flashing ? 'task-flash' : ''}
        ${isPriority
          ? 'priority-accent border-[rgba(255,255,0,0.2)] bg-[rgba(255,255,0,0.04)]'
          : 'border-transparent hover:border-[rgba(0,255,65,0.15)]'
        }
      `}
    >
      {/* Star button */}
      <button
        onClick={() => onTogglePriority(task.id)}
        className={`
          text-sm flex-shrink-0 transition-all duration-100
          ${isPriority
            ? 'text-[#ffff00] crt-glow-yellow'
            : 'text-[#444] hover:text-[#888]'
          }
        `}
        title={isPriority ? 'Remove priority' : 'Mark as priority'}
      >
        ★
      </button>

      {/* Checkbox */}
      <button
        onClick={handleComplete}
        className={`
          w-4 h-4 flex-shrink-0 border transition-all duration-100
          ${isPriority
            ? 'border-[rgba(255,255,0,0.5)] hover:border-[#ffff00] hover:bg-[rgba(255,255,0,0.1)]'
            : 'border-[rgba(0,255,65,0.3)] hover:border-[#00ff41] hover:bg-[rgba(0,255,65,0.1)]'
          }
        `}
        title="Complete task"
        aria-label={`Complete: ${task.text}`}
      />

      {/* Task text */}
      <span
        className={`
          flex-1 font-mono text-sm
          ${isPriority ? 'text-[#ffff00]' : 'text-[rgba(0,255,65,0.8)]'}
        `}
      >
        {task.text}
      </span>

      {/* Drag handle */}
      <button
        {...attributes}
        {...listeners}
        className="
          text-[#333] hover:text-[#555] flex-shrink-0
          cursor-grab active:cursor-grabbing
          font-mono text-base leading-none px-1
          opacity-0 group-hover:opacity-100 transition-opacity
        "
        title="Drag to reorder"
      >
        ≡
      </button>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/TaskItem.jsx
git commit -m "feat: add TaskItem with star, checkbox, drag handle"
```

---

## Task 12: TaskList Component

**Files:**
- Create: `src/components/TaskList.jsx`

- [ ] **Step 1: Create src/components/TaskList.jsx**

```jsx
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { TaskItem } from './TaskItem.jsx'

/**
 * @param {{
 *   tasks: import('../hooks/useTasks.js').Task[],
 *   onComplete: (id: string) => void,
 *   onTogglePriority: (id: string) => void,
 *   onReorderPriority: (activeId: string, overId: string) => void,
 *   onReorderRegular: (activeId: string, overId: string) => void,
 * }} props
 */
export function TaskList({ tasks, onComplete, onTogglePriority, onReorderPriority, onReorderRegular }) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const priorityTasks = tasks
    .filter(t => t.priority)
    .sort((a, b) => a.priorityOrder - b.priorityOrder)

  const regularTasks = tasks
    .filter(t => !t.priority)
    .sort((a, b) => a.order - b.order)

  function handleDragEnd(event, section) {
    const { active, over } = event
    if (!over || active.id === over.id) return
    if (section === 'priority') {
      onReorderPriority(active.id, over.id)
    } else {
      onReorderRegular(active.id, over.id)
    }
  }

  return (
    <div className="px-2 pb-32">
      {/* Priority section */}
      {priorityTasks.length > 0 && (
        <div className="mb-4">
          <div className="section-label mb-2 px-1">▓ PRIORITY</div>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={e => handleDragEnd(e, 'priority')}
          >
            <SortableContext
              items={priorityTasks.map(t => t.id)}
              strategy={verticalListSortingStrategy}
            >
              {priorityTasks.map(task => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onComplete={onComplete}
                  onTogglePriority={onTogglePriority}
                />
              ))}
            </SortableContext>
          </DndContext>
        </div>
      )}

      {/* Divider between sections */}
      {priorityTasks.length > 0 && regularTasks.length > 0 && (
        <div className="border-t border-dashed border-[rgba(0,255,65,0.15)] my-3" />
      )}

      {/* Regular tasks section */}
      {regularTasks.length > 0 && (
        <div>
          <div className="section-label mb-2 px-1">▓ TASKS</div>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={e => handleDragEnd(e, 'regular')}
          >
            <SortableContext
              items={regularTasks.map(t => t.id)}
              strategy={verticalListSortingStrategy}
            >
              {regularTasks.map(task => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onComplete={onComplete}
                  onTogglePriority={onTogglePriority}
                />
              ))}
            </SortableContext>
          </DndContext>
        </div>
      )}

      {/* Empty state */}
      {tasks.length === 0 && (
        <div className="text-center py-16 text-[#333] font-mono text-sm">
          <div className="mb-2">&gt; no tasks loaded</div>
          <div>&gt; add one below_<span className="cursor-blink" /></div>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/TaskList.jsx
git commit -m "feat: add TaskList with dnd-kit drag-to-reorder in priority and regular sections"
```

---

## Task 13: BudgieCanvas Component

**Files:**
- Create: `src/components/BudgieCanvas.jsx`

- [ ] **Step 1: Create src/components/BudgieCanvas.jsx**

```jsx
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

  const scale = size / CANVAS_SIZE

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_SIZE}
      height={CANVAS_SIZE}
      style={{
        width: size,
        height: size,
        imageRendering: 'pixelated',
        transform: `scale(${scale})`,
        transformOrigin: 'top left',
      }}
    />
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/BudgieCanvas.jsx
git commit -m "feat: add BudgieCanvas with requestAnimationFrame sprite loop"
```

---

## Task 14: PomodoroTimer Component

**Files:**
- Create: `src/components/PomodoroTimer.jsx`

- [ ] **Step 1: Create src/components/PomodoroTimer.jsx**

```jsx
/**
 * @param {{
 *   display: string,
 *   isRunning: boolean,
 *   mode: 'work' | 'break',
 *   onToggle: () => void,
 * }} props
 */
export function PomodoroTimer({ display, isRunning, mode, onToggle }) {
  return (
    <div className="border-t border-[rgba(0,255,65,0.2)] pt-2 mt-2">
      <div
        onClick={onToggle}
        className="
          flex items-center justify-between px-1 cursor-pointer
          hover:bg-[rgba(0,255,65,0.05)] transition-colors rounded
        "
        title={isRunning ? 'Pause timer' : 'Start timer'}
      >
        <span className="font-pixel text-[7px] text-[#444] tracking-wider">
          {mode === 'work' ? 'FOCUS' : 'BREAK'}
        </span>
        <span className={`font-pixel text-[9px] ${isRunning ? 'text-[#00ff41] crt-glow' : 'text-[#444]'}`}>
          {display}
        </span>
        <span className="font-pixel text-[7px] text-[#333]">
          {isRunning ? '⏸' : '▶'}
        </span>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/PomodoroTimer.jsx
git commit -m "feat: add PomodoroTimer display component"
```

---

## Task 15: BudgieWidget Component

**Files:**
- Create: `src/components/BudgieWidget.jsx`

- [ ] **Step 1: Create src/components/BudgieWidget.jsx**

```jsx
import { BudgieCanvas } from './BudgieCanvas.jsx'
import { PomodoroTimer } from './PomodoroTimer.jsx'

/**
 * @param {{
 *   budgieState: string,
 *   speech: string,
 *   speechKey: number,
 *   pomodoroDisplay: string,
 *   pomodoroRunning: boolean,
 *   pomodoroMode: string,
 *   onPomodoroToggle: () => void,
 * }} props
 */
export function BudgieWidget({
  budgieState,
  speech,
  speechKey,
  pomodoroDisplay,
  pomodoroRunning,
  pomodoroMode,
  onPomodoroToggle,
}) {
  return (
    <div
      className="
        fixed bottom-6 right-6 z-50
        w-[140px] pixel-border-bright bg-[#0a0a1a]
        p-3 flex flex-col items-center gap-2
        shadow-[0_0_20px_rgba(0,255,65,0.15)]
      "
    >
      {/* Label */}
      <div className="font-pixel text-[7px] text-[rgba(0,255,65,0.5)] tracking-widest self-start">
        BIRB.EXE
      </div>

      {/* Canvas sprite */}
      <div className="relative w-[96px] h-[96px]">
        <BudgieCanvas state={budgieState} size={96} />
      </div>

      {/* Speech bubble */}
      <div
        key={speechKey}
        className="
          speech-fade w-full border border-[rgba(0,255,65,0.2)]
          bg-[rgba(0,255,65,0.04)] px-2 py-1
          font-mono text-[9px] text-[#00ff41]
          leading-tight min-h-[28px]
        "
      >
        &gt; {speech}
      </div>

      {/* Pomodoro timer */}
      <PomodoroTimer
        display={pomodoroDisplay}
        isRunning={pomodoroRunning}
        mode={pomodoroMode}
        onToggle={onPomodoroToggle}
      />
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/BudgieWidget.jsx
git commit -m "feat: add BudgieWidget fixed corner component with speech bubble"
```

---

## Task 16: CelebrationOverlay Component

**Files:**
- Create: `src/components/CelebrationOverlay.jsx`

- [ ] **Step 1: Create src/components/CelebrationOverlay.jsx**

```jsx
import { useEffect, useState, useRef } from 'react'
import { BudgieCanvas } from './BudgieCanvas.jsx'

const CONFETTI_COLORS = ['#00ff41', '#ffff00', '#00aaff', '#ff44aa', '#ffffff']

function makeConfetti(count = 30) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    delay: Math.random() * 0.8,
    duration: 1.5 + Math.random() * 1.5,
    color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
    size: 4 + Math.floor(Math.random() * 6),
  }))
}

/**
 * @param {{
 *   visible: boolean,
 *   isEndOfDay: boolean,
 *   completionLine: string,
 *   remainingCount: number,
 *   onDismiss: () => void,
 * }} props
 */
export function CelebrationOverlay({ visible, isEndOfDay, completionLine, remainingCount, onDismiss }) {
  const [line1, setLine1] = useState(false)
  const [line2, setLine2] = useState(false)
  const [line3, setLine3] = useState(false)
  const [confetti] = useState(() => makeConfetti(isEndOfDay ? 50 : 20))
  const timerRef = useRef(null)

  useEffect(() => {
    if (!visible) {
      setLine1(false); setLine2(false); setLine3(false)
      return
    }

    // Typewriter sequence
    setLine1(false); setLine2(false); setLine3(false)
    const t1 = setTimeout(() => setLine1(true), 100)
    const t2 = setTimeout(() => setLine2(true), 500)
    const t3 = setTimeout(() => setLine3(true), 900)

    // Auto-dismiss
    const duration = isEndOfDay ? 5000 : 2500
    timerRef.current = setTimeout(onDismiss, duration)

    return () => {
      clearTimeout(t1); clearTimeout(t2); clearTimeout(t3)
      clearTimeout(timerRef.current)
    }
  }, [visible, isEndOfDay, onDismiss])

  useEffect(() => {
    if (!visible) return
    function handleKey() { onDismiss() }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [visible, onDismiss])

  if (!visible) return null

  return (
    <div
      className="fixed inset-0 z-[100] bg-[#0a0a1a] flex flex-col items-center justify-center cursor-pointer"
      onClick={onDismiss}
      style={{ border: '2px solid #00ff41', boxShadow: '0 0 40px rgba(0,255,65,0.3) inset' }}
    >
      {/* Confetti */}
      {confetti.map(p => (
        <div
          key={p.id}
          className="confetti-particle"
          style={{
            left: `${p.x}%`,
            top: 0,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}

      {/* Budgie — large, centred */}
      <div className="mb-8">
        <BudgieCanvas state={isEndOfDay ? 'endOfDay' : 'celebrating'} size={128} />
      </div>

      {/* Text sequence */}
      <div className="font-mono text-center space-y-3">
        {line1 && (
          <div className="font-pixel text-[14px] text-[#ffff00] crt-glow-yellow tracking-widest">
            TASK_DESTROY: SUCCESS
          </div>
        )}
        {line2 && (
          <div className="text-[#00ff41] text-lg crt-glow">
            {completionLine}
          </div>
        )}
        {line3 && !isEndOfDay && (
          <div className="text-[#444] text-sm">
            {remainingCount === 0
              ? '> all tasks complete'
              : `> ${remainingCount} task${remainingCount === 1 ? '' : 's'} remaining`}
          </div>
        )}
        {line3 && isEndOfDay && (
          <div className="text-[#444] text-sm">
            {'> ALL SYSTEMS CLEAR. birb.exe is emotional.'}
          </div>
        )}
      </div>

      <div className="mt-12 text-[#333] font-mono text-xs">
        [click or press any key to continue]
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/CelebrationOverlay.jsx
git commit -m "feat: add CelebrationOverlay with typewriter text, confetti, and auto-dismiss"
```

---

## Task 17: BrainDumpPanel Component

**Files:**
- Create: `src/components/BrainDumpPanel.jsx`

- [ ] **Step 1: Create src/components/BrainDumpPanel.jsx**

```jsx
import { useState } from 'react'
import { extractTasks } from '../lib/anthropic.js'

const API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY ?? ''

/**
 * @param {{
 *   isOpen: boolean,
 *   onAddTasks: (tasks: string[]) => void,
 * }} props
 */
export function BrainDumpPanel({ isOpen, onAddTasks }) {
  const [dump, setDump] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [extracted, setExtracted] = useState([]) // string[]
  const [selected, setSelected] = useState([]) // string[]
  const [phase, setPhase] = useState('input') // 'input' | 'review'

  if (!isOpen) return null

  async function handleExtract() {
    if (!API_KEY) {
      setError('> ERROR: VITE_ANTHROPIC_API_KEY not set')
      return
    }
    if (!dump.trim()) return
    setLoading(true)
    setError(null)
    try {
      const tasks = await extractTasks(dump, API_KEY)
      setExtracted(tasks)
      setSelected(tasks.slice()) // all selected by default
      setPhase('review')
    } catch (err) {
      setError(`> API_FAIL: birb could not parse ur dump. try again?\n${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  function toggleSelected(task) {
    setSelected(prev =>
      prev.includes(task) ? prev.filter(t => t !== task) : [...prev, task]
    )
  }

  function handleAddSelected() {
    if (selected.length === 0) return
    onAddTasks(selected)
    // Reset
    setDump('')
    setExtracted([])
    setSelected([])
    setPhase('input')
  }

  return (
    <div className="border-b border-[rgba(0,255,65,0.2)] bg-[rgba(0,255,65,0.02)] px-4 py-4">
      {phase === 'input' && (
        <>
          <div className="font-pixel text-[8px] text-[rgba(0,255,65,0.5)] mb-2 tracking-widest">
            BRAIN DUMP
          </div>
          <textarea
            value={dump}
            onChange={e => setDump(e.target.value)}
            placeholder="dump ur thoughts here... tasks, ideas, random stuff. birb will sort it out."
            rows={5}
            className="
              w-full bg-transparent border border-[rgba(0,255,65,0.2)]
              text-[#00ff41] placeholder-[#333] font-mono text-sm
              p-3 resize-none outline-none
              focus:border-[rgba(0,255,65,0.5)]
              transition-colors
            "
          />
          {error && (
            <div className="mt-2 font-mono text-sm text-[#ff4444] whitespace-pre-line">{error}</div>
          )}
          <button
            onClick={handleExtract}
            disabled={loading || !dump.trim()}
            className="
              mt-3 border border-[#00ff41] text-[#00ff41] font-pixel text-[8px]
              px-4 py-2 tracking-widest
              hover:bg-[rgba(0,255,65,0.1)] disabled:opacity-30 disabled:cursor-not-allowed
              transition-all
            "
          >
            {loading ? 'EXTRACTING...' : 'EXTRACT TASKS'}
          </button>
        </>
      )}

      {phase === 'review' && (
        <>
          <div className="font-pixel text-[8px] text-[rgba(0,255,65,0.5)] mb-3 tracking-widest">
            SELECT TASKS TO ADD
          </div>
          <div className="space-y-1 mb-4">
            {extracted.map((task, i) => (
              <label key={i} className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={selected.includes(task)}
                  onChange={() => toggleSelected(task)}
                  className="accent-[#00ff41]"
                />
                <span className={`font-mono text-sm ${selected.includes(task) ? 'text-[#00ff41]' : 'text-[#444]'}`}>
                  {task}
                </span>
              </label>
            ))}
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleAddSelected}
              disabled={selected.length === 0}
              className="
                border border-[#00ff41] text-[#00ff41] font-pixel text-[8px]
                px-4 py-2 tracking-widest
                hover:bg-[rgba(0,255,65,0.1)] disabled:opacity-30 disabled:cursor-not-allowed
                transition-all
              "
            >
              ADD SELECTED ({selected.length})
            </button>
            <button
              onClick={() => { setPhase('input'); setExtracted([]); setSelected([]) }}
              className="
                border border-[#444] text-[#444] font-pixel text-[8px]
                px-4 py-2 tracking-widest
                hover:border-[#666] hover:text-[#666]
                transition-all
              "
            >
              BACK
            </button>
          </div>
        </>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/BrainDumpPanel.jsx
git commit -m "feat: add BrainDumpPanel with extract-and-review flow"
```

---

## Task 18: Header Component

**Files:**
- Create: `src/components/Header.jsx`

- [ ] **Step 1: Create src/components/Header.jsx**

```jsx
/**
 * @param {{
 *   brainDumpOpen: boolean,
 *   onToggleBrainDump: () => void,
 *   onClear: () => void,
 *   taskCount: number,
 * }} props
 */
export function Header({ brainDumpOpen, onToggleBrainDump, onClear, taskCount }) {
  function handleClear() {
    if (taskCount === 0) return
    onClear()
  }

  return (
    <header className="border-b border-[rgba(0,255,65,0.2)] px-4 py-3 flex items-center justify-between">
      {/* Logo / title */}
      <div className="font-pixel text-[11px] text-[#00ff41] crt-glow tracking-widest">
        ▓ BIRB.EXE
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4">
        {/* Task count */}
        <span className="font-mono text-[#444] text-xs">
          {taskCount} task{taskCount !== 1 ? 's' : ''}
        </span>

        {/* Brain dump toggle */}
        <button
          onClick={onToggleBrainDump}
          className={`
            font-pixel text-[8px] tracking-widest px-3 py-1 border transition-all
            ${brainDumpOpen
              ? 'border-[#00ff41] text-[#00ff41] bg-[rgba(0,255,65,0.1)]'
              : 'border-[rgba(0,255,65,0.3)] text-[rgba(0,255,65,0.5)] hover:border-[#00ff41] hover:text-[#00ff41]'
            }
          `}
        >
          brain dump {brainDumpOpen ? '▴' : '▾'}
        </button>

        {/* Clear button */}
        <button
          onClick={handleClear}
          disabled={taskCount === 0}
          className="
            font-pixel text-[8px] tracking-widest px-3 py-1 border
            border-[rgba(68,68,68,0.5)] text-[#444]
            hover:border-[rgba(255,68,68,0.5)] hover:text-[rgba(255,68,68,0.7)]
            disabled:opacity-20 disabled:cursor-not-allowed
            transition-all
          "
        >
          clear
        </button>
      </div>
    </header>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/Header.jsx
git commit -m "feat: add Header with brain dump toggle and clear button"
```

---

## Task 19: App.jsx — Wire Everything Together

**Files:**
- Modify: `src/App.jsx`

- [ ] **Step 1: Replace src/App.jsx**

```jsx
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

  // Random blink every ~4s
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
    const line = isEndOfDay
      ? budgie.speech // end-of-day is set by onAllTasksDone below
      : undefined

    if (isEndOfDay) {
      budgie.onAllTasksDone()
    } else {
      budgie.onTaskComplete(remaining.length)
    }

    // Show celebration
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
    // Bulk paste: if text contains newlines, use addTasks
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
```

- [ ] **Step 2: Delete boilerplate files**

```bash
rm -f src/App.css src/assets/react.svg public/vite.svg
```

- [ ] **Step 3: Start dev server and smoke test**

```bash
npm run dev
```

Open `http://localhost:5173` and verify:
- Dark background with green scanlines
- Header shows "▓ BIRB.EXE"
- Budgie widget appears bottom-right with canvas animation and speech bubble
- Can type and add a task
- Can star a task (moves to PRIORITY section)
- Can drag to reorder
- Completing a task shows the full-screen celebration overlay
- Brain dump panel opens/closes

- [ ] **Step 4: Run all tests**

```bash
npx vitest run
```

Expected: All tests passing.

- [ ] **Step 5: Commit**

```bash
git add src/App.jsx
git rm -f src/App.css src/assets/react.svg 2>/dev/null; git add -A
git commit -m "feat: wire all components in App.jsx — birb.exe is alive"
```

---

## Task 20: Vercel Deployment

**Files:**
- Create: `vercel.json`
- Create: `.env.local` (not committed)

- [ ] **Step 1: Create vercel.json**

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite"
}
```

- [ ] **Step 2: Create your local .env file**

```bash
cp .env.example .env.local
```

Then open `.env.local` and set your actual Anthropic API key:

```
VITE_ANTHROPIC_API_KEY=sk-ant-...your-key-here...
```

- [ ] **Step 3: Build and verify locally**

```bash
npm run build
npm run preview
```

Open `http://localhost:4173` — app should work identically to dev mode.

- [ ] **Step 4: Deploy to Vercel**

```bash
npx vercel --prod
```

When prompted:
- Set up and deploy → Y
- Which scope → select your account
- Link to existing project → N
- Project name → `birb-tasks` (or your choice)
- In which directory → `.` (current)
- Override build settings → N

After deploy completes, Vercel prints a production URL. Open it and verify the app works.

- [ ] **Step 5: Add the API key to Vercel environment variables**

```bash
npx vercel env add VITE_ANTHROPIC_API_KEY production
```

Paste your API key when prompted. Then redeploy:

```bash
npx vercel --prod
```

- [ ] **Step 6: Final commit**

```bash
git add vercel.json .env.example
git commit -m "chore: add Vercel config and deployment setup"
```

---

## Self-Review

**Spec coverage check:**

| Spec requirement | Task |
|-----------------|------|
| React + Vite scaffold | Task 1 |
| Tailwind CRT theme, scanlines, color tokens | Tasks 1, 2 |
| Press Start 2P font | Task 1 (index.html) |
| localStorage persistence | Task 5 (useTasks) |
| Single task entry | Task 10 (TaskInput) |
| Bulk paste (newline split) | Task 10 + Task 19 (App) |
| Star to priority, float to top | Tasks 5, 11, 12 |
| Drag-to-reorder (priority + regular separate) | Tasks 5, 12 |
| Full-screen celebration overlay | Task 16 |
| Typewriter text in overlay | Task 16 |
| Confetti particles | Task 16 |
| Auto-dismiss 2.5s / click / keypress | Task 16 |
| End-of-day overlay variant | Task 16 |
| Budgie canvas sprite with 5 states | Tasks 4, 13 |
| requestAnimationFrame animation loop | Task 13 |
| Chaotic hype bird personality | Task 3 |
| Speech bubble with fade animation | Tasks 2, 15 |
| Random blink every ~4s | Task 19 |
| 5-min inactivity nudge | Tasks 6, 19 |
| Pomodoro 25/5 timer | Tasks 8, 14 |
| Budgie reacts to timer end | Tasks 7, 19 |
| Brain dump collapsible panel | Task 17 |
| Anthropic API call | Task 9 |
| Extract → review → add selected flow | Task 17 |
| API key error handling | Task 9 |
| Clear button + budgie reacts | Tasks 18, 19 |
| Vercel deployment | Task 20 |

✅ All spec requirements covered.

**Type consistency check:** `reorderPriorityTasks(activeId, overId)` defined in Task 5 and called in Task 12 with matching signature. `onComplete`, `onTogglePriority` prop names consistent across TaskList → TaskItem. `budgie.state`, `budgie.speech`, `budgie.speechKey` defined in Task 7 and consumed in Task 19 correctly.

**No placeholders found.**
