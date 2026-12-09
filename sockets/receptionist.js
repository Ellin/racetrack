import { receptionistNamespace, safetyNamespace, nextRaceNamespace } from "./io.js"
import { sessions } from "../state.js";
import { Driver } from "../driver.js";

let raceId = 1
const maxDriversPerSession = 8
export function registerReceptionistHandlers() {
    receptionistNamespace.on("connection", (receptionistSocket) => {
        receptionistSocket.emit("updateSessions", sessions)
        receptionistSocket.on("sessionCreate", () => {
            const drivers = createEmptyDrivers()
            const newRace = { id: raceId, drivers: drivers }
            sessions.push(newRace)
            raceId++
            receptionistNamespace.emit("updateSessions", sessions)
            safetyNamespace.emit("updateSessions", sessions)
            nextRaceNamespace.emit("nextRaceDisplay", sessions)
        })
        receptionistSocket.on("deleteSession", (raceId) => {
            const index = sessions.findIndex((session) => session.id === raceId)
            if (index === -1) return

            sessions.splice(index, 1)
            receptionistSocket.emit("updateSessions", sessions)
            safetyNamespace.emit("updateSessions", sessions)
            nextRaceNamespace.emit("nextRaceDisplay", sessions)
        })
        receptionistSocket.on("addDriver", ({ raceId, name }) => {
            const race = sessions.find((session) => session.id === raceId)
            if (!race) {
                receptionistSocket.emit("frontDeskError", "This race doesn't exists")
                return
            }
            const trimmedName = name.trim()
            if (!trimmedName || driverNameExists(race.drivers, trimmedName)) {
                receptionistSocket.emit("frontDeskError", ("Driver names and car number should be unique!"))
                return
            }

            const emptyNameSlot = race.drivers.find((driver) => driver.name === "")
            if (!emptyNameSlot || !emptyNameSlot.add(trimmedName)) {
                receptionistSocket.emit("frontDeskError", ("All cars already assigned"))
                return
            }
            receptionistSocket.emit("updateSessions", sessions)
            safetyNamespace.emit("updateSessions", sessions)
            nextRaceNamespace.emit("nextRaceDisplay", sessions)
        })
        receptionistSocket.on("deleteDriver", ({ raceId, name }) => {
            const race = sessions.find((session) => session.id === raceId)
            if (!race) {
                receptionistSocket.emit("frontDeskError", "This race doesn't exists")
                return
            }
            const index = race.drivers.findIndex((driver) => driver.name === name)
            if (index === -1 || race.drivers[index].name === "") return
            race.drivers[index].deleteDriver()
            receptionistSocket.emit("updateSessions", sessions)
            safetyNamespace.emit("updateSessions", sessions)
            nextRaceNamespace.emit("nextRaceDisplay", sessions)
        })


        receptionistSocket.on("updateDrivers", ({ raceId, draft }) => {
            const race = sessions.find((session) => session.id === raceId)
            if (!race) {
                receptionistSocket.emit("frontDeskError", "This race doesn't exists")
                return
            }
            const duplicateCarId = getDuplicate(draft, "carId")
            const duplicateName = getDuplicate(draft, "name")

            if (duplicateCarId.length > 0 || duplicateName.length > 0) {
                receptionistSocket.emit("frontDeskError", ("Driver names and car number should be unique!"))
                return
            }

            const drivers = createEmptyDrivers()

            draft.forEach((edited) => {
                const index = Number(edited.carId) - 1
                drivers[index].add(edited.name)
            })
            race.drivers = drivers
            receptionistSocket.emit("updateSessions", sessions)
            safetyNamespace.emit("updateSessions", sessions)
            nextRaceNamespace.emit("nextRaceDisplay", sessions)
        })
    })
}

function createEmptyDrivers() {
    const drivers = []

    for (let carId = 1; carId <= maxDriversPerSession; carId++) {
        const driver = new Driver(carId)
        drivers.push(driver)
    }
    return drivers
}

function getDuplicate(arr, key) {
    const map = {}
    const duplicates = []
    arr.forEach(item => {
        const keyValue = item[key]
        if (map[keyValue]) {
            duplicates.push(item)
        } else {
            map[keyValue] = true
        }
    });
    return duplicates
}
const driverNameExists = (arr, name) => {
    for (const obj of arr) {
        if (obj.name.toLowerCase() === name.toLowerCase()) {
            return true
        }
    }
    return false
}
