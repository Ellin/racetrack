import express from 'express';
import { createServer } from 'node:http';
import { io } from "./sockets/io.js";
import router from './routes/routes.js';
import { registerReceptionistHandlers } from './sockets/receptionist.js';
import { registerSafetyHandlers } from './sockets/safety.js';
import { registerFlagHandlers } from './sockets/flag.js';
import { registerCountdownHandlers } from './sockets/countdown.js';
import { registerObserverHandlers } from './sockets/observer.js';
import { registerLeaderboardHandlers } from './sockets/leaderboard.js';
import { registerNextRaceHandlers } from './sockets/nextRace.js';
import { registerHistoryHandlers } from './sockets/history.js';

const app = express();
const server = createServer(app); // Create a Node.js HTTP server that uses the Express app to handle HTTP
io.attach(server); // Connect io to the HTTP server

// Register socket handlers
registerReceptionistHandlers();
registerSafetyHandlers();
registerObserverHandlers();
registerFlagHandlers();
registerCountdownHandlers();
registerLeaderboardHandlers();
registerNextRaceHandlers();
registerHistoryHandlers();


// Serve static files from these folders:
app.use(express.static('public'));
app.use('/shared', express.static('shared'));

// Routers
app.use('/', router);

// Start the server
server.listen(3000, () => {
    console.log('Server started on port 3000');
});
