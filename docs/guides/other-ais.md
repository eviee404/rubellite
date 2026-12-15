# Using Rubellite with other AIs

There are three ways in, from simplest to most capable.

## 1. The folder (any AI that can edit files)

With the Mac app's mirror on, your notes are Markdown files in `iCloud Drive/Rubellite`. Point Cursor, Codex, Claude Code or any file-editing AI at that folder. Rubellite imports their edits within seconds.

## 2. AGENTS.md

Rubellite writes an `AGENTS.md` into the folder: where notes go, how to link them to projects, how to add to threads and how to suggest project-log entries. Most coding AIs read it automatically. For a chat AI (ChatGPT, Gemini), paste it into the chat or into the AI's custom instructions.

## 3. The MCP server (best)

Requirements: Node 18 or newer. Download the [`mcp`](../../mcp) folder.

The config is the same everywhere:

```json
{
  "mcpServers": {
    "rubellite": {
      "command": "node",
      "args": ["/Users/you/rubellite/mcp/rubellite-mcp.mjs"]
    }
  }
}
```

Where it goes:

| App | Config |
|---|---|
| Claude Desktop | Settings → Developer → Edit config (`claude_desktop_config.json`) |
| Cursor | `~/.cursor/mcp.json` |
| Gemini CLI | `~/.gemini/settings.json` |
| Codex CLI | `~/.codex/config.toml`: `[mcp_servers.rubellite]` with `command = "node"` and `args = ["/Users/you/rubellite/mcp/rubellite-mcp.mjs"]` |
| ChatGPT | Desktop and web need a remote (HTTPS) MCP server; this one runs locally, so use the folder or AGENTS.md instead |

Set `RUBELLITE_DIR` in an `env` block if your vault folder isn't the default `iCloud Drive/Rubellite`.

Tools: `list_projects`, `search_notes`, `read_note`, `read_thread_briefs`, `create_note`, `append_to_note`, `link_thread`, `update_thread`, `suggest_log_entry`, `open_session`, `close_session`.

## Encrypted projects

Encrypted projects are never in the folder, so no AI can see them by default. To give one AI access to one project (this needs the Mac app):

1. Unlock the project in Rubellite, press **Encrypted** in its header, and choose **Open for an AI…**. Pick how long (for example 1 hour).
2. Copy the token (`rbl_…`) and give it to the AI: "open the Rubellite session with this token".
3. The AI calls `open_session`. While the session is open, its tools see **only that project**. Its edits are written encrypted and imported by Rubellite.

The session ends when the time runs out, when you lock the project, or when you close Rubellite. The files on disk are only ciphertext; the key exists only inside the token.
