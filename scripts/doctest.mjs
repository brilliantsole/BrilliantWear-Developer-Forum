#!/usr/bin/env node
// Runs the code snippets in the developer and partner pages as tests.
//
//   node scripts/doctest.mjs                      every page, local mocks only (no account, no network but npm and unpkg)
//   node scripts/doctest.mjs --target stack       the HTTP snippets against a real BrilliantWear API (env below)
//   node scripts/doctest.mjs --list               every snippet and how it is tested, nothing run
//   node scripts/doctest.mjs docs/developers/webhooks.md     one page
//   options: --json <file> (results), --verbose
//
// Every fenced block in a checked page needs an annotation on the line above it, an HTML comment that GitHub does not show:
//   <!-- doctest: <kind> key=value key="value with spaces" -->
// A block with no annotation fails the run, so a new snippet cannot slip in untested. Kinds:
//   skip reason="..."        not run; the reason is printed in the report
//   run                      shell commands (bash). id=, cwd=, bg (start and leave running; ready="regex"), timeout=,
//                            export="VAR ..." (shell variables later blocks may use), expect-exit=
//   output of=<id>           the block is the printed output of block <id>; compared line by line with times, ids and
//                            numbers masked, in order (order=any: any order), extra output lines allowed; "..." and a
//                            placeholder such as <app-id> match anything
//   js                       mode=module (run with Node; prelude=/append=<hook> add test code before/after), mode=typecheck (TypeScript check
//                            against a published package's types; prelude=<hook>)
//   http                     an HTTP request: target=mock|stack (comma list), as=dev|wearer|partner|none, expect=<status>,
//                            body=next (the next json block is the body), capture="name=json.path ...", hook=<hook>, id=
//   json                     role=sample (must parse), role=response of=<http id> (keys and types must match what that
//                            request returned), role=body (used by the http block above it)
//   fetch url=<url>          the URL must answer 200; with module, it must be a JavaScript module with no bare imports
//   header path=<path>       the block is one request header: send GET <path> with it (as=, expect= as for http)
//   check hook=<name>        above a Markdown table or list, not a code block: the hook's check() tests the facts
//                            it states against the target (tables and lists need no comment otherwise)
// Any attribute may be written key@stack=value to apply on that target only. Any kind may add `defer` (run after the rest of the page) and `slow` (runs only with --slow: big installs). run blocks may add frees=api|relay (stop the mock the runner
// started on that port first), probe=<url> (must answer 200 once ready), expect-stdout=<regex>, cwd=@tmp (a fresh folder).
// output blocks may add cmd="..." (run that command and compare its output). js may use mode=excerpt file=<path> (every
// code line of the snippet appears in that file, in order). json may use role=frame (ingest it as one frame).
//
// Placeholders such as <access-token>, <app-id> or <recording-id> are filled from the run: the stack target signs in the
// test accounts and captures ids as the pages create them. Stack env: DOCTEST_API_URL, DOCTEST_DEV_EMAIL/_PASSWORD,
// DOCTEST_WEARER_EMAIL/_PASSWORD, DOCTEST_PARTNER_EMAIL/_PASSWORD, DOCTEST_ADMIN_EMAIL/_PASSWORD (a BrilliantWear platform
// admin, which only the brand pages need), DOCTEST_BRAND_ID. The API must run with its default token lifetime (leave
// JWT_ACCESS_EXPIRES_IN unset): the authentication page's Limits table is checked against it.
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT, read, walk, rel } from './lib.mjs';
import { HOOKS } from './doctest-hooks.mjs';

// Pages in the order a reader meets them: later pages use what earlier ones created (an app, a recording, a consent).
export const PAGES = [
  'README.md',
  'examples/README.md',
  'docs/developers/install-the-sdks.md',
  'docs/developers/licenses.md',
  'docs/developers/quickstart-web-bluetooth.md',
  'docs/developers/device-sdk-reference.md',
  'docs/developers/data-formats.md',
  'docs/developers/rest-api.md',
  'docs/developers/errors.md',
  'docs/developers/rate-limits.md',
  'docs/developers/register-an-app.md',
  'docs/developers/authentication.md',
  'docs/developers/devices-api.md',
  'docs/developers/ingest-recordings.md',
  'docs/developers/scopes-and-consent.md',
  'docs/developers/continue-with-brilliantwear.md',
  'docs/developers/webhooks.md',
  'docs/developers/relay-websocket.md',
  'docs/developers/connect-through-the-relay.md',
  'docs/developers/mcp-server.md',
  'docs/partners/partner-api-quickstart.md',
  'docs/partners/branded-apps.md',
  'docs/partners/data-grants.md',
];

const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : dflt; };
const TARGET = opt('--target', 'mock');
const LIST = args.includes('--list');
const VERBOSE = args.includes('--verbose');
const JSON_OUT = opt('--json');
const SLOW = args.includes('--slow');
const only = args.filter((a, i) => !a.startsWith('--') && !['--target', '--json'].includes(args[i - 1]));

// On the mock target, ids the mock never checks get stand-in values, so a snippet with <app-id> still runs.
const MOCK_VARS = { 'app-id': 'mock-app-id', 'user-id': 'mock-user-id', 'your-api-key': 'mock0key' };

