import {
  addConnectErrorBanner,
  handleConnectError,
  handleDisconnection,
  hideConnectError,
} from "../../shared/shared.js";

// Create socket without connecting (only attempt on form submission)
const frontDeskSocket = io("/front-desk", { autoConnect: false });
setSocketListeners(frontDeskSocket);
setupKeyForm(frontDeskSocket);
addConnectErrorBanner();

let sessions = [];
let selectedRaceId = 0;
let draft = [];
function setSocketListeners(socket) {
  socket.on("connect", () => {
    console.log("connected");
    document.body.querySelector(".key-form").classList.add("hidden");
    document.body.querySelector(".front-desk-view").classList.remove("hidden");
    hideConnectError();
  });

  socket.on("connect_error", (err) => {
    handleConnectError(err.message);
  });

  socket.on("disconnect", () => {
    handleDisconnection();
  });

  socket.on("updateSessions", (updatedSessions) => {
    sessions = updatedSessions;
    displaySessions();
    saveAllChangesButton.classList.add("hidden");
    displayRaceDetail();
  });
  socket.on("frontDeskError", (errorMessage) => {
    alert(errorMessage);
  });
}

const driverName = document.querySelector("#driver-name");
const saveDriver = document.querySelector("#save-driver");

const createSessionButton = document.querySelector("#create-race");
const raceList = document.querySelector("#race-list");
const selectedRace = document.querySelector("#selected-race-name");

const addDriverButton = document.querySelector("#add-new-driver");
const editRaceForm = document.querySelector("#edit-race-form");
const addToRace = document.querySelector("#add-to-race");
const raceDrivers = document.querySelector("#race-drivers");
const saveAllChangesButton = document.querySelector("#save-race-drivers");
setUpEventListeners();

function setUpEventListeners() {
  createSessionButton.addEventListener("click", createSession);
  addDriverButton.addEventListener("click", addDriver);
  addToRace.addEventListener("click", addDriverDetailToSession);
  saveAllChangesButton.addEventListener("click", saveAllChanges);
}

function saveAllChanges() {
  if (!confirm("Save changes?")) return;
  const session = sessions.find((session) => session.id === selectedRaceId);
  if (!session) return;

  frontDeskSocket.emit("updateDrivers", {
    raceId: selectedRaceId,
    draft: draft,
  });
}
function createSession() {
  frontDeskSocket.emit("sessionCreate");
}
function addDriverDetailToSession() {
  const name = driverName.value.trim();
  if (name === "") return;

  frontDeskSocket.emit("addDriver", { raceId: selectedRaceId, name: name });
  driverName.value = "";
  editRaceForm.close();
}

function addDriver() {
  if (selectedRaceId === 0) {
    alert("Select a race first");
    return;
  }
  driverName.value = "";
  editRaceForm.showModal();
}

function displaySessions() {
  raceList.textContent = "";
  sessions.forEach((session) => {
    const raceDiv = document.createElement("div");
    raceDiv.classList.add("race-row");
    raceDiv.textContent = `Race ${session.id}`;
    raceDiv.id = `race-${session.id}`;
    const editRaceButton = document.createElement("button");
    const deleteRaceButton = document.createElement("button");
    const raceListButtons = document.createElement("button");
    raceListButtons.classList.add("race-list-buttons");
    editRaceButton.classList.add("edit-race-button");
    deleteRaceButton.classList.add("delete-race-button");
    raceListButtons.append(editRaceButton, deleteRaceButton);
    raceDiv.append(raceListButtons);
    raceList.appendChild(raceDiv);
    editRaceButton.textContent = "Edit drivers";
    deleteRaceButton.textContent = "Delete";
    editRaceButton.addEventListener("click", () => selectRace(session));
    deleteRaceButton.addEventListener("click", () => deleteRace(session));
  });
}
function deleteRace(session) {
  if (!confirm("Are you sure you want to delete?")) return;
  frontDeskSocket.emit("deleteSession", session.id);
}

function selectRace(newRace) {
  selectedRaceId = newRace.id;
  selectedRace.textContent = `Race ${newRace.id}`;
  displayRaceDetail();
}

function displayRaceDetail() {
  raceDrivers.textContent = "";

  const session = sessions.find((session) => session.id === selectedRaceId);
  const emptyMessage = document.querySelector(".no-drivers-msg");
  // saveAllChanges.classList.add("hidden")
  if (!session) {
    selectedRaceId = 0;
    selectedRace.textContent = "Nothing selected";
    return;
  }

  const assignedDrivers = session.drivers.filter(
    (driver) => driver.name !== "",
  );
  emptyMessage.classList.toggle("hidden", assignedDrivers.length > 0);

  assignedDrivers.forEach((driver) => {
    const row = document.createElement("div");
    row.classList.add("driver-row");
    row.textContent = `${driver.name} - ${driver.carId}`;
    const editDriverButton = document.createElement("button");
    const deleteDriverButton = document.createElement("button");
    const driverListButton = document.createElement("button");
    driverListButton.classList.add("race-list-buttons");
    driverListButton.append(editDriverButton, deleteDriverButton);
    editDriverButton.classList.add("driver-list-buttons");
    deleteDriverButton.classList.add("driver-list-buttons");
    editDriverButton.classList.add("edit-driver-button");
    deleteDriverButton.classList.add("delete-driver-button");
    editDriverButton.textContent = "Edit";
    deleteDriverButton.textContent = "Delete";
    row.append(driverListButton);
    raceDrivers.appendChild(row);
    editDriverButton.addEventListener("click", () => editDriver(driver));
    deleteDriverButton.addEventListener("click", () =>
      deleteDriver(session.id, driver),
    );
  });
  draft = assignedDrivers;
}

function editDriver(driver) {
  const dialog = document.querySelector("#edit-driver-dialog");
  const nameInput = document.querySelector("#edit-driver-name");
  const carInput = document.querySelector("#edit-driver-car");
  const saveButton = document.querySelector("#save-driver-edit");

  nameInput.value = driver.name;
  carInput.value = driver.carId;
  saveButton.onclick = () => {
    const name = nameInput.value.trim();
    const carId = Number(carInput.value);

    if (name === "") {
      alert("Enter a driver name.");
      return;
    }

    if (!Number.isInteger(carId) || carId < 1 || carId > 8) {
      alert("Car number should be between 1 and 8");
      return;
    }

    driver.name = name;
    driver.carId = carId;

    saveAllChangesButton.classList.remove("hidden");
    dialog.close();
    displayRaceDetail();
  };
  dialog.showModal();
}

function deleteDriver(sessionId, driver) {
  if (!confirm("Are sure you want to delete?")) return;
  frontDeskSocket.emit("deleteDriver", {
    raceId: sessionId,
    name: driver.name,
  });
}
