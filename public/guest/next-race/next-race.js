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

  socket.on("nextRaceDisplay", (sessions) => {
    displayNextRaceData(sessions);
  });
}

const nextRace = document.querySelector(".next-race");

function displayNextRaceData(sessions) {
  nextRace.replaceChildren();
  if (sessions.length === 0) {
    nextRace.innerHTML = `<p>No upcoming sessions.</p>`;
    return;
  }

  const session = sessions[0];
  const raceId = session.id;
  const drivers = session.drivers.filter((driver) => driver.name !== "");

  console.log(raceId, drivers);

  const sessionHeader = document.createElement("h2");
  sessionHeader.textContent = `Race #${raceId}`;
  nextRace.appendChild(sessionHeader);

  const sessionTable = document.createElement("table");
  nextRace.appendChild(sessionTable);

  const tableHeader = document.createElement("thead");
  const headerRow = document.createElement("tr");
  tableHeader.appendChild(headerRow);

  const driverHeader = document.createElement("th");
  driverHeader.textContent = "Driver";

  const carHeader = document.createElement("th");
  carHeader.textContent = "Car";
  headerRow.classList.add("next-race-table-header");
  headerRow.append(driverHeader, carHeader);
  sessionTable.appendChild(tableHeader);

  // Build and display table of next race data showing the driver names and their car numbers
  drivers.forEach((driver) => {
    const row = document.createElement("tr");
    row.classList.add("driver-detail-row");
    sessionTable.appendChild(row);

    const driverCell = document.createElement("td");
    driverCell.textContent = driver.name;
    row.appendChild(driverCell);

    const carCell = document.createElement("td");
    carCell.textContent = driver.carId;
    row.appendChild(carCell);
  });
}
