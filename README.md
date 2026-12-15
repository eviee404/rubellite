# Rubellite

**A dark, Obsidian-style second brain that lives inside Claude.**

Rubellite is a Markdown notes app with `[[wikilinks]]`, backlinks, a graph, canvases and full-text search. It runs as a [Claude artifact](https://claude.ai), so Claude can read and write your notes from any chat: track projects, link chats to them as threads, and log what was built where. It also installs as a Mac app that mirrors your notes into iCloud Drive as plain `.md` files.

Named after rubellite, red tourmaline. In crystal lore, tourmaline is the protection stone.

![A project in Rubellite: threads, project log and backlinks](docs/screenshot.png)

![The whole-vault graph with size stats](docs/graph.png)

---

## Features

**Notes**
- Markdown editor with Edit / Read modes
- `[[wikilinks]]` with autocomplete; renaming a note updates every link to it
- Backlinks, outgoing links, unlinked mentions (one click to link), `#tags`
- Images (paste, drop or upload), charts from plain text, Mermaid diagrams

**Projects**
- Any note can become a project, filed under a *field* (Research, Websites, Writing, Astrology, Apps & platforms, Startups, Games, Marketing, Community; you can edit the list)
- **Threads**: each Claude chat linked to a project gets a thread (Research, Coding, Design, Writing), shown as a timeline or a board
- **Project log**: stack, languages, files (grouped by folder), sources and origins. Claude suggests entries; you approve them
- **Code scan**: point a project at a GitHub repo or a Mac folder; Rubellite counts lines per language and has Claude review the code's readability like a senior programmer
- **Hidden projects**: each with its own password. While locked, a project and every note linking to it disappear from the list, search, graph and backlinks

**Views**
- Graph for the whole vault (with size stats) or one project
- Infinite canvas with text and note cards and arrows; exports to the open [JSON Canvas](https://jsoncanvas.org) format
- Search engine: accent-insensitive, `"exact phrases"`, `-exclusions`, whole-word and match-case, scoped to a project or type

**Claude**
- An in-app Claude panel: ask about your notes, turn pasted text into linked notes, get link suggestions
- From any chat (with the included skill): Claude saves to Rubellite, keeps big projects updated, links chats as threads, and suggests project-log entries
- Projects stay separate unless you ask Claude to connect them

**Mac app**
- Installs from the Claude desktop app
- Mirrors everything to `iCloud Drive/Rubellite` as Markdown files real Obsidian can open, sorted into `Projects/<field>/<project>/`. Hidden projects are never copied

---

## Install

Rubellite is one file, `index.html`. It needs Claude: the database, the Claude features and the Mac app are all provided by Claude's artifact platform.

1. Download [`index.html`](index.html).
2. In a Claude chat, attach it and send:

   > Publish this file as a new artifact named Rubellite, then declare its capabilities as `{"db":{"rules":[{"path":"notes","read":"owner","write":"owner"},{"path":"canvases","read":"owner","write":"owner"},{"path":"settings","read":"owner","write":"owner"},{"path":"threads","read":"owner","write":"owner"},{"path":"log","read":"owner","write":"owner"}]},"assets":{},"sample":{},"desktop":{},"ui":{"claims":"all"}}`

3. Open the artifact. For the Mac app, press **Install app** in the Claude desktop app.
4. Optional: add the skill in [`skill/rubellite/SKILL.md`](skill/rubellite/SKILL.md) to your Claude, so every chat knows how to use your Rubellite. Replace the placeholder link in it with your artifact's link.

The `owner` rules keep every note readable only by you, even if you share the app with others.

A plain-browser mode (no Claude needed, saving in the browser, with export/import) is planned.

---

## Writing charts and diagrams

````markdown
```chart
type: bar
title: Users per month
Jan: 120
Feb: 180
Mar: 240
```

```chart
type: line
month, users, revenue
Jan, 120, 30
Feb, 180, 55
```

```mermaid
graph LR; Idea --> Prototype --> Launch
```
````

---

## Data model

All data lives in the artifact's database:

| Collection | Shape |
|---|---|
| `notes/<id>` | `title, body (Markdown), created, updated`, plus `kind: "project"`, `field`, `hidden`, `repo`, `folder` on project hubs |
| `threads/<id>` | `project, type, title, brief, chat, created, updated`; the thread's log is `notes/<same id>` |
| `log/<id>` | `project, cat (stack/language/file/source/origin), label, detail, ref, lang, status (suggested/approved), by, created` |
| `canvases/<id>` | `name, nodes, edges, created, updated` |
| `settings/fields` | `list` |
| `settings/lock-<projectId>` | `salt, hash, iter` (PBKDF2-SHA256) |

A note belongs to a project when it links to the project's hub note.

---

## Security

- Note text is escaped before formatting, and only `https://` links are made clickable. The diagram library and its sanitizer load from a CDN pinned with Subresource Integrity hashes, and diagram output is sanitized again.
- Hidden projects are **hidden, not encrypted**. Passwords are stored as salted PBKDF2 hashes, but the notes themselves sit in your database like any other. Anyone signed in to your Claude account can read them.
- The code scan clones only `https://github.com/owner/name` URLs, with no shell. It never follows symlinks, and it skips dependency and build folders.
- The iCloud mirror writes only inside its own folder and never copies hidden projects.

To report a vulnerability, see [SECURITY.md](SECURITY.md).

---

## License

[Apache-2.0](LICENSE) © 2026 Alisa (@eviee404)
