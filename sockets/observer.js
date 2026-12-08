import { observerNamespace, leaderboardNamespace } from "./io.js";
import { getCurrentSession, getCurrentDrivers, getRemainingTime, isRaceRunning } from "../state.js";

export function registerObserverHandlers() {
    observerNamespace.on('connection', (socket) => {
        socket.emit('init', getCurrentSession()?.drivers);
        socket.emit('updateCountdown', getRemainingTime(), isRaceRunning());

        socket.on('lap', (carId) => {
            if (!isRaceRunning()) {
                console.log("Error: Can't log laps. No active race session.");
                return;
            }
            console.log(`New lap: car ${carId}`);
            updateFastestTime(Number(carId), Date.now());
            leaderboardNamespace.emit('lap', getCurrentDrivers());
        })
    })
}

function updateFastestTime(carId, now) {
    const driver = getCurrentSession()?.drivers.find((driver) => driver.carId === carId);
    if (!driver) {
        console.log(`Error: Unable to update time. No driver with carId=${carId}`);
    }

    driver.currentLap++;

    // Each car's first lap starts when it passes the lap line for the first time
    if (driver.currentLap === 1) { 
        driver.prevCrossingTime = now;
        return;
    }

    const newLapTime = now - driver.prevCrossingTime;
    driver.prevCrossingTime = now;

    if (driver.fastestTime === null || newLapTime < driver.fastestTime) {
        driver.fastestTime = newLapTime;
    }
}
