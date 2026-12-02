import { RaceControlView, RaceMode } from "./shared/constants.js";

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
