import { Countdown } from "../../shared/countdown.js";

const countdownSocket = io("/race-countdown");
const countdown = new Countdown(0, render);

setSocketListeners(countdownSocket);

function setSocketListeners(socket) {
    socket.on('connect', () => {
        console.log('connected');
    })
    
    socket.on('updateCountdown', (remainingTime, running) => {
        countdown.remainingTime = remainingTime;
        if (!running) {
            countdown.stop();
            return;
        }
        countdown.start();
    })
}

function render(time) {
    const format = (timeDigits) => String(timeDigits).padStart(2, "0");

    document.querySelector('.timer').innerHTML = ` 
        <span>${format(time.minutes)}</span>:<span>${format(time.seconds)}</span>
    `;
}


