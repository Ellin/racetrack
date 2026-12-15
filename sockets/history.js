import { podiumNamespace, raceHistoryNamespace } from "./io.js";
import { getLatestRaceResult, getRaceHistory } from "../state.js";

export function registerHistoryHandlers() {
    podiumNamespace.on('connection', (socket) => {
        socket.emit('updatePodium', getPodiumData());
    });

    raceHistoryNamespace.on('connection', (socket) => {
        socket.emit('updateRaceHistory', getRaceHistory());
    });
}

// emitRaceHistoryUpdate pushes the latest results to both public displays.
export function emitRaceHistoryUpdate() {
    podiumNamespace.emit('updatePodium', getPodiumData());
    raceHistoryNamespace.emit('updateRaceHistory', getRaceHistory());
}

function getPodiumData() {
    const latest = getLatestRaceResult();
    if (!latest) {
        return null;
    }

    return {
        raceId: latest.id,
        finishedAt: latest.finishedAt,
        podium: latest.podium,
    };
}
