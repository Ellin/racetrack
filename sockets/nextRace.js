import { nextRaceNamespace } from "./io.js";
import { sessions } from "../state.js";

export function registerNextRaceHandlers() {
  nextRaceNamespace.on("connection", (socket) => {
    socket.emit("nextRaceDisplay", sessions);
  });
}
