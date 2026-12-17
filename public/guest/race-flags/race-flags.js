import {
  addConnectErrorBanner,
  handleDisconnection,
  hideConnectError,
} from "../../shared/shared.js";
import { RaceMode } from "/shared/constants.js";
import { addFullscreenBtn } from "/shared/shared.js";

const flagSocket = io("/race-flag");
setSocketListeners(flagSocket);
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

  socket.on("init", (raceMode) => {
    updateFlagDisplay(raceMode);
  });

  socket.on("changeRaceMode", (raceMode) => {
    updateFlagDisplay(raceMode);
  });
}

function updateFlagDisplay(raceMode) {
  switch (raceMode) {
    case RaceMode.safe:
      document.body.dataset.raceMode = "safe";
      break;
    case RaceMode.hazard:
      document.body.dataset.raceMode = "hazard";
      break;
    case RaceMode.danger:
      document.body.dataset.raceMode = "danger";
      break;
    case RaceMode.finish:
      document.body.dataset.raceMode = "finish";
      break;
    default:
      console.log("something went wrong");
  }
}
