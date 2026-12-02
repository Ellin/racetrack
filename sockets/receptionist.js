import { receptionistNamespace } from "./io.js";
import { sessions, Driver } from "../state.js";

let raceId = 1
let carId = 1
const maxDriversPerSession = 8
export function registerReceptionistHandlers() {
    receptionistNamespace.on("connection", (receptionistSocket) => {
        receptionistSocket.emit("updateSessions", sessions)
        receptionistSocket.on("sessionCreate", () => {
            const newRace = { id: raceId, drivers: [] }
            for (carId = 1; carId <= maxDriversPerSession; carId++) {
                newRace.drivers.push(new Driver(carId))
            }
            sessions.push(newRace)
            raceId++
            carId = 1
            receptionistSocket.emit("updateSessions", sessions)
        })
        receptionistSocket.on("deleteSession", (raceId) => {
            const index = sessions.findIndex((session) => session.id === raceId)
            if (index === -1) return

            sessions.splice(index, 1)
            receptionistSocket.emit("updateSessions", sessions)
        })
        receptionistSocket.on("addDriver", ({ raceId, name }) => {
            const race = sessions.find((session) => session.id === raceId)

            const trimmedName = name.trim()
            if (!trimmedName || driverNameExists(race.drivers, trimmedName)) {
                console.log("driver already assigned")
                return
            }

            const emptyNameSlot = race.drivers.find((driver) => driver.name === "")
            if (!emptyNameSlot || !emptyNameSlot.add(trimmedName)) return
            receptionistSocket.emit("updateSessions", sessions)
        })
        receptionistSocket.on("deleteDriver", ({ raceId, name }) => {
            const race = sessions.find((session) => session.id === raceId)

            const index = race.drivers.findIndex((driver) => driver.name === name)
            if (index === -1 || race.drivers[index].name === "") return
            race.drivers[index].deleteDriver()
            receptionistSocket.emit("updateSessions", sessions)
        })


        receptionistSocket.on("updateDrivers", ({ raceId, draft }) => {
            // console.log("draft-->>", draft)
            const race = sessions.find((session) => session.id === raceId)
            if (!race) return
            const duplicateCarId = getDuplicate(draft, "carId")
            const duplicateName = getDuplicate(draft, "name")

            if (duplicateCarId.length > 0 || duplicateName.length > 0) {
                console.log("duplicate found")
                return
            }

            const drivers = []
            // for (let carId = 1; carId <= maxDriversPerSession; carId++) {
            //     const driver = new Driver(carId)
            //     const edited = draft.find((d) => Number(d.carId) === carId)
            //     if (edited) {
            //         driver.add(edited.name)
            //     }
            //     drivers.push(driver)
            // }

            for (let carId = 1; carId <= maxDriversPerSession; carId++) {
                const driver = new Driver(carId)
                drivers.push(driver)
            }
            draft.forEach((edited) => {
                const index = Number(edited.carId) - 1
                drivers[index].add(edited.name)
            })
            race.drivers = drivers
            console.log(sessions[0])
            // console.log("race Id--", raceId)

            receptionistSocket.emit("updateSessions", sessions)

        })
    })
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
