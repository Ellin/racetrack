import { RaceControlView, RaceMode } from "./shared/constants.js";
import { RACE_DURATION_MS } from "./config.js";

export let sessions = []


// Current race state
let currentSession = null;
let raceMode = RaceMode.danger;
let endTime = null;
let timeoutId = null;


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

