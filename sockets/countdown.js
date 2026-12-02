import { countdownNamespace } from "./io.js";
import { getRemainingTime, isRaceRunning } from "../state.js";

export function registerCountdownHandlers() {
    countdownNamespace.on('connection', (socket) => {
        socket.emit('updateCountdown', getRemainingTime(), isRaceRunning());
    });
}