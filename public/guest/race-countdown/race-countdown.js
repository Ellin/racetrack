const countdownSocket = io("/race-countdown");
setSocketListeners(countdownSocket);

const timerDiv = document.querySelector('.timer');

function setSocketListeners(socket) {
    socket.on('connect', () => {
        alert('connected');
    })
    
    socket.on('updateCountdown', (remainingTime) => {
        console.log(remainingTime);
        const countdown = new Countdown(remainingTime, render);
        countdown.start();
    })
}

class Countdown {
    constructor(remainingTime, renderFn) {
        this.remainingTime = remainingTime;
        this.render = renderFn;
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
        const intervalId = setInterval(() => {
            this.remainingTime -= 1000;
            if (this.remainingTime <= 0) {
                this.remainingTime = 0;
                clearInterval(intervalId); // Stop timer
            }
            this.render(this.getTime());
        }, 1000);
    }
}

function render(time) {
    const format = (timeDigits) => String(timeDigits).padStart(2, "0");

    timerDiv.innerHTML = ` 
        <span>${format(time.minutes)}</span>:<span>${format(time.seconds)}</span>
    `;
}
