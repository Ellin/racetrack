import { safetyNamespace, nextRaceNamespace, flagNamespace, leaderboardNamespace, countdownNamespace, observerNamespace, receptionistNamespace } from "./io.js";
import { sessions, startNextSession, endSession, getRaceMode, setRaceMode, getRaceControlView, setRaceControlView, setEndTime, getRemainingTime, isRaceRunning, getCurrentSession, getCurrentDrivers } from "../state.js";
import { RaceMode, RaceControlView } from "../shared/constants.js";
import { RACE_DURATION_MS } from "../config.js";

export function registerSafetyHandlers() {
    safetyNamespace.on('connection', (socket) => {
        socket.emit('initialData', getRaceControlView(), sessions, getRaceMode());
        socket.on('startRace', () => {
            startRace();
        });
        socket.on('changeRaceMode', (newMode) => {
            if (!changeRaceMode(newMode)) {
                return;
            }

            if (getRaceMode() === RaceMode.finish) {
                setRaceControlView(RaceControlView.finished);
                safetyNamespace.emit('raceFinished', getRaceMode());
            }
        })
        socket.on('endSession', () => {
            endSession();
            changeRaceMode(RaceMode.danger);

            observerNamespace.emit('sessionEnded');

            setRaceControlView(RaceControlView.waiting);
            safetyNamespace.emit('endSession', sessions);

            setEndTime(null);
            countdownNamespace.emit('updateCountdown', getRemainingTime(), isRaceRunning());
            leaderboardNamespace.emit('updateCountdown', getRemainingTime(), isRaceRunning());
        })
    })
    nextRaceNamespace.on("connection", (socket) => {
        socket.emit("nextRaceDisplay", sessions)
    })
}

function startRace() {
    setRaceControlView(RaceControlView.running);
    changeRaceMode(RaceMode.safe);
    startNextSession();
    safetyNamespace.emit('startRace');
    receptionistNamespace.emit("updateSessions", sessions);

    observerNamespace.emit('raceRunning', getCurrentSession()?.drivers);
    leaderboardNamespace.emit('startRace', getCurrentDrivers());
    nextRaceNamespace.emit("nextRaceDisplay", sessions)
    startCountdown();
}

// changeRaceMode attempts to change the race mode and returns a boolean indicating if the change was successful.
// On successful race mode change, emits 'changeRaceMode' event to relevant namespaces.
function changeRaceMode(newMode) {
    if (getRaceControlView() === RaceMode.running && getRaceMode() === RaceMode.finish) {
        console.log('error: cannot change race mode of running race when race mode is finish');
        return false;
    }

    setRaceMode(newMode);

    safetyNamespace.emit('changeRaceMode', getRaceMode());
    flagNamespace.emit('changeRaceMode', getRaceMode());
    leaderboardNamespace.emit('changeRaceMode', getRaceMode());

    return true;
}

function startCountdown() {
    setEndTime(Date.now() + RACE_DURATION_MS);
    setTimeout(endRace, RACE_DURATION_MS);
    countdownNamespace.emit('updateCountdown', getRemainingTime(), isRaceRunning());
    leaderboardNamespace.emit('updateCountdown', getRemainingTime(), isRaceRunning());
}

function endRace() {
    setRaceControlView(RaceControlView.finished);
    changeRaceMode(RaceMode.finish);

    safetyNamespace.emit('raceFinished', getRaceMode());
}
