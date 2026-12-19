import { nextRaceNamespace } from "./io.js";
import { getNextSession, isRaceRunning } from "../state.js";

export function registerNextRaceHandlers() {
  nextRaceNamespace.on("connection", (socket) => {
    socket.emit("nextRaceDisplay", getNextSession(), isRaceRunning());
  });
}
