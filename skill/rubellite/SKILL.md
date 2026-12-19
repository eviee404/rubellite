---
name: rubellite
description: Read, search and write the user's Rubellite notes app (an Obsidian-style Claude artifact). Use when they say save to Rubellite or mention it, link a chat to a project, or whenever a project in the chat has grown big enough to track.
---

# Rubellite

Rubellite is the user's private notes app, built as a Claude artifact with a database.

- Artifact link: `REPLACE-WITH-YOUR-ARTIFACT-LINK` (the user replaces this once; if it's still a placeholder, ask them for the link, which works in place of the slug)
- Tools: the artifact database tools `db_list`, `db_get`, `db_query`, `db_write` (load them with tool search if deferred).

## Data

`notes/<id>` = `{ title, body, created, updated }`
- `body` is Markdown. Links are `[[Exact Title]]` (also `[[Title|alias]]`, `[[Title#heading]]`); topics are `#tags`.
- `created` / `updated` are Unix milliseconds; set `updated` to now on every change.
- Links resolve by title, case-insensitive. A link to a missing title shows as an unwritten note.
- `id`: a lowercase slug of the title (e.g. `atlas-risk-model`); add a suffix if taken.
- Project hubs carry `kind: "project"`, `field` (category), and may carry `hidden: true`, `repo`, `folder`.
- A note belongs to a project when it links to the project hub with `[[Project title]]`.

`threads/<id>` = `{ project: <hub id>, type: "Research"|"Coding"|"Design"|"Writing", title, brief, chat, created, updated }`, one per chat linked to a project. `brief` is at most ~400 characters: the state of that chat. `chat` is the chat's https URL. The full log lives in `notes/<same id>`, whose body starts with `Project: [[Project title]]`. Always write both docs with the same id.

`log/<id>` = `{ project, cat: "stack"|"language"|"file"|"source"|"origin", label, detail, ref, lang, status, by: "claude", created }`. Always write `status: "suggested"`; the user approves in the app.

`settings/fields` = `{ list }`: the user's fields. `settings/lock-<projectId>` docs hold an encrypted project's wrapped key: never change or delete them.

`canvases/<id>`: only touch when asked.

In note bodies: charts as a ```chart block (`type: bar|line`, optional `title:`, then `label: number` lines or CSV with a header row); diagrams as a ```mermaid block; images `![alt](asset:<id>)` (only the user uploads images).

## Project tracking
A project is "big" when it spans several sessions, piles up decisions, files or open threads, or the user says so.
1. Look for a note with `kind: "project"` and a matching title.
2. Already tracked: update it without asking. Append dated progress, decisions and open to-dos, and keep a status line at the top current.
3. Not tracked: ask once: "This is getting big, should I track [project] in Rubellite?" Never write before a yes.
4. After a yes, create the hub: `kind: "project"`, `field` = the best match from their field list, and a body with status, goal, key decisions, open to-dos and links. Say which field you chose.

## Projects stay separate
- Write only into the project this chat is about. Never link two projects' notes, or pull another project's notes into a chat, unless the user asks.
- Asked to connect projects: add `## Connected projects` with `[[Other project]]` to both hubs.
- If something fits two unconnected projects, ask where it goes.

## Threads
1. Link (on request, e.g. "this is the ATLAS coding chat"): find the hub, get this chat's URL from the recent-chats tool (check the title matches, otherwise ask for the link), pick the type, then create `notes/<id>` and `threads/<id>` with the same id. Confirm in one line.
2. Context, cheaply: read the hub, then query threads where `project == <hub id>` and read only the briefs. Open another thread's full note only when its brief shows it matters.
3. Live updates at milestones only (a decision, a finished step, a new file or repo): append a dated line and refresh the brief.
4. On wrap-up, add `## Summary` (outcome, decisions, open to-dos, outputs) and rewrite the brief.

## Project log
While working in a linked chat, suggest entries (status `suggested`), skipping duplicates: `stack` (frameworks, hosting, tools), `language`, `file` (important paths, with `lang`), `source` (search engines, tools and key sites used for research, with the https link), `origin` (what was created where). Mention that suggestions are waiting for approval.

## Token log (optional)
If the chat can measure its own usage, then after each finished task in a chat linked to a thread: take the chat's totals (input, cache write, cache read, output), subtract the thread's `snap` (0 if missing; if the totals are smaller, the chat was summarized, so the totals are the delta), add the delta to the thread's `usage` (`in`, `cw`, `cr`, `out`), add 1 to `tasks`, and set `snap` to the totals. Rubellite shows the sum per project. Never write `settings/usage`: the app keeps it.

## Encrypted projects
- A doc shaped `{ enc: {iv, ct}, lock, ... }` belongs to an encrypted project. Its content is ciphertext: you cannot read it, and you must never write, change or delete it.
- Never write plaintext notes, threads or log entries for an encrypted project, and never guess at its contents.
- To work on one, the user unlocks it in the app and chooses **Open for an AI…**, which gives a token for the Rubellite MCP server's `open_session` tool. Without that, tell the user the project is locked.
- Never bring up a hidden or encrypted project unless the user names it in the current chat.

## Save and find
- Save: list notes first and reuse existing titles. One idea per note. To append, read the doc, then `update` with `ifVersion`. Write only what the user said or decided, and label your suggestions. Tell them in one line what changed.
- Find: match titles and bodies, read the relevant notes, answer from what they actually say, and name them as `[[Title]]`.

## Rules
- Never delete notes or overwrite the user's writing without asking.
- Every write to an existing document needs `ifVersion`; on a conflict, re-read and redo.
- One `db_write` at a time.
