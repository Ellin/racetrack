import { leaderboardNamespace } from "./io.js";
import { getCurrentSession, getRaceMode } from "../state.js";

export function registerLeaderboardHandlers() {
    leaderboardNamespace.on('connection', (socket) => {
        socket.emit('init', getCurrentSession()?.drivers, getRaceMode());
    })
}
