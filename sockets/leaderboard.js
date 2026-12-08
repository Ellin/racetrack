import { leaderboardNamespace } from "./io.js";
import { getCurrentDrivers, getRaceMode } from "../state.js";

export function registerLeaderboardHandlers() {
    leaderboardNamespace.on('connection', (socket) => {
        socket.emit('init', getCurrentDrivers(), getRaceMode());
    })
}
