const leaderboardSocket = io("/leader-board");
setSocketListeners(leaderboardSocket);

function setSocketListeners(socket) {
    socket.on('connect', () => {
        console.log('connected');
    })

    socket.on('init', (drivers) => {
        updateLeaderboard(drivers);
    })
}

function updateLeaderboard(drivers) {
    console.log(drivers);
}