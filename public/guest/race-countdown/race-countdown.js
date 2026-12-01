const countdownSocket = io("/race-countdown");
setSocketListeners(countdownSocket);

function setSocketListeners(socket) {
    socket.on('connect', () => {
        alert('connected');
    })
    
    socket.on('updateCountdown', (remainingTime) => {
        console.log(remainingTime);
        alert('timer update');
    })
}