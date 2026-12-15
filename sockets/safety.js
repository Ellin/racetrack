import { safetyNamespace, nextRaceNamespace, flagNamespace, leaderboardNamespace, countdownNamespace, observerNamespace, receptionistNamespace } from "./io.js";
import { sessions, getNextSession, startNextSession, endSession, getTimeoutId, setTimeoutId, getRaceMode, setRaceMode, getRaceControlView, setRaceControlView, setEndTime, getRemainingTime, isRaceRunning, getCurrentSession, getCurrentDrivers, recordRaceResult } from "../state.js";
import { RaceMode, RaceControlView } from "../shared/constants.js";
import { RACE_DURATION_MS } from "../config.js";
import { emitRaceHistoryUpdate } from "./history.js";

export function registerSafetyHandlers() {
    safetyNamespace.on('connection', (socket) => {
        socket.emit('initialData', getRaceControlView(), getNextSession(), getRaceMode());
        socket.on('startRace', () => {
            if (getRaceControlView() !== RaceControlView.waiting) {
                console.log("error: race cannot be started when race is in progress");
                return;
            }
            startRace();
        });
        socket.on('changeRaceMode', (newMode) => {
            if (!changeRaceMode(newMode)) {
                return;
            }

            if (getRaceMode() === RaceMode.finish) {
                finishRace();
            }
        })
        socket.on('endSession', () => {
            endSession();
            setRaceControlView(RaceControlView.waiting);
            changeRaceMode(RaceMode.danger);

            observerNamespace.emit('sessionEnded');
            safetyNamespace.emit('sessionEnded', getNextSession());

            setEndTime(null);
            emitUpdateCountdown();
        })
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
    if (isRaceRunning() && getRaceMode() === RaceMode.finish) {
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
    setTimeoutId(setTimeout(endRace, RACE_DURATION_MS));
    emitUpdateCountdown();
}

function finishRace() {
    setRaceControlView(RaceControlView.finished);
    recordFinishedRace();
    safetyNamespace.emit('raceFinished', getRaceMode());
    setEndTime(0);
    clearTimeout(getTimeoutId());
    emitUpdateCountdown();   
}

function emitUpdateCountdown() {
    countdownNamespace.emit('updateCountdown', getRemainingTime(), isRaceRunning());
    leaderboardNamespace.emit('updateCountdown', getRemainingTime(), isRaceRunning());
}

function endRace() {
    setRaceControlView(RaceControlView.finished);
    changeRaceMode(RaceMode.finish);
    recordFinishedRace();

    safetyNamespace.emit('raceFinished', getRaceMode());
}

// recordFinishedRace adds the current race to the history once, then publishes it.
function recordFinishedRace() {
    const result = recordRaceResult(getCurrentSession());
    if (result) {
        emitRaceHistoryUpdate();
    }
}