// ---------- parsing ----------
const FENCE = /^([ \t]*)(`{3,})([\w-]*)[^\n]*\n([\s\S]*?)^\1\2[ \t]*$/gm;
const ANNOT = /^[ \t]*<!--\s*doctest:\s*([\s\S]*?)\s*-->[ \t]*$/;

export function parseAttrs(text) {
  const out = { kind: '' };
  const re = /([\w@-]+)(?:=(?:"([^"]*)"|(\S+)))?/g;
  let m; let first = true;
  while ((m = re.exec(text))) {
    if (first && m[2] === undefined && m[3] === undefined) { out.kind = m[1]; first = false; continue; }
    first = false;
    out[m[1]] = m[2] ?? m[3] ?? true;
  }
  return out;
}

export function blocksOf(path, text = read(join(ROOT, path))) {
  const blocks = [];
  let m;
  FENCE.lastIndex = 0;
  while ((m = FENCE.exec(text))) {
    const line = text.slice(0, m.index).split('\n').length;
    const indent = m[1];
    const body = m[4].split('\n').map((l) => (l.startsWith(indent) ? l.slice(indent.length) : l.trimStart())).join('\n').replace(/\n$/, '');
    const before = text.slice(0, m.index).replace(/\n$/, '').split('\n');
    let prev = before.length - 1;
    while (prev >= 0 && before[prev].trim() === '') prev--;
    const am = prev >= 0 ? ANNOT.exec(before[prev]) : null;
    blocks.push({ path, line, lang: m[3] || '', body, attrs: am ? parseAttrs(am[1]) : null });
  }
  // A doctest comment above a Markdown table or list makes that table or list a block too (kind `check`). Unlike
  // fenced blocks, tables and lists need no comment.
  const lines = text.split('\n');
  // Lines inside a backtick fence, a ~~~ fence or a multi-line HTML comment hold no live annotations.
  const fenced = new Set(blocks.flatMap((b) => Array.from({ length: b.body.split('\n').length + 2 }, (_, k) => b.line + k)));
  for (let i = 0, open = null; i < lines.length; i++) {
    if (!open && fenced.has(i + 1)) continue; // inside a backtick fence, ~~~ and <!-- are sample text
    const t = lines[i].trim();
    if (open) { fenced.add(i + 1); if ((open === '~' && /^~{3,}\s*$/.test(t)) || (open === '<' && t.includes('-->'))) open = null; continue; }
    if (/^~{3,}/.test(t)) { open = '~'; fenced.add(i + 1); } else if (t.startsWith('<!--') && !t.includes('-->')) { open = '<'; fenced.add(i + 1); }
  }
  const lead = (l) => l.length - l.trimStart().length;
  for (let i = 0; i < lines.length; i++) {
    const am = ANNOT.exec(lines[i]);
    if (!am || fenced.has(i + 1)) continue;
    let j = i + 1;
    while (j < lines.length && lines[j].trim() === '') j++;
    const first = (lines[j] ?? '').trimStart();
    const lang = first.startsWith('|') ? 'table' : /^[-*] /.test(first) ? 'list' : null;
    const attrs = parseAttrs(am[1]);
    if (!lang) {
      // A check comment that is not right above a table or a - or * list would otherwise be ignored without a word.
      if (attrs.kind === 'check') blocks.push({ path, line: i + 1, lang: 'none', body: '', attrs });
      continue;
    }
    const indent = lead(lines[j]);
    const start = j + 1;
    const body = [];
    for (; j < lines.length; j++) {
      const l = lines[j];
      if (l.trim() === '') {
        // A list may have blank lines between items: it goes on if the next line is an item or a continuation.
        let k = j + 1;
        while (k < lines.length && lines[k].trim() === '') k++;
        const next = lines[k] ?? '';
        if (lang === 'list' && next.trim() && (lead(next) > indent || (lead(next) === indent && /^[-*] /.test(next.trimStart())))) { body.push(''); continue; }
        break;
      }
      if (lead(l) < indent || (lang === 'table' && !l.trimStart().startsWith('|'))) break;
      if (lang === 'list' && lead(l) === indent && !/^[-*] /.test(l.trimStart())) break;
      body.push(l.slice(indent));
    }
    blocks.push({ path, line: start, lang, body: body.join('\n'), attrs });
  }
  return blocks.sort((a, b) => a.line - b.line);
}

// ---------- run state ----------
const vars = new Map(); // placeholder name -> value
const shellVars = {}; // exported shell variables between run blocks
const outputs = new Map(); // block id -> { stdout, proc? }
const responses = new Map(); // http id -> { status, json, headers }
const services = []; // background processes
const tokens = {}; // actor -> { access, refresh, cookie }
const results = [];

const stackEnv = (k) => process.env[`DOCTEST_${k}`];
const BASES = {
  mock: { api: 'http://127.0.0.1:8787', relay: 'http://127.0.0.1:8788' },
  stack: { api: stackEnv('API_URL'), relay: stackEnv('API_URL') },
};

function fill(text, actor, tokenVar) {
  let s = text;
  if (tokenVar && vars.has(tokenVar)) s = s.replaceAll('<access-token>', vars.get(tokenVar));
  if (actor && actor !== 'none') {
    const t = tokens[actor]?.access ?? (TARGET === 'mock' ? 'mock-token' : undefined);
    if (t) s = s.replaceAll('<access-token>', t);
  }
  if (vars.has('api-key')) s = s.replaceAll('bw_live_<your-api-key>', vars.get('api-key'));
  for (const [k, v] of vars) s = s.replaceAll(`<${k}>`, v);
  return s;
}

const unresolved = (s) => [...new Set((s.match(/<[a-z][a-z0-9-]*>/g) ?? []))];

// ---------- comparison helpers ----------
export function maskLine(l) {
  // HTTP status codes are part of what a page promises, so they stay: "HTTP/1.1 429", "HTTP 401", "-> 200", "=> 404",
  // "status 429", "answered 201", "statusCode": 429, and a line of two or more codes ("200 200 200").
  const keep = [];
  const slot = (code) => { keep.push(code); return `\u0000${String.fromCharCode(96 + keep.length)}\u0000`; }; // a letter, so the number mask leaves it alone
  const hold = (m, pre, code) => pre + slot(code);
  l = l.replace(/(\bHTTP(?:\/[\d.]+)? )([1-5]\d\d)\b/g, hold).replace(/((?:->|=>)\s*)([1-5]\d\d)\b/g, hold)
    .replace(/(\b(?:status|statusCode|status code|answered|answers)\b["']?\s*[:=]?\s*)([1-5]\d\d)\b/gi, hold);
  if (/^\s*(?:[1-5]\d\d\s+)+[1-5]\d\d\s*$/.test(l)) l = l.replace(/([1-5]\d\d)/g, (m) => slot(m));
  return l
    .replace(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z/g, '<T>')
    .replace(/[0-9A-Za-z_-]{16,}/g, (t) => (/\d/.test(t) || (/[a-z]/.test(t) && /[A-Z]/.test(t)) ? '<ID>' : t))
    .replace(/-?\b\d+(\.\d+)?\b/g, '<N>')
    .replace(/\u0000([a-z])\u0000/g, (m, c) => keep[c.charCodeAt(0) - 97])
    .replace(/\s+/g, ' ')
    .trim();
}

/** Every non-empty line of `doc` must match a line of `actual`, in order (masked; "..." matches anything). */
export function outputMatches(doc, actual, anyOrder = false) {
  const want = doc.split('\n').map(maskLine).filter(Boolean);
  const have = actual.split('\n').map(maskLine).filter(Boolean);
  let j = 0;
  for (const w of want) {
    // "..." and a lower-case placeholder such as <app-id> match anything.
    const esc = (p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/<[a-z][a-z0-9 -]*>/g, '.+');
    const rx = new RegExp('^' + w.split(/\s*\.\.\.\s*/).map(esc).join('.*') + '$');
    if (anyOrder) j = 0;
    while (j < have.length && !rx.test(have[j])) j++;
    if (j >= have.length) return { ok: false, missing: w };
    j++;
  }
  return { ok: true };
}

const typeOf = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v);
/** The sample's keys must exist in the real answer with the same JSON type (a placeholder string or null matches any). */
export function shapeDiff(sample, real, path = '$') {
  const out = [];
  if (typeof sample === 'string' && /^<.*>$/.test(sample)) return out;
  if (sample === null || real === null) return out;
  if (typeOf(sample) !== typeOf(real)) return [`${path}: doc has ${typeOf(sample)}, API has ${typeOf(real)}`];
  if (Array.isArray(sample)) {
    if (sample.length && real.length) out.push(...shapeDiff(sample[0], real[0], `${path}[0]`));
    return out;
  }
  if (typeof sample === 'object') {
    for (const k of Object.keys(sample)) {
      if (!(k in real)) out.push(`${path}.${k}: in the doc, not in the answer`);
      else out.push(...shapeDiff(sample[k], real[k], `${path}.${k}`));
    }
  }
  return out;
}

const getPath = (obj, p) => p.replace(/^\$\.?/, '').split('.').filter(Boolean).reduce((o, k) => (o == null ? o : o[/^\d+$/.test(k) ? Number(k) : k]), obj);

// ---------- processes ----------
function sh(cmd, { cwd = ROOT, env = {}, timeout = 60, bg = false, ready } = {}) {
  // The test accounts' passwords stay in the runner: a snippet gets the address and the emails, never a password.
  const clean = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^DOCTEST_.*PASSWORD$/.test(k)));
  // A page tells the reader to clone this repository from GitHub. The test clones the checkout it runs in instead (its
  // committed HEAD, which is the change under review in CI), so it does not test the examples of main.
  clean.GIT_CONFIG_COUNT = '1';
  clean.GIT_CONFIG_KEY_0 = `url.${ROOT}/.insteadOf`;
  clean.GIT_CONFIG_VALUE_0 = 'https://github.com/brilliantsole/BrilliantWear-Developer-Forum.git';
  const child = spawn('bash', ['-c', cmd], { cwd, env: { ...clean, ...shellVars, ...env }, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
  const rec = { stdout: '', stderr: '', child, exit: null };
  child.stdout.on('data', (d) => { rec.stdout += d; });
  child.stderr.on('data', (d) => { rec.stderr += d; });
  rec.done = new Promise((resolve) => child.on('close', (code) => { rec.exit = code; resolve(code); }));
  if (bg) {
    services.push(rec);
    const deadline = Date.now() + timeout * 1000;
    return new Promise((resolve) => {
      const tick = () => {
        if (!ready || new RegExp(ready).test(rec.stdout + rec.stderr)) return resolve(rec);
        if (rec.exit !== null || Date.now() > deadline) return resolve(rec);
        setTimeout(tick, 100);
      };
      tick();
    });
  }
  const timer = setTimeout(() => { try { process.kill(-child.pid, 'SIGTERM'); } catch {} }, timeout * 1000);
  return rec.done.then(() => { clearTimeout(timer); return rec; });
}

// Background processes run in their own process group, so Ctrl+C in the terminal does not reach them: stop them here.
const killAll = () => { for (const s of services) if (s.exit === null) { try { process.kill(-s.child.pid, 'SIGTERM'); } catch {} } };
process.on('exit', killAll);
// Cleanups undo what a run changed on the target (see runCleanups); a second signal exits at once.
// The block loop stops starting blocks once `stopping` is set; the block in flight may still add a cleanup, so the
// handler drains, waits for that block, and drains again, all within 10 s.
let stopping = false;
let inFlight = Promise.resolve();
const capped = (p) => Promise.race([p, new Promise((r) => setTimeout(r, 10000))]);
for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
  process.on(sig, async () => {
    killAll();
    if (stopping) process.exit(130);
    stopping = true;
    await capped((async () => { await runCleanups(); await inFlight.catch(() => {}); await runCleanups(); })());
    process.exit(130);
  });
}

async function stopServices() {
  for (const s of services.splice(0)) {
    if (s.exit === null) { try { process.kill(-s.child.pid, 'SIGTERM'); } catch {} await Promise.race([s.done, new Promise((r) => setTimeout(r, 2000))]); }
  }
}

async function waitForPort(url, ms = 8000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try { await fetch(url, { method: 'GET' }); return true; } catch { await new Promise((r) => setTimeout(r, 150)); }
  }
  return false;
}

async function ensureMock(kind) {
  const base = BASES.mock[kind];
  try { await fetch(base); return; } catch {}
  const cmd = kind === 'api' ? 'node examples/mock-api/server.mjs' : 'node relay/mock-relay.mjs';
  const rec = await sh(cmd, { cwd: kind === 'api' ? ROOT : join(ROOT, 'examples'), bg: true, ready: 'http|listening|relay', timeout: 10 });
  rec.managed = kind;
  await waitForPort(base);
}

/** Stops a mock the runner started itself, so a page can start its own on that port. */
async function freeMock(kind) {
  for (const s of services.filter((x) => x.managed === kind)) {
    services.splice(services.indexOf(s), 1);
    if (s.exit === null) { try { process.kill(-s.child.pid, 'SIGTERM'); } catch {} await Promise.race([s.done, new Promise((r) => setTimeout(r, 2000))]); }
  }
  const end = Date.now() + 3000;
  while (Date.now() < end) { try { await fetch(BASES.mock[kind]); await new Promise((r) => setTimeout(r, 100)); } catch { return; } }
  throw new Error(`port of the ${kind} mock is still busy (something else is listening on ${BASES.mock[kind]})`);
}

// ---------- HTTP ----------
export function parseHttp(text) {
  const lines = text.split('\n');
  const [method, target] = lines[0].trim().split(/\s+/);
  const headers = {};
  let i = 1;
  for (; i < lines.length && lines[i].trim() !== ''; i++) {
    const c = lines[i].indexOf(':');
    headers[lines[i].slice(0, c).trim()] = lines[i].slice(c + 1).trim();
  }
  const body = lines.slice(i + 1).join('\n').trim();
  return { method, target, headers, body: body || undefined };
}

async function signIn(actor) {
  const email = stackEnv(`${actor.toUpperCase()}_EMAIL`);
  const password = stackEnv(`${actor.toUpperCase()}_PASSWORD`);
  if (!email || !password) throw new Error(`DOCTEST_${actor.toUpperCase()}_EMAIL/_PASSWORD not set`);
  const res = await fetch(`${BASES.stack.api}/v1/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password }) });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`sign-in for ${actor} answered ${res.status} ${JSON.stringify(json)}`);
  tokens[actor] = { access: json.accessToken, userId: json.userId, cookie: (res.headers.getSetCookie?.() ?? []).map((c) => c.split(';')[0]).join('; ') };
}

