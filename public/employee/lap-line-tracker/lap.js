import {
  addConnectErrorBanner,
  handleConnectError,
  handleDisconnection,
  hideConnectError,
} from "../../shared/shared.js";

// Create socket without connecting (only attempt on form submission)
const observerSocket = io("/lap-line-tracker", { autoConnect: false });
setSocketListeners(observerSocket);
setupKeyForm(observerSocket);
addConnectErrorBanner();

// HTML Elements
const contentDiv = document.body.querySelector(".content");
const controlsDiv = document.body.querySelector(".controls");

setEventListeners();

function setSocketListeners(socket) {
  socket.on("connect", () => {
    console.log("connected");
    hideConnectError();
    document.body.querySelector(".key-form").classList.add("hidden");
  });

  socket.on("connect_error", (err) => {
    handleConnectError(err.message);
  });

  socket.on("disconnect", () => {
    handleDisconnection();
  });

  socket.on("init", (drivers) => {
    showControls(drivers);
  });

  socket.on("raceRunning", (drivers) => {
    showControls(drivers);
  });

  socket.on("sessionEnded", () => {
    showSessionEndView();
  });
}

// showControls takes an array of the cars in the race and
// renders lap tracking buttons for each car.
function showControls(drivers) {
  contentDiv.classList.remove("hidden");
  controlsDiv.innerHTML = ""; // If connection is lost without a page refresh, don't want duplicate rendering

  if (!drivers) {
    controlsDiv.innerHTML = `<p>No active race session.</p>`;
    return;
  }

  drivers.forEach((driver) => {
    const button = document.createElement("button");
    button.id = driver.carId;
    button.textContent = driver.carId;
    button.classList.add("lap-btn");
    if (!driver.name) {
      button.disabled = true;
    }
    controlsDiv.appendChild(button);
  });
}

function showSessionEndView() {
  controlsDiv.innerHTML = `<p>Race session ended.</>`;
}

function setEventListeners() {
  controlsDiv.addEventListener("click", (e) => {
    const button = e.target.closest(".lap-btn");
    if (button) {
      observerSocket.emit("lap", button.id); // Send car number
    }
  });
}
