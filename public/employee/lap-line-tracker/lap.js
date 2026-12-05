// Create socket without connecting (only attempt on form submission)
const observerSocket = io("/lap-line-tracker", { autoConnect: false });
setSocketListeners(observerSocket);
setupKeyForm(observerSocket);

function setSocketListeners(socket) {
    socket.on('connect', () => {
        alert("connected");
        document.body.querySelector('.key-form').classList.add('hidden');       
    })

    socket.on('connect_error', (err) => {
        console.log(err.message); // TO DO: Show user friendly error
    })
}