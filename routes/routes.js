import express from "express";
import path from "node:path";

const router = express.Router();

// Get absolute path of public directory
const publicDir = path.resolve(import.meta.dirname, "../public");

// Home
router.get("/", (req, res) => {
  res.sendFile(path.join(publicDir, "home/home.html"));
});

// Front-desk
router.get("/front-desk", (req, res) => {
  res.sendFile(path.join(publicDir, "employee/front-desk/front-desk.html"));
});

// Race Control
router.get("/race-control", (req, res) => {
  res.sendFile(path.join(publicDir, "employee/race-control/race-control.html"));
});

// Lap-line Tracker
router.get("/lap-line-tracker", (req, res) => {
  res.sendFile(path.join(publicDir, "employee/lap-line-tracker/lap.html"));
});

// Race Flags
router.get("/race-flags", (req, res) => {
  res.sendFile(path.join(publicDir, "guest/race-flags/race-flags.html"));
});

// Countdown
router.get("/race-countdown", (req, res) => {
  res.sendFile(
    path.join(publicDir, "guest/race-countdown/race-countdown.html"),
  );
});

// Leaderboard
router.get("/leader-board", (req, res) => {
  res.sendFile(path.join(publicDir, "guest/leader-board/leader-board.html"));
});

router.get("/next-race", (req, res) => {
  res.sendFile(path.join(publicDir, "guest/next-race/next-race.html"));
});

// Podium
router.get("/podium", (req, res) => {
  res.sendFile(path.join(publicDir, "guest/podium/podium.html"));
});

// Race history
router.get("/race-history", (req, res) => {
  res.sendFile(path.join(publicDir, "guest/race-history/race-history.html"));
});

export default router;
