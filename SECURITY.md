# Security

## Reporting a vulnerability

Please don't open a public issue for security problems. Use GitHub's **Report a vulnerability** button on this repository's Security tab, which sends a private advisory. Include what you found, how to reproduce it, and what an attacker could do with it.

## What Rubellite protects, and what it doesn't

| Area | Protection |
|---|---|
| Note rendering | All note text is escaped before Markdown formatting; links must be `https://`; images only load from the artifact's own asset storage |
| Diagrams | Mermaid and DOMPurify load from jsDelivr with pinned Subresource Integrity hashes; Mermaid runs in `strict` mode without HTML labels, and its SVG output is sanitized again |
| Database | The declared rules make every collection readable and writable by the artifact's owner only |
| Encrypted projects | Each project has a random AES-256-GCM key. That key is stored only wrapped, with keys derived by PBKDF2-SHA256 (600k iterations, random salt) from the password and from a 25-character recovery code. Notes, threads, log entries and IDs are encrypted on the device before saving; the database holds only ciphertext. Unlocked keys live in memory only, and are dropped on reload, after 15 minutes in the background, or on **Lock all**. Without the password or the recovery code, the data cannot be recovered |
| Code scan (Mac app) | Only `https://github.com/<owner>/<name>` URLs, cloned with `git` as an argument list (no shell); symlinks are never followed; dependency and build folders are skipped; the clone is deleted afterwards |
| iCloud mirror (Mac app) | Reads and writes only inside `iCloud Drive/Rubellite`; paths are validated; encrypted projects are never copied; deleted notes go to the Trash; when both sides changed a note, both versions are kept |
| AI sessions (MCP) | **Open for an AI…** writes only ciphertext to `~/.rubellite/sessions/`, under a fresh random key that exists only inside the token you hand to the AI. The AI's writes go to an encrypted outbox the app imports. Sessions end on expiry, on lock, or when the app closes, and leftover files are removed at the next start. While a session is open, the MCP server's tools see only that project |
| MCP server | No dependencies; reads and writes only inside the vault folder and `~/.rubellite`; file names are sanitized and paths checked to stay inside |

## The Mac app's access

Installed as a desktop app, Rubellite asks for **full access** so it can mirror notes and scan code. With that permission an app can read and write files and run programs, so only install a copy of `index.html` you trust, such as one taken from this repository at a tagged release.

## What encryption can't protect

- **The AI you give a token to** can read that project while the session is open, and its company processes what it reads.
- **Your device while unlocked:** anyone using your unlocked Mac, or malware on it, can see an unlocked project.
- **Notes written from outside the app** (by Claude in a chat, or by another AI through the folder) are plain text until they are inside the project. Use **Open for an AI…** for anything that belongs in an encrypted project.
