# Contributing
For team members.

## Environment variables

The server needs three access keys, one per employee interface.
It will not start if any of them is missing.

| Variable           | Interface          |
|--------------------|--------------------|
| `RECEPTIONIST_KEY` | `/front-desk`      |
| `SAFETY_KEY`       | `/race-control`    |
| `OBSERVER_KEY`     | `/lap-line-tracker`|

### Option 1: `.env` file (recommended for development)

Copy the example file and fill in your own keys:

```sh
cp .env.example .env
```

`.env` is loaded automatically by `npm start` and `npm run dev`.
It is in `.gitignore`, so **never commit it**.

### Option 2: export in the terminal

```sh
export receptionist_key=8ded6076
export observer_key=662e0f6c
export safety_key=a2d393bc
npm start
```

Exported values only last for the current terminal session.

### Good to know

- If a variable is set both in the terminal and in `.env`, the **terminal value wins**.
  If your `.env` changes seem to be ignored, run `unset <name>` or open a new terminal.
- Names are case-sensitive: `safety_key` and `SAFETY_KEY` are different variables.
- `npm run dev` uses the same keys, but the race timer lasts 1 minute instead of 10.

## Access from other devices with ngrok

[ngrok](https://ngrok.com) gives your local server a public https address, so you can open the interfaces from devices on other networks, such as a phone on mobile data.

### One-time setup

1. Create a free account at https://dashboard.ngrok.com/signup
2. Follow the steps in ngrok's [Quickstart guide](https://dashboard.ngrok.com/get-started/share-localhost) to download the ngrok CLI and add the authtoken. Don't download ngrok into this project folder.

Keep your authtoken private and never commit it to Git.

### Each time you run the app

1. Start the server:
   ```bash
   npm start
   ```

   Or to run dev mode: 
   ```bash
   npm run dev
   ```
2. In a second terminal, start ngrok:
   ```bash
   ngrok http 3000
   ```
3. Copy the https address shown next to **Forwarding** and open it on your other device.
4. If ngrok shows a warning page, click **Visit Site**.

Keep both terminals open while using the app. The app can now be accessed from multiple devices across multiple networks using the URL provided by ngrok. To stop, press `Ctrl+C` in each.

## Git hook: AI log reminder

This repo includes a pre-commit hook that reminds you to update `AI_LOG.md`.
If `AI_LOG.md` is not part of a commit, the hook asks whether you used AI:

- **y**: the commit is cancelled so you can add your log entry first.
- **n** (or anything else): the commit goes ahead.

### Setup (once per clone)

After cloning, run this from the project root:

```sh
git config core.hooksPath .githooks
```

This tells Git to use the hooks in `.githooks/` instead of the default `.git/hooks/`.
The setting is stored locally, so every team member needs to run it.
