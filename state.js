import { RaceControlView, RaceMode } from "./shared/constants.js";

export let sessions = []
let raceMode = RaceMode.danger;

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