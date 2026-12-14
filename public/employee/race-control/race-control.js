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
const selectedRaceMode = document.body.querySelector('#selected-race-mode')

setEventListeners();
function setSocketListeners(socket) {
    socket.on('connect', () => {
        alert("connected");
        document.body.querySelector('.key-form').classList.add('hidden');
    })

    socket.on('connect_error', (err) => {
        alert(err.message);
    })

    socket.on('disconnect', () => {
        alert('disconnected');
        hideControlViews();
        selectedRaceMode.innerHTML = "";
    })

    socket.on("updateSessions", (nextSession) => {
        if (!raceModeView.classList.contains("hidden")) return
        if (!endSessionView.classList.contains("hidden")) return
        displayNextRaceData(nextSession)
    })

    socket.on('initialData', (raceControlView, nextSession, raceMode) => {
        displayControlView(raceControlView, nextSession, raceMode);
        updateFlagDisplay(raceMode);
    })

    socket.on('startRace', () => {
        displayRaceModeView();
    })

    socket.on('changeRaceMode', (newMode) => {
        updateFlagDisplay(newMode)
        console.log(newMode);
    })

    socket.on('raceFinished', (newMode) => {
        displayEndSessionView(newMode);
    })

    socket.on('sessionEnded', (nextSession) => {
        displayNextRaceData(nextSession);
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
        selectedRaceMode.innerHTML = ""
        safetySocket.emit('endSession');
    })
}

function updateFlagDisplay(raceMode) {
    selectedRaceMode.innerHTML = `
    <div class="${raceMode}">
        Race mode: ${raceMode}
       <div class="mode-underline"></div>
    </div>`
}

// displayControlView shows the correct race control interface view
function displayControlView(raceControlView, nextSession, raceMode) {
    switch (raceControlView) {
        case RaceControlView.waiting:
            displayNextRaceData(nextSession);
            break;
        case RaceControlView.running:
            displayRaceModeView(raceMode);
            break;
        case RaceControlView.finished:
            displayEndSessionView(raceMode);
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

function displayNextRaceData(nextSession) {
    hideControlViews();
    startRaceView.classList.remove('hidden');
    startRaceView.innerHTML = '';

    if (!nextSession) {
        startRaceView.innerHTML = `<p>No upcoming sessions.</p>`;
        return;
    }

    const raceId = nextSession.id;
    const drivers = nextSession.drivers.filter((driver) => driver.name !== "")

    console.log(raceId, drivers);

    const sessionHeader = document.createElement("h2");
    sessionHeader.textContent = `Race #${raceId}`;
    startRaceView.appendChild(sessionHeader);

    const sessionTable = document.createElement("table");
    sessionTable.classList.add("race-table")
    startRaceView.appendChild(sessionTable);

    const headerRow = document.createElement("tr")

    const driverHeader = document.createElement("th")
    driverHeader.textContent = "Driver"

    const carHeader = document.createElement("th")
    carHeader.textContent = "Car"
    const raceTableHeader = document.createElement("div")
    raceTableHeader.classList.add("race-table-header")
    raceTableHeader.append(driverHeader, carHeader)
    headerRow.append(raceTableHeader)
    sessionTable.appendChild(headerRow)

    // Build and display table of next race data showing the driver names and their car numbers
    drivers.forEach((driver) => {
        const row = document.createElement("tr");
        row.classList.add("driver-detail-row")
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
