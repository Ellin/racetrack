import {
  addConnectErrorBanner,
  handleDisconnection,
  hideConnectError,
} from "../../shared/shared.js";
import { addFullscreenBtn } from "/shared/shared.js";
import { formatFinishedAt, formatLapTime } from "/shared/format.js";

const podiumSocket = io("/podium");

const podiumEl = document.querySelector(".podium");
const raceLabelEl = document.querySelector(".podium-race-label");
const emptyEl = document.querySelector(".podium-empty");

addFullscreenBtn();
setSocketListeners(podiumSocket);
addConnectErrorBanner();

function setSocketListeners(socket) {
  socket.on("connect", () => {
    console.log("connected");
    hideConnectError();
  });

  socket.on("disconnect", () => {
    handleDisconnection();
  });

  socket.on("updatePodium", renderPodium);
}

function renderPodium(data) {
  podiumEl.replaceChildren();

  if (!data || !Array.isArray(data.podium) || data.podium.length === 0) {
    raceLabelEl.textContent = "";
    podiumEl.classList.add("hidden");
    emptyEl.classList.remove("hidden");
    return;
  }

  raceLabelEl.textContent = `Race #${data.raceId} · ${formatFinishedAt(data.finishedAt)}`;
  podiumEl.classList.remove("hidden");
  emptyEl.classList.add("hidden");

  // Show second place on the left, winner in the middle, third on the right.
  [2, 1, 3].forEach((place) => {
    podiumEl.appendChild(
      createPlaceCard(data.podium[place - 1] ?? null, place),
    );
  });
}

function createPlaceCard(driver, place) {
  const card = createElement(
    "section",
    `podium-place place-${place}${driver ? "" : " empty"}`,
  );

  card.append(
    createElement("div", "medal", ["", "🥇", "🥈", "🥉"][place]),
    createElement("p", "place-label", ["", "1st", "2nd", "3rd"][place]),
    createElement("h2", "driver-name", driver?.name ?? "No driver"),
    createElement("p", "detail", driver ? `Car ${driver.carId}` : ""),
    createElement(
      "p",
      "detail",
      `Fastest lap: ${formatLapTime(driver?.fastestTime ?? null)}`,
    ),
    createElement("p", "detail", `Laps: ${driver?.currentLap ?? 0}`),
  );

  return card;
}

// createElement builds display elements without using innerHTML for race data.
function createElement(tag, className, text = "") {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}
