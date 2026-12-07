import { nextRaceNamespace } from "./io.js";

export function registerNextRaceHandlers() {
  nextRaceNamespace.on('connection', (socket) => {
    socket.emit('nextRaceDisplay',);
  });
}
