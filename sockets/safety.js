import { safetyNamespace, nextRaceNamespace, flagNamespace, leaderboardNamespace, countdownNamespace, observerNamespace, receptionistNamespace } from "./io.js";
import { sessions, startNextSession, endSession, getRaceMode, setRaceMode, getRaceControlView, setRaceControlView, setEndTime, getRemainingTime, isRaceRunning, getCurrentSession, getCurrentDrivers } from "../state.js";
import { RaceMode, RaceControlView } from "../shared/constants.js";
import { RACE_DURATION_MS } from "../config.js";

export function registerSafetyHandlers() {
    safetyNamespace.on('connection', (socket) => {
        socket.emit('initialData', getRaceControlView(), sessions, getRaceMode());
        socket.on('startRace', () => {
            setRaceControlView(RaceControlView.running);
            setRaceMode(RaceMode.safe);
            startNextSession();
            receptionistNamespace.emit("updateSessions", sessions)
            socket.emit('startRace');
            socket.emit('changeRaceMode', getRaceMode())
            flagNamespace.emit('changeRaceMode', getRaceMode());
            leaderboardNamespace.emit('changeRaceMode', getRaceMode());
            observerNamespace.emit('raceRunning', getCurrentSession()?.drivers);
            leaderboardNamespace.emit('startRace', getCurrentDrivers());
            startCountdown();
        });
        socket.on('changeRaceMode', (newMode) => {
            if (!changeRaceMode(newMode)) {
                return;
            }
            socket.emit('changeRaceMode', getRaceMode());
            flagNamespace.emit('changeRaceMode', getRaceMode());
            leaderboardNamespace.emit('changeRaceMode', getRaceMode());

            if (getRaceMode() === RaceMode.finish) {
                setRaceControlView(RaceControlView.finished);
                socket.emit('raceFinished', getRaceMode());
            }
        })
        socket.on('endSession', () => {
            endSession();
            setRaceMode(RaceMode.danger);
            flagNamespace.emit('changeRaceMode', getRaceMode());
            leaderboardNamespace.emit('changeRaceMode', getRaceMode());
            observerNamespace.emit('sessionEnded');

            setRaceControlView(RaceControlView.waiting);
            socket.emit('endSession', sessions);

            setEndTime(null);
            countdownNamespace.emit('updateCountdown', getRemainingTime(), isRaceRunning());
            nextRaceNamespace.emit("nextRaceDisplay", sessions)
            leaderboardNamespace.emit('updateCountdown', getRemainingTime(), isRaceRunning());
        })
    })
    nextRaceNamespace.on("connection", (socket) => {
        socket.emit("nextRaceDisplay", sessions)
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
    leaderboardNamespace.emit('updateCountdown', getRemainingTime(), isRaceRunning());
}

function endRace() {
    console.log("race over");
    setRaceMode(RaceMode.finish);
    setRaceControlView(RaceControlView.finished);
    flagNamespace.emit('changeRaceMode', getRaceMode());
    leaderboardNamespace.emit('changeRaceMode', getRaceMode());
    safetyNamespace.emit('raceFinished', getRaceMode());
}
