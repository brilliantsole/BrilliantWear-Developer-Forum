#!/usr/bin/env node
// Checks every Markdown page against docs/style-guide.md.
// Usage: node scripts/check-docs.mjs [--strict]   (--strict turns warnings into failures)
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { ROOT, walk, rel, parsePage, headings, slug, read } from './lib.mjs';

const strict = process.argv.includes('--strict');
const AUDIENCES = new Set(['wear', 'run', 'build', 'ai']);
const PRODUCTS = new Set(['platform', 'insoles', 'sense', 'hub', 'portal', 'fleet', 'api', 'relay', 'webhooks', 'sdk', 'partner-sdk', 'apps']);
const REQUIRED = ['title', 'audience', 'product', 'last_verified', 'related'];

const errors = [];
const warns = [];
const err = (f, line, msg) => errors.push(`${f}:${line}: ${msg}`);
const warn = (f, line, msg) => warns.push(`${f}:${line}: ${msg}`);

// Line-level rules. [regex, message, severity]
const LINE_RULES = [
  [/\b(revolutionary|seamless(ly)?|cutting[- ]edge|game[- ]changing|unlock(s|ed|ing)?|leverag(e|es|ed|ing)|robust|world[- ]class)\b/i, 'hype word (see style guide, Voice)', 'e'],
  [/\b(simply|just|easily|obviously)\b/i, 'filler word (see style guide, Voice)', 'w'],
  [/\b(coming soon|upcoming|planned for|will soon|in the roadmap|on the roadmap)\b/i, 'unreleased or future-tense claim', 'e'],
  [/\p{Extended_Pictographic}/u, 'emoji', 'e'],
  [/(?<!up to )(?<!up to\s)\b200 ?Hz\b/i, 'write "up to 200 Hz", never a flat 200 Hz', 'e'],
  [/bw_live_[0-9a-f]{16,}/i, 'looks like a real API key', 'e'],
  [/\beyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{5,}/, 'looks like a real JWT', 'e'],
  [/AKIA[0-9A-Z]{16}/, 'looks like an AWS access key', 'e'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'private key', 'e'],
  [/\barn:aws[a-z-]*:/i, 'AWS ARN (internal detail)', 'e'],
  [/\b[a-z0-9-]+\.(internal|local|lan)\b/i, 'internal hostname', 'e'],
  [/\b(amazonaws\.com|elb\.amazonaws|cloudfront\.net|rds\.)\b/i, 'infrastructure hostname', 'e'],
  [/\b(192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d+\.\d+)\b/, 'private IP address', 'e'],
  [/\b\d{12}\b/, '12-digit number (could be an account ID)', 'w'],
  [/\b(firmware|bootloader)\b/i, 'firmware mention: check it describes only what the SDK or API exposes', 'w'],
];

// Local, git-ignored list of terms that must never appear (for example unreleased names).
const privateTerms = existsSync(join(ROOT, '.private-terms'))
  ? readFileSync(join(ROOT, '.private-terms'), 'utf8').split('\n').map((s) => s.trim()).filter((s) => s && !s.startsWith('#'))
  : [];
if (!privateTerms.length) warns.push('(info) no .private-terms file: unreleased-name check skipped');

const files = walk();
const pages = new Map(); // path -> { data, body }
for (const f of files) {
  const { data, body } = parsePage(read(f));
  pages.set(rel(f), { data, body, file: f });
}
const anchorCache = new Map();
const anchorsOf = (path) => {
  if (!anchorCache.has(path)) {
    const p = pages.get(path);
    const set = new Set();
    const seen = new Map();
    if (p) for (const h of headings(p.body)) {
      let s = slug(h.text);
      const n = seen.get(s) || 0; seen.set(s, n + 1);
      set.add(n ? `${s}-${n}` : s);
    }
    anchorCache.set(path, set);
  }
  return anchorCache.get(path);
};

