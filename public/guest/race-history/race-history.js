import {
  addConnectErrorBanner,
  handleDisconnection,
  hideConnectError,
} from "../../shared/shared.js";
import { addFullscreenBtn } from "/shared/shared.js";
import { formatFinishedAt, formatLapTime } from "/shared/format.js";

const historySocket = io("/race-history");

const countEl = document.querySelector(".history-count");
const emptyEl = document.querySelector(".history-empty");
const listEl = document.querySelector(".history-list");

addFullscreenBtn();
setSocketListeners(historySocket);
addConnectErrorBanner();

function setSocketListeners(socket) {
  socket.on("connect", () => {
    console.log("connected");
    hideConnectError();
  });

  socket.on("disconnect", () => {
    handleDisconnection();
  });

  socket.on("updateRaceHistory", renderHistory);
}

function renderHistory(history) {
  listEl.replaceChildren();

  if (!Array.isArray(history) || history.length === 0) {
    countEl.textContent = "";
    emptyEl.classList.remove("hidden");
    return;
  }

  emptyEl.classList.add("hidden");
  countEl.textContent = `${history.length} completed race${history.length === 1 ? "" : "s"}`;

  // Newest race first.
  [...history].reverse().forEach((result) => {
    listEl.appendChild(createRaceCard(result));
  });
}

function createRaceCard(result) {
  const card = createElement("article", "race-card");

  const header = createElement("header", "race-card-header");
  header.append(
    createElement("h2", "race-card-title", `Race #${result.id}`),
    createElement("p", "race-card-date", formatFinishedAt(result.finishedAt)),
  );

  const badges = createElement("div", "podium-badges");
  [1, 2, 3].forEach((place) => {
    badges.appendChild(createBadge(result.podium?.[place - 1] ?? null, place));
  });

  card.append(header, badges, createResultsTable(result.results ?? []));
  return card;
}

function createBadge(driver, place) {
  const badge = createElement("div", `podium-badge place-${place}`);
  badge.append(
    createElement("span", "badge-medal", ["", "🥇", "🥈", "🥉"][place]),
    createElement("span", "badge-place", ["", "1st", "2nd", "3rd"][place]),
    createElement("span", "badge-driver", driver?.name ?? "—"),
  );
  return badge;
}

function createResultsTable(results) {
  const table = document.createElement("table");
  table.className = "history-table";

  const headerRow = document.createElement("tr");
  ["Rank", "Car", "Driver", "Laps", "Fastest lap"].forEach((label) => {
    const th = document.createElement("th");
    th.textContent = label;
    headerRow.appendChild(th);
  });

  const thead = document.createElement("thead");
  thead.appendChild(headerRow);

  const tbody = document.createElement("tbody");
  results.forEach((driver) => {
    const row = document.createElement("tr");
    addCell(row, "rank", driver.rank);
    addCell(row, "car", driver.carId);
    addCell(row, "driver", driver.name);
    addCell(row, "laps", driver.currentLap);
    addCell(row, "fastest-lap", formatLapTime(driver.fastestTime));
    tbody.appendChild(row);
  });

  table.append(thead, tbody);
  return table;
}

function addCell(row, className, value) {
  const td = document.createElement("td");
  td.className = className;
  td.textContent = value;
  row.appendChild(td);
}

// createElement builds display elements without using innerHTML for race data.
function createElement(tag, className, text = "") {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}
