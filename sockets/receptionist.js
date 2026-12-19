import {
  receptionistNamespace,
  safetyNamespace,
  nextRaceNamespace,
} from "./io.js";
import {
  sessions,
  getNextSession,
  nextRaceId,
  persist,
  isRaceRunning,
} from "../state.js";
import { Driver } from "../driver.js";

const maxDriversPerSession = 8;
export function registerReceptionistHandlers() {
  receptionistNamespace.on("connection", (receptionistSocket) => {
    receptionistSocket.emit("updateSessions", sessions);
    receptionistSocket.on("sessionCreate", () => {
      const drivers = createEmptyDrivers();
      const newRace = { id: nextRaceId(), drivers: drivers };
      sessions.push(newRace);
      persist();
      receptionistNamespace.emit("updateSessions", sessions);
    });
    receptionistSocket.on("deleteSession", (raceId) => {
      if (!Number.isInteger(raceId)) {
        receptionistSocket.emit("frontDeskError", "Invalid input!");
        return;
      }
      const index = sessions.findIndex((session) => session.id === raceId);
      if (index === -1) return;

      sessions.splice(index, 1);
      emitSessionsHandler(receptionistSocket);
    });
    receptionistSocket.on("addDriver", (payload) => {
      if (!payload) {
        receptionistSocket.emit("frontDeskError", "Invalid driver list");
        return;
      }
      const raceId = payload.raceId;
      const name = payload.name;
      if (raceId === "" || name === "") {
        receptionistSocket.emit("frontDeskError", "wrong input");
        return;
      }

      if (!Number.isInteger(raceId) || typeof name !== "string") {
        receptionistSocket.emit("frontDeskError", "wrong input");
        return;
      }
      const race = sessions.find((session) => session.id === raceId);
      if (!race) {
        receptionistSocket.emit("frontDeskError", "This race doesn't exists");
        return;
      }
      const trimmedName = name.trim();
      if (!trimmedName) {
        receptionistSocket.emit("frontDeskError", "name can't be empty");
        return;
      }
      if (driverNameExists(race.drivers, trimmedName)) {
        receptionistSocket.emit(
          "frontDeskError",
          "Driver names and car number should be unique!",
        );
        return;
      }

      const emptyNameSlot = race.drivers.find((driver) => driver.name === "");
      if (!emptyNameSlot || !emptyNameSlot.add(trimmedName)) {
        receptionistSocket.emit("frontDeskError", "All cars already assigned");
        return;
      }

      emitSessionsHandler(receptionistSocket);
    });
    receptionistSocket.on("deleteDriver", (payload) => {
      if (!payload) {
        receptionistSocket.emit("frontDeskError", "Invalid driver list");
        return;
      }
      const raceId = payload.raceId;
      const name = payload.name;

      if (!Number.isInteger(raceId) || typeof name !== "string") {
        receptionistSocket.emit("frontDeskError", "wrong input");
        return;
      }
      const race = sessions.find((session) => session.id === raceId);
      if (!race) {
        receptionistSocket.emit("frontDeskError", "This race doesn't exists");
        return;
      }
      const index = race.drivers.findIndex((driver) => driver.name === name);
      if (index === -1 || race.drivers[index].name === "") return;
      race.drivers[index].deleteDriver();
      emitSessionsHandler(receptionistSocket);
    });

    receptionistSocket.on("updateDrivers", (payload) => {
      if (!payload) {
        receptionistSocket.emit("frontDeskError", "Invalid driver list");
        return;
      }
      const raceId = payload.raceId;
      const draft = payload.draft;
      if (!Number.isInteger(raceId) || !Array.isArray(draft)) {
        receptionistSocket.emit("frontDeskError", "wrong input");
        return;
      }
      const race = sessions.find((session) => session.id === raceId);
      if (!race) {
        receptionistSocket.emit("frontDeskError", "This race doesn't exists");
        return;
      }
      const outOfBound = (driver) => {
        return (
          !driver ||
          !Number.isInteger(driver.carId) ||
          driver.carId < 1 ||
          driver.carId > maxDriversPerSession
        );
      };
      const nameCheck = (driver) => {
        return (
          !driver ||
          typeof driver.name !== "string" ||
          driver.name.trim() === ""
        );
      };
      const invalidCarID = draft.some(outOfBound);
      const invalidName = draft.some(nameCheck);
      if (invalidCarID) {
        receptionistSocket.emit(
          "frontDeskError",
          "Car number should be between 1 and 8",
        );
        return;
      }
      if (invalidName) {
        receptionistSocket.emit("frontDeskError", "Driver name is required");
        return;
      }

      const duplicateCarId = getDuplicate(draft, "carId");
      const duplicateName = getDuplicate(draft, "name");

      if (duplicateCarId.length > 0 || duplicateName.length > 0) {
        receptionistSocket.emit(
          "frontDeskError",
          "Driver names and car number should be unique!",
        );
        return;
      }

      const drivers = createEmptyDrivers();

      draft.forEach((edited) => {
        const index = Number(edited.carId) - 1;
        drivers[index].add(edited.name);
      });
      race.drivers = drivers;
      emitSessionsHandler(receptionistSocket);
    });
  });
}
function emitSessionsHandler(receptionistSocket) {
  persist();
  receptionistSocket.emit("updateSessions", sessions);
  safetyNamespace.emit("updateSessions", getNextSession());
  nextRaceNamespace.emit("nextRaceDisplay", getNextSession(), isRaceRunning());
}

function createEmptyDrivers() {
  const drivers = [];

  for (let carId = 1; carId <= maxDriversPerSession; carId++) {
    const driver = new Driver(carId);
    drivers.push(driver);
  }
  return drivers;
}

function getDuplicate(arr, key) {
  const map = {};
  const duplicates = [];
  arr.forEach((item) => {
    let keyValue = item[key];
    if (key === "name") {
      keyValue = item[key].trim().toLowerCase();
    }
    if (map[keyValue]) {
      duplicates.push(item);
    } else {
      map[keyValue] = true;
    }
  });
  return duplicates;
}
const driverNameExists = (arr, name) => {
  for (const obj of arr) {
    if (obj.name.toLowerCase() === name.toLowerCase()) {
      return true;
    }
  }
  return false;
};
