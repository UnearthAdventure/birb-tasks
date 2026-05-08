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
