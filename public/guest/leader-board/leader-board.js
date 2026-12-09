import { RaceMode } from "/shared/constants.js";
import { Countdown } from "../race-countdown/race-countdown.js";
import { addFullscreenBtn } from "/shared/shared.js";

const countdown = new Countdown(0, render);
const leaderboardSocket = io("/leader-board");
setSocketListeners(leaderboardSocket);

// HTML Elements
const flagEl = document.body.querySelector('.flag-block');
const leaderboard = document.body.querySelector('tbody');

addFullscreenBtn();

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

    socket.on('startRace', (drivers) => {
        updateLeaderboard(drivers);
    })

    socket.on('lap', (drivers) => {
        updateLeaderboard(drivers);
    })

    socket.on('updateCountdown', (remainingTime, running) => {
        countdown.remainingTime = remainingTime
        if (!running) {
            countdown.stop();
            return;
        }
        countdown.start();
    })
}

function updateLeaderboard(drivers) {
    console.log(drivers);
    if (!drivers) {
        return;
    }

    leaderboard.innerHTML = "";

    drivers.sort((a, b) => {
        if (a.fastestTime === null) {
            return 1; // positive: a after b 
        }
        if (b.fastestTime === null) {
            return -1; // negative: a before b
        }
        return a.fastestTime - b.fastestTime
    }).forEach((driver, i) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="rank">${i+1}</td>
            <td class="car">${driver.carId}</td>
            <td class="driver">${driver.name}</td>
            <td class="lap">${driver.currentLap}</td>
            <td class="fastest-time">${formatTime(driver.fastestTime)}</td>
        `;
        leaderboard.appendChild(row);
    })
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

// formatTime takes an int (time in ms) and returns a string in format MM:SS
function formatTime(ms) {
    if (ms === null) {
        return "N/A";
    }

    const minutes = Math.floor(ms/1000/60);
    const seconds = Math.floor(ms/1000) %60;

    return String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
}

function render(time) {
    const format = (timeDigits) => String(timeDigits).padStart(2, "0");

    document.querySelector('.timer').textContent = `${format(time.minutes)}:${format(time.seconds)}`;
}

