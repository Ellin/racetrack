# AI Log

**Template for log entries:**

```markdown
## <number>. <short title>

- **Asked:** what you asked AI to do.
- **Kept:** what you used as it was.
- **Changed or rejected:** what you changed or threw away, and why.
```

---

## 19. Final README accuracy review

- **Asked:** Review the final README against the source requirements and implementation, including the home page route, polling wording, design decisions link and AI addition documentation.
- **Kept:** Documented `/` for localhost and the bare ngrok URL, kept the home page only in the bonus section rather than the interface/access-key table, clarified that interfaces do not poll for race data while Socket.IO may use long-polling internally as a transport, linked `DESIGN_DECISIONS.md`, fixed the Contents anchor and race-session queue wording, and kept the podium/race-history who/why/how section.
- **Changed or rejected:** Rejected adding the home page to the interfaces/access-key table because it is not a persona-based interface or a real-time client. Rejected forcing WebSocket-only transports because the requirement targets application-level polling.

## 18. Format DESIGN_DECISIONS.md

- **Asked:** Create a formatted design decisions documentation file from provided bullet point notes.
- **Kept:** Elaboration on podium and race history section, explaining where existing logic was extended. Elaboration on persistence section, adding more detail on when data.json is updated and how the state is reloaded.
- **Changed or rejected:** Rejected suggestion to add sections explaining why we added features that were a part of core requirements (e.g. 500ms delay for incorrect keys).

## 17. Validate Socket.IO payloads

- **Asked:** What "payload" means in a Socket.IO handler and why an event with no arguments can crash before the checks run.
- **Kept:** Receive the event data as a "payload" parameter, check that it exists, then read and validate its fields. When the front end sends no argument, "payload" is "undefined".
- **Changed or rejected:** Avoid destructuring the handler parameter directly, since destructuring a missing payload throws before validation. Used regular "if" checks instead of "??".

## 16. Formatting githook

- **Asked:** How to format only changed files instead of all files in the project.
- **Kept:** Use of `npx lint-staged` in the pre-commit hook. Only staged files are formatted.

## 15. Home screen

- **Asked:** Add a home screen with a button for each interface that opens the interface in a new tab, using shared styling and making testing easier.
- **Kept:** A static `public/home/home.html` and `home.css` served from `/`, with Employee, Public and AI additions groups, relative links, `target="_blank"` and `rel="noopener noreferrer"`. The page uses the shared stylesheet and its colour variables. README interface table and user guide updated.

## 14. Add README.md

- **Asked:** Create a root README covering setup, installation, usage, design decisions, extra requirements and the AI addition, and slim down CONTRIBUTING.md for contributor-only instructions.
- **Kept:** The original environment-variable and ngrok wording moved into the README; a route/access-key table; numbered walkthroughs for each persona; sections on persistence, reset, extra requirements and the podium/history AI addition. CONTRIBUTING.md keeps the git-hook instructions and links to the README.
- **Changed or rejected:** Rejected duplicating setup steps in both files to avoid drift. Fixed the terminal export example to use uppercase variable names because the server reads `RECEPTIONIST_KEY`, `OBSERVER_KEY` and `SAFETY_KEY`.

## 13. Persist race state to a JSON file

- **Asked:** Implement JSON persistence for the racetrack MVP using immediate writes, so state survives a server restart. After the podium/history feature was merged, also persist its completed-race results and resolve the merge conflicts.
- **Kept:** A `persistence.js` module that reads `data.json` on startup and writes it via a temp file plus rename; load/save calls in `state.js` and the receptionist, safety and observer socket handlers; rehydration of saved driver objects into `Driver` instances; recreation of the race timer from the saved end time; restoration and saving of `raceHistory` so the podium and history displays survive restarts.
- **Changed or rejected:** AI suggested using asynchronous writes with a debounce. I rejected that in favour of synchronous immediate writes: lap events are infrequent with eight cars, and synchronous writes avoid out-of-order writes and the risk of losing the last event. I also changed the earlier decision to keep history in memory only, because otherwise the new displays would be empty after a restart while the rest of the state was restored.

