#!/usr/bin/env node
// Checks docs/reference/guides.json against the pages in this repository. Zero dependencies, Node 20+.
//
//   node scripts/check-guides.mjs                 check the file and the pages it names
//   node scripts/check-guides.mjs --routes FILE   also check every portal route against FILE
//
// FILE is a JSON array, or one route per line, of the product's own route patterns (for example
// "/recordings/:id"). The portal repository writes that list from its router and runs this check on
// each change, so a guide cannot point at a screen that no longer exists.
//
// Exits 1 when anything in the "error" list is found. Warnings do not fail the run.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/[\\/]$/, '');
const FILE = join(ROOT, 'docs/reference/guides.json');
const GROUPS = ['wear', 'run', 'build'];
const errors = [];
const warnings = [];
const err = (m) => errors.push(m);
const warn = (m) => warnings.push(m);

const args = process.argv.slice(2);
const routesFlag = args.indexOf('--routes');
const routesFile = routesFlag >= 0 ? args[routesFlag + 1] : null;
if (routesFlag >= 0 && !routesFile) {
  console.error('--routes needs a file');
  process.exit(2);
}

let data;
try {
  data = JSON.parse(readFileSync(FILE, 'utf8'));
} catch (e) {
  console.error(`cannot read docs/reference/guides.json: ${e.message}`);
  process.exit(2);
}

const nonEmpty = (v) => typeof v === 'string' && v.trim() !== '';
const pageExists = (p) => nonEmpty(p) && !p.startsWith('/') && !p.includes('..') && existsSync(join(ROOT, p)) && statSync(join(ROOT, p)).isFile();

// ---- top level ----
if (data.schema !== 'brilliantwear-guides/1') err(`schema is "${data.schema}", expected "brilliantwear-guides/1"`);
if (!/^\d{4}-\d{2}-\d{2}$/.test(data.generated ?? '')) err('generated must be a YYYY-MM-DD date');
if (!nonEmpty(data.about)) err('about is missing');
for (const k of ['repo', 'blob_base', 'raw_base']) if (!nonEmpty(data.kb?.[k])) err(`kb.${k} is missing`);
for (const k of ['blob_base', 'raw_base']) if (nonEmpty(data.kb?.[k]) && !data.kb[k].endsWith('/')) err(`kb.${k} must end with a slash`);
for (const g of GROUPS) if (!nonEmpty(data.groups?.[g])) err(`groups.${g} needs a one-line description`);
for (const k of Object.keys(data.groups ?? {})) if (!GROUPS.includes(k)) err(`groups.${k} is not one of ${GROUPS.join(', ')}`);

// Keys that belong only in the working copy must not reach this public file.
for (const k of ['personas', 'blocked_by', 'internal_note', 'article_status']) {
  const hit = JSON.stringify(data).includes(`"${k}"`);
  if (hit) err(`"${k}" is a working-copy key and must not be in the public file`);
}

// ---- features ----
const features = Array.isArray(data.features) ? data.features : [];
if (!features.length) err('features is empty');
const ids = new Set();
const referenced = new Set();
const portalRoutes = []; // { where, route }

for (const [i, f] of features.entries()) {
  const at = `features[${i}]${f?.id ? ` (${f.id})` : ''}`;
  if (!/^[a-z0-9]+(\.[a-z0-9-]+)+$/.test(f?.id ?? '')) err(`${at}: id must be dotted lower-case words, like "portal.devices.setup"`);
  if (ids.has(f.id)) err(`${at}: duplicate id`);
  ids.add(f.id);
  if (!nonEmpty(f.name)) err(`${at}: name is missing`);
  if (!/^[a-z]+(:[a-z0-9-]+)?$/.test(f.surface ?? '')) err(`${at}: surface "${f.surface}" is not a lower-case word, optionally "app:name"`);
  if (!pageExists(f.article)) err(`${at}: article "${f.article}" does not exist`);
  else referenced.add(f.article);
  for (const p of f.also ?? []) {
    if (!pageExists(p)) err(`${at}: also "${p}" does not exist`);
    else referenced.add(p);
  }
  if (!Array.isArray(f.keywords) || !f.keywords.length || f.keywords.some((k) => !nonEmpty(k))) err(`${at}: keywords needs at least one word or phrase`);
  if (!Array.isArray(f.groups) || !f.groups.length || f.groups.some((g) => !GROUPS.includes(g))) err(`${at}: groups must list some of ${GROUPS.join(', ')}`);
  if (!Array.isArray(f.appears_in) || !f.appears_in.length) err(`${at}: appears_in needs at least one place`);
  for (const [j, a] of (f.appears_in ?? []).entries()) {
    const aat = `${at}.appears_in[${j}]`;
    for (const k of ['surface', 'route', 'element', 'kind']) if (!nonEmpty(a?.[k])) err(`${aat}: ${k} is missing`);
    if (a?.surface === 'portal') {
      if (!nonEmpty(a.route) || !a.route.startsWith('/')) err(`${aat}: a portal route starts with "/" (got "${a?.route}")`);
      else portalRoutes.push({ where: aat, route: a.route });
    }
  }
}

