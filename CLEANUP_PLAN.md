# Racetrack Cleanup Plan

## Current state (quick audit)

Small Node/Express + Socket.IO app (`server.js`, `state.js`, `sockets/*`, `public/*`). No tests/lint configured (`npm test` is a placeholder).

### Main cleanup opportunities

#### 1. Dead/duplicative code
- `sockets/nextRace.js` is unused (never imported/registered by `server.js`). Its handler is also broken/shadowed and redundant because `sockets/safety.js` and `sockets/receptionist.js` already handle the next-race namespace.
- `public/employee/front-desk/front-desk.js` has an unused `driverList` query/leftover naming.
- Repeated broadcast blocks in `sockets/receptionist.js` (emits `updateSessions` to receptionist/safety/next-race in multiple handlers).

#### 2. Module boundary issues
- Next-race socket wiring is split across `safety.js` and `receptionist.js` (and an unused `nextRace.js` exists).
- `state.js` exports mutable `sessions` directly and mixes state + transitions; socket handlers mutate it from multiple places.
- `driver.js` sits at repo root while other server code is organized by folder.

#### 3. Duplication (frontend)
- Next-race table rendering is duplicated in `public/employee/race-control/start-race.js` and `public/guest/next-race/next-race.js`.
- Race-mode/flag rendering logic is duplicated in `public/guest/race-flags/race-flags.js` and `public/guest/leader-board/leader-board.js`.
- Time formatting/countdown rendering patterns are duplicated (`leader-board.js`, `race-countdown.js`); shared countdown exists but usage is split.
- Socket connect/error boilerplate is repeated across pages.

#### 4. Correctness/robustness issues worth fixing during cleanup
- `sockets/observer.js`: `updateFastestTime()` logs a missing driver but continues (`driver.currentLap++` would throw).
- `sockets/safety.js`: no guard against double `startRace` / invalid transitions; countdown timeout isn’t tracked/cleared (can misfire after early end/restart paths).
- `public/guest/leader-board/leader-board.js`: builds rows with `innerHTML` including driver names (unsafe for untrusted input); other views mostly use `textContent`.
- Minor consistency issues: typos/messages (`doesn't exists`, mixed alerts), unused CSS/selector hooks, mixed naming (`start-race` view vs race-control).

---

## Recommended cleanup plan

### Phase 1 — Safe cleanup (no behavior change)
1. **Remove dead code/files and unused symbols**
   - Delete or wire up `sockets/nextRace.js` (currently unused).
   - Remove unused DOM refs/imports/vars (e.g. `driverList` in front-desk JS).
2. **Normalize naming/messages and small inconsistencies**
   - Fix typos and user-facing messages (`doesn't exists` -> clearer message).
   - Clean up unused IDs/classes/selectors and naming mismatches.
3. **Add basic hygiene scripts/config**
   - Add formatting/linting conventions (e.g. Prettier/ESLint) or at least document style expectations.
   - Align `package.json` metadata/scripts as needed.
4. **Manual smoke pass after cleanup**
   - Verify routes/pages: front desk, race control, lap tracker, next race, flags, countdown, leaderboard.

### Phase 2 — Structural refactor (behavior-preserving)
1. **Server/socket structure**
   - Make one module own next-race namespace registration/emit (avoid cross-registration from unrelated handlers).
   - Extract shared broadcast/helpers in receptionist flow (e.g. `emitSessionUpdates()`).
   - Centralize session/driver validation helpers.
   - Tighten `state.js` API (mutate only via functions; avoid exporting mutable `sessions` directly) so race state transitions are explicit.
2. **Frontend shared helpers**
   - Extract shared DOM/helpers for: next-race table rendering, flag/mode class mapping, time formatting, and common socket/key-form wiring.
   - Keep page files focused on page-specific behavior only.
3. **File/layout consistency**
   - Move `driver.js` to a clearer location (e.g. `models/driver.js` or `lib/`) and make naming consistent across modules.

### Phase 3 — Correctness hardening (small behavior changes, but valuable)
1. **State transition guards**
   - Prevent double `startRace`, starting with no upcoming race, invalid mode transitions, ending when not running, and lap logging when no active session/unknown car.
2. **Observer safety**
   - Fix missing-driver path in `updateFastestTime()` (return early) and add defensive checks around session/driver lookups.
3. **Countdown/timer ownership**
   - Make countdown timer state explicit (single timer, clear on end/reset) to prevent stale finish events.
4. **Safer DOM rendering**
   - Replace unsafe `innerHTML` row rendering with DOM/text-node construction for driver data.

---

## Suggested scope options

- **Minimal (low risk):** Phase 1 only (dead code + consistency cleanup).
- **Good cleanup (recommended):** Phase 1 + Phase 2, plus the 2 obvious bug guards (observer null-driver, start-race guard).
- **Full pass:** Phase 1–3 including state/timer hardening.

## Notes before implementation

- Confirm desired scope (Minimal / Good cleanup / Full pass).
- Confirm whether behavior changes are acceptable.
- Confirm whether cleanup should include HTML/CSS naming/structure or JS only.
- Run a manual smoke test after each phase (no automated tests currently configured).
