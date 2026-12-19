<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/lockup-dark-ink.svg">
    <img src="docs/assets/lockup.svg" alt="Rubellite" width="520">
  </picture>
</p>

<p align="center"><b>A dark, Obsidian-style second brain that lives inside Claude, and works with your other AIs too.</b></p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#features">Features</a> ·
  <a href="docs/guides">Guides</a> ·
  <a href="#faq">FAQ</a> ·
  <a href="#use-it-with-other-ais">Other AIs</a> ·
  <a href="#for-developers">Developers</a>
</p>

![Rubellite demo: a project's threads, project log, chart, graph and search](docs/assets/demo.gif)

Rubellite is a Markdown notes app with `[[wikilinks]]`, backlinks, a graph, canvases and full-text search. It runs as a Claude artifact, so Claude can read and write your notes from any chat: it tracks your projects, links chats to them as threads, and logs what was built where. Named after rubellite, red tourmaline, the protection stone of crystal lore.

---

## Quick start

You need a [Claude](https://claude.ai) account. Setup takes about two minutes.

1. **Download** [`index.html`](index.html) (open it, then click the download icon).
2. **Open a new Claude chat**, attach the file and send this message:

   ```
   Publish this file as a new artifact named Rubellite, then declare its capabilities as
   {"db":{"rules":[{"path":"notes","read":"owner","write":"owner"},{"path":"canvases","read":"owner","write":"owner"},{"path":"settings","read":"owner","write":"owner"},{"path":"threads","read":"owner","write":"owner"},{"path":"log","read":"owner","write":"owner"}]},"assets":{},"sample":{},"desktop":{},"ui":{"claims":"all"}}
   ```

3. **Open the artifact** Claude made. That's Rubellite. Click **New note** and start writing.

Optional extras:
- **Mac app:** open Rubellite in the Claude desktop app and press **Install app**. It gets its own window and icon, and can mirror your notes to iCloud Drive.
- **Claude skill:** add [`skill/rubellite/SKILL.md`](skill/rubellite/SKILL.md) to your Claude and paste your artifact's link into it. Then any chat can save to Rubellite and keep your projects up to date.

Something not working? See [Troubleshooting](#troubleshooting).

---

## Features

| | |
|---|---|
| **Projects home** | Every project as a card: status, threads, research and what needs you, with filters by field. Rubellite opens here |
| **Notes** | Notes open formatted; tap the text to edit it, with a formatting bar (bold, headings, lists, to-dos, links). `[[wikilinks]]` with autocomplete, backlinks, `#tags`, tickable to-dos |
| **Projects** | Any note becomes a project, sorted into fields (Research, Websites, Writing, Astrology and more; editable) |
| **Threads** | Each chat linked to a project becomes a thread (Research, Coding, Design, Writing) with a living brief the other chats read to stay consistent |
| **Research** | Each project has a Research section with findings and a Sources list of every link used |
| **Ask your vault** | Ask Claude about the whole vault or one project; answers cite the notes they come from |
| **Hidden connections** | Claude finds notes that belong together but aren't linked, shown as dashed lines in the graph |
| **Project tools** | Pitch brief, Share as PDF (pick the audience, language and dark or white look), mind map on a canvas, flashcards with spaced review |
| **Command bar** | Type a sentence in the search box ("new research note in Groundwork about rent caps") and Claude does it |
| **Focus mode** | Full-screen writing with a word count and the project's key facts beside you |
| **Token tracking** | Per project: what Rubellite's own AI used, and what linked chats used, measured by Claude after each task |
| **Checks** | Flags broken links, stale to-dos and log mismatches; a Claude deep check finds contradictions between notes |
| **Project log** | Stack, languages, files, sources and origins. Claude suggests entries; you approve them |
| **Code scan** | Point a project at a GitHub repo or Mac folder: lines per language, plus a readability review by Claude |
| **Encrypted projects** | Each with its own password and recovery code, encrypted on your device with AES-256. While locked, they vanish completely |
| **Graph** | Grouped by project and coloured by type, with hover summaries, focus mode, zoom and filters; whole vault or one project |
| **Canvas** | Infinite board of text and note cards with arrows; exports to [JSON Canvas](https://jsoncanvas.org) |
| **Search** | Accent-insensitive, `"exact phrases"`, `-exclusions`, whole words, match case, per project |
| **Rich notes** | Images (paste or drop), charts from plain text, Mermaid diagrams |
| **Mac app** | Two-way mirror to `iCloud Drive/Rubellite` as plain Markdown that Obsidian can open |
| **Phone layout** | Bottom tab bar (Projects, Notes, Search, Graph, Ask), one ⋯ menu for note actions, text first with folding sections |
| **Tour and sample** | A guided tour on first open, and a sample project to try everything on |
| **Other AIs** | An `AGENTS.md` rulebook plus an MCP server for ChatGPT, Gemini, Cursor, Codex and more |

<p align="center"><img src="docs/assets/screenshot.png" alt="A project in Rubellite with its threads, project log and backlinks" width="860"></p>

---

## Guides

Short how-tos, a few minutes each:

- [Your first project](docs/guides/first-project.md)
- [Project tools: pitch, share, mind map, flashcards, connections](docs/guides/project-tools.md)
- [Linking chats to projects (threads)](docs/guides/threads.md)
- [Encrypted projects](docs/guides/encryption.md)
- [The Mac app and iCloud mirror](docs/guides/mac-app.md)
- [Using Rubellite with other AIs](docs/guides/other-ais.md)
- [Charts, diagrams and images](docs/guides/rich-notes.md)

---

## FAQ

**Is it free?**
Yes. Rubellite is open source (Apache-2.0) and runs inside your existing Claude plan, so there's nothing extra to pay or host.

**Where are my notes stored?**
In your Claude artifact's private database, readable only by your account. With the Mac app, there's also a plain-Markdown copy in iCloud Drive.

**Is it private?**
Only you can read your notes, even if you share the app. Encrypted projects go further: they're encrypted on your device before saving, so the stored copy is unreadable without the password. When you ask an AI about your notes, that AI's company processes what it reads.

**What if I forget an encrypted project's password?**
Use its recovery code. If you lost both, nobody can decrypt it, by design. As a last resort, Claude can rebuild what you discussed about that project from your past Claude chats, though not notes you only typed into the app.

**Does it work without Claude?**
The app runs inside Claude. A browser-only mode is planned. Other AIs can already use your notes through the iCloud folder and the MCP server.

**Does it work on my phone?**
Yes, in the Claude mobile app, if your phone can open Claude artifacts. With the iCloud mirror you can also read every note in the Files app.

**Can I bring my Obsidian vault?**
Yes. Copy its `.md` files into `iCloud Drive/Rubellite/Notes` while the Mac app is running, and Rubellite imports them.

### Troubleshooting

- **The status bar says "Sign in to save":** open the artifact on claude.ai while signed in.
- **There's no Install app button:** it only appears in the Claude desktop app.
- **The mirror asks for full access:** approve it. The mirror and code scan need to read and write files on your Mac.
- **Diagrams don't draw:** they load a small library the first time, so check your connection.

---

## Use it with other AIs

The Mac app keeps `iCloud Drive/Rubellite` in sync **both ways**: when another AI edits those Markdown files, the changes flow back into Rubellite. If both sides changed a note, you keep both versions. Every AI gets the same filing rules from the `AGENTS.md` that Rubellite writes into the folder.

For real tools (search, create, threads, log suggestions, encrypted sessions), connect the **MCP server**. It needs Node 18+ and has no dependencies:

```json
{
  "mcpServers": {
    "rubellite": { "command": "node", "args": ["/path/to/rubellite/mcp/rubellite-mcp.mjs"] }
  }
}
```

Setup for each app: [docs/guides/other-ais.md](docs/guides/other-ais.md).

**Encrypted projects and other AIs:** encrypted projects never go into the folder. To let one AI work on one encrypted project, unlock it in Rubellite and choose **Open for an AI…**. You get a temporary token to give that AI, which passes it to the MCP server's `open_session` tool. The data on disk stays encrypted, and the session ends when the token expires, when you lock the project, or when you close Rubellite.

---

## For developers

**Architecture.** One self-contained `index.html` running as a Claude artifact. It uses the artifact platform's capabilities: `db` (storage), `sample` (Claude calls), `assets` (images) and `desktop` (Mac app: files and processes). There's no build step. Markdown, graph, canvas, charts and search are written from scratch. Mermaid and DOMPurify load on demand from a CDN, pinned with integrity hashes. The MCP server is one zero-dependency Node file in [`mcp/`](mcp).

**Data model.**

| Collection | Shape |
|---|---|
| `notes/<id>` | `title, body, created, updated`; project hubs add `kind: "project"`, `field`, `hidden`, `repo`, `folder` |
| `threads/<id>` | `project, type, title, brief, chat, created, updated`; the thread's log is `notes/<same id>` |
| `log/<id>` | `project, cat, label, detail, ref, lang, status, by, created` |
| `canvases/<id>` | `name, nodes, edges, created, updated` |
| `settings/fields` | `list` |
| `settings/lock-<projectId>` | `v, iter, salt, wp, rsalt, wr`: the project's AES-256-GCM key, wrapped with keys derived by PBKDF2-SHA256 (600k iterations) from its password and from its recovery code |

An encrypted doc in any collection is `{ enc: {iv, ct}, lock, created, updated }` under a random ID. A note belongs to a project when it links to the project's hub.

**Folder protocol (Mac app).** `Projects/<Field>/<Project>/…`, `Threads/`, `Notes/`, `Canvases/*.canvas`, `Attachments/`, `AGENTS.md`, `.vault-index.json`. Log suggestions go to `~/.rubellite/inbox/*.json`. Encrypted AI sessions live in `~/.rubellite/sessions/` as ciphertext only, with an encrypted outbox for the AI's writes.

**Changing it.** Edit `index.html`, ask Claude to republish it to your artifact, and test with a mocked `window.claude`. Contributions are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md). Security details are in [SECURITY.md](SECURITY.md).

---

## License

[Apache-2.0](LICENSE) © 2026 Alisa (@eviee404)
