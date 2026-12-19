# Racetrack

A real-time race control and information system for a local racetrack. Employees configure race sessions, control race safety modes and record lap times. Spectators and drivers see live lap times, countdowns, flags, the next race, and completed-race results.

The system is a Node.js server using Express and Socket.IO. Each race session supports up to eight drivers and lasts ten minutes, shortened to one minute with `npm run dev`. The project implements the required MVP workflows, with persistence and podium/race history added as extras. Interfaces do not poll an API for updates; race data is pushed to browsers as real-time Socket.IO messages.

![Screenshot of interfaces](./screenshots/interfaces.png)

## Contents

- [Requirements](#requirements)
- [Setup and installation](#setup-and-installation)
- [Starting the server](#starting-the-server)
- [Access from other devices with ngrok](#access-from-other-devices-with-ngrok)
- [Interfaces and access keys](#interfaces-and-access-keys)
- [User guide](#user-guide)
- [How the system works](#how-the-system-works)
- [Design decisions](#design-decisions)
- [Saved state and resetting](#saved-state-and-resetting)
- [Extra requirements and bonuses implemented](#extra-requirements-and-bonuses-implemented)
- [AI addition: podium and race history](#ai-addition-podium-and-race-history)
- [Contributing](#contributing)

## Requirements

- Node.js 20.19+ or 22.9+ (the npm scripts use `node --env-file-if-exists`, added in those releases).
- npm (included with Node.js).
- ngrok CLI only if you need to open the interfaces from other networks.

## Setup and installation

Clone the repository, then install dependencies:

```sh
npm install
```

### Environment variables

The server needs three access keys, one per employee interface.
It will not start if any of them is missing.

| Variable           | Interface           |
| ------------------ | ------------------- |
| `RECEPTIONIST_KEY` | `/front-desk`       |
| `SAFETY_KEY`       | `/race-control`     |
| `OBSERVER_KEY`     | `/lap-line-tracker` |

#### Option 1: `.env` file (recommended for development)

Copy the example file and fill in your own keys:

```sh
cp .env.example .env
```

`.env` is loaded automatically by `npm start` and `npm run dev`.
It is in `.gitignore`, so **never commit it**.

#### Option 2: export in the terminal

```sh
export RECEPTIONIST_KEY=8ded6076
export OBSERVER_KEY=662e0f6c
export SAFETY_KEY=a2d393bc
npm start
```

Exported values only last for the current terminal session.

#### Good to know

- If a variable is set both in the terminal and in `.env`, the **terminal value wins**.
  If your `.env` changes seem to be ignored, run `unset <name>` or open a new terminal.
- Names are case-sensitive: `safety_key` and `SAFETY_KEY` are different variables.
- `npm run dev` uses the same keys, but the race timer lasts 1 minute instead of 10.

## Starting the server

From the project root:

```sh
npm start
```

The server listens on port 3000. To use the 1-minute dev timer:

```sh
npm run dev
```

Both commands load `.env` if it exists. If the required keys are missing, the server prints the missing variable names and exits. Open `http://localhost:3000/` for the home page, or append an interface route from the [table below](#interfaces-and-access-keys).

## Access from other devices with ngrok

[ngrok](https://ngrok.com) gives your local server a public https address, so you can open the interfaces from devices on other networks, such as a phone on mobile data.

Open the forwarding URL itself for the home page, or append an interface route, for example `https://your-url.ngrok-free.app/front-desk`.

### One-time setup

1. Create a free account at https://dashboard.ngrok.com/signup
2. Follow the steps in ngrok's [Quickstart guide](https://dashboard.ngrok.com/get-started/share-localhost) to download the ngrok CLI and add the authtoken. Don't download ngrok into this project folder.

Keep your authtoken private and never commit it to Git.

### Each time you run the app

1. Start the server:

   ```bash
   npm start
   ```

   Or to run dev mode:

   ```bash
   npm run dev
   ```

2. In a second terminal, start ngrok:
   ```bash
   ngrok http 3000
   ```
3. Copy the https address shown next to **Forwarding** and open it on your other device.
4. If ngrok shows a warning page, click **Visit Site**.

Keep both terminals open while using the app. The app can now be accessed from multiple devices across multiple networks using the URL provided by ngrok. To stop, press `Ctrl+C` in each.

## Interfaces and access keys

Employee interfaces ask for an access key **before** a real-time connection is established. Enter the key for that interface. An incorrect key waits 500 ms, shows an error message and lets you try again. Public displays do not need a key. Every public display has a **Fullscreen** button.

Open the interfaces at `http://localhost:3000/<route>`.

| Interface                  | Persona           | Route               | Access key variable |
| -------------------------- | ----------------- | ------------------- | ------------------- |
| Front Desk                 | Receptionist      | `/front-desk`       | `RECEPTIONIST_KEY`  |
| Race Control               | Safety Official   | `/race-control`     | `SAFETY_KEY`        |
| Lap-line Tracker           | Lap-line Observer | `/lap-line-tracker` | `OBSERVER_KEY`      |
| Leader Board               | Guest             | `/leader-board`     | None                |
| Next Race                  | Race Driver       | `/next-race`        | None                |
| Race Countdown             | Race Driver       | `/race-countdown`   | None                |
| Race Flag                  | Race Driver       | `/race-flags`       | None                |
| Podium (AI addition)       | Guest             | `/podium`           | None                |
| Race History (AI addition) | Guest             | `/race-history`     | None                |

## User guide

The following numbered steps describe each workflow.

### Receptionist: configure upcoming races

1. Open `/front-desk` and enter the receptionist key.
2. Click **+ Add new race** to add an upcoming session.
3. Select a session with **Edit drivers**.
4. Click **+ Add new driver**, enter a name, and confirm. Drivers are assigned a car number automatically.
5. To change a driver's car, click **Edit** on their row, choose a car number from 1 to 8, and save. Driver names and car numbers must be unique within a session.
6. Click **Save all changes** to apply edited names or car numbers. **Delete** removes a driver or a whole session.

### Safety Official: run a race

1. Open `/race-control` and enter the safety key. The interface shows the next session and a **Start race** button.
2. Click **Start race**. The race mode becomes Safe, the leader board switches to the current race, the Next Race display advances to the following session, and the mode controls appear.
3. Use the four mode buttons as conditions change:
   - **Safe** — solid green flag display; normal racing.
   - **Hazard** — solid yellow; drive slowly.
   - **Danger** — solid red; stop.
   - **Finish** — chequered black/white; proceed to the pit lane.
4. The race finishes when the countdown reaches zero or you select **Finish**. Finish is irreversible.
5. Once the cars are back in the pit lane, click **End session**. The next session is queued for briefing, the Next Race display shows its drivers with a reminder to proceed to the paddock, and the flag display returns to Danger.

### Lap-line Observer: record laps

1. Open `/lap-line-tracker` on the tablet and enter the observer key.
2. When a race starts, large numbered buttons appear, one per car in the race. Unassigned cars are disabled.
3. Tap the button for each car as it crosses the lap line. The first crossing starts that car's lap timing. Later crossings update its current lap and fastest lap.
4. After the Safety Official ends the session, a "Race session ended" message replaces the buttons and lap input stops.

### Spectators and drivers: watch the race

- `/leader-board` shows the current cars and drivers ordered by fastest lap, each car's current lap and fastest lap, the remaining time and the flag status.
- `/race-countdown` shows the remaining race time.
- `/race-flags` is a full-screen flag display for the current race mode.
- `/next-race` shows the next session's drivers and their car numbers.

Use each display's **Fullscreen** button when showing it on a large monitor.

## How the system works

- The server is Node.js with Express for routes and static files, and Socket.IO namespaced per interface for real-time messages. The interfaces do not poll the server for race data. Each race interface establishes a Socket.IO connection and receives all state changes, countdown updates, and lap events as real-time messages. [Socket.IO](https://socket.io/docs/v4/how-it-works/#upgrade-mechanism) may use HTTP long-polling internally during its default connection handshake and as a transport fallback; the application itself makes no polling API calls.
- Employee namespaces authenticate with their key before connecting. Public namespaces are open.
- Race state lives on the server and is pushed to the relevant connected interfaces when it changes, including mode changes, countdown updates and lap events.
- A session has up to eight drivers. Drivers are tracked by car number during the race. The car number appears on lap times.
- The winner is the driver with the fastest recorded lap, not the most laps.
- The countdown lasts 10 minutes, or 1 minute under `npm run dev`. When it reaches zero the race enters Finish mode.
- The first time a car crosses the lap line, its lap counter becomes 1 and timing starts. Subsequent crossings compute lap times and update the fastest lap.
- When a race starts, the next session in the sessions queue is removed and stored as the current session.

## Design decisions

The main design decisions and their rationale are recorded in [DESIGN_DECISIONS.md](DESIGN_DECISIONS.md).

## Saved state and resetting

The server persists race state to `data.json` in the project root. It is written immediately after every state change using a temporary file and rename, so a crash cannot leave a truncated file. The file is gitignored.

The saved state contains:

- upcoming sessions and their drivers
- the current race, including lap counts and fastest times
- race mode and control view
- the absolute timer end time
- race ID counters
- completed-race results used by the podium and race-history displays

If the server restarts while a race is running, its countdown resumes from the saved end time. If the timer expired while the server was down, the race returns in Finish mode. A missing or corrupt file starts the server with a fresh state.

To reset everything, stop the server and delete the state file:

```sh
rm data.json
```

The next start creates a fresh file. No command-line flag is needed.

## Extra requirements and bonuses implemented

- **Persist data:** `data.json` restores the session queue, live race data, race IDs and completed-race results after a restart. See [Saved state and resetting](#saved-state-and-resetting).
- **Receptionist selects cars:** Drivers are automatically assigned a car when added, then the receptionist can edit the car number from the Front Desk before saving. Names and car numbers must remain unique within the session.
- **Home page:** All interfaces can be easily launched from the home page on the `/` route.
- **Race flag on race-control interface**: A live updating race flag on the race-control interface allows the safety officer to keep track of the current race mode at every stage of the race.

### Home screen

Open `/` to see a button for every interface, grouped into Employee, Public and AI additions. Each button opens its interface in a new tab, so testers do not need to type the URLs manually. Employee interfaces still ask for their access key after opening.

<div align="center">
   <img src="./screenshots/home.png" width="650" alt="screenshot of home page">
</div>

## AI addition: podium and race history

Two extra public displays were added as the AI addition:

- `/podium` shows the top three finishers of the most recent race with their car numbers, fastest laps and lap counts.
- `/race-history` lists completed races, newest first, with podium badges and a full results table.

<div align="center">
   <img src="./screenshots/podium.png" width="45%" alt="screenshot of podium interface">
   <img src="./screenshots/race-history.png" width="45%" alt="screenshot of race history interface">
</div>

**Who it is for:** spectators and race drivers who want to compare performances after the chequered flag, rather than only watching the live leader board.

**Why it matters:** the live leader board disappears when the next race starts. These displays keep the final standings visible on large monitors in guest and driver areas, so drivers can check their result and spectators can follow the meeting.

**How to run it:** start the server normally with `npm start` (or `npm run dev`) and open `/podium` or `/race-history` on any device. No extra key, flag, command or build is needed. The displays are additive: they do not change any of the required interfaces or race-control behavior. Results are saved with the rest of the state in `data.json`, so they survive a restart.

The AI decisions for this feature are recorded in [AI_LOG.md](AI_LOG.md), entry 12.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for the repository's AI log reminder hook and contributor workflow. Setup and usage instructions for testers and team members are in this README.