// ---- checklists (optional in the file, checked when present) ----
for (const [g, c] of Object.entries(data.checklists ?? {})) {
  const at = `checklists.${g}`;
  if (!GROUPS.includes(g)) err(`${at}: not one of ${GROUPS.join(', ')}`);
  if (!nonEmpty(c.title)) err(`${at}: title is missing`);
  if (c.for_group !== g) err(`${at}: for_group should be "${g}"`);
  if (!Array.isArray(c.steps) || !c.steps.length) err(`${at}: steps is empty`);
  for (const [i, s] of (c.steps ?? []).entries()) {
    const sat = `${at}.steps[${i}]`;
    if (s.n !== i + 1) err(`${sat}: n should be ${i + 1}`);
    if (!ids.has(s.feature)) err(`${sat}: feature "${s.feature}" is not in features`);
    if (!/^[a-z]+(-[a-z]+)*$/.test(s.signal ?? '')) err(`${sat}: signal must be lower-case words, like "developer-mode"`);
    if (!nonEmpty(s.label)) err(`${sat}: label is missing`);
    if (!nonEmpty(s.done_when)) err(`${sat}: done_when is missing`);
    if (!nonEmpty(s.to) || !s.to.startsWith('/')) err(`${sat}: to must be a portal route starting with "/"`);
    else portalRoutes.push({ where: sat, route: s.to });
  }
}

// ---- page_help (optional in the file, checked when present): the article a page's Help link opens ----
for (const [route, fid] of Object.entries(data.page_help ?? {})) {
  if (!route.startsWith('/')) err(`page_help "${route}": a portal route starts with "/"`);
  else portalRoutes.push({ where: `page_help ${route}`, route });
  if (!ids.has(fid)) err(`page_help "${route}": feature "${fid}" is not in features`);
}

// ---- routes (only with --routes) ----
function loadRoutes(file) {
  const text = readFileSync(file, 'utf8').trim();
  if (text.startsWith('[')) return JSON.parse(text);
  return text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
}
const pathOf = (r) => r.split(/[?#]/)[0].replace(/(.)\/$/, '$1');
const toRegExp = (pattern) => new RegExp(`^${pathOf(pattern).split('/').map((seg) => (seg.startsWith(':') ? '[^/]+' : seg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))).join('/')}$`);
if (routesFile) {
  let known;
  try {
    known = loadRoutes(routesFile).map(toRegExp);
  } catch (e) {
    console.error(`cannot read routes file: ${e.message}`);
    process.exit(2);
  }
  for (const { where, route } of portalRoutes) {
    const path = pathOf(route);
    if (!known.some((re) => re.test(path))) err(`${where}: route "${route}" is not a screen in the product`);
  }
}

// ---- pages that no feature points at (a warning: some pages are not tied to one screen) ----
function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (name.endsWith('.md')) out.push(relative(ROOT, p).split(sep).join('/'));
  }
  return out;
}
for (const sub of ['docs/guides', 'docs/troubleshooting', 'docs/privacy']) {
  if (!existsSync(join(ROOT, sub))) continue;
  for (const p of walk(join(ROOT, sub))) {
    if (/\/(es|zh-hant)\//.test(p) || p.endsWith('/index.md') || p.endsWith('/README.md')) continue;
    if (!referenced.has(p)) warn(`${p}: no feature in guides.json points at this page`);
  }
}

// ---- report ----
const feats = features.length;
const places = features.reduce((n, f) => n + (f.appears_in?.length ?? 0), 0);
console.log(`guides.json: ${feats} features, ${places} places in the product, ${referenced.size} pages${routesFile ? `, routes checked against ${routesFile}` : ''}`);
for (const w of warnings) console.log(`warning: ${w}`);
for (const e of errors) console.log(`error: ${e}`);
if (errors.length) {
  console.log(`${errors.length} error${errors.length === 1 ? '' : 's'}`);
  process.exit(1);
}
console.log('ok');
