import { observerNamespace } from "./io.js";
import { getCurrentSession } from "../state.js";

export function registerObserverHandlers() {
    observerNamespace.on('connection', (socket) => {
        console.log('connected');
        socket.emit('raceRunning', getCurrentSession()?.drivers);

        socket.on('lap', (carId) => {
            console.log(`New lap: car ${carId}`);
            updateFastestTime(carId, Date.now());
            console.log(getCurrentSession());
        })
    })
}

function updateFastestTime(carId, now) {
    const driver = getCurrentSession()?.drivers.find((driver) => driver.carId == carId);
    driver.currentLap++;

    // Each car's first lap starts when it passes the lap line for the first time
    if (driver.currentLap === 1) { 
        driver.prevCrossingTime = now;
        return;
    }

    const newLapTime = now - driver.prevCrossingTime;
    driver.prevCrossingTime = now;

    if (driver.fastestTime === null) {
        driver.fastestTime = newLapTime;
        return;
    }

    driver.fastestTime = Math.min(driver.fastestTime, newLapTime);
}
