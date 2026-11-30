import { receptionistNamespace } from "./io.js";
import { sessions } from "../state.js";

let raceId = 1

export function registerReceptionistHandlers() {
    receptionistNamespace.on("connection", (receptionistSocket) => {
        receptionistSocket.emit("updateSessions", sessions)
        receptionistSocket.on("sessionCreate", () => {
            const newRace = { id: raceId, drivers: [] }
            sessions.push(newRace)
            raceId++
            console.log(sessions);
            // console.log("receptionist requested a race", newRace)
            receptionistSocket.emit("updateSessions", sessions)
        })
    })
}