const today = new Date();
for (const [path, { data, body }] of pages) {
  const isDoc = path.startsWith('docs/') && path !== 'docs/index.md';
  const text = read(join(ROOT, path));
  const lines = text.split('\n');

  if (isDoc) {
    if (!data) { err(path, 1, 'missing front matter'); }
    else {
      for (const k of REQUIRED) if (!(k in data) || data[k] === '' || (Array.isArray(data[k]) && k !== 'related' && !data[k].length)) err(path, 1, `front matter: missing "${k}"`);
      const aud = [].concat(data.audience || []);
      for (const a of aud) if (!AUDIENCES.has(a)) err(path, 1, `front matter: audience "${a}" is not one of ${[...AUDIENCES].join(', ')}`);
      if (data.product && !PRODUCTS.has(data.product) && !/^app:[a-z0-9-]+$/.test(data.product)) err(path, 1, `front matter: product "${data.product}" is not in the style guide list (apps: use "app:<slug>" for a live app)`);
      const lv = /^(\d{4}-\d{2}-\d{2})((?: \S+@\S+)+)$/.exec(data.last_verified || '');
      if (!lv) err(path, 1, 'front matter: last_verified must be "YYYY-MM-DD" then one or more repo@sha or package@version');
      else {
        const age = (today - new Date(lv[1])) / 86400000;
        if (age > 90) warn(path, 1, `stale: last_verified is ${Math.floor(age)} days old`);
        if (age < -1) err(path, 1, 'last_verified is in the future');
      }
      const h = headings(body);
      const h1 = h.filter((x) => x.level === 1);
      if (h1.length !== 1) err(path, 1, `expected exactly one H1, found ${h1.length}`);
      else if (data.title && h1[0].text !== data.title) err(path, 1, `H1 "${h1[0].text}" must equal title "${data.title}"`);
      for (const r of [].concat(data.related || [])) if (!existsSync(join(ROOT, r))) err(path, 1, `related path does not exist: ${r}`);
      const first = body.split('\n').find((l) => l.trim() && !/^#/.test(l));
      if (first && /^This (page|document|guide)\b/i.test(first.trim())) warn(path, 1, 'first paragraph should be the answer, not "This page ..."');
    }
  }

  // Line rules, links
  let fence = false;
  lines.forEach((line, i) => {
    const n = i + 1;
    if (/^\s*```/.test(line)) { fence = !fence; }
    if (/<!--\s*check:skip\s*-->/.test(line)) return;
    for (const [re, msg, sev] of LINE_RULES) {
      if (re.test(line)) (sev === 'e' ? err : warn)(path, n, msg + `: ${line.trim().slice(0, 80)}`);
    }
    for (const t of privateTerms) if (line.toLowerCase().includes(t.toLowerCase())) err(path, n, 'matches a term in .private-terms');
    if (fence) return;
    const stripped = line.replace(/`[^`]*`/g, '');
    for (const m of stripped.matchAll(/\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
      const href = m[1];
      if (/^(https?:|mailto:|#)/.test(href)) {
        if (href.startsWith('#')) {
          const a = href.slice(1);
          if (a && !anchorsOf(path).has(a)) err(path, n, `broken anchor ${href}`);
        }
        continue;
      }
      const [target, anchor] = href.split('#');
      const abs = resolve(dirname(join(ROOT, path)), target);
      const r = rel(abs);
      if (!existsSync(abs)) { err(path, n, `broken link ${href}`); continue; }
      if (anchor && r.endsWith('.md') && !anchorsOf(r).has(anchor)) err(path, n, `broken anchor ${href}`);
    }
  });
}

for (const w of warns) console.log('warn  ' + w);
for (const e of errors) console.log('ERROR ' + e);
console.log(`\n${pages.size} pages, ${errors.length} errors, ${warns.length} warnings`);
process.exit(errors.length || (strict && warns.some((w) => !w.startsWith('(info)'))) ? 1 : 0);
