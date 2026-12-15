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

// Completed races, oldest first. Restored alongside the live race so the
// podium and race-history displays still show past results after a restart.
let raceHistory = restoreRaceHistory(savedState?.raceHistory);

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

// History entries are plain data, but malformed ones would break the public
// displays. Ignore them and normalise the arrays the renderers expect.
function restoreRaceHistory(savedHistory) {
    return (Array.isArray(savedHistory) ? savedHistory : [])
        .filter((result) => result && Number.isInteger(result.id))
        .map((result) => ({
            ...result,
            podium: Array.isArray(result.podium) ? result.podium : [],
            results: Array.isArray(result.results) ? result.results : [],
        }));
}

function getInitialRaceId(state) {
    if (Number.isInteger(state?.raceId)) {
        return state.raceId;
    }

    // Defensive fallback for a saved file without a counter: continue after
    // the highest id still present rather than starting at 1 again.
    const ids = [...(state?.sessions ?? []), state?.currentSession]
        .filter(Boolean)
        .map((session) => session.id)
        .filter(Number.isInteger);

    return ids.length > 0 ? Math.max(...ids) + 1 : 1;
}

// persist takes a snapshot of the current state and writes it synchronously.
// Every handler that changes state calls this immediately afterwards.
// timeoutId is deliberately excluded; raceHistory is included so the podium
// and race-history displays survive a restart too.
export function persist() {
    saveState({ raceId, sessions, currentSession, raceMode, raceControlView, endTime, raceHistory });
}

// nextRaceId allocates an id for a new session. It returns the current value
// and advances the counter; the receptionist persists the state once the new
// session has been pushed, saving both changes together.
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


// getRaceHistory returns every completed race, oldest first.
export function getRaceHistory() {
    return raceHistory;
}

// getLatestRaceResult returns the most recently completed race, or null.
export function getLatestRaceResult() {
    return raceHistory.at(-1) ?? null;
}

// recordRaceResult saves the final standings of a finished race.
// It returns null when there is no session, or when this race was already recorded,
// so calling it from more than one finish path cannot create duplicate entries.
export function recordRaceResult(session) {
    if (!session) {
        return null;
    }

    if (raceHistory.some((result) => result.id === session.id)) {
        return null;
    }

    const results = (session.drivers ?? [])
        .filter((driver) => !!driver.name)
        .map((driver) => ({
            carId: driver.carId,
            name: driver.name,
            currentLap: driver.currentLap,
            fastestTime: driver.fastestTime,
        }))
        .sort(compareResults)
        .map((driver, index) => ({ ...driver, rank: index + 1 }));

    const result = {
        id: session.id,
        finishedAt: Date.now(),
        podium: results.slice(0, 3),
        results,
    };

    raceHistory.push(result);
    return result;
}

// compareResults orders drivers by fastest lap, with unranked drivers last.
// Car number breaks ties so the order stays stable between displays.
function compareResults(a, b) {
    if (a.fastestTime === null && b.fastestTime !== null) return 1;
    if (a.fastestTime !== null && b.fastestTime === null) return -1;
    if (a.fastestTime !== null && b.fastestTime !== null && a.fastestTime !== b.fastestTime) {
        return a.fastestTime - b.fastestTime;
    }
    return a.carId - b.carId;
}
