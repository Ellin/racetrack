import { Server } from "socket.io";
import { keys } from "../config.js"; // Runs config.js, checking if access keys were set
import { requireKey } from "../middleware/authenticate.js";

export const io = new Server(); // io is the Socket.IO server, which manages ALL client connections (whereas socket represents one individual client's connection)

// Employee namespaces
export const safetyNamespace = io.of("/race-control");
export const receptionistNamespace = io.of("/front-desk");
export const observerNamespace = io.of("/lap-line-tracker");

// Public namespaces
export const flagNamespace = io.of("/race-flag");
export const countdownNamespace = io.of("/race-countdown");
export const nextRaceNamespace = io.of("/next-race");
export const leaderboardNamespace = io.of("/leader-board");
export const podiumNamespace = io.of("/podium");
export const raceHistoryNamespace = io.of("/race-history");

// Use authentication middleware
safetyNamespace.use(requireKey(keys.safety));
receptionistNamespace.use(requireKey(keys.receptionist));
observerNamespace.use(requireKey(keys.observer));
