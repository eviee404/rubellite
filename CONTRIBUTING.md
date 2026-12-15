# Contributing to Rubellite

Thanks for helping. Bug reports, ideas, docs fixes and code are all welcome.

## Before you start

- **Bugs and ideas:** open an issue with the matching template. Search first in case it's already there.
- **Security problems:** don't open an issue. Follow [SECURITY.md](SECURITY.md).
- **Bigger changes:** open an issue first so we can agree on the approach before you spend time on it.

## Working on the app

Rubellite is one file, `index.html`, with no build step.

1. Fork the repo and create a branch.
2. Edit `index.html`. Keep it self-contained: no new external scripts unless they're pinned with an integrity hash.
3. Test it: publish your copy as a Claude artifact (see the README's quick start), or open it in a browser with a mocked `window.claude`.
4. Check the basics still work: notes, links, search, graph, canvas, and locking and unlocking an encrypted project.
5. Open a pull request that says what changed and why. Screenshots help for anything visual.

## Working on the MCP server

`mcp/rubellite-mcp.mjs` is plain Node 18+ with no dependencies, and it should stay that way. Never let a tool read or write outside the vault folder and `~/.rubellite`.

## Style

- Plain, readable code over clever code.
- Escape everything that comes from a note before it touches the page.
- UI text: short, plain words, sentence case.

By contributing, you agree that your work is licensed under [Apache-2.0](LICENSE).
