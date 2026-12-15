#!/usr/bin/env node
// Rubellite MCP server: gives any MCP-capable AI (Claude Desktop, Cursor, Codex, Gemini CLI, ChatGPT developer mode...)
// tools over the Markdown mirror that the Rubellite Mac app keeps in iCloud Drive. No dependencies; Node 18+.
//   RUBELLITE_DIR   the mirror folder (default: iCloud Drive/Rubellite)
// Encrypted projects are never in the folder. An encrypted project can be opened for one AI with a temporary
// token from the Rubellite app ("Open for an AI"); its data is decrypted in this process's memory only.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { webcrypto as crypto } from 'node:crypto';
import readline from 'node:readline';

const HOME = os.homedir();
const ROOT = path.resolve(process.env.RUBELLITE_DIR || path.join(HOME, 'Library/Mobile Documents/com~apple~CloudDocs/Rubellite'));
const RDIR = path.join(HOME, '.rubellite');
const TYPES = ['Research', 'Coding', 'Design', 'Writing'];
const CATS = ['stack', 'language', 'file', 'source', 'origin'];
const key = t => String(t || '').trim().toLowerCase();
const fname = t => String(t || 'Untitled').replace(/[\/\\:*?"<>|\u0000-\u001f]/g, '-').replace(/^\.+/, '').trim().slice(0, 100) || 'Untitled';
const inside = p => { const r = path.resolve(p); if (r !== ROOT && !r.startsWith(ROOT + path.sep)) throw new Error('Path outside the vault'); return r; };
const linksOf = b => [...String(b || '').matchAll(/\[\[([^\]|#\n]+)[^\]\n]*\]\]/g)].map(m => m[1].trim());

function parse(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n\n?/), fm = {};
  if (m) for (const l of m[1].split('\n')) { const i = l.indexOf(':'); if (i > 0) { const k = l.slice(0, i).trim(), v = l.slice(i + 1).trim(); try { fm[k] = JSON.parse(v); } catch { fm[k] = v; } } }
  return { fm, body: m ? text.slice(m[0].length) : text };
}
const yml = o => '---\n' + Object.entries(o).filter(([, v]) => v !== '' && v != null).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join('\n') + '\n---\n\n';

async function walk(rel = '') {
  const out = []; let ents = [];
  try { ents = await fs.readdir(path.join(ROOT, rel), { withFileTypes: true }); } catch { return out; }
  for (const e of ents) {
    if (e.name.startsWith('.') || e.isSymbolicLink()) continue;
    const r = rel ? rel + '/' + e.name : e.name;
    if (e.isDirectory() && !['Attachments', 'Canvases'].includes(r)) out.push(...await walk(r));
    else if (e.isFile() && r.endsWith('.md') && r !== 'AGENTS.md') out.push(r);
  }
  return out;
}
async function loadAll() {
  const notes = [];
  for (const rel of await walk()) {
    const text = await fs.readFile(path.join(ROOT, rel), 'utf8').catch(() => null); if (text == null) continue;
    const { fm, body } = parse(text), parts = rel.split('/');
    notes.push({ rel, fm, body, title: fm.title || parts.at(-1).replace(/\.md$/, ''), project: parts[0] === 'Projects' && parts.length >= 4 ? parts[2] : null, field: parts[0] === 'Projects' ? parts[1] : null });
  }
  for (const n of session?.notes || []) notes.push({ rel: null, fm: n.thread ? { kind: 'thread', ...n.thread } : {}, body: n.body, title: n.title, project: session.project, field: '(encrypted)', enc: true });
  return notes;
}
function scoped(notes) { return session ? notes.filter(n => n.enc) : notes; }

// ----- encrypted session (one project, in memory only)
let session = null, sessKey = null, sessId = null;
const ub64u = s => Uint8Array.from(Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64'));
async function openSession(token) {
  const m = String(token).match(/^rbl_([A-Za-z0-9_-]+)_([A-Za-z0-9_-]{40,})$/); if (!m) throw new Error('That is not a Rubellite access token.');
  const file = path.join(RDIR, 'sessions', path.basename(m[1]) + '.json');
  const s = JSON.parse(await fs.readFile(file, 'utf8').catch(() => { throw new Error('No open session for that token. It was revoked, expired, or Rubellite was closed.'); }));
  if (s.expires < Date.now()) throw new Error('This token has expired.');
  const k = await crypto.subtle.importKey('raw', ub64u(m[2]), { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: Buffer.from(s.iv, 'base64') }, k, Buffer.from(s.ct, 'base64')).catch(() => { throw new Error('The token does not match this session.'); });
  session = JSON.parse(new TextDecoder().decode(pt)); sessKey = k; sessId = path.basename(m[1]);
  return `Opened the encrypted project "${session.project}" (${session.notes.length} notes) until ${new Date(s.expires).toLocaleString()}. While this session is open, tools only see this project. Do not copy its content into other files, projects or memory.`;
}
async function sessionWrite(op) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, sessKey, new TextEncoder().encode(JSON.stringify(op)));
  await fs.appendFile(path.join(RDIR, 'sessions', sessId + '.out.jsonl'), JSON.stringify({ iv: Buffer.from(iv).toString('base64'), ct: Buffer.from(ct).toString('base64') }) + '\n');
}
async function sessionAlive() {
  if (!session) return;
  const s = await fs.readFile(path.join(RDIR, 'sessions', sessId + '.json'), 'utf8').catch(() => null);
  if (!s || JSON.parse(s).expires < Date.now()) { session = sessKey = sessId = null; throw new Error('The encrypted session has ended (revoked, expired or Rubellite closed). Its content is no longer available.'); }
}

// ----- tools
const T = {
  list_projects: { d: 'List projects with their field and thread count.', p: {}, async run() {
    const ns = scoped(await loadAll()), ps = new Map();
    for (const n of ns) if (n.project) { const x = ps.get(n.project) || { project: n.project, field: n.field, notes: 0, threads: 0 }; x.notes++; if (n.fm.kind === 'thread') x.threads++; ps.set(n.project, x); }
    return [...ps.values()];
  } },
  search_notes: { d: 'Full-text search over titles and bodies. All words must match. Returns up to 15 notes with a snippet.', p: { query: 's', project: 's?' }, async run({ query, project }) {
    const ws = String(query).toLowerCase().split(/\s+/).filter(Boolean);
    return scoped(await loadAll()).filter(n => (!project || key(n.project) === key(project)) && ws.every(w => (n.title + '\n' + n.body).toLowerCase().includes(w))).slice(0, 15)
      .map(n => { const i = n.body.toLowerCase().indexOf(ws[0] || ''); return { title: n.title, project: n.project, snippet: n.body.slice(Math.max(0, i - 80), i + 160) }; });
  } },
  read_note: { d: 'Read a note by exact title (case-insensitive).', p: { title: 's' }, async run({ title }) {
    const n = scoped(await loadAll()).find(x => key(x.title) === key(title)); if (!n) throw new Error('No note titled ' + title);
    return { title: n.title, project: n.project, kind: n.fm.kind || 'note', brief: n.fm.brief, body: n.body.slice(0, 20000) };
  } },
  read_thread_briefs: { d: 'Read the short brief of every thread (chat) in a project. Cheap context before opening full threads.', p: { project: 's' }, async run({ project }) {
    return scoped(await loadAll()).filter(n => n.fm.kind === 'thread' && key(n.project) === key(project)).map(n => ({ title: n.title, type: n.fm.type, brief: n.fm.brief }));
  } },
  create_note: { d: 'Create a note. Give project to file it inside a project (it gets a Project: [[...]] link). Set kind to "research" for research findings: they go in the project\'s Research folder and should end with a ## Sources list of links.', p: { title: 's', body: 's', project: 's?', kind: 's?' }, async run({ title, body, project, kind }) {
    if (session) { await sessionAlive(); await sessionWrite({ op: 'create', title, body }); session.notes.push({ title, body }); return 'Created (encrypted project).'; }
    const all = await loadAll(); if (all.some(n => key(n.title) === key(title))) throw new Error('A note with that title exists; use append_to_note.');
    let dir = path.join(ROOT, 'Notes'), b = String(body);
    if (project) { const hub = all.find(n => key(n.project) === key(project) && n.fm.kind === 'project'); if (!hub) throw new Error('No project called ' + project); dir = path.dirname(path.join(ROOT, hub.rel)); if (kind === 'research') dir = path.join(dir, 'Research'); if (!linksOf(b).some(t => key(t) === key(hub.title))) b = `Project: [[${hub.title}]]\n\n` + b; }
    const f = inside(path.join(dir, fname(title) + '.md')); await fs.mkdir(path.dirname(f), { recursive: true }); await fs.writeFile(f, yml(kind === 'research' && project ? { title, kind: 'research' } : { title }) + b, { flag: 'wx' });
    return 'Created ' + path.relative(ROOT, f);
  } },
  append_to_note: { d: 'Append Markdown to the end of an existing note.', p: { title: 's', text: 's' }, async run({ title, text }) {
    if (session) { await sessionAlive(); if (!session.notes.some(n => key(n.title) === key(title))) throw new Error('No note titled ' + title); await sessionWrite({ op: 'append', title, text }); return 'Appended (encrypted project).'; }
    const n = (await loadAll()).find(x => key(x.title) === key(title) && x.rel); if (!n) throw new Error('No note titled ' + title);
    await fs.appendFile(inside(path.join(ROOT, n.rel)), '\n\n' + text); return 'Appended to ' + n.rel;
  } },
  link_thread: { d: 'Start a thread note for this chat inside a project (type: Research, Coding, Design or Writing).', p: { project: 's', type: 's', title: 's', brief: 's?', chat: 's?' }, async run({ project, type, title, brief, chat }) {
    if (session) throw new Error('Threads for encrypted projects are added in the Rubellite app.');
    const hub = (await loadAll()).find(n => key(n.project) === key(project) && n.fm.kind === 'project'); if (!hub) throw new Error('No project called ' + project);
    const f = inside(path.join(path.dirname(path.join(ROOT, hub.rel)), 'Threads', fname(title) + '.md')); await fs.mkdir(path.dirname(f), { recursive: true });
    await fs.writeFile(f, yml({ title, kind: 'thread', type: TYPES.includes(type) ? type : 'Research', brief: String(brief || '').slice(0, 2000), chat: /^https:\/\//.test(chat || '') ? chat : '' }) + `Project: [[${hub.title}]]\n\n- ${new Date().toISOString().slice(0, 10)}: thread started\n`, { flag: 'wx' });
    return 'Thread created: ' + path.relative(ROOT, f);
  } },
  update_thread: { d: "Refresh a thread's living brief (state, decisions, key facts, open questions; max ~2000 chars) and/or append a dated log line. Update the brief as the chat grows.", p: { title: 's', brief: 's?', log: 's?' }, async run({ title, brief, log }) {
    if (session) throw new Error('Threads for encrypted projects are updated in the Rubellite app.');
    const n = (await loadAll()).find(x => key(x.title) === key(title) && x.fm.kind === 'thread'); if (!n) throw new Error('No thread titled ' + title);
    const fm = { ...n.fm }; if (brief != null) fm.brief = String(brief).slice(0, 2000);
    await fs.writeFile(inside(path.join(ROOT, n.rel)), yml(fm) + n.body.replace(/\s*$/, '') + (log ? `\n- ${new Date().toISOString().slice(0, 10)}: ${log}` : '') + '\n'); return 'Updated ' + n.rel;
  } },
  suggest_log_entry: { d: 'Suggest a project-log entry (stack, language, file, source, origin). The user approves it in Rubellite.', p: { project: 's', cat: 's', label: 's', detail: 's?', ref: 's?', lang: 's?' }, async run(a) {
    if (session) throw new Error('Log entries for encrypted projects are added in the Rubellite app.');
    if (!CATS.includes(a.cat)) throw new Error('cat must be one of ' + CATS.join(', '));
    const dir = path.join(RDIR, 'inbox'); await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, Date.now() + '-' + Math.random().toString(36).slice(2) + '.json'), JSON.stringify({ ...a, by: 'mcp' })); return 'Suggested; it appears in the project log for approval.';
  } },
  open_session: { d: 'Open an encrypted project with an access token the user created in Rubellite ("Open for an AI").', p: { token: 's' }, run: ({ token }) => openSession(token) },
  close_session: { d: 'Close the encrypted session and forget its content.', p: {}, async run() { session = sessKey = sessId = null; return 'Closed.'; } },
};
const schema = p => ({ type: 'object', properties: Object.fromEntries(Object.entries(p).map(([k]) => [k, { type: 'string' }])), required: Object.entries(p).filter(([, v]) => !v.endsWith('?')).map(([k]) => k) });

// ----- MCP over stdio (newline-delimited JSON-RPC)
const send = m => process.stdout.write(JSON.stringify(m) + '\n');
let chain = Promise.resolve();
readline.createInterface({ input: process.stdin }).on('line', line => { chain = chain.then(() => handle(line)); });
async function handle(line) {
  let msg; try { msg = JSON.parse(line); } catch { return; }
  const { id, method, params } = msg; if (id === undefined) return;
  try {
    if (method === 'initialize') return send({ jsonrpc: '2.0', id, result: { protocolVersion: params?.protocolVersion || '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'rubellite', version: '1.0.0' }, instructions: 'Rubellite notes vault. Read AGENTS.md rules: projects stay separate, link with [[wikilinks]], keep a thread per chat, suggest log entries for approval.' } });
    if (method === 'ping') return send({ jsonrpc: '2.0', id, result: {} });
    if (method === 'tools/list') return send({ jsonrpc: '2.0', id, result: { tools: Object.entries(T).map(([name, t]) => ({ name, description: t.d, inputSchema: schema(t.p) })) } });
    if (method === 'tools/call') {
      const t = T[params?.name]; if (!t) throw new Error('Unknown tool ' + params?.name);
      if (session && params.name !== 'open_session' && params.name !== 'close_session') await sessionAlive();
      const r = await t.run(params.arguments || {});
      return send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: typeof r === 'string' ? r : JSON.stringify(r, null, 2) }] } });
    }
    send({ jsonrpc: '2.0', id, error: { code: -32601, message: 'Method not found' } });
  } catch (e) { send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: 'Error: ' + e.message }], isError: true } }); }
}
