# Cell Coder: Career Day Activity
## Implementation Plan for Claude Code

---

## Context

This is a 5-10 minute interactive activity for a 3rd grade Career Day presentation
(age 8, Chromebook). The presenter is a software engineer at 10X Genomics who builds
visualization software for scientists. The activity teaches sequencing and logic, skinned
in cell biology theming. It should feel like a puzzle game, not a science lesson.

The activity will be hosted on GitHub Pages and accessed via a URL on a presentation
slide. Every kid in the class will open it on their own Chromebook simultaneously.

---

## Tech Stack

- **Pure HTML + CSS + JavaScript. No frameworks, no build step, no dependencies.**
- Single repository, deployable to GitHub Pages by pushing to main.
- Suggested file structure:

```
index.html        - markup and layout
style.css         - all styles
js/
  puzzle.js       - puzzle generation, solver, validation
  simulation.js   - step-by-step playback logic
  ui.js           - DOM updates, animation, drag/drop
  app.js          - game state, event wiring, entry point
```

All files are plain ES6 modules (`type="module"` on the script tag in index.html).
No bundler needed. Keep each file under 200 lines where possible.

---

## Game Overview

The player is given a puzzle: a starting protein count, a target protein count, and a
safety limit the cell must never exceed. They assemble a short sequence of instruction
blocks, then hit Run to watch the simulation play out step by step. If they hit the
target exactly without crossing the limit, they advance to the next puzzle. Puzzles are
randomly generated and endless.

---

## Instruction Blocks

Five blocks only. Fixed set, same every puzzle.

| ID      | Label       | Display  | Operation         |
|---------|-------------|----------|-------------------|
| `add1`  | Grow a bit  | `+1`     | value += 1        |
| `add2`  | Grow more   | `+2`     | value += 2        |
| `add3`  | Grow a lot  | `+3`     | value += 3        |
| `burst` | Burst!      | `×2`     | value *= 2        |
| `rest`  | Rest        | `−1`     | value -= 1        |

Each block is a large, rounded, colorful button/tile. Use a distinct color per block
(not just gray). Big enough to tap easily on a Chromebook touchscreen if needed.

---

## Puzzle Structure

Each puzzle is an object:

```js
{
  start: Number,    // starting protein count (0, 1, or 2)
  target: Number,   // exact value to reach (6 to 14)
  limit: Number,    // value must NEVER exceed this at any step (target + 3 to +6)
  maxSteps: Number  // max blocks the player may use (3 or 4)
}
```

### Generation algorithm (`puzzle.js`)

1. Randomly pick `start` from [0, 1, 2].
2. Randomly pick `target` from [6, 7, 8, 9, 10, 11, 12, 13, 14].
3. Randomly pick `limit` from [target + 3, target + 4, target + 5, target + 6].
4. Randomly pick `maxSteps` from [3, 4].
5. Run the solver (see below). If no valid solution exists, go back to step 1.
6. Return the puzzle object. Do NOT store the solution; let the player find it.

### Solver (`puzzle.js`)

Brute-force BFS over all sequences of length 1 to `maxSteps` using the 5 blocks.
With maxSteps=4 and 5 blocks, worst case is 5^1 + 5^2 + 5^3 + 5^4 = 780 sequences.
This is fast enough to run synchronously.

```js
function hasSolution(puzzle) {
  const ops = ['add1', 'add2', 'add3', 'burst', 'rest'];
  const { start, target, limit, maxSteps } = puzzle;

  function simulate(sequence) {
    let val = start;
    for (const op of sequence) {
      if (op === 'add1') val += 1;
      else if (op === 'add2') val += 2;
      else if (op === 'add3') val += 3;
      else if (op === 'burst') val *= 2;
      else if (op === 'rest') val -= 1;
      if (val > limit || val < 0) return false; // constraint violated mid-sequence
    }
    return val === target;
  }

  // Try all sequences up to maxSteps length
  function search(seq) {
    if (simulate(seq)) return true;
    if (seq.length >= maxSteps) return false;
    for (const op of ops) {
      if (search([...seq, op])) return true;
    }
    return false;
  }

  return search([]);
}
```

---

## Game State

Managed in `app.js`. Keep it simple:

```js
const state = {
  puzzle: null,         // current puzzle object
  sequence: [],         // player's assembled block sequence (array of block IDs)
  puzzleNumber: 1,      // increments on each new puzzle (win or skip)
  solved: 0,            // total puzzles solved
  attempts: 0,          // attempts on current puzzle
  phase: 'building'     // 'building' | 'running' | 'success' | 'failure'
};
```

---

## UI Layout

