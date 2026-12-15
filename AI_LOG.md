# AI Log

**Template for log entries:**

```markdown
## <number>. <short title>

- **Asked:** what you asked AI to do.
- **Kept:** what you used as it was.
- **Changed or rejected:** what you changed or threw away, and why.
```
------------------------------------------------------------------------
## 12. Race history and podium displays

- **Asked:** Add a race history and podium feature without breaking what already worked.
- **Kept:** In-memory results recorded once per finished race, new public `/podium` and `/race-history` pages fed by their own Socket.IO namespaces, DOM-based rendering with `textContent`, and the unchanged race-control flow.
- **Changed or rejected:** Rejected writing results to disk and changing the existing leaderboard/timer code. History is scoped to the running server to avoid new failure modes, and both the checkered-flag and timer finish paths use one deduplicated recording helper.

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