async function runHttp(b, target) {
  const a = b.attrs;
  const actor = a.as ?? 'none';
  let req = parseHttp(b.body);
  if (a.hook && HOOKS[a.hook]?.before) req = await HOOKS[a.hook].before(req, ctx());
  const base = a.service === 'relay' ? BASES[target].relay : BASES[target].api;
  let url = fill(req.target, actor, a.token).replace(/^https:\/\/api\.brilliantwear\.com/, '');
  if (!url.startsWith('http')) url = base + url;
  const headers = Object.fromEntries(Object.entries(req.headers).map(([k, v]) => [k, fill(v, actor, a.token)]));
  // A short snippet may leave the credential header out (the page says to send it on every call): the test adds it.
  if (actor !== 'none' && !Object.keys(headers).some((h) => /^(authorization|x-api-key)$/i.test(h))) {
    headers.Authorization = `Bearer ${a.token ? vars.get(a.token) : tokens[actor]?.access ?? 'mock-token'}`;
  }
  let body = a.body === 'next' ? b.next?.body : req.body;
  if (body !== undefined) body = fill(body, actor, a.token);
  if (actor !== 'none' && tokens[actor]?.cookie && !headers.Cookie) headers.Cookie = tokens[actor].cookie;
  if (a.hook && HOOKS[a.hook]?.body) body = await HOOKS[a.hook].body(body, ctx());
  if (body !== undefined && !Object.keys(headers).some((h) => h.toLowerCase() === 'content-type')) headers['Content-Type'] = 'application/json';
  const left = unresolved(url + JSON.stringify(headers) + (body ?? ''));
  if (left.length) throw new Error(`unfilled placeholder ${left.join(', ')}`);
  if (target === 'mock') await ensureMock(a.service === 'relay' ? 'relay' : 'api');
  const res = await fetch(url, { method: req.method, headers, body, redirect: 'manual' });
  const text = await res.text();
  let json; try { json = JSON.parse(text); } catch {}
  const rec = { status: res.status, json, text, headers: Object.fromEntries(res.headers), request: { method: req.method, url, headers, body } };
  if (a.id) responses.set(a.id, rec);
  responses.set('last', rec);
  const expect = String(a.expect ?? '200').split('|').map(Number);
  if (!expect.includes(res.status)) throw new Error(`${req.method} ${url.replace(base, '')} answered ${res.status}, expected ${a.expect ?? 200}: ${text.slice(0, 300)}`);
  for (const pair of String(a.capture ?? '').split(/\s+/).filter(Boolean)) {
    const i = pair.indexOf('=');
    const [name, path] = [pair.slice(0, i), pair.slice(i + 1)];
    const v = getPath(json, path);
    if (v === undefined || v === null) throw new Error(`capture ${name}: ${path} is missing in ${text.slice(0, 200)}`);
    vars.set(name, String(v));
  }
  if (a.hook && HOOKS[a.hook]?.after) await HOOKS[a.hook].after(rec, ctx());
  if (a.recheck) {
    const [id, want] = String(a.recheck).split(':');
    const prev = responses.get(id);
    if (!prev) throw new Error(`recheck: no request ${id} to repeat`);
    const again = await fetch(prev.request.url, { method: prev.request.method, headers: prev.request.headers, body: prev.request.body });
    if (again.status !== Number(want)) throw new Error(`after this call, ${id} answered ${again.status}, expected ${want}: ${(await again.text()).slice(0, 200)}`);
    return `${res.status}; then ${id} answered ${again.status}`;
  }
  return `${res.status}`;
}

