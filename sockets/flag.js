import { flagNamespace } from "./io.js";
import { getRaceMode } from "../state.js";

export function registerFlagHandlers() {
    flagNamespace.on('connection', (socket) => {
        socket.emit('init', getRaceMode());

        socket.on('changeRaceMode', () => {
            socket.emit('changeRaceMode', getRaceMode());
        })
    })
}