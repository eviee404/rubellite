# The Mac app and iCloud mirror

1. Open Rubellite in the Claude desktop app and press **Install app**. Approve **full access** when asked; the mirror and code scan need it.
2. Press **Mirror to iCloud Drive**. Rubellite writes your vault to `iCloud Drive/Rubellite`:
   - `Projects/<Field>/<Project>/` for project notes, `Threads/`, `Notes/`
   - `Canvases/*.canvas` (JSON Canvas), `Attachments/`, `Project log.md`
   - `AGENTS.md`, the rules for other AIs
3. The mirror works **both ways**. Edit a file in any editor (or in Obsidian), and the change shows up in Rubellite within seconds. New `.md` files become notes. If a note changed on both sides, you keep both versions.

Encrypted projects are never written to the folder.

Because the folder is in iCloud Drive, you can read your notes on your iPhone in the Files app.
