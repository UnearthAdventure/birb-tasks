# birb.exe — Task Manager Design Spec
**Date:** 2026-05-08  
**Status:** Approved for implementation

---

## Overview

A personal, dopamine-rewarding task management web app with a pixel-art budgie companion. The core loop is: add tasks → star + drag to prioritise → tick off with a full-screen celebration. The budgie (birb.exe) lives permanently in the bottom-right corner as a chaotic, enthusiastic coworker. AI brain dump is a secondary bonus feature.

---

## Stack

| Layer | Choice |
|-------|--------|
| Framework | React + Vite |
| Styling | Tailwind CSS with custom terminal theme |
| Persistence | `localStorage` |
| AI | Anthropic Claude API (client-side, `.env` key) |
| Deployment | Vercel (static site) |
| Fonts | `Press Start 2P` (Google Fonts) for headings/labels, `Courier New` for body text |

---

## Visual Design

**Aesthetic:** Terminal hacker — CRT green-on-black.

| Token | Value |
|-------|-------|
| Background | `#0a0a1a` |
| Primary green | `#00ff41` |
| Accent yellow | `#ffff00` |
| Dim text | `#444444` |
| Border | `#00ff41` at 20–50% opacity |

**Effects:**
- Scanlines: `repeating-linear-gradient` CSS overlay on root, 2px lines, ~3% opacity — always on
- CRT glow: `text-shadow: 0 0 8px #00ff41` on key text
- Pixel borders: 1px solid green at varying opacity
- All text: monospace (`Courier New` or `Press Start 2P`)

---

## Layout

Single-page, full-width task list. No sidebar. Budgie floats as a fixed widget in the bottom-right corner.

```
┌─────────────────────────────────────────────────┐
│  ▓ BIRB.EXE          [brain dump ▾]   [clear]   │  ← header bar
├─────────────────────────────────────────────────┤
│  ▓ PRIORITY                                     │
│  ★ Write quarterly report          [≡]           │
│  ★ Email Sarah                     [≡]           │
│  ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─        │
│  ▓ TASKS                                        │
│  · Review PR #47                   [≡]           │
│  · Book dentist                    [≡]           │
│  · Update readme                   [≡]           │
│                                                 │
│  [ type a task...                     ] [ADD]   │  ← task input
│                                    ┌──────────┐ │
│                                    │  🐦 px   │ │  ← budgie widget
│                                    │  "idle"  │ │
│                                    └──────────┘ │
└─────────────────────────────────────────────────┘
```

---

## Task System

### Adding Tasks

- **Single entry:** Text input at the bottom of the list. Press Enter or click ADD. Clears on submit.
- **Bulk paste:** Pasting multi-line text into the input auto-detects newlines and splits into individual tasks on submit. No separate mode — same input field, same ADD button.

### Task Data Model

```ts
interface Task {
  id: string;           // uuid
  text: string;
  priority: boolean;    // starred = true
  priorityOrder: number; // position within priority section
  order: number;        // position within regular section
  createdAt: number;    // timestamp
  completedAt?: number;
}
```

### Prioritisation

- Click ★ on any task → `priority: true` → task immediately floats into the **PRIORITY** section at the top
- Click ★ again → un-stars, task drops back to regular list
- **Drag-to-reorder** within each section independently (priority section and regular section are separate drag contexts)
- Priority section tasks render with yellow left border + yellow text
- Regular tasks render with dim green text

### Completion

Clicking the checkbox on a task triggers the **Full-Screen Celebration**:

1. Task row flashes green and strikes through (100ms)
2. Screen transitions to full-screen overlay (`#0a0a1a`, border `#00ff41`)
3. Budgie canvas animates to `celebrating` state — centred, large (128×128px)
4. Celebration text fires in sequence (typewriter effect):
   - Line 1 (yellow): `TASK_DESTROY: SUCCESS`
   - Line 2 (green): random hype line (see Budgie Personality)
   - Line 3 (dim): tasks remaining count
5. Auto-dismiss after 2.5 seconds OR on any keypress/click
6. Task is removed from the list as overlay closes
7. Budgie returns to idle state

**All tasks completed:** Special end-of-day overlay — longer celebration, different lines, confetti particle effect (CSS keyframe `@keyframes` coloured dots).

---

## Budgie Widget

### Placement
Fixed, bottom-right corner. 120×160px widget box with green pixel border. Contains:
- Canvas element (top, 96×96px) — the sprite
- Speech bubble (below canvas) — current line of dialogue
- Pomodoro timer (below speech bubble) — small, click to start/pause

### Sprite Animation (Canvas)

Pixel art budgie: green body, yellow face/chest, dark wing tips. Drawn programmatically on a `<canvas>` using the 2D context — no external image files.

Sprite size: 48×48 logical pixels, rendered at 2× scale (96×96px display).

**Animation states:**

| State | Frames | FPS | Trigger |
|-------|--------|-----|---------|
| `idle` | 3 (head bob up/neutral/down) | 4 | Default |
| `blinking` | 2 (eyes open/closed) | — | Random ~every 4s, 150ms blink |
| `celebrating` | 6 (wings out, bounce, spin) | 12 | Task completed |
| `nudging` | 3 (turn head, tilt, return) | 6 | Idle nudge (5min inactivity) |
| `endOfDay` | 8 (full chaos — flapping, spinning) | 16 | All tasks done |

