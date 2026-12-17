import {
  addConnectErrorBanner,
  handleDisconnection,
  hideConnectError,
} from "../../shared/shared.js";
import { RaceMode } from "/shared/constants.js";
import { Countdown } from "../../shared/countdown.js";
import { addFullscreenBtn } from "/shared/shared.js";

const leaderboardSocket = io("/leader-board");
const countdown = new Countdown(0, render);

setSocketListeners(leaderboardSocket);

// HTML Elements
const flagEl = document.body.querySelector(".flag-block");
const leaderboard = document.body.querySelector("tbody");

addFullscreenBtn();
addConnectErrorBanner();

function setSocketListeners(socket) {
  socket.on("connect", () => {
    console.log("connected");
    hideConnectError();
  });

  socket.on("disconnect", () => {
    handleDisconnection();
  });

  socket.on("init", (drivers, raceMode) => {
    updateLeaderboard(drivers);
    updateFlagDisplay(raceMode);
  });

  socket.on("changeRaceMode", (raceMode) => {
    updateFlagDisplay(raceMode);
  });

  socket.on("startRace", (drivers) => {
    updateLeaderboard(drivers);
  });

  socket.on("lap", (drivers) => {
    updateLeaderboard(drivers);
  });

  socket.on("updateCountdown", (remainingTime, running) => {
    countdown.remainingTime = remainingTime;
    if (!running) {
      countdown.stop();
      return;
    }
    countdown.start();
  });
}

function updateLeaderboard(drivers) {
  console.log(drivers);
  if (!drivers) {
    return;
  }

  leaderboard.innerHTML = "";

  drivers
    .sort((a, b) => {
      if (a.fastestTime === null) {
        return 1; // positive: a after b
      }
      if (b.fastestTime === null) {
        return -1; // negative: a before b
      }
      return a.fastestTime - b.fastestTime;
    })
    .forEach((driver, i) => {
      const row = document.createElement("tr");
      addCell(row, "rank", i + 1);
      addCell(row, "car", driver.carId);
      addCell(row, "driver", driver.name);
      addCell(row, "lap", driver.currentLap);
      addCell(row, "fastest-time", formatTime(driver.fastestTime));
      leaderboard.appendChild(row);
    });
}

// addCell is a helper for adding data cells to the leaderboard table
function addCell(row, className, text) {
  const td = document.createElement("td");
  td.className = className;
  td.textContent = text;
  row.appendChild(td);
}

function updateFlagDisplay(raceMode) {
  switch (raceMode) {
    case RaceMode.safe:
      flagEl.dataset.raceMode = "safe";
      break;
    case RaceMode.hazard:
      flagEl.dataset.raceMode = "hazard";
      break;
    case RaceMode.danger:
      flagEl.dataset.raceMode = "danger";
      break;
    case RaceMode.finish:
      flagEl.dataset.raceMode = "finish";
      break;
    default:
      console.log("something went wrong");
  }
}

// formatTime takes an int (time in ms) and returns a string in format MM:SS
function formatTime(ms) {
  if (ms === null) {
    return "N/A";
  }

  const minutes = Math.floor(ms / 1000 / 60);
  const seconds = Math.floor(ms / 1000) % 60;

  return (
    String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0")
  );
}

function render(time) {
  const format = (timeDigits) => String(timeDigits).padStart(2, "0");

  document.querySelector(".timer").textContent =
    `${format(time.minutes)}:${format(time.seconds)}`;
}