const cleanups = []; // async functions the hooks leave to run at the end of the run, last in first out
// Runs every cleanup once, newest first, on a normal end, a crash and Ctrl+C. A failed one is a failed result.
async function runCleanups() {
  while (cleanups.length) {
    const fn = cleanups.pop();
    try { await fn(); } catch (e) { console.log(`failed       cleanup: ${e.message}`); results.push({ where: 'cleanup', lang: '-', kind: '-', status: 'failed', note: e.message }); }
  }
}
// A request from a hook: JSON in, { status, text, json } out, signed in as actor ('none' for no credential).
async function api(actor, method, path, body, extraHeaders = {}) {
  const headers = { Accept: 'application/json' };
  if (actor !== 'none') {
    if (!tokens[actor]) throw new Error(`no token for ${actor}`);
    headers.Authorization = `Bearer ${tokens[actor].access}`;
  }
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  Object.assign(headers, extraHeaders); // after the actor's own, so a check can send a wrong credential
  const res = await fetch(BASES[TARGET].api + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}
  return { status: res.status, text, json, headers: res.headers };
}
// The cells of a Markdown table's body rows (no header, no separator), and the items of a Markdown list.
const tableRows = (body) => body.split('\n').map((l) => l.trim()).filter((l) => l.startsWith('|')).slice(2)
  .map((l) => l.replace(/^\||\|$/g, '').split('|').map((c) => c.trim()));
