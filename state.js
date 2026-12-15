import { RaceControlView, RaceMode } from "./shared/constants.js";
import { RACE_DURATION_MS } from "./config.js";
import { Driver } from "./driver.js";
import { loadState, saveState } from "./persistence.js";

// This module owns all race state. On startup we read the saved snapshot once
// and use it to initialise every variable below, so reconnecting clients are
// shown the same race that was running before the restart.
const savedState = loadState();

// Upcoming sessions (the queue, not including the race in progress).
export let sessions = restoreSessions(savedState?.sessions);

// The race currently running or awaiting the Safety Official's "end session".
let currentSession = restoreSession(savedState?.currentSession);

// Mode/control view are validated against the known values: a bad value in
// the file must not put the UI into a state no handler knows how to handle.
let raceMode = isValidValue(RaceMode, savedState?.raceMode) ? savedState.raceMode : RaceMode.danger;
let raceControlView = isValidValue(RaceControlView, savedState?.raceControlView)
    ? savedState.raceControlView
    : RaceControlView.waiting;

// endTime is an absolute timestamp, not a duration. That is what lets the
// countdown show the correct remaining time after a restart; safety.js turns
// it back into a live timer on startup.
let endTime = typeof savedState?.endTime === 'number' || savedState?.endTime === null
    ? savedState.endTime
    : null;

// Timer handles belong to a single Node process and are useless in a new one.
// They are never saved; safety.js recreates them from endTime when needed.
let timeoutId = null;

// The id counter used to live in receptionist.js. It is kept here (and saved)
// so that new sessions cannot reuse ids from before a restart.
let raceId = getInitialRaceId(savedState);

function isValidValue(values, value) {
    return Object.values(values).includes(value);
}

// JSON.parse turns Driver instances into plain objects, which would lose the
// add/edit/deleteDriver methods. Rebuild them with the saved fields so that
// receptionist and observer handlers can keep using those methods unchanged.
function restoreSession(session) {
    if (!session || !Array.isArray(session.drivers)) {
        return null;
    }

    return {
        id: session.id,
        drivers: session.drivers.map((driver) => new Driver(
            driver.carId,
            driver.name ?? "",
            driver.fastestTime ?? null,
            driver.currentLap ?? 0,
            driver.prevCrossingTime ?? null,
        )),
    };
}

// Drop any malformed sessions instead of letting one bad entry break the
// whole queue. A missing file means an empty queue.
function restoreSessions(savedSessions) {
    return (savedSessions ?? [])
        .map(restoreSession)
        .filter((session) => session !== null);
}

function getInitialRaceId(state) {
    if (Number.isInteger(state?.raceId)) {
        return state.raceId;
    }

    // Defensive fallback for a saved file without a counter: continue after
    // the highest id still present rather than starting at 1 again.
    // Collect IDs from all sessions and the current session, keeping only valid integer IDs.
    const ids = [...(state?.sessions ?? []), state?.currentSession]
        .filter(Boolean)
        .map((session) => session.id)
        .filter(Number.isInteger);

    return ids.length > 0 ? Math.max(...ids) + 1 : 1;
}

// persist takes a snapshot of the current state and writes it synchronously.
// Every handler that changes state calls this immediately afterwards. timeoutId is deliberately excluded.
export function persist() {
    saveState({ raceId, sessions, currentSession, raceMode, raceControlView, endTime });
}

// nextRaceId allocates an id for a new session. It returns the current value
// and advances the counter.
export function nextRaceId() {
    return raceId++;
}


// Getters and setters
export function startNextSession() {
    currentSession = sessions.shift() ?? null;
}

export function endSession() {
    currentSession = null;
}

export function getCurrentSession() {
    return currentSession;
}

export function getNextSession() {
    return sessions[0] ?? null;
}

export function getCurrentDrivers() {
    return currentSession?.drivers.filter((driver) => !!driver.name);
}

export function getRaceMode() {
    return raceMode;
}

export function getRaceControlView() {
    return raceControlView
}

export function setRaceMode(newMode) {
    raceMode = newMode;
}

export function setRaceControlView(newView) {
    raceControlView = newView;
}

export function getTimeoutId() {
    return timeoutId;
}

export function setTimeoutId(id) {
    timeoutId = id;
}

export function setEndTime(time) {
    endTime = time;
}

export function getEndTime() {
    return endTime;
}

export function getRemainingTime() {
    if (endTime === null) {
        return RACE_DURATION_MS;
    }

    return Math.max(0, endTime - Date.now());
}

// isRaceRunning returns true if there is an active race session.
export function isRaceRunning() {
    if (raceControlView === RaceControlView.waiting) {
        return false;
    }
    return true;
}
