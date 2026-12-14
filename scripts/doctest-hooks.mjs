// Test code that scripts/doctest.mjs adds to a snippet, named by an annotation (append=, prelude=, hook=).
// Keep each one small: the snippet is what is under test, a hook only drives it and checks what it did.
import { execFileSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib.mjs';

const CACHE = join(ROOT, '.doctest-cache');
const TS = 'typescript@5.6.3';

/** Unpacks a published package's tarball (no install, no dependencies) and returns its folder. */
function unpack(spec) {
  const dir = join(CACHE, spec.replace(/[^\w.-]/g, '_'));
  if (existsSync(join(dir, 'package'))) return join(dir, 'package');
  mkdirSync(dir, { recursive: true });
  const tgz = execFileSync('npm', ['pack', spec, '--silent', '--pack-destination', dir], { cwd: dir, encoding: 'utf8' }).trim().split('\n').pop();
  execFileSync('tar', ['-xzf', join(dir, tgz), '-C', dir]);
  return join(dir, 'package');
}

/** TypeScript check of a snippet against the published device SDK's own type definitions. */
function typecheckDeviceSdk(body) {
  const pkg = unpack('brilliantwear@0.0.10');
  const dts = readdirSync(join(pkg, 'build')).includes('brilliantwear.module.d.ts') ? join(pkg, 'build', 'brilliantwear.module.d.ts') : null;
  if (!dts) throw new Error('brilliantwear@0.0.10 ships no build/brilliantwear.module.d.ts');
  const dir = join(CACHE, 'tc');
  mkdirSync(dir, { recursive: true });
  // The page imports the module from a CDN URL; the check imports the same build by name. `device` is a connected device.
  const code = body.replace(/^import \* as BW from "https:\/\/unpkg\.com\/brilliantwear@[^"]+";\s*$/m, '');
  writeFileSync(join(dir, 'snippet.ts'), `import * as BW from "brilliantwear";\ndeclare let device: BW.Device;\nexport async function snippet() {\n${code}\n}\n`);
  writeFileSync(join(dir, 'tsconfig.json'), JSON.stringify({
    compilerOptions: {
      target: 'ES2022', module: 'ESNext', moduleResolution: 'Bundler', lib: ['ES2022', 'DOM'], strict: false, noEmit: true,
      skipLibCheck: true, types: [], baseUrl: '.', paths: { brilliantwear: [dts] },
    },
    files: ['snippet.ts'],
  }));
  try {
    execFileSync('npx', ['-y', '-p', TS, 'tsc', '-p', dir], { encoding: 'utf8', stdio: 'pipe' });
  } catch (e) {
    throw new Error(`TypeScript against brilliantwear@0.0.10 types:\n${(e.stdout || e.message).trim()}`);
  }
  return { status: 'passed', note: 'types check against brilliantwear@0.0.10' };
}

// "10 minutes", "60 seconds", "1 hour", "minute" -> seconds.
function windowSeconds(text) {
  const m = /(?:(\d+)\s*)?(second|minute|hour)/i.exec(text);
  return m ? Number(m[1] ?? 1) * { second: 1, minute: 60, hour: 3600 }[m[2].toLowerCase()] : 0;
}
// The rate-limit headers of an answer, as numbers.
const rateHeaders = (r) => ({ limit: Number(r.headers.get('x-ratelimit-limit')), remaining: Number(r.headers.get('x-ratelimit-remaining')), reset: Number(r.headers.get('x-ratelimit-reset')) });

// A refused value should answer 400. The pages promise the range, not the status, so a 5xx is recorded as an API gap
// (the check still passes and says so); a 2xx or another 4xx fails.
function refused(what, r, wrong, gaps) {
  if (r.status === 400) return;
  if (r.status >= 500) gaps.push(`${what} answers ${r.status}, not 400`);
  else wrong.push(`${what}: expected a refusal (400), the API answered ${r.status} ${r.text.slice(0, 90)}`);
}
// Cleanup for a webhook a check made (DELETE deactivates it and answers 204).
const dropWebhook = (c, id) => async () => { const d = await c.api('dev', 'DELETE', `/v1/webhooks/${id}`); if (d.status !== 204) throw new Error(`deactivating webhook ${id} answered ${d.status}`); };
// An app a check made: deleted (switched off) when the run ends, also after a failure or Ctrl+C.
function throwaway(c, id) {
  c.cleanups.push(async () => {
    const r = await c.api('dev', 'DELETE', `/v1/app-registrations/${id}`);
    if (r.status !== 204) throw new Error(`deleting test app ${id} answered ${r.status}`);
  });
}

export const HOOKS = {
  'device-sdk': { typecheck: typecheckDeviceSdk },

  // webhooks.md: the verify() snippet must accept a correct signature and refuse a changed body, a wrong secret, no header.
  'webhook-verify': {
    code: `
const body = Buffer.from(JSON.stringify({ id: 'd1', event: 'RECORDING_UPDATED', payload: {} }));
const sig = 'sha256=' + createHmac('sha256', 's3cret').update(body).digest('hex');
const checks = [
  [verify(body, sig, 's3cret'), true, 'valid signature'],
  [verify(Buffer.from(body.toString().replace('d1', 'd2')), sig, 's3cret'), false, 'changed body'],
  [verify(body, sig, 'wrong'), false, 'wrong secret'],
  [verify(body, undefined, 's3cret'), false, 'missing header'],
];
for (const [got, want, what] of checks) if (got !== want) { console.error('FAIL', what, got); process.exit(1); }
console.log('verify(): 4 of 4 cases right');`,
  },

  // rate-limits.md: drive fetchWithBackoff() against the mock started with a 3-call, 3-second limit, and print each wait.
  'backoff-demo': {
    code: `
const url = 'http://127.0.0.1:8787/v1/devices';
const init = { headers: { Authorization: 'Bearer mock-token' } };
for (let i = 0; i < 3; i++) await fetch(url, init);   // spend the limit
const realSetTimeout = globalThis.setTimeout;
let attempt = 0;
globalThis.setTimeout = (fn, ms, ...rest) => {   // the snippet's own wait, printed as it starts
  if (new Error().stack.includes('fetchWithBackoff')) console.log(\`HTTP 429, waiting \${Math.round(ms)} ms (attempt \${++attempt} of 5)\`);
  return realSetTimeout(fn, ms, ...rest);
};
const res = await fetchWithBackoff(url, init);
console.log('final answer: HTTP ' + res.status);
if (res.status !== 200) process.exit(1);`,
  },

  // connect-through-the-relay.md: the snippet's free variables point at the mock relay and the session the page's hub
  // simulator joined (SID); the test counts the frames the snippet prints.
  'relay-viewer': {
    prelude: `
const api = 'http://127.0.0.1:8788', wsBase = 'ws://127.0.0.1:8788', token = 'mock-token', sessionId = process.env.SID;
let doctestFrames = 0;
const doctestLog = console.log;
console.log = (...a) => { if (/^(left|right)$/.test(a[0])) doctestFrames++; doctestLog(...a); };`,
    code: `
await new Promise((r) => setTimeout(r, 2000));
if (doctestFrames === 0) { console.error('the snippet received no frames'); process.exit(1); }
doctestLog(\`the snippet received \${doctestFrames} frames\`);
process.exit(0);`,
  },

  // install-the-sdks.md: after the two lines, the relay client finds a WebSocket on any Node from 18.
  'ws-global': {
    code: `
if (typeof globalThis.WebSocket !== 'function') { console.error('no global WebSocket'); process.exit(1); }
const { BrilliantWear } = await import('@brilliantwear/sdk');
if (typeof BrilliantWear !== 'function') process.exit(1);
console.log('WebSocket available:', globalThis.WebSocket.name);`,
  },

  // continue-with-brilliantwear.md: the authorize step is a browser page in real life. The test sends the documented
  // parameters, checks the redirect to the consent screen, then approves as the wearer the way the consent screen does.
  'oauth-authorize': {
    async before(req, c) {
      const verifier = randomBytes(32).toString('base64url');
      const params = {
        client_id: c.vars.get('app-id'), redirect_uri: 'http://127.0.0.1:8765/callback', response_type: 'code',
        scope: 'RECORDINGS_READ PROFILE_READ', state: randomBytes(16).toString('base64url'),
        code_challenge: createHash('sha256').update(verifier).digest('base64url'), code_challenge_method: 'S256',
      };
      c.vars.set('code-verifier', verifier);
      c.vars.set('oauth-params', JSON.stringify(params));
      return { ...req, target: `${req.target}?${new URLSearchParams(params)}` };
    },
    async after(rec, c) {
      const loc = rec.headers.location ?? '';
      if (!/\/oauth\/consent/.test(loc)) throw new Error(`authorize did not redirect to the consent screen: ${rec.status} ${loc}`);
      const params = JSON.parse(c.vars.get('oauth-params'));
      const { response_type: _rt, ...body } = params;
      const res = await fetch(`${c.BASES.stack.api}/v1/oauth/authorize`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${c.tokens.wearer.access}` }, body: JSON.stringify(body),
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || !out.redirectUrl) throw new Error(`approving as the wearer answered ${res.status} ${JSON.stringify(out)}`);
      const back = new URL(out.redirectUrl);
      if (back.searchParams.get('state') !== params.state) throw new Error(`state came back as ${back.searchParams.get('state')}`);
      c.vars.set('code', back.searchParams.get('code'));
      c.outputs.set('authorize-redirect', { stdout: out.redirectUrl, stderr: '' });
    },
  },

  // Sign-in snippets: the page's sample address and password become a seeded test account's.
  'login-dev': { body: (body) => loginBody(body, 'DEV') },
  'login-partner': { body: (body) => loginBody(body, 'PARTNER') },

  // partner-api-quickstart.md: two different slugs from the registry where the page writes <app-slug> twice.
  'two-slugs': { body: (body) => { let i = 0; const slugs = ['basic', 'pressure']; return body.replace(/"<app-slug>"/g, () => `"${slugs[i++] ?? 'basic'}"`); } },

  // branded-apps.md: a brand is a draft, and 404 to the public, until BrilliantWear sets it active. The test plays the
  // BrilliantWear admin once, before the first public read.
  'activate-brand': {
    async before(req, c) {
      if (!c.tokens.admin) throw new Error('needs DOCTEST_ADMIN_EMAIL/_PASSWORD: a platform admin sets the brand active');
      // The brand the request reads, so the hook can only change the brand the page is about.
      const id = /\/v1\/brands\/([^/?#]+)/.exec(c.fill(req.target, 'none'))?.[1];
      if (!id) throw new Error(`no brand id in ${req.target}`);
      const set = async (status) => {
        const res = await fetch(`${c.BASES.stack.api}/v1/brands/${id}`, {
          method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${c.tokens.admin.access}` },
          body: JSON.stringify({ status, reason: 'doc test' }),
        });
        if (!res.ok) throw new Error(`the admin could not set ${id} ${status}: ${res.status} ${(await res.text()).slice(0, 200)}`);
      };
      await set('active');
      c.cleanups.push(() => set('draft')); // leave the stack as found, so a second run starts from a draft
      return req;
    },
  },

  // scopes-and-consent.md, "Scopes your app can hold": an app registered with every scope in the table is accepted
  // and holds them all. A scope for BrilliantWear's own apps is refused with 403 naming it; the test uses CARE_READ,
  // which docs/privacy/what-apps-can-see.md names as Steady's. Runs as the developer, in the organization that
  // register-an-app.md created (org-id). Every app it makes is deleted when the run ends (c.cleanups, so Ctrl+C too);
  // DELETE switches an app off and revokes its tokens, so a stack keeps an inactive row per run.
  'scopes-table': {
    async check(b, c) {
      const listed = [...new Set(c.tableRows(b.body).flatMap((row) => [...row[0].matchAll(/`([A-Z][A-Z_]+)`/g)].map((m) => m[1])))];
      if (listed.length < 5) throw new Error(`read only ${listed.length} scopes from the table`);
      const orgId = c.vars.get('org-id');
      if (!orgId) throw new Error('needs org-id: register-an-app.md creates the organization first');
      const app = (scopes) => ({ orgId, name: 'doc test: scopes', scopes, redirectUris: ['https://acme.example/callback'] });
      const made = await c.api('dev', 'POST', '/v1/app-registrations', app(listed));
      if (made.status !== 201) throw new Error(`registering an app with the table's ${listed.length} scopes answered ${made.status}: ${made.text.slice(0, 200)}`);
      throwaway(c, made.json.id);
      const held = [...(made.json.scopes ?? [])].sort();
      if (held.join() !== [...listed].sort().join()) throw new Error(`the app holds ${held.join(', ')}; the table lists ${listed.join(', ')}`);
      const reserved = await c.api('dev', 'POST', '/v1/app-registrations', app(['CARE_READ']));
      if (reserved.status === 201) throwaway(c, reserved.json.id);
      if (reserved.status !== 403 || !reserved.text.includes('CARE_READ')) {
        throw new Error(`a reserved scope (CARE_READ) answered ${reserved.status}, expected 403 naming it: ${reserved.text.slice(0, 200)}`);
      }
      return { status: 'passed', note: `${listed.length} scopes accepted; a reserved one answers 403` };
    },
  },

  // rate-limits.md. The default limit and window, the headers every answer carries, and the routes with a tighter
  // limit are each read back from the headers of a real answer (the limit runs before validation, so a request the
  // API refuses with 400 still carries them).
  'rate-limit-default': {
    async check(b, c) {
      const rows = Object.fromEntries(c.tableRows(b.body).map(([k, v]) => [k.toLowerCase(), v]));
      const limit = Number((rows.limit ?? '').replace(/[^\d]/g, ''));
      const window = windowSeconds(rows.window ?? '');
      if (!limit || !window) throw new Error(`could not read the limit and window from the table: ${JSON.stringify(rows)}`);
      const r = await c.api('none', 'GET', '/v1/registry/apps');
      const got = rateHeaders(r);
      if (got.limit !== limit) throw new Error(`GET /v1/registry/apps carries x-ratelimit-limit ${got.limit}; the page says ${limit}`);
      // An upper bound: a counter that earlier requests started shows less than the whole window.
      if (!(got.reset > 0 && got.reset <= window)) throw new Error(`x-ratelimit-reset is ${got.reset} s; the window is ${window} s`);
      return { status: 'passed', note: `${limit} per ${window} s on an ordinary route` };
    },
  },
  'rate-limit-headers': {
    async check(b, c) {
      const names = c.tableRows(b.body).map(([name]) => (name.match(/`([\w-]+)`/) ?? [])[1]?.toLowerCase()).filter(Boolean);
      if (names.length < 4) throw new Error(`read only ${names.length} header names from the table`);
      const ok = await c.api('none', 'GET', '/v1/registry/apps');
      const missing = names.filter((n) => n !== 'retry-after' && !ok.headers.has(n));
      if (missing.length) throw new Error(`an answer lacks the documented header(s) ${missing.join(', ')}`);
      // The 400 case: the limit runs before validation, so the headers are on errors too.
      const bad = await c.api('none', 'POST', '/v1/auth/login', {});
      if (bad.status !== 400 || !bad.headers.has('x-ratelimit-limit')) throw new Error(`an error answer (${bad.status}) has no x-ratelimit-limit`);
      return { status: 'passed', note: `${names.length} headers; present on a 200 and on a 400` };
    },
  },
  'rate-limit-routes': {
    async check(b, c) {
      // An organization the developer runs: the one register-an-app.md makes, or else the personal one every account has.
      let orgId = c.vars.get('org-id');
      if (!orgId) {
        const list = await c.api('dev', 'GET', '/v1/organizations');
        const first = Array.isArray(list.json) ? list.json[0] : null;
        orgId = first?.id ?? first?.orgId;
        if (!orgId) throw new Error(`could not find an organization for the developer: ${list.status} ${list.text.slice(0, 120)}`);
      }
      const wrong = [];
      let routes = 0;
      for (const [cell, limitCell] of c.tableRows(b.body)) {
        const m = /(\d+) per (?:(\d+) )?(minute|hour)/.exec(limitCell);
        if (!m) throw new Error(`could not read a limit from "${limitCell.slice(0, 60)}"`);
        const limit = Number(m[1]);
        const window = windowSeconds(`${m[2] ?? 1} ${m[3]}`);
        for (const [, method, path] of cell.matchAll(/`(GET|POST|PUT|PATCH|DELETE) (\/[^`\s]+)`/g)) {
          const url = path.replace('<token>', 'doctest-token').replace('<org-id>', orgId ?? '<org-id>');
          if (url.includes('<')) throw new Error(`${path} needs a value this run does not have`);
          const r = await c.api('dev', method, url, method === 'GET' ? undefined : {});
          const got = rateHeaders(r);
          routes++;
          if (got.limit !== limit) wrong.push(`${method} ${path} carries ${got.limit}, the page says ${limit}`);
          else if (!(got.reset > 0 && got.reset <= window)) wrong.push(`${method} ${path}: reset ${got.reset} s is outside the ${window} s window`);
        }
      }
      if (routes < 8) throw new Error(`read only ${routes} routes from the table; it lists 8`);
      if (wrong.length) throw new Error(wrong.join('; '));
      return { status: 'passed', note: `${routes} routes carry the documented limit and window` };
    },
  },

  // webhooks.md, "Events": every event in the table is accepted when you create a webhook, and a name that is not an
  // event is refused. Runs on the app register-an-app.md made (app-id); each webhook is deactivated at the end.
  'webhook-events': {
    async check(b, c) {
      const events = c.tableRows(b.body).map(([name]) => (name.match(/`([A-Z_]+)`/) ?? [])[1]).filter(Boolean);
      if (events.length < 5) throw new Error(`read only ${events.length} events from the table`);
      const appId = c.vars.get('app-id');
      if (!appId) throw new Error('needs app-id: register-an-app.md registers the app first');
      const url = 'https://hooks.example.com/doctest';
      const wrong = [];
      for (const event of events) {
        const r = await c.api('dev', 'POST', '/v1/webhooks', { appId, url, events: [event] });
        if (r.status === 201) c.cleanups.push(dropWebhook(c, r.json.id));
        if (r.status !== 201) wrong.push(`${event} answered ${r.status}: ${r.text.slice(0, 100)}`);
        else if (!(r.json.events ?? []).includes(event)) wrong.push(`${event} was accepted but the webhook lists ${(r.json.events ?? []).join(', ')}`);
      }
      const unknown = await c.api('dev', 'POST', '/v1/webhooks', { appId, url, events: ['NOT_AN_EVENT'] });
      if (unknown.status !== 400) {
        wrong.push(`an unknown event name answered ${unknown.status}, expected 400`);
        if (unknown.status === 201) c.cleanups.push(dropWebhook(c, unknown.json.id));
      }
      if (wrong.length) throw new Error(wrong.join('; '));
      return { status: 'passed', note: `${events.length} events accepted; an unknown one refused` };
    },
  },

  // errors.md, "Codes": each status and `error` pair that a request can produce on a fresh stack is produced and read
  // back. The rest (a full quota, a locked account, a body too large, 429, the 5xx) need a state this run does not
  // build; the note says how many rows were not tried.
  'errors-table': {
    async check(b, c) {
      const rows = c.tableRows(b.body).map(([status, codes]) => ({ status: Number(status), codes: [...codes.matchAll(/`([\w]+)`/g)].map((m) => m[1]) }));
      if (rows.length < 17) throw new Error(`read only ${rows.length} rows from the table; it lists 17`);
      // A unique slug: the second request with it is the conflict.
      const slug = `doctest-conflict-${Date.now().toString(36)}`;
      const first = await c.api('dev', 'POST', '/v1/organizations', { name: 'Doc test conflict', slug });
      if (first.status !== 201) throw new Error(`creating the first organization answered ${first.status}: ${first.text.slice(0, 120)}`);
      const orgId = first.json?.id ?? first.json?.orgId;
      if (!orgId) throw new Error('the created organization has no id in the answer, so it cannot be removed');
      c.cleanups.push(async () => { const d = await c.api('dev', 'DELETE', `/v1/organizations/${orgId}`, undefined, { 'X-Org-Id': orgId }); if (d.status !== 204) throw new Error(`removing the doc-test organization answered ${d.status}: ${d.text.slice(0, 100)}`); });
      const tries = [
        [400, 'VALIDATION_ERROR', () => c.api('none', 'POST', '/v1/auth/login', {})],
        [401, 'UNAUTHORIZED', () => c.api('none', 'GET', '/v1/devices')],
        [403, 'FORBIDDEN', () => c.api('dev', 'GET', '/v1/devices', undefined, { 'X-Org-Id': 'doctest-not-my-org' })],
        [404, 'NOT_FOUND', () => c.api('dev', 'GET', '/v1/webhooks?appId=doctest-no-such-app')],
        [409, 'CONFLICT', () => c.api('dev', 'POST', '/v1/organizations', { name: 'Doc test conflict', slug })],
      ];
      const wrong = [];
      for (const [status, code, send] of tries) {
        const row = rows.find((r) => r.status === status && r.codes.includes(code));
        if (!row) { wrong.push(`the table has no ${status} ${code} row`); continue; }
        const r = await send();
        if (r.status !== status || r.json?.error !== code) wrong.push(`expected ${status} ${code}, the API answered ${r.status} ${r.json?.error ?? r.text.slice(0, 60)}`);
      }
      if (wrong.length) throw new Error(wrong.join('; '));
      const untried = rows.reduce((n, r) => n + r.codes.length, 0) - tries.length;
      return { status: 'passed', note: `${tries.length} status and code pairs produced; ${untried} codes need a state this run does not build` };
    },
  },

  // authentication.md, "Errors": each row that a request can produce without special state is produced, and the
  // status, code and exact message are read back. Locked accounts, revoked sessions and MFA need state this run does
  // not build; the note counts them.
  'auth-errors': {
    async check(b, c) {
      const rows = c.tableRows(b.body).map(([status, code, message]) => ({ status: Number(status), code: code.replace(/`/g, ''), message: message.replace(/`/g, '') }));
      if (rows.length < 7) throw new Error(`read only ${rows.length} rows from the table`);
      const tries = {
        'Authentication required': () => c.api('none', 'GET', '/v1/devices'),
        'Invalid API key': () => c.api('none', 'GET', '/v1/devices', undefined, { 'X-API-Key': `bw_live_${'x'.repeat(32)}` }),
        'Invalid or expired access token': () => c.api('none', 'GET', '/v1/devices', undefined, { Authorization: 'Bearer not-a-token' }),
        'Invalid email or password': () => c.api('none', 'POST', '/v1/auth/login', { email: `doctest-nobody-${Date.now().toString(36)}@example.com`, password: 'doctest-wrong-password-1' }),
      };
      const wrong = [];
      let tried = 0;
      for (const [message, send] of Object.entries(tries)) {
        const row = rows.find((r) => r.message === message);
        if (!row) { wrong.push(`the table has no row with the message "${message}"`); continue; }
        const r = await send();
        tried++;
        if (r.status !== row.status || r.json?.error !== row.code || r.json?.message !== message) {
          wrong.push(`"${message}": the table says ${row.status} ${row.code}; the API answered ${r.status} ${r.json?.error} "${r.json?.message}"`);
        }
      }
      // "No credential, or only a ?token=": the query-string token is not a credential.
      const q = await c.api('none', 'GET', '/v1/devices?token=doctest');
      if (q.status !== 401 || q.json?.message !== 'Authentication required') wrong.push(`a request with only ?token= answered ${q.status} "${q.json?.message}", expected 401 "Authentication required"`);
      if (wrong.length) throw new Error(wrong.join('; '));
      return { status: 'passed', note: `${tried + 1} causes produced with the documented status, code and message; ${rows.length - tried} rows need a state this run does not build` };
    },
  },

  // ingest-recordings.md, "Limits": the numeric bounds that a request can reach are read from the table and tried at
  // each edge on the recording the page made (recording-id). The body size, uploads at once, the pressure pad count and
  // the storage quota need bodies or state this run does not build; the note counts the rows not tried.
  'ingest-limits': {
    async check(b, c) {
      const rows = Object.fromEntries(c.tableRows(b.body).map(([k, v]) => [k.replace(/`/g, '').toLowerCase(), v]));
      const bounds = (key) => {
        const m = /(\d[\d,]*) to (\d[\d,]*)/.exec(rows[key] ?? '');
        if (!m) throw new Error(`could not read "n to m" from the "${key}" row: ${JSON.stringify(rows[key])}`);
        return { min: Number(m[1].replace(/,/g, '')), max: Number(m[2].replace(/,/g, '')) };
      };
      const frames = bounds('frames per request');
      const key = bounds('idempotencykey');
      const read = bounds('sensor-data rows per call');
      const recordingId = c.vars.get('recording-id');
      if (!recordingId) throw new Error('needs recording-id: the page creates the recording first');
      const ingest = (idempotencyKey, fr) => c.api('wearer', 'POST', `/v1/recordings/${recordingId}/ingest`, { idempotencyKey, frames: fr });
      const frame = { time: new Date().toISOString(), deviceId: 'BS-DOCTEST', sensorType: 'acceleration', x: 0, y: 0, z: 0 };
      const tag = Date.now().toString(36);
      const wrong = [];
      const expect = (what, r, status) => { if (r.status !== status) wrong.push(`${what}: expected ${status}, the API answered ${r.status} ${r.text.slice(0, 90)}`); };
      expect(`${frames.min - 1} frames`, await ingest(`doctest-${tag}-a`, []), 400);
      expect(`${frames.max + 1} frames`, await ingest(`doctest-${tag}-b`, Array.from({ length: frames.max + 1 }, () => ({}))), 400);
      expect(`a key of ${key.min - 1} characters`, await ingest('', [frame]), 400);
      expect(`a key of ${key.max + 1} characters`, await ingest('k'.repeat(key.max + 1), [frame]), 400);
      expect(`a key of ${key.max} characters`, await ingest(`doctest-${tag}`.padEnd(key.max, 'k'), [frame]), 201);
      const rowsUrl = (n) => `/v1/recordings/${recordingId}/sensor-data?limit=${n}`;
      expect(`limit=${read.max}`, await c.api('wearer', 'GET', rowsUrl(read.max)), 200);
      const gaps = [];
      refused(`limit=${read.max + 1}`, await c.api('wearer', 'GET', rowsUrl(read.max + 1)), wrong, gaps);
      refused(`limit=${read.min - 1}`, await c.api('wearer', 'GET', rowsUrl(read.min - 1)), wrong, gaps);
      if (wrong.length) throw new Error(wrong.join('; '));
      return { status: 'passed', note: `8 edges of the frame count, key length and rows-per-call bounds; ${Object.keys(rows).length - 3} rows need a body or state this run does not build${gaps.length ? `. API gap, not a page error: ${gaps.join('; ')}` : ''}` };
    },
  },
  // ingest-recordings.md, "Read sensor data back": each parameter's rule is tried on the recording the page made.
  'sensor-data-params': {
    async check(b, c) {
      const names = c.tableRows(b.body).map(([n]) => n);
      if (names.length < 5) throw new Error(`read only ${names.length} parameters from the table`);
      const recordingId = c.vars.get('recording-id');
      if (!recordingId) throw new Error('needs recording-id: the page creates the recording first');
      const get = (q) => c.api('wearer', 'GET', `/v1/recordings/${recordingId}/sensor-data?${q}`);
      const wrong = [];
      const expect = (what, r, status) => { if (r.status !== status) wrong.push(`${what}: expected ${status}, the API answered ${r.status} ${r.text.slice(0, 90)}`); };
      const unknown = await get('type=doctestNotASensor');
      expect('an unknown type', unknown, 200);
      if (unknown.status === 200 && !(Array.isArray(unknown.json) && unknown.json.length === 0)) wrong.push(`an unknown type should return [], it returned ${unknown.text.slice(0, 90)}`);
      expect('offset=0', await get('offset=0'), 200);
      const gaps = [];
      refused('offset=-1', await get('offset=-1'), wrong, gaps);
      expect('from and to as ISO 8601', await get('from=2026-01-01T00:00:00Z&to=2099-01-01T00:00:00Z'), 200);
      refused('a from that is not a date', await get('from=yesterday'), wrong, gaps);
      expect('deviceId', await get('deviceId=BS-DOCTEST'), 200);
      const all = await get('');
      expect('no parameters', all, 200);
      if (all.status === 200 && Array.isArray(all.json) && all.json.length > 1000) wrong.push(`no limit returned ${all.json.length} rows; the page says the default is 1,000`);
      if (wrong.length) throw new Error(wrong.join('; '));
      return { status: 'passed', note: `type, offset, from and to and deviceId are accepted or refused as the table says, and no more than the default 1,000 rows come back. Not tried: inclusive bounds, that deviceId filters${gaps.length ? `. API gap, not a page error: ${gaps.join('; ')}` : ''}` };
    },
  },

  // authentication.md, "Limits": the lifetimes that a request shows. The access token's lifetime is read from its own
  // claims (exp minus iat), and the WebSocket ticket's from the answer. Refresh-token and OAuth lifetimes, lockout and
  // MFA counts need state this run does not build; the note counts them.
  'auth-limits': {
    async check(b, c) {
      const rows = Object.fromEntries(c.tableRows(b.body).map(([k, v]) => [k.toLowerCase(), v]));
      const seconds = (text) => {
        const m = /(\d+)\s*(second|minute|hour|day)/i.exec(text ?? '');
        if (!m) throw new Error(`could not read a duration from ${JSON.stringify(text)}`);
        return Number(m[1]) * { second: 1, minute: 60, hour: 3600, day: 86400 }[m[2].toLowerCase()];
      };
      const wrong = [];
      // The signed-in developer's access token is a JWT: exp - iat is its lifetime.
      if (!c.tokens.dev?.access) throw new Error('the developer account signed in without an access token (is MFA on for it?)');
      const claims = JSON.parse(Buffer.from(c.tokens.dev.access.split('.')[1], 'base64url').toString());
      const want = seconds(rows['access token']);
      if (!(claims.exp && claims.iat)) wrong.push('the access token has no exp and iat claims');
      else if (claims.exp - claims.iat !== want) wrong.push(`the access token lives ${claims.exp - claims.iat} s; the table says ${want} s (the stack must leave JWT_ACCESS_EXPIRES_IN unset: cloud_app's own test-stack.sh sets 1h)`);
      // The ticket: one-time WebSocket ticket, "30 seconds, one use, 120 requests a minute".
      const ticket = await c.api('dev', 'POST', '/v1/ws-ticket');
      const ticketWant = seconds(rows['one-time websocket ticket']);
      if (ticket.status !== 201 && ticket.status !== 200) wrong.push(`POST /v1/ws-ticket answered ${ticket.status}`);
      else if (ticket.json?.expiresIn !== ticketWant) wrong.push(`the ticket says expiresIn ${ticket.json?.expiresIn}; the table says ${ticketWant} s`);
      if (wrong.length) throw new Error(wrong.join('; '));
      return { status: 'passed', note: `access token ${want} s and ticket ${ticketWant} s read back; ${Object.keys(rows).length - 2} rows need state or time this run does not build` };
    },
  },

  // register-an-app.md, step 4: the redirect URI rules (its app is deleted at the end of the run, as above). The schemes and hosts come from the list itself, so a rule
  // added to the page is tested too. Each URI is set on a throwaway app: accepted is 200, refused is 400.
  'redirect-uris': {
    async check(b, c) {
      const items = c.listItems(b.body);
      const ticks = (item) => [...item.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
      const find = (re, what) => {
        const item = items.find((i) => re.test(i));
        if (!item) throw new Error(`the list no longer has an item about ${what}`);
        return item;
      };
      const loopback = ticks(find(/^`http:\/\/` only for/, 'http on loopback')).filter((h) => !h.includes('://'));
      const denied = ticks(find(/custom scheme/, 'custom schemes').split('except')[1] ?? '');
      const never = ticks(find(/^Nothing with/, 'schemes never accepted'));
      if (!loopback.length || !denied.length || !never.length) throw new Error('could not read the hosts and schemes from the list');
      const accept = ['https://acme.example/callback', ...loopback.map((h) => `http://${h}:8765/callback`), 'myapp://auth/callback'];
      const refuse = ['http://acme.example/callback', ...[...denied, ...never].map((s) => `${s}://acme.example/x`)];

      const orgId = c.vars.get('org-id');
      if (!orgId) throw new Error('needs org-id from the organization step above');
      const made = await c.api('dev', 'POST', '/v1/app-registrations',
        { orgId, name: 'doc test: redirect URIs', scopes: ['PROFILE_READ'], redirectUris: ['https://acme.example/callback'] });
      if (made.status !== 201) throw new Error(`creating the test app answered ${made.status}: ${made.text.slice(0, 200)}`);
      throwaway(c, made.json.id);
      const wrong = [];
      for (const [uris, want] of [[accept, 200], [refuse, 400]]) {
        for (const uri of uris) {
          const r = await c.api('dev', 'PATCH', `/v1/app-registrations/${made.json.id}`, { redirectUris: [uri] });
          if (r.status !== want) wrong.push(`${uri} answered ${r.status}, expected ${want}`);
        }
      }
      if (wrong.length) throw new Error(wrong.join('; '));
      return { status: 'passed', note: `${accept.length} accepted and ${refuse.length} refused as the list says` };
    },
  },

  // data-grants.md: the first page of a list has no cursor yet.
  'first-page': { before: (req) => ({ ...req, target: req.target.replace(/&cursor=<cursor>/, '') }) },
};

function loginBody(body, who) {
  const j = JSON.parse(body);
  j.email = process.env[`DOCTEST_${who}_EMAIL`];
  j.password = process.env[`DOCTEST_${who}_PASSWORD`];
  delete j.totpCode; // the test accounts have no two-step sign-in, as the page's "if two-step is on" says
  return JSON.stringify(j);
}
