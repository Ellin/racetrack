import { leaderboardNamespace } from "./io.js";
import { getCurrentDrivers, getRaceMode, getRemainingTime, isRaceRunning } from "../state.js";

export function registerLeaderboardHandlers() {
    leaderboardNamespace.on('connection', (socket) => {
        socket.emit('init', getCurrentDrivers(), getRaceMode());
        socket.emit('updateCountdown', getRemainingTime(), isRaceRunning());
    })
}
