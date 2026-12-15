import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';

// The whole runtime state lives in one JSON file next to the project root.
// Writes are synchronous and happen immediately after each state change.
// Writing to a temp file and then renaming it is atomic on the local
// filesystem, so a crash part-way through a write leaves the previous good
// file intact instead of a truncated one.
const dataFile = path.resolve(import.meta.dirname, 'data.json');
const tempFile = `${dataFile}.tmp`;

// Stored with the data so that a future change to the state shape can be
// detected instead of trying to read old data with new code.
const STATE_VERSION = 1;

// loadState returns the saved state, or null when there is nothing usable to
// restore (first run, corrupt JSON, or a file written by incompatible code).
// Callers treat null as "start with a fresh state" rather than crashing.
export function loadState() {
    if (!existsSync(dataFile)) {
        return null;
    }

    try {
        const state = JSON.parse(readFileSync(dataFile, 'utf8'));
        // The rest of the app assumes sessions is an array, so reject files
        // that do not have at least this basic shape.
        if (!state || state.version !== STATE_VERSION || !Array.isArray(state.sessions)) {
            console.warn('Saved state has an unexpected shape. Starting with a fresh state.');
            return null;
        }
        return state;
    } catch (error) {
        console.warn(`Unable to read saved state (${error.message}). Starting with a fresh state.`);
        return null;
    }
}

// saveState writes a full snapshot of the state. It overwrites the temp file
// each time, then renames it into place. A write failure is logged but does
// not interrupt the race: losing persistence is better than stopping the app.
export function saveState(state) {
    try {
        writeFileSync(tempFile, JSON.stringify({ version: STATE_VERSION, ...state }, null, 2));
        renameSync(tempFile, dataFile);
    } catch (error) {
        console.error(`Unable to save state: ${error.message}`);
    }
}