const listItems = (body) => body.split('\n').filter((l) => /^[-*] /.test(l)).map((l) => l.slice(2).trim());
const ctx = () => ({ vars, tokens, responses, outputs, cleanups, TARGET, BASES, fill, sh, ensureMock, signIn, api, tableRows, listItems });

/** Every code line of the snippet appears in `file`, in the same order (comments and spacing ignored). */
function excerpt(body, file) {
  const code = (l) => l.replace(/\s\/\/\s.*$|^\s*\/\/.*$/, '').replace(/'/g, '"').replace(/\s+/g, ' ').trim();
  const want = body.split('\n').map(code).filter(Boolean);
  const have = read(join(ROOT, file)).split('\n').map(code).filter(Boolean);
  let j = 0;
  for (const w of want) {
    while (j < have.length && !have[j].includes(w)) j++;
    if (j >= have.length) throw new Error(`not in ${file} (in this order): ${w}`);
    j++;
  }
  return `${want.length} lines found in ${file}`;
}

// ---------- block runners ----------
async function runBlock(b) {
  const a = b.attrs;
  // Output and JSON blocks run wherever their source ran; everything else defaults to the mock target.
  const targets = String(a.target ?? (['output', 'json'].includes(a.kind) ? 'mock,stack' : 'mock')).split(',');
  if (a.kind !== 'skip' && !targets.includes(TARGET)) return { status: 'other-target', note: targets.join(',') };
  if (a.slow && !SLOW) return { status: 'slow', note: 'runs with --slow' };
  switch (a.kind) {
    case 'skip':
      if (!a.reason) throw new Error('skip needs reason="..."');
      return { status: 'skipped', note: a.reason };
    case 'run': {
      let cmd = fill(b.body, a.as ?? 'dev');
      const left = unresolved(cmd);
      if (left.length) throw new Error(`unfilled placeholder ${left.join(', ')}`);
      const exports = String(a.export ?? '').split(/\s+/).filter(Boolean);
      const varFile = join(ROOT, '.doctest-tmp', `vars-${b.line}`);
      if (exports.length) {
        mkdirSync(dirname(varFile), { recursive: true });
        const save = `{ ${exports.map((v) => `printf '%s=%s\\n' ${v} "\${${v}:-}"`).join('; ')}; } > '${varFile}' 2>/dev/null || true`;
        cmd = cmd.split('\n').map((l) => (/\\$/.test(l) ? l : `${l}\n${save}`)).join('\n');
      }
      for (const name of String(a.needs ?? '').split(/\s+/).filter(Boolean)) await ensureMock(name);
      if (a.frees) await freeMock(a.frees);
      let cwd = join(ROOT, a.cwd ?? '.');
      if (a.cwd === '@tmp') { cwd = join(ROOT, '.doctest-tmp', `cwd-${b.line}`); mkdirSync(cwd, { recursive: true }); }
      const rec = await sh(cmd, { cwd, timeout: Number(a.timeout ?? 60), bg: !!a.bg, ready: a.ready, env: a.env ? Object.fromEntries(String(a.env).split(',').map((p) => p.split('='))) : {} });
      if (exports.length && existsSync(varFile)) {
        for (const l of readFileSync(varFile, 'utf8').split('\n').filter(Boolean)) { const i = l.indexOf('='); shellVars[l.slice(0, i)] = l.slice(i + 1); }
      }
      if (a.id) outputs.set(a.id, rec);
      if (a.bg) {
        if (rec.exit !== null && rec.exit !== 0) throw new Error(`background command exited ${rec.exit}: ${(rec.stderr || rec.stdout).slice(-300)}`);
        if (a.ready && !new RegExp(a.ready).test(rec.stdout + rec.stderr)) throw new Error(`never printed /${a.ready}/: ${(rec.stdout + rec.stderr).slice(-300)}`);
        if (a.probe) {
          let r = { status: 'no answer' };
          for (const end = Date.now() + 10_000; Date.now() < end && r.status !== 200; await new Promise((ok) => setTimeout(ok, 200))) {
            r = await fetch(a.probe).catch((e) => ({ status: e.cause?.code ?? e.message }));
          }
          if (r.status !== 200) throw new Error(`${a.probe} answered ${r.status}`);
          return { status: 'passed', note: `started; ${a.probe} answered 200` };
        }
        return { status: 'passed', note: 'started' };
      }
      const want = Number(a['expect-exit'] ?? 0);
      if (rec.exit !== want) throw new Error(`exit ${rec.exit}, expected ${want}: ${(rec.stderr || rec.stdout).slice(-400)}`);
      if (a['expect-stdout'] && !new RegExp(a['expect-stdout']).test(rec.stdout)) throw new Error(`stdout does not match /${a['expect-stdout']}/: ${rec.stdout.slice(0, 300)}`);
      return { status: 'passed', note: `exit ${rec.exit}${a['expect-stdout'] ? `, printed ${rec.stdout.trim().slice(0, 40)}` : ''}` };
    }
    case 'output': {
      if (a.cmd) {
        if (!targets.includes(TARGET)) return { status: 'other-target', note: targets.join(',') };
        outputs.set(`cmd-${b.line}`, await sh(a.cmd, { cwd: join(ROOT, a.cwd ?? '.'), timeout: Number(a.timeout ?? 30) }));
        a.of = `cmd-${b.line}`;
      }
      const src = outputs.get(a.of);
      if (!src) throw new Error(`no output from block ${a.of}`);
      const deadline = Date.now() + Number(a.wait ?? 0) * 1000;
      let m;
      for (;;) {
        m = outputMatches(b.body, a.stream === 'stderr' ? src.stderr : src.stdout + (a.stream === 'both' ? src.stderr : ''), a.order === 'any');
        if (m.ok || Date.now() >= deadline) break;
        await new Promise((r) => setTimeout(r, 200));
      }
      if (!m.ok) throw new Error(`line not in the output of ${a.of}: "${m.missing}"\n--- output ---\n${(src.stdout + src.stderr).slice(0, 1200)}`);
      return { status: 'passed' };
    }
    case 'js': {
      const dir = join(ROOT, 'examples', '.doctest-tmp');
      mkdirSync(dir, { recursive: true });
      if (a.mode === 'excerpt') return { status: 'passed', note: excerpt(b.body, a.file) };
      if (a.mode === 'typecheck') {
        const hook = HOOKS[a.prelude];
        if (!hook?.typecheck) throw new Error(`no typecheck prelude ${a.prelude}`);
        const r = hook.typecheck(b.body, ctx());
        if (a.excerpt) r.note += `; ${excerpt(b.body, a.excerpt)}`;
        return r;
      }
      const append = a.append ? HOOKS[a.append]?.code : '';
      if (a.append && append === undefined) throw new Error(`no hook ${a.append}`);
      const prelude = a.prelude ? HOOKS[a.prelude]?.prelude : '';
      if (a.prelude && prelude === undefined) throw new Error(`no prelude ${a.prelude}`);
      const file = join(dir, `snippet-${b.path.replace(/\W/g, '_')}-${b.line}.mjs`);
      writeFileSync(file, `${prelude ?? ''}\n${fill(b.body, 'dev')}\n${append ?? ''}\n`);
      for (const name of String(a.needs ?? '').split(/\s+/).filter(Boolean)) await ensureMock(name);
      const rec = await sh(`node ${JSON.stringify(file)}`, { cwd: join(ROOT, 'examples'), timeout: Number(a.timeout ?? 30) });
      if (a.id) outputs.set(a.id, rec);
      if (rec.exit !== 0) throw new Error(`node exited ${rec.exit}: ${(rec.stderr || rec.stdout).slice(-500)}`);
      return { status: 'passed', note: rec.stdout.trim().split('\n').slice(-1)[0] };
    }
    case 'http':
      return { status: 'passed', note: await runHttp(b, TARGET) };
    case 'json': {
      let sample;
      try { sample = JSON.parse(b.body); } catch (e) { throw new Error(`not valid JSON: ${e.message}`); }
      if (a.role === 'response') {
        // The answer of an http block, or the printed output of a run block.
        let r = responses.get(a.of);
        if (!r && outputs.has(a.of)) { const out = outputs.get(a.of).stdout; try { r = { json: JSON.parse(out) }; } catch { r = { json: undefined }; } }
        if (!r) throw new Error(`no answer from request ${a.of}`);
        if (r.json === undefined) throw new Error(`${a.of} answered no JSON`);
        const diff = shapeDiff(sample, r.json);
        if (diff.length) throw new Error(`shape differs from the real answer: ${diff.join('; ')}`);
        return { status: 'passed', note: `matches ${a.of}` };
      }
      if (a.role === 'frame') {
        if (!targets.includes(TARGET)) return { status: 'other-target', note: targets.join(',') };
        if (!vars.has('recording-id')) throw new Error('role=frame needs a recording created earlier on the page');
        if (TARGET === 'mock') await ensureMock('api');
        const key = `doctest-${b.line}-${Date.now()}`;
        const res = await fetch(`${BASES[TARGET].api}/v1/recordings/${vars.get('recording-id')}/ingest`, {
          method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokens[a.as ?? 'wearer']?.access ?? 'mock-token'}` },
          body: JSON.stringify({ idempotencyKey: key, frames: [sample] }),
        });
        const out = await res.json().catch(() => ({}));
        const c = out.counts ?? {};
        if (res.status !== 201 || c.invalid || c.unknown) throw new Error(`ingesting this frame answered ${res.status} ${JSON.stringify(out)}`);
        return { status: 'passed', note: `ingested: ${JSON.stringify(c)}` };
      }
      if (a.role === 'body') {
        // Sent by the http block above it: the result is that request's.
        const sent = b.usedBy?.result;
        if (!sent) throw new Error('role=body needs an http block with body=next just above it');
        return { status: sent.status, note: `body of the request on line ${b.usedBy.line}` };
      }
      return { status: 'passed', note: 'valid JSON' };
    }
    case 'fetch': {
      const res = await fetch(a.url, { method: 'GET' });
      if (res.status !== 200) throw new Error(`${a.url} answered ${res.status}`);
      const type = res.headers.get('content-type') ?? '';
      if (a.module) {
        if (!/javascript/.test(type)) throw new Error(`${a.url} is served as ${type}, not JavaScript`);
        const src = await res.text();
        const bare = [...src.matchAll(/(?:^|[\s;])(?:import|export)\b[^'"]*?from\s*['"]([^'"./][^'"]*)['"]|import\(\s*['"]([^'"./][^'"]*)['"]\s*\)/g)].map((m) => m[1] ?? m[2]).filter((x) => !/^https?:/.test(x));
        if (bare.length) throw new Error(`imports packages a browser cannot resolve without a bundler: ${[...new Set(bare)].join(', ')}`);
        return { status: 'passed', note: `200 ${type}, ${Math.round(src.length / 1024)} KB, no bare imports` };
      }
      return { status: 'passed', note: `${res.status} ${type}` };
    }
    case 'header': {
      const line = b.body.trim();
      if (line.includes('\n') || !/^[\w-]+:\s*\S/.test(line)) throw new Error('a header block holds one "Name: value" line');
      return { status: 'passed', note: await runHttp({ ...b, body: `GET ${a.path}\n${line}` }, TARGET) };
    }
    case 'check': {
      // A table or list whose facts a hook checks against the target.
      if (!['table', 'list'].includes(b.lang)) throw new Error('a check comment must be on the line right above a Markdown table or a - or * list');
      const check = HOOKS[a.hook]?.check;
      if (!check) throw new Error(`check needs hook= naming a hook with check() in scripts/doctest-hooks.mjs`);
      return await check(b, ctx());
    }
    default:
      throw new Error(`unknown doctest kind "${a.kind}"`);
  }
}

// ---------- main ----------
/** Every page under docs/developers and docs/partners with a code block must be in PAGES. */
function unlistedPages() {
  const out = [];
  for (const dir of ['docs/developers', 'docs/partners']) {
    for (const f of walk(join(ROOT, dir))) {
      const r = rel(f);
      if (r.endsWith('.md') && !PAGES.includes(r) && blocksOf(r).length) out.push(r);
    }
  }
  return out;
}

async function main() {
  const pages = only.length ? only : PAGES;
  if (!only.length) for (const r of unlistedPages()) { results.push({ where: r, lang: '-', kind: '-', status: 'failed', note: 'has code blocks but is not in PAGES in scripts/doctest.mjs' }); console.log(`failed       ${r} has code blocks but is not in PAGES in scripts/doctest.mjs`); }
  if (TARGET === 'mock') for (const [k, v] of Object.entries(MOCK_VARS)) vars.set(k, v);
  if (!LIST && TARGET === 'mock' && !existsSync(join(ROOT, 'examples', 'node_modules'))) {
    const r = await sh('npm ci --no-audit --no-fund', { cwd: join(ROOT, 'examples'), timeout: 300 });
    if (r.exit !== 0) { console.error(`npm ci in examples failed: ${r.stderr.slice(-400)}`); process.exit(2); }
  }
  if (TARGET === 'stack') {
    if (!BASES.stack.api) { console.error('--target stack needs DOCTEST_API_URL'); process.exit(2); }
    for (const actor of ['dev', 'wearer', 'partner', 'admin']) if (actor !== 'admin' || stackEnv('ADMIN_EMAIL')) await signIn(actor);
    vars.set('user-id', tokens.wearer.userId);
    if (stackEnv('BRAND_ID')) vars.set('brand-id', stackEnv('BRAND_ID'));
  }
  for (const path of pages) {
    const blocks = blocksOf(path);
    blocks.forEach((b, i) => { if (b.attrs?.body === 'next') { b.next = blocks[i + 1]; if (blocks[i + 1]) blocks[i + 1].usedBy = b; } });
    const ordered = [...blocks.filter((b) => !b.attrs?.defer), ...blocks.filter((b) => b.attrs?.defer)];
    for (const b of ordered) {
      if (stopping) return new Promise(() => {}); // the signal handler finishes the run
      const where = `${b.path}:${b.line}`;
      if (!b.attrs) { results.push({ where, lang: b.lang, kind: '-', status: 'failed', note: 'no doctest annotation: add a <!-- doctest: ... --> comment on the line above the block' }); console.log(`failed       ${where} [${b.lang || 'text'}] no doctest annotation: add a <!-- doctest: ... --> comment on the line above the block`); continue; }
      if (LIST) { results.push({ where, lang: b.lang, kind: b.attrs.kind, status: 'listed', note: b.attrs.reason ?? b.attrs.target ?? '' }); continue; }
      // key@stack=value overrides key on that target.
      for (const [k, v] of Object.entries(b.attrs)) { const [base, t] = k.split('@'); if (t === TARGET) b.attrs[base] = v; }
      let r;
      inFlight = runBlock(b);
      try { r = await inFlight; } catch (e) { r = { status: 'failed', note: e.message }; }
      b.result = r;
      results.push({ where, lang: b.lang, kind: b.attrs.kind, ...r });
      if (VERBOSE || r.status === 'failed') console.log(`${r.status.padEnd(12)} ${where} [${b.attrs.kind}] ${r.note ?? ''}`);
    }
    if (!args.includes('--keep-services')) await stopServices();
  }
  if (stopping) return new Promise(() => {}); // a signal came during the last block: its handler finishes the run
  await runCleanups();
  if (stopping) return new Promise(() => {}); // a signal came during the drain above: same
  await stopServices();
  rmSync(join(ROOT, '.doctest-tmp'), { recursive: true, force: true });
  rmSync(join(ROOT, 'examples', '.doctest-tmp'), { recursive: true, force: true });
  const count = (s) => results.filter((r) => r.status === s).length;
  const failed = count('failed');
  console.log(`\ndoctest --target ${TARGET}: ${results.length} snippets, ${count('passed')} passed, ${failed} failed, ${count('skipped')} skipped with a reason, ${count('other-target')} for another target${count('slow') ? `, ${count('slow')} need --slow` : ''}${LIST ? `, ${count('listed')} listed` : ''}`);
  if (LIST) for (const r of results) console.log(`${r.kind.padEnd(7)} ${r.where} ${r.note}`);
  if (JSON_OUT) writeFileSync(JSON_OUT, JSON.stringify({ target: TARGET, results }, null, 2));
  process.exit(failed ? 1 : 0);
}

if (fileURLToPath(import.meta.url) === process.argv[1]) main().catch(async (e) => { console.error(e); await capped(runCleanups()); await stopServices(); process.exit(2); });
