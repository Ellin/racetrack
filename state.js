import { RaceControlView, RaceMode } from "./shared/constants.js";
import { RACE_DURATION_MS } from "./config.js";

export let sessions = []


// Current race state
let currentSession = null;
let raceMode = RaceMode.danger;
let endTime = null;
let timeoutId = null;


// Completed races, oldest first. Results live for as long as the server runs.
let raceHistory = [];


// Views
let raceControlView = RaceControlView.waiting;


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

