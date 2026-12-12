// requireKey creates a middleware that authenticates a socket connection 
// with a user provided key against the required accessKey
export function requireKey(accessKey) {
    return (socket, next) => {
        const key = socket.handshake.auth?.key;
        if (!key) {
            setTimeout(()=> next(new Error("Access key required. Please try again.")), 500);
            return;
        }

        if (key !== accessKey) {
            setTimeout(() => next(new Error("Invalid access key. Please try again.")), 500);
            return;
        }

        if (key === accessKey) {
            next();
        } 
    };
}