## 12. Race history and podium displays

- **Asked:** Add a race history and podium feature without breaking what already worked.
- **Kept:** In-memory results recorded once per finished race, new public `/podium` and `/race-history` pages fed by their own Socket.IO namespaces, DOM-based rendering with `textContent`, and the unchanged race-control flow.
- **Changed or rejected:** Rejected changing the existing leaderboard/timer code. Results were originally scoped to the running server, and both the checkered-flag and timer finish paths use one deduplicated recording helper.

## 11. Create helper for inserting table cells

- **Asked:** Rewrite the leaderboard table creation to avoid using innerHTML (security risk).
- **Kept:** A helper for inserting table cells for the leaderboard without using innerHTML.
- **Changed or rejected:** I defined the helper function outside of the for loop (instead of inside), passing in the row as an extra argument. This was cleaner and avoid redefining the function each loop.

## 10. Write ngrok docs

- **Asked:** Write documentation for setting up ngrok.
- **Kept:** Most of the structure and text.
- **Changed or rejected:** Changed the linked URLs and some of the setup steps to reflect what I actually used to set up ngrok and start the server.

## 9. CSS Checkerboard Finish Flag

- **Asked:** How to display a checkered Finish flag with `repeating-conic-gradient()` in CSS
- **Kept:** Use of 'repeating-conic-gradient()' for shared `--finish-flag` CSS variable.

## 8. Fullscreen mode

- **Asked:** How to launch fullscreen mode with JS.
- **Kept:** Use of `fullscreenchange` event.
- **Changed or rejected:** AI examples used if statements with separate adding and removal of the `hidden` class when the fullscreen button is clicked. I decided to use `toggle` instead, which seemed like a natural use case for a button toggling the fullscreen mode, and it also reduced the lines of code.

## 7. Styling tables

- **Asked:** How to change the width of table columns?
- **Kept:** Use of `colgroup` HTML element to specify columns for styling.
- **Changed or rejected:** AI's examples used inline styling. Instead of using inline styling, I used CSS classes and defined styles in `.css` files. Defining classes in external CSS files are easier to maintain vs cluttering HTML files.

## 6. JavaScript Array Methods and DOM Updates

- **Asked:** Explain how addEventListener() works, especially why arrow functions (() =>) are needed when passing arguments.
- **Kept:** SetUpEventListeners(), and arrow function callbacks for dynamically created buttons.

## 5. JavaScript Array Methods and DOM Updates

- **Asked:** Explain how find(), some() work, how to validate duplicate values, and help debug race and driver management.
- **Kept:** Concepts of array methods, validation, and reusable function for displaying updated data.
- **Changed or rejected:** Rejected using nested loops and displaying data directly inside event listeners, chose a separate reusable function.

## 4. DOM Manipulation

- **Asked:** Explain how to dynamically create dropdown options using JavaScript, manage elements.
- **Kept:** Updating dropdown options dynamically.
- **Changed or rejected:** Rejected rebuilding dropdown options using loops, preferring to update individual elements when data changes.

## 3. Instructions for configuring environment variables

- **Asked:** Write docs for configuring environment variable.
- **Kept:** Added the new instructions to CONTRIBUTING.md.

## 2. Configure npm start

- **Asked:** How to read environment variables from an environment file.
- **Kept:** Configuring npm start to use variables from .env file.

## 1. AI_LOG

- **Asked:** Create git commit hook for reminding to use the AI_LOG and also documenting the hook set up for team members.
- **Kept:** Written content for docs and main hook logic.
- **Changed or rejected:** Changed hook to prompt user if AI was used, cancelling the commit if AI was used but not logged. Original version reminded but immediately proceeded with the commit even if the log should have been used. Also moved the git hook setup docs into CONTRIBUTING.md instead of the main README.md since it's for contributing team members only.