Animation loop: `requestAnimationFrame`, capped at target FPS per state using timestamp delta.

### Budgie Personality — Chaotic Hype Bird

Voice: unhinged enthusiasm, self-aware ("i am a bird"), all-caps at random moments, genuinely funny.

**On load (random pick from):**
- `"GOOD MORNING!! ur gonna SLAY today"`
- `"i believe in u (i am a bird)"`
- `"NEW DAY NEW TASKS LETS GOOO"`
- `"birb.exe has entered the chat"`

**On task completion (random pick from):**
- `"YOOOO U DID IT!!!!"`
- `"*flaps wings aggressively*"`
- `"that was so fast omg"`
- `"ANOTHER ONE. ur unstoppable"`
- `"i screamed (internally) (i am a bird)"`

**Idle nudge — 5min inactivity (random pick from):**
- `"hey. HEY. tasks exist"`
- `"i'm not mad just disappointed"`
- `"*stares at u*"`
- `"the tasks arent gonna do themselves bestie"`

**All tasks done:**
- `"WAIT U DID ALL OF THEM??"`
- `"I AM SO PROUD. go touch grass."`

**On star/priority:**
- `"ooh spicy priority"`
- `"putting that one at the TOP i see"`

Lines are shown in the speech bubble below the canvas. New lines replace old ones with a brief fade transition.

---

## Pomodoro Timer

Lives inside the budgie widget, below the speech bubble. Small and unobtrusive.

- Default: 25 min work / 5 min break
- Click to start → countdown begins
- Click again to pause
- Budgie reacts when timer ends:
  - Work session ends: `"BREAK TIME!! u earned it"` + nudging animation
  - Break ends: `"ok breaks over. BACK TO IT"` + idle animation
- No alarm sound (optional, future enhancement)
- Timer state does not persist across page loads

---

## AI Brain Dump

Collapsible panel accessible from the header bar. Collapsed by default.

**Flow:**
1. User clicks `[brain dump ▾]` in header → panel expands below header
2. Large textarea appears: `"dump ur thoughts here..."`
3. User pastes/types freely
4. Click `[EXTRACT TASKS]` → API call to Claude claude-sonnet-4-5 with system prompt instructing it to extract a clean task list
5. Extracted tasks appear as a preview list with checkboxes — user selects which to add
6. Click `[ADD SELECTED]` → tasks append to the regular task list
7. Panel collapses

**API call:** Client-side fetch to `https://api.anthropic.com/v1/messages` with key from `import.meta.env.VITE_ANTHROPIC_API_KEY`.

**System prompt:**
```
You are a task extractor. The user will give you a brain dump of thoughts, notes, and things they need to do. Extract a clean, concise list of actionable tasks. Return ONLY a JSON array of strings, each string being one task. No explanations, no markdown, just the JSON array.
```

---

## Data Persistence

All task state stored in `localStorage` under key `birb-tasks`. Persists across page refreshes. 

**Clear button** in header: `[clear]` — prompts budgie to say `"rly?? ok bye tasks"` then wipes localStorage and resets state.

No sync, no backend, no user accounts.

---

## Component Structure

```
src/
  App.jsx                  # root, localStorage sync, global state
  components/
    Header.jsx             # app title, brain dump toggle, clear button
    TaskInput.jsx          # single/bulk task entry
    TaskList.jsx           # priority + regular sections, drag context
    TaskItem.jsx           # individual task row (star, checkbox, drag handle, text)
    CelebrationOverlay.jsx # full-screen completion moment
    BudgieWidget.jsx       # fixed corner widget (canvas + speech + timer)
    BudgieCanvas.jsx       # canvas sprite renderer, animation loop
    BrainDumpPanel.jsx     # collapsible AI panel
    PomodoroTimer.jsx      # timer display + controls inside widget
  hooks/
    useTasks.js            # task CRUD, priority, reorder, localStorage
    useBudgie.js           # budgie state machine (idle/celebrating/nudging/etc)
    usePomodoro.js         # timer logic
    useInactivity.js       # 5-min idle detection
  lib/
    budgieSprite.js        # pixel art drawing functions for canvas
    budgieLines.js         # all dialogue arrays
    anthropic.js           # brain dump API call
  styles/
    index.css              # tailwind base + CRT scanlines + global theme
```

---

## Error Handling

- **API key missing:** Brain dump panel shows `"> ERROR: VITE_ANTHROPIC_API_KEY not set"` in terminal style. App works fully without it.
- **API error:** Show `"> API_FAIL: birb could not parse ur dump. try again?"` in panel.
- **localStorage full:** Silently fail — tasks in memory still work for the session.
- **Drag-and-drop unavailable (touch):** Star/unstar still works; drag handles hidden on touch devices.

---

## Out of Scope

- Sound effects (future enhancement)
- Mobile/responsive layout (desktop-first)
- Multiple task lists / projects
- Due dates or recurring tasks
- Syncing across devices
- User accounts or backend
