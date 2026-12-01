import { safetyNamespace, flagNamespace } from "./io.js";
import { sessions, getRaceMode, setRaceMode, getRaceControlView, setRaceControlView } from "../state.js";
import { RaceMode, RaceControlView } from "../shared/constants.js";

export function registerSafetyHandlers() {
    safetyNamespace.on('connection', (socket) => {
        socket.emit('initialData', getRaceControlView(), sessions);
        socket.on('startRace', () => {
            setRaceControlView(RaceControlView.running);
            setRaceMode(RaceMode.safe);
            socket.emit('startRace');
            flagNamespace.emit('changeRaceMode', getRaceMode());
        });
        socket.on('changeRaceMode', (newMode) => {
            if (!changeRaceMode(newMode)) {
                return;
            }
            socket.emit('changeRaceMode', getRaceMode());
            flagNamespace.emit('changeRaceMode', getRaceMode());

            if (getRaceMode() === RaceMode.finish) {
                setRaceControlView(RaceControlView.finished);
                socket.emit('raceFinished');
            }
        })
        socket.on('endSession', () => {
            sessions.shift(); // Remove first session
            setRaceMode(RaceMode.danger);
            flagNamespace.emit('changeRaceMode', getRaceMode());

            setRaceControlView(RaceControlView.waiting);
            socket.emit('endSession', sessions);
        })
    })
}

// changeRaceMode attempts to change the race mode and returns a boolean indicating if the change was successful
function changeRaceMode(newMode) {
    if (getRaceMode() === RaceMode.finish) {
        console.log('error: cannot change race mode when race mode is finish');
        return false;
    }

    setRaceMode(newMode);
    return true;
}
