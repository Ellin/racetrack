import { RaceMode } from "/shared/constants.js";

const leaderboardSocket = io("/leader-board");
setSocketListeners(leaderboardSocket);

// HTML Elements
const flagEl = document.body.querySelector('.flag-block');

function setSocketListeners(socket) {
    socket.on('connect', () => {
        console.log('connected');
    })

    socket.on('init', (drivers, raceMode) => {
        updateLeaderboard(drivers);
        updateFlagDisplay(raceMode);
    })

    socket.on('changeRaceMode', (raceMode) => {
        updateFlagDisplay(raceMode);
    })
}

function updateLeaderboard(drivers) {
    console.log(drivers);
}

function updateFlagDisplay(raceMode) {
    switch (raceMode) {
        case RaceMode.safe:
            flagEl.dataset.raceMode = 'safe';
            break;
        case RaceMode.hazard:
            flagEl.dataset.raceMode = 'hazard';
            break;
        case RaceMode.danger:
            flagEl.dataset.raceMode = 'danger';
            break;
        case RaceMode.finish:
            flagEl.dataset.raceMode = 'finish';
            break;
        default:
            console.log('something went wrong');
    }
}