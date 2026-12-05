import { RaceControlView, RaceMode } from '/shared/constants.js';

// Create socket without connecting (only attempt on form submission)
const safetySocket = io("/race-control", { autoConnect: false });
setSocketListeners(safetySocket);
setupKeyForm(safetySocket);

// HTML elements
const startRaceBtn = document.querySelector("#start-race");
const startRaceView = document.body.querySelector('.start-race-view');
const raceModeView = document.body.querySelector('.race-mode-view');
const endSessionView = document.body.querySelector('.end-session-view');

setEventListeners();

function setSocketListeners(socket) {
    socket.on('connect', () => {
        alert("connected");
        document.body.querySelector('.key-form').classList.add('hidden');
    })

    socket.on('connect_error', (err) => {
        console.log(err.message); // TO DO: Show user friendly error
    })

    socket.on('disconnect', () => {
        alert('disconnected');
        hideControlViews();
    })

    socket.on('initialData', (raceControlView, sessions) => {
        console.log("raceControlView:", raceControlView, "sessions:", sessions);
        displayControlView(raceControlView, sessions);
    })

    socket.on('startRace', () => {
        displayRaceModeView();
    })

    socket.on('changeRaceMode', (newMode) => {
        console.log(newMode);
    })

    socket.on('raceFinished', () => {
        displayEndSessionView();
    })

    socket.on('endSession', (sessions) => {
        displayNextRaceData(sessions);
    })
}

function setEventListeners() {
    startRaceBtn.addEventListener("click", () => {
        safetySocket.emit('startRace');
    })

    document.querySelector("#safe").addEventListener("click", () => {
        safetySocket.emit('changeRaceMode', RaceMode.safe);
    })

    document.querySelector("#hazard").addEventListener("click", () => {
        safetySocket.emit('changeRaceMode', RaceMode.hazard);
    })

    document.querySelector("#danger").addEventListener("click", () => {
        safetySocket.emit('changeRaceMode', RaceMode.danger);
    })

    document.querySelector("#finish").addEventListener("click", () => {
        safetySocket.emit('changeRaceMode', RaceMode.finish);
    })

    document.querySelector("#end-session").addEventListener("click", () => {
        safetySocket.emit('endSession');
    })
}

// displayControlView shows the correct race control interface view
function displayControlView(raceControlView, sessions) {
    switch (raceControlView) {
        case RaceControlView.waiting:
            displayNextRaceData(sessions);
            break;
        case RaceControlView.running:
            displayRaceModeView();
            break;
        case RaceControlView.finished:
            displayEndSessionView();
            break;
        default:
            alert('something went wrong');
    }
}

function hideControlViews() {
    document.body.querySelector('.start-race-view').classList.add('hidden');
    document.body.querySelector('.race-mode-view').classList.add('hidden');
    document.body.querySelector('.end-session-view').classList.add('hidden');
}

// displayNextRaceData constructs and displays the next race view,
// showing the upcoming race data along with a start race button.

function displayNextRaceData(sessions) {
    hideControlViews();
    startRaceView.classList.remove('hidden');
    startRaceView.innerHTML = '';

    if (sessions.length === 0) {
        startRaceView.innerHTML = `<p>No upcoming sessions.</p>`;
        return;
    }

    const session = sessions[0];
    const raceId = session.id;
    const drivers = session.drivers.filter((driver) => driver.name !== "")

    console.log(raceId, drivers);

    const sessionHeader = document.createElement("h2");
    sessionHeader.textContent = `Race #${raceId}`;
    startRaceView.appendChild(sessionHeader);

    const sessionTable = document.createElement("table");
    startRaceView.appendChild(sessionTable);

    const headerRow = document.createElement("tr")

    const driverHeader = document.createElement("th")
    driverHeader.textContent = "Driver"

    const carHeader = document.createElement("th")
    carHeader.textContent = "Car"

    headerRow.append(driverHeader, carHeader)
    sessionTable.appendChild(headerRow)

    // Build and display table of next race data showing the driver names and their car numbers
    drivers.forEach((driver) => {
        const row = document.createElement("tr");
        sessionTable.appendChild(row);

        const driverCell = document.createElement("td");
        driverCell.textContent = driver.name;
        row.appendChild(driverCell);

        const carCell = document.createElement("td");
        carCell.textContent = driver.carId;
        row.appendChild(carCell)
    });

    startRaceView.appendChild(startRaceBtn);
}

function displayRaceModeView() {
    hideControlViews();
    raceModeView.classList.remove('hidden');
}

function displayEndSessionView() {
    hideControlViews();
    endSessionView.classList.remove('hidden');
}
