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