```
+-------------------------------------------------------+
|  🧬  Cell Coder         Puzzle: 7       Solved: 5     |
+-------------------------------------------------------+
|                                                       |
|  GOAL: Start at 2. Reach exactly 11. Never go over 14.|
|                                                       |
+---------------------------+---------------------------+
|                           |                           |
|   TOOLBOX                 |   YOUR PROGRAM            |
|                           |                           |
|   [+1] [+2] [+3]         |   [ Slot 1 ]              |
|   [×2] [−1]              |   [ Slot 2 ]              |
|                           |   [ Slot 3 ]              |
|                           |   [ Slot 4 ]  (if needed) |
|                           |                           |
+---------------------------+---------------------------+
|                                                       |
|   CELL DISPLAY                                        |
|   Proteins: 2  ████████░░░░░░░  Limit: 14            |
|                                                       |
+-------------------------------------------------------+
|          [  RUN  ]          [  CLEAR  ]               |
+-------------------------------------------------------+
```

### Scorecard (top bar)
- "Puzzle: N" on the left (N = `puzzleNumber`, increments on each solve)
- "Solved: N" on the right (N = `solved`, total won)
- Simple, always visible, no modal or overlay needed

### Goal display
Plain English, big font: `Start at 2. Reach exactly 11. Never go over 14.`
Regenerates with each puzzle.

### Toolbox
Five blocks displayed as large colored tiles, always visible.
Clicking a block appends it to the sequence (up to maxSteps slots).
Do NOT require drag-and-drop as primary interaction; click-to-add is primary.
Drag-and-drop is a nice-to-have but not required (trackpads on Chromebooks are
fiddly for 8-year-olds).

### Sequence slots
Show empty slots equal to `maxSteps`. Filled slots show the block label (+1, ×2, etc).
Clicking a filled slot removes that block from the sequence.

### Cell display
A simple animated cell graphic (CSS/SVG, no external images needed).
Show: current protein count as a large number, and a horizontal bar that fills as
proteins increase toward the limit. The bar should visually show danger as it
approaches the limit (green -> yellow -> red).

---

## Simulation Playback (`simulation.js`)

When the player hits Run:

1. Set phase to `'running'`. Disable all controls.
2. For each block in sequence, with a ~700ms delay between steps:
   - Highlight the current block in the sequence.
   - Apply the operation to the current value.
   - Animate the protein counter ticking to the new value.
   - Update the bar.
   - If value > limit: immediately stop, trigger failure state ("Too many! Your cell
     broke at step N.")
   - If value < 0: stop, trigger failure ("Proteins can't go below zero!")
3. After all steps, check if value === target.
   - Yes: trigger success state.
   - No: trigger failure state ("You made N proteins but needed M. Try again!")

Keep delays consistent. Do not rush the animation; the step-by-step reveal is the
payoff for 8-year-olds.

---

## Success State

- Cell animation: brief burst of color, maybe a simple CSS confetti or shake.
- Message: "You did it! Your cell made exactly N proteins!"
- `solved` increments. `puzzleNumber` increments.
- After 1.5 seconds, auto-generate and display the next puzzle. No button needed.
- Do NOT show a full-screen modal; just update the puzzle area inline.

---

## Failure State

- Cell animation: brief red flash.
- Message is specific (see simulation section above). Show it clearly near the cell.
- `attempts` increments.
- Sequence clears automatically after 1 second. Player tries again on the same puzzle.
- Do NOT increment `puzzleNumber` on failure. Player stays on the same puzzle.

---

## Chromebook Compatibility Notes

- No hover-only interactions. All interactive states must work on click/tap.
- Font sizes minimum 16px body, 20px+ for goal text, 28px+ for protein counter.
- Touch targets minimum 44x44px (blocks, buttons, slots).
- Tested viewport: 1366x768 (most common Chromebook resolution). Should not require
  scrolling at this resolution.
- No external fonts, no CDN dependencies. Everything self-contained.
- No localStorage or sessionStorage needed; state resets on page reload is fine.

---

## Visual Style Notes

- Friendly, colorful, not clinical. Think "video game UI" not "educational app UI."
- Each block has its own distinct color:
  - +1: soft green
  - +2: medium green
  - +3: bright green
  - ×2: orange/amber (powerful, warm)
  - −1: soft blue (calm, subtractive)
- The cell should look like a cell (rounded blob shape) but does not need to be
  anatomically accurate. Simple is fine.
- Dark background with bright UI elements reads better on Chromebook screens in
  bright classroom lighting.

---

## Out of Scope

- No login, no backend, no saving progress across sessions.
- No leaderboard or multiplayer.
- No sound (optional nice-to-have, but not required).
- No tutorial or onboarding beyond the goal text. The blocks are self-explanatory.
- No difficulty settings; the random generator handles variety naturally.

---

## Acceptance Criteria

- [ ] Loads instantly from GitHub Pages with no build step.
- [ ] Generates valid, solvable puzzles reliably (test 100 consecutive puzzles).
- [ ] Simulation plays back step-by-step with clear animations.
- [ ] Failure messages are specific and tell the player exactly what went wrong.
- [ ] Success advances to a new puzzle automatically.
- [ ] Puzzle number and solved count are always visible and update correctly.
- [ ] Works at 1366x768 on a Chromebook without scrolling.
- [ ] No external dependencies.
