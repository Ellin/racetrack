import { addFullscreenBtn } from "/shared/shared.js";

const countdownSocket = io("/race-countdown");
setSocketListeners(countdownSocket);
addFullscreenBtn();

function setSocketListeners(socket) {
    socket.on('connect', () => {
        alert('connected');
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

export class Countdown {
    constructor(remainingTime, renderFn) {
        this.remainingTime = remainingTime;
        this.render = renderFn;
        this.intervalId = null;
    }

    // getTime converts the remaining time (total ms) into minutes and seconds
    getTime() {
        return {
            minutes: Math.floor(this.remainingTime / 1000 / 60),
            seconds: Math.floor(this.remainingTime / 1000) % 60,
        }
    }

    // Start timer, reducing the remaining time by 1000ms (1s) every 1000ms
    start() {
        clearInterval(this.intervalId);
        this.render(this.getTime());

        this.intervalId = setInterval(() => {
            this.remainingTime -= 1000;
            if (this.remainingTime <= 0) {
                this.remainingTime = 0;
                clearInterval(this.intervalId); // Stop timer
            }
            this.render(this.getTime());
        }, 1000);
    }

    stop() {
        clearInterval(this.intervalId);
        this.render(this.getTime());
    }
}

function render(time) {
    const format = (timeDigits) => String(timeDigits).padStart(2, "0");

    document.querySelector('.timer').innerHTML = ` 
        <span>${format(time.minutes)}</span>:<span>${format(time.seconds)}</span>
    `;
}

const countdown = new Countdown(0, render);

