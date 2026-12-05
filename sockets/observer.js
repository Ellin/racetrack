import { observerNamespace } from "./io.js";

export function registerObserverHandlers() {
    observerNamespace.on('connection', (socket) => {
        console.log('connected');
    })
}
