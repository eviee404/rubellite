# Security

## Reporting a vulnerability

Please don't open a public issue for security problems. Use GitHub's **Report a vulnerability** button on this repository's Security tab, which sends a private advisory. Include what you found, how to reproduce it, and what an attacker could do with it.

## What Rubellite protects, and what it doesn't

| Area | Protection |
|---|---|
| Note rendering | All note text is escaped before Markdown formatting; links must be `https://`; images only load from the artifact's own asset storage |
| Diagrams | Mermaid and DOMPurify load from jsDelivr with pinned Subresource Integrity hashes; Mermaid runs in `strict` mode without HTML labels, and its SVG output is sanitized again |
| Database | The declared rules make every collection readable and writable by the artifact's owner only |
| Hidden projects | Per-project passwords hashed with PBKDF2-SHA256 (100k iterations, random salt). **Hiding is not encryption:** the notes stay readable in the database to anyone signed in as the owner, and to Claude |
| Code scan (Mac app) | Only `https://github.com/<owner>/<name>` URLs, cloned with `git` as an argument list (no shell); symlinks are never followed; dependency and build folders are skipped; the clone is deleted afterwards |
| iCloud mirror (Mac app) | Writes only inside `iCloud Drive/Rubellite`; paths read back from its index file are validated; hidden projects are never copied; deleted notes go to the Trash |

## The Mac app's access

Installed as a desktop app, Rubellite asks for **full access** so it can mirror notes and scan code. With that permission an app can read and write files and run programs, so only install a copy of `index.html` you trust, such as one taken from this repository at a tagged release.
