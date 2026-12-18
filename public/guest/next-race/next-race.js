import {
  addConnectErrorBanner,
  handleDisconnection,
  hideConnectError,
} from "../../shared/shared.js";
import { addFullscreenBtn } from "/shared/shared.js";

const nextRaceSocket = io("/next-race");

setSocketListeners(nextRaceSocket);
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

  socket.on("nextRaceDisplay", (nextSession) => {
    displayNextRaceData(nextSession);
  });
}

// HTML Elements
const nextRace = document.querySelector(".next-race");
const sessionTable = document.querySelector("table");
const tableBody = document.querySelector("tbody");
const noRaceMsg = document.querySelector(".no-race-msg");
const raceIdEl = document.querySelector(".race-id");

function displayNextRaceData(nextSession) {
  tableBody.replaceChildren();
  if (!nextSession || !nextSession.drivers) {
    noRaceMsg.classList.remove("hidden");
    nextRace.classList.add("hidden");
    return;
  }
  noRaceMsg.classList.add("hidden");
  nextRace.classList.remove("hidden");
  raceIdEl.textContent = nextSession.id;

  const drivers = nextSession.drivers.filter((driver) => driver.name !== "");

  // Build and display table of next race data showing the driver names and their car numbers
  drivers.forEach((driver) => {
    const row = document.createElement("tr");
    row.classList.add("driver-detail-row");
    tableBody.appendChild(row);

    const driverCell = document.createElement("td");
    driverCell.textContent = driver.name;
    row.appendChild(driverCell);

    const carCell = document.createElement("td");
    carCell.textContent = driver.carId;
    row.appendChild(carCell);
  });
}
