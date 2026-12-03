import { safetyNamespace, flagNamespace, countdownNamespace } from "./io.js";
import { sessions, getRaceMode, setRaceMode, getRaceControlView, setRaceControlView, setEndTime, getRemainingTime, isRaceRunning } from "../state.js";
import { RaceMode, RaceControlView } from "../shared/constants.js";
import { RACE_DURATION_MS } from "../config.js";

export function registerSafetyHandlers() {
    safetyNamespace.on('connection', (socket) => {
        socket.emit('initialData', getRaceControlView(), sessions);
        socket.on('startRace', () => {
            setRaceControlView(RaceControlView.running);
            setRaceMode(RaceMode.safe);
            socket.emit('startRace');
            flagNamespace.emit('changeRaceMode', getRaceMode());
            startCountdown();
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

            setEndTime(null);
            countdownNamespace.emit('updateCountdown', getRemainingTime(), isRaceRunning());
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

function startCountdown() {
    setEndTime(Date.now() + RACE_DURATION_MS);
    setTimeout(endRace, RACE_DURATION_MS);
    countdownNamespace.emit('updateCountdown', getRemainingTime(), isRaceRunning());
}

function endRace() {
    console.log("race over");
}