import { RaceControlView, RaceMode } from "./shared/constants.js";
import { RACE_DURATION_MS } from "./config.js";

export let sessions = []
export class Driver {
    constructor(carId, name = "") {
        this.carId = carId
        this.name = name
        this.fastestTime = null
        this.currentLap = 0
        this.previousTime = null
    }

    add(name) {
        if (this.name !== "") {
            return false
        }
        this.name = name
        return true
    }
    edit(name, carId) {
        if (name.trim() === "") {
            return false
        }
        this.name = name.trim()
        this.carId = carId
        return true
    }
    deleteDriver() {
        this.name = ""
        this.fastestTime = null
        this.currentLap = 0
        this.previousTime = null
    }
}


// Current race state
let raceMode = RaceMode.danger;
let endTime = null;


// Views
let raceControlView = RaceControlView.waiting;


// Getters and setters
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

export function getCurrentSession() {
    return sessions[0]; // Returns undefined if there are no sessions
}