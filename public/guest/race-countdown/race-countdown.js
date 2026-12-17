import {
  addConnectErrorBanner,
  handleDisconnection,
  hideConnectError,
} from "../../shared/shared.js";
import { Countdown } from "../../shared/countdown.js";
import { addFullscreenBtn } from "/shared/shared.js";

const countdownSocket = io("/race-countdown");
const countdown = new Countdown(0, render);

setSocketListeners(countdownSocket);
addFullscreenBtn();
addConnectErrorBanner();

function setSocketListeners(socket) {
  socket.on("connect", () => {
    console.log("connected");
    hideConnectError();
  });

  socket.on("disconnect", () => {
    handleDisconnection();
  });

  socket.on("updateCountdown", (remainingTime, running) => {
    countdown.remainingTime = remainingTime;
    if (!running) {
      countdown.stop();
      return;
    }
    countdown.start();
  });
}

function render(time) {
  const format = (timeDigits) => String(timeDigits).padStart(2, "0");

  document.querySelector(".timer").innerHTML = ` 
        <span>${format(time.minutes)}</span>:<span>${format(time.seconds)}</span>
    `;
}
