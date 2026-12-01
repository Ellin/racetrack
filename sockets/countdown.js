import { countdownNamespace } from "./io.js";
import { getRemainingTime } from "../state.js";

export function registerCountdownHandlers() {
    countdownNamespace.on('connection', (socket) => {
        socket.emit('updateCountdown', getRemainingTime());

        socket.on('updateCountdown', () => {
            socket.emit('updateCountdown', getRemainingTime());
        });
    });
}