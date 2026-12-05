import { observerNamespace } from "./io.js";
import { getCurrentSession } from "../state.js";

export function registerObserverHandlers() {
    observerNamespace.on('connection', (socket) => {
        console.log('connected');
        socket.emit('raceRunning', getCurrentSession()?.drivers);

        socket.on('lap', (carId) => {
            console.log(`New lap: car ${carId}`);
        })
    })
}
