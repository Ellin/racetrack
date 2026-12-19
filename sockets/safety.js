import {
  safetyNamespace,
  nextRaceNamespace,
  flagNamespace,
  leaderboardNamespace,
  countdownNamespace,
  observerNamespace,
  receptionistNamespace,
} from "./io.js";
import {
  sessions,
  getNextSession,
  startNextSession,
  getNextDrivers,
  endSession,
  getTimeoutId,
  setTimeoutId,
  getRaceMode,
  setRaceMode,
  getRaceControlView,
  setRaceControlView,
  setEndTime,
  getEndTime,
  getRemainingTime,
  isRaceRunning,
  getCurrentSession,
  getCurrentDrivers,
  persist,
  recordRaceResult,
} from "../state.js";
import { RaceMode, RaceControlView } from "../shared/constants.js";
import { RACE_DURATION_MS } from "../config.js";
import { emitRaceHistoryUpdate } from "./history.js";
import { get } from "node:http";

export function registerSafetyHandlers() {
  safetyNamespace.on("connection", (socket) => {
    socket.emit(
      "initialData",
      getRaceControlView(),
      getNextSession(),
      getRaceMode(),
    );
    socket.on("startRace", () => {
      if (getRaceControlView() !== RaceControlView.waiting) {
        console.warn("warn: race cannot be started when race is in progress");
        return;
      }
      if (!getNextSession() || getNextDrivers().length === 0) {
        console.warn("warn: race cannot be started without drivers");
        return;
      }

      startRace();
    });
    socket.on("changeRaceMode", (newMode) => {
      if (!validateRaceMode(newMode)) {
        console.warn("warn: invalid race mode attempt:", newMode);
        return;
      }

      if (getRaceControlView() === RaceControlView.waiting) {
        console.warn(
          "warn: attempt to change race mode when race hasn't started",
        );
        return;
      }

      if (getRaceMode() === RaceMode.finish) {
        console.warn(
          "warn: attempt to change race mode when race mode is finish",
        );
        return false;
      }

      if (!changeRaceMode(newMode)) {
        return;
      }

      if (getRaceMode() === RaceMode.finish) {
        finishRace();
      }
    });
    socket.on("endSession", () => {
      if (getRaceMode() !== RaceMode.finish) {
        console.warn("warn: invalid attempt to end race session");
        return;
      }

      endSession();
      setRaceControlView(RaceControlView.waiting);
      changeRaceMode(RaceMode.danger);

      observerNamespace.emit("sessionEnded");
      safetyNamespace.emit("sessionEnded", getNextSession());
      nextRaceNamespace.emit(
        "nextRaceDisplay",
        getNextSession(),
        isRaceRunning(),
      );

      setEndTime(null);
      persist();
      emitUpdateCountdown();
    });
  });

  resumeRaceTimer();
}

// A running race may have been in progress when the server stopped. Recreate
// its timer from the saved end time instead of losing the remaining time.
function resumeRaceTimer() {
  if (
    getRaceControlView() !== RaceControlView.running ||
    getEndTime() === null
  ) {
    return;
  }

  const remainingTime = getRemainingTime();
  if (remainingTime === 0) {
    endRace();
  } else {
    setTimeoutId(setTimeout(endRace, remainingTime));
  }
  emitUpdateCountdown();
}

function startRace() {
  setRaceControlView(RaceControlView.running);
  changeRaceMode(RaceMode.safe);
  startNextSession();
  safetyNamespace.emit("startRace");
  receptionistNamespace.emit("updateSessions", sessions);

  observerNamespace.emit("raceRunning", getCurrentSession()?.drivers);
  leaderboardNamespace.emit("startRace", getCurrentDrivers());
  nextRaceNamespace.emit("nextRaceDisplay", getNextSession(), isRaceRunning());
  startCountdown();
  persist();
}

// changeRaceMode attempts to change the race mode and returns a boolean indicating if the change was successful.
// On successful race mode change, emits 'changeRaceMode' event to relevant namespaces.
function changeRaceMode(newMode) {
  setRaceMode(newMode);
  persist();

  safetyNamespace.emit("changeRaceMode", getRaceMode());
  flagNamespace.emit("changeRaceMode", getRaceMode());
  leaderboardNamespace.emit("changeRaceMode", getRaceMode());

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
  safetyNamespace.emit("raceFinished", getRaceMode());
  setEndTime(0);
  clearTimeout(getTimeoutId());
  persist();
  emitUpdateCountdown();
}

function emitUpdateCountdown() {
  countdownNamespace.emit(
    "updateCountdown",
    getRemainingTime(),
    isRaceRunning(),
  );
  leaderboardNamespace.emit(
    "updateCountdown",
    getRemainingTime(),
    isRaceRunning(),
  );
}

function endRace() {
  setRaceControlView(RaceControlView.finished);
  changeRaceMode(RaceMode.finish);
  recordFinishedRace();
  persist();

  safetyNamespace.emit("raceFinished", getRaceMode());
}

// recordFinishedRace adds the current race to the history once, then publishes it.
function recordFinishedRace() {
  const result = recordRaceResult(getCurrentSession());
  if (result) {
    emitRaceHistoryUpdate();
  }
}

function validateRaceMode(raceMode) {
  return Object.values(RaceMode).includes(raceMode);
}
