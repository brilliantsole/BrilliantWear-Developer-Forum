#!/usr/bin/env node
// Checks every link in the knowledge base.
//
//   node scripts/check-links.mjs              all checks, external links included (cached for a day)
//   node scripts/check-links.mjs --offline    no network: files, anchors, this repository's own URLs and API routes (or set CHECK_LINKS_OFFLINE=1)
//   options: --no-cache, --json <file>
//
// What it checks:
//   1. Relative links and images in Markdown (also href, src and srcset of HTML in a page), and href/src in
//      examples/**/*.html: the file exists; a #anchor exists.
//   2. Links to this repository on GitHub (blob, tree, raw): the path exists in this checkout, so a link works once the
//      branch is merged. The anchor is checked as in 1.
//   3. API routes: every `METHOD /v1/...` a page names, in text or in an http snippet, and every
//      https://api.brilliantwear.com/v1/... link, is a route in docs/reference/openapi.json.
//   4. Other http(s) links: the address answers (HEAD, then GET) with a status below 400. A site that refuses robots
//      (401, 403, 429) is reported as unverified, not broken. Placeholder and example hosts are not fetched.
import { existsSync, mkdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { readdirSync } from 'node:fs';
import { ROOT, rel, parsePage, headings, slug, read } from './lib.mjs';

const args = process.argv.slice(2);
const OFFLINE = args.includes('--offline') || !!process.env.CHECK_LINKS_OFFLINE;
const NO_CACHE = args.includes('--no-cache');
const JSON_OUT = args.includes('--json') ? args[args.indexOf('--json') + 1] : null;
const REPO = 'brilliantsole/BrilliantWear-Developer-Forum';
const CACHE_FILE = join(ROOT, '.doctest-cache', 'links.json');
const CACHE_HOURS = 24;
// Never fetched: documentation hosts (RFC 2606), loopback, and the API itself (its routes are checked against the spec).
const NO_FETCH = /^(?:[\w-]+\.)*(example\.(com|org|net)|[\w-]+\.example|localhost|127\.0\.0\.1|0\.0\.0\.0|api\.brilliantwear\.com)$/i;

const errors = [];
const unverified = [];
const okExternal = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);

// ---------- pages and anchors ----------
const SKIP = new Set(['node_modules', '.git', '.doctest-cache', '.doctest-tmp', '_check']);
function walkAll(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walkAll(p, out);
    else if (/\.(md|html)$/.test(name)) out.push(p);
  }
  return out;
}
const files = walkAll(ROOT);
const anchorCache = new Map();
function anchorsOf(path) {
  if (anchorCache.has(path)) return anchorCache.get(path);
  const set = new Set();
  const abs = join(ROOT, path);
  if (path.endsWith('.md') && existsSync(abs)) {
    const seen = new Map();
    for (const h of headings(parsePage(read(abs)).body)) {
      const s = slug(h.text);
      const n = seen.get(s) || 0; seen.set(s, n + 1);
      set.add(n ? `${s}-${n}` : s);
    }
    for (const m of read(abs).matchAll(/<a\s+(?:name|id)="([^"]+)"/g)) set.add(m[1]);
  } else if (path.endsWith('.html') && existsSync(abs)) {
    for (const m of read(abs).matchAll(/\sid="([^"]+)"/g)) set.add(m[1]);
  }
  anchorCache.set(path, set);
  return set;
}

/** fromFile: the linking file, or null for a path from the repository root. */
function checkLocal(where, fromFile, target, anchor) {
  const base = fromFile === null ? ROOT : dirname(join(ROOT, fromFile));
  const abs = target ? resolve(base, decodeURI(target)) : join(ROOT, fromFile);
  if (!abs.startsWith(ROOT)) return err(where, `link leaves the repository: ${target}`);
  if (!existsSync(abs)) return err(where, `no such file: ${target}`);
  const r = rel(abs);
  if (anchor && /\.(md|html)$/.test(r) && !statSync(abs).isDirectory() && !anchorsOf(r).has(anchor)) err(where, `no heading #${anchor} in ${r}`);
}

