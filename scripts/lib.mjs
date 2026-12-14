// Shared helpers for the docs scripts. Zero dependencies, Node 20+.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/[\\/]$/, ''); // a path with spaces works
export const REPO_RAW = 'https://raw.githubusercontent.com/brilliantsole/BrilliantWear-Developer-Forum/main';
export const REPO_BLOB = 'https://github.com/brilliantsole/BrilliantWear-Developer-Forum/blob/main';

const SKIP_DIRS = new Set(['.git', 'node_modules', '.github']);

export function walk(dir = ROOT, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, out);
    else if (name.endsWith('.md')) out.push(p);
  }
  return out;
}

export const rel = (p) => relative(ROOT, p).split(sep).join('/');

// Split a Markdown file into { data, body, bodyStartLine }.
export function parsePage(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
  if (!m) return { data: null, body: text, bodyStartLine: 1 };
  const data = {};
  let key = null;
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const item = /^\s+-\s+(.*)$/.exec(line);
    if (item && key) {
      if (!Array.isArray(data[key])) data[key] = [];
      data[key].push(unquote(item[1].trim()));
      continue;
    }
    const kv = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(line);
    if (!kv) continue;
    key = kv[1];
    const v = kv[2].trim();
    if (v === '') data[key] = [];
    else if (v.startsWith('[') && v.endsWith(']')) {
      data[key] = v.slice(1, -1).split(',').map((s) => unquote(s.trim())).filter(Boolean);
    } else data[key] = unquote(v);
  }
  const consumed = m[0];
  return { data, body: text.slice(consumed.length), bodyStartLine: consumed.split('\n').length };
}

function unquote(s) {
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) return s.slice(1, -1);
  return s;
}

// GitHub heading anchor: lower-case, strip punctuation, spaces to hyphens.
export function slug(heading) {
  return heading
    .trim()
    .toLowerCase()
    .replace(/`/g, '')
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');
}

export function headings(body) {
  const out = [];
  let fence = false;
  for (const line of body.split('\n')) {
    if (/^\s*```/.test(line)) { fence = !fence; continue; }
    if (fence) continue;
    const m = /^(#{1,6})\s+(.*?)\s*#*\s*$/.exec(line);
    if (m) out.push({ level: m[1].length, text: m[2] });
  }
  return out;
}

export const read = (p) => readFileSync(p, 'utf8');

// First paragraph after the H1, flattened to one line.
export function summary(body, skip = 0) {
  const lines = body.split('\n');
  let i = lines.findIndex((l) => /^#\s+/.test(l));
  if (i < 0) return '';
  i += 1;
  // A translated page may open with a one-line note before its answer: skip that many paragraphs.
  for (let k = 0; k < skip; k++) {
    while (i < lines.length && !lines[i].trim()) i++;
    while (i < lines.length && lines[i].trim()) i++;
  }
  const para = [];
  let fence = false;
  for (; i < lines.length; i++) {
    const l = lines[i];
    if (/^\s*```/.test(l)) fence = !fence;
    if (fence) continue;
    if (!l.trim()) { if (para.length) break; else continue; }
    if (/^(#|\||>|-|\*|\d+\.)\s?/.test(l.trim()) && !para.length) continue;
    para.push(l.trim());
  }
  return para.join(' ').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[`*_]/g, '');
}
