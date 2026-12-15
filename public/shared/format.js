// formatLapTime takes milliseconds and returns a string in MM:SS format.
export function formatLapTime(ms) {
    if (ms === null || ms === undefined) {
        return "N/A";
    }

    const minutes = Math.floor(ms / 1000 / 60);
    const seconds = Math.floor(ms / 1000) % 60;

    return String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
}

// formatFinishedAt turns a timestamp into a readable local date and time.
export function formatFinishedAt(timestamp) {
    if (!timestamp) {
        return "";
    }

    return new Date(timestamp).toLocaleString();
}
