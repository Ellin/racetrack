# Design Decisions

This document records the main design decisions made while building Racetrack, and the reasoning behind each one.

## 1. One Socket.IO namespace per interface

**Decision:** Every interface (front desk, race control, lap-line tracker, leader board, and so on) connects to its own Socket.IO namespace.

**Reasons:**

- **Simple access control.** A middleware function can be attached to a single namespace. The employee interfaces that require an access key each get a middleware that checks the key when a client connects. The public displays have no middleware.
- **Events are separated per interface.** Event handlers are registered per namespace, so a message sent on one namespace is only handled by the handlers defined for that namespace. Two interfaces can use the same event name without their handlers getting mixed up. For example, an event emitted from the leader board namespace will never reach a handler registered in the race control namespace, even if both handle an event with the same name.

## 2. Minimum number of drivers to start a race

**Decision:** A race can be started with a minimum of 1 driver.

**Reasons:** This lets a driver practise alone or set a personal best in a private session, using the same system as a normal race.

## 3. Countdown timer

**Decision:** When the race starts, the server calculates the race end time (current time + race duration) and stores it as a timestamp. The remaining time is always calculated from that end time.

**Reasons:**

- The remaining time can be recalculated at any moment, so a screen that connects or reconnects mid-race shows the correct time.
- The countdown stays correct after a server restart, because the end time does not depend on a counter that was running in memory.

## 4. Persistence with `data.json`

**Decision:** Race data is saved to a JSON file (`data.json`) instead of a database.

**Reasons:**

- Because of time constraints, a file was simpler to implement and is suitable for an MVP.
- The server saves a full state snapshot immediately after every state change, so a restart can restore the latest known state.

**Safe writes:** `data.json` is never written to directly. The data is first written to a temporary file, and the temporary file is then renamed to `data.json`.

- A rename replaces the old file in a single step, so it is atomic. It can only happen after the temporary file has been fully written.
- If the server crashes while writing, the existing `data.json` is untouched and still contains the last good data. Only the temporary file is incomplete.
- The temporary file is created in the same directory as `data.json`, because an atomic rename only works within one file system.

**Loading and failures:** On startup, the server reads `data.json` and restores the state only if the file has the expected version and shape. A missing, corrupt, or incompatible file starts the server with a fresh state. If saving fails, the error is logged and the race continues without interrupting the running server.

## 5. Car assignment

**Decision:** When a driver is added to a race session, they are automatically assigned the lowest car number (1–8) that is still free in that session.

**Reasons:**

- Adding a driver is quick for the receptionist, with no extra step.
- For cases where the automatic choice isn't right, the receptionist can manually reassign a driver's car before saving.

**Implementation note:** Each session is created with eight car slots (1–8). Adding a driver fills the first free slot, which gives the lowest available car number. Manual edits are validated so car numbers stay within 1–8 and driver names and car numbers remain unique within the session.

## 6. Podium and Race History interfaces (AI bonus)

**Decision:** We added two extra public interfaces: a Podium screen and a Race History screen.

**Reasons:**

- They extend the project without changing the behaviour of the required interfaces. The implementation only adds small hooks to record finished-race results and register the new routes/namespaces.
- Race enthusiasts would likely be interested in the race winners and in the past performance of drivers.
- Completed results are stored in the same `data.json` state, so podium and race history data survive a server restart.
