import { RaceControlView, RaceMode } from "./shared/constants.js";

export let sessions = []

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
    const now = Date.now();
    
    if (endTime === null || now > endTime) {
        return 0;
    }

    return endTime - now;
}