// ---------- API routes ----------
const spec = JSON.parse(read(join(ROOT, 'docs/reference/openapi.json')));
const routes = [];
for (const [p, ops] of Object.entries(spec.paths)) {
  const rx = new RegExp('^' + p.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\\?\{[^}]+\\?\}|\{[^}]+\}/g, '[^/]+') + '/?$');
  for (const method of Object.keys(ops)) routes.push({ method: method.toUpperCase(), rx, path: p });
}
// Routes the pages document that the generated OpenAPI file leaves out, each with the reason. Keep this list short.
const NOT_IN_SPEC = [
  [/^\/v1\/fleet\//, 'Fleet Console routes exist only where Fleet Console is switched on, and the generated file is built with it off'],
  [/^\/v1\/assistant\/consent\/mcp$/, 'the generated file leaves out the assistant routes'],
];
const known = new Map(); // reason -> count
function checkRoute(where, method, rawPath) {
  const path = rawPath.split(/[?#]/)[0].replace(/<[^>]+>/g, 'x').replace(/\/$/, '');
  const hits = routes.filter((r) => r.rx.test(path));
  const gap = !hits.length && NOT_IN_SPEC.find(([rx]) => rx.test(path));
  if (gap) return known.set(gap[1], (known.get(gap[1]) ?? 0) + 1);
  if (!hits.length) return err(where, `${method ?? 'route'} ${rawPath} is not a route in docs/reference/openapi.json`);
  if (method && !hits.some((r) => r.method === method)) err(where, `${method} ${rawPath}: the spec has ${[...new Set(hits.map((h) => h.method))].join(', ')} for this path`);
}

// ---------- external ----------
const external = new Map(); // url -> [where]
let cache = {};
if (!NO_CACHE && existsSync(CACHE_FILE)) { try { cache = JSON.parse(readFileSync(CACHE_FILE, 'utf8')); } catch {} }

async function probe(url) {
  const hit = cache[url];
  if (hit && Date.now() - hit.at < CACHE_HOURS * 3600_000) return hit;
  const attempt = async (method) => {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 15_000);
    try {
      const res = await fetch(url, { method, redirect: 'follow', signal: ctl.signal, headers: { 'user-agent': 'kb-link-check/1 (+https://github.com/' + REPO + ')', accept: '*/*' } });
      res.body?.cancel?.().catch(() => {});
      return { status: res.status, final: res.url };
    } catch (e) {
      return { status: 0, error: e.cause?.code ?? e.name };
    } finally { clearTimeout(t); }
  };
  let r = await attempt('HEAD');
  if (r.status === 0 || r.status === 405 || r.status === 404 || r.status === 403 || r.status === 501) r = await attempt('GET');
  const out = { ...r, at: Date.now() };
  if (r.status && r.status < 400) cache[url] = out; // only good answers are cached, so a broken link is rechecked next run
  return out;
}

async function pool(items, n, fn) {
  const queue = [...items];
  await Promise.all(Array.from({ length: n }, async () => { while (queue.length) await fn(queue.shift()); }));
}

// ---------- collect ----------
const SELF = new RegExp(`^https://(?:github\\.com/${REPO}/(?:blob|tree|raw)/main|raw\\.githubusercontent\\.com/${REPO}/main)/([^#?]*)(?:#(.*))?$`, 'i');

function handleUrl(where, fromFile, url) {
  url = url.replace(/[.,;:]+$/, '');
  if (/^mailto:/.test(url)) return;
  if (url.startsWith('#')) return checkLocal(where, fromFile, '', url.slice(1));
  const self = SELF.exec(url);
  if (self) return checkLocal(where, null, self[1] || '.', self[2]);
  if (/^https?:\/\//.test(url)) {
    let u;
    try { u = new URL(url); } catch { return err(where, `not a valid URL: ${url}`); }
    if (/<|%3C/i.test(url)) return; // a template with a placeholder
    if (u.hostname === 'api.brilliantwear.com') {
      if (u.pathname.startsWith('/v1/')) checkRoute(where, null, u.pathname);
      return;
    }
    if (NO_FETCH.test(u.hostname)) return;
    if (!external.has(url)) external.set(url, []);
    external.get(url).push(where);
    return;
  }
  if (/^[a-z]+:/i.test(url)) return; // wss:, data:, and other schemes
  const [target, anchor] = url.split('#');
  checkLocal(where, fromFile, target, anchor);
}

for (const f of files) {
  const path = rel(f);
  const text = read(f);
  const lines = text.split('\n');
  let fence = null;
  let fenceLen = 0;
  lines.forEach((line, i) => {
    const where = `${path}:${i + 1}`;
    const fm = /^\s*(`{3,})(\w*)/.exec(line);
    if (fm && !fence) { fence = fm[2] || 'text'; fenceLen = fm[1].length; return; }
    if (fm && fence && fm[1].length >= fenceLen && !fm[2]) { fence = null; return; }
    if (path.endsWith('.html')) {
      for (const m of line.matchAll(/\s(?:href|src)="([^"]+)"/g)) handleUrl(where, path, m[1]);
      return;
    }
    if (fence) {
      // A request line in an http snippet names a route.
      const r = fence === 'http' ? /^\s*(GET|POST|PUT|PATCH|DELETE)\s+(?:https:\/\/api\.brilliantwear\.com)?(\/v1\/\S*)/.exec(line) : null;
      if (r) checkRoute(where, r[1], r[2]);
      return;
    }
    if (/<!--\s*check:skip\s*-->/.test(line)) return;
    for (const m of line.matchAll(/`(GET|POST|PUT|PATCH|DELETE) (\/v1\/[^`\s]*)`/g)) checkRoute(where, m[1], m[2]);
    const noCode = line.replace(/`[^`]*`/g, '');
    // HTML inside Markdown: <img src>, <source srcset>, <a href>.
    for (const m of noCode.matchAll(/\s(?:href|src)="([^"]+)"/g)) handleUrl(where, path, m[1]);
    for (const m of noCode.matchAll(/\ssrcset="([^"]+)"/g)) for (const part of m[1].split(',')) handleUrl(where, path, part.trim().split(/\s+/)[0]);
    for (const m of noCode.matchAll(/!?\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\)/g)) handleUrl(where, path, m[1]);
    for (const m of noCode.matchAll(/^\s*\[[^\]]+\]:\s*(\S+)/g)) handleUrl(where, path, m[1]);
    for (const m of noCode.matchAll(/<(https?:\/\/[^>\s]+)>/g)) handleUrl(where, path, m[1]);
    for (const m of noCode.matchAll(/(?<![("<\w])(https?:\/\/[^\s)<>"'`\]]+)/g)) handleUrl(where, path, m[1]);
  });
}
// llms.txt and the index point readers at raw files of this repository.
for (const f of ['llms.txt']) {
  read(join(ROOT, f)).split('\n').forEach((line, i) => {
    for (const m of line.matchAll(/\((https?:\/\/[^)\s]+)\)/g)) handleUrl(`${f}:${i + 1}`, f, m[1]);
  });
}

// ---------- run ----------
if (!OFFLINE) {
  await pool([...external.keys()], 4, async (url) => {
    const r = await probe(url);
    const where = external.get(url);
    if (r.status && r.status < 400) okExternal.push(url);
    else if ([401, 403, 429].includes(r.status)) unverified.push(`${url} answered ${r.status} (refuses automated checks; check by hand) at ${where[0]}`);
    else for (const w of where) err(w, `${url} ${r.status ? `answered ${r.status}` : `failed: ${r.error}`}`);
  });
  mkdirSync(dirname(CACHE_FILE), { recursive: true });
  writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 1));
}

for (const [reason, n] of known) console.log(`not in spec ${n} route mention(s): ${reason}`);
for (const u of unverified) console.log('unverified  ' + u);
for (const e of errors) console.log('broken      ' + e);
console.log(`\ncheck-links: ${files.length} files, ${errors.length} broken, ${unverified.length} unverified, ${OFFLINE ? 'external links not fetched (--offline)' : `${okExternal.length} of ${external.size} external links answered`}`);
if (JSON_OUT) writeFileSync(JSON_OUT, JSON.stringify({ errors, unverified, external: [...external.keys()] }, null, 2));
process.exit(errors.length ? 1 : 0);
