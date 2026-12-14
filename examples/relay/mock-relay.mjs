// A local stand-in for the BrilliantWear cloud relay, for trying the relay protocol without an account.
// It follows the documented behavior of wss://api.brilliantwear.com/v1/relay:
//   POST /v1/relay/session            -> 201 { sessionId } (64 hex characters)
//   POST /v1/ws-ticket                -> 201 { ticket, expiresIn: 30 }: a one-time ticket for ?ticket= (30 s, single use)
//   GET  /v1/relay?role=hub|client&sessionId=<64 hex>   with an Authorization header, ?ticket=<ticket>, or ?token=<token> (deprecated)
//   hub frames go to every viewer, viewer frames go to the hub, at most 8 viewers per session.
// It accepts any non-empty token. It does not check who owns a session: the real relay does.
// Run:  node relay/mock-relay.mjs   (listens on 127.0.0.1:8788; PORT=... to change)
import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import { WebSocketServer } from 'ws';

const PORT = Number(process.env.PORT ?? 8788);
const SESSION_ID = /^[0-9a-f]{64}$/;
const VIEWERS_PER_SESSION = 8;
const VIEWER_FRAME_BYTES = 4096;
const sessions = new Map(); // id -> { hub, viewers:Set }
const tickets = new Set(); // unspent tickets

const tokenOf = (req, url) => {
  const h = req.headers.authorization;
  if (h && /^Bearer\s+\S+/.test(h)) return h.replace(/^Bearer\s+/, '');
  const ticket = url.searchParams.get('ticket');
  if (ticket !== null) return tickets.delete(ticket) ? 'ticket' : null; // spent on first use, valid or not
  return url.searchParams.get('token');
};

const http = createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  const json = (status, body) => {
    res.writeHead(status, { 'content-type': 'application/json' });
    res.end(JSON.stringify(body));
  };
  if (req.method === 'POST' && url.pathname === '/v1/relay/session') {
    if (!tokenOf(req, url)) return json(401, { error: 'UNAUTHORIZED', message: 'Missing or invalid credentials' });
    return json(201, { sessionId: randomBytes(32).toString('hex') });
  }
  if (req.method === 'POST' && url.pathname === '/v1/ws-ticket') {
    if (!tokenOf(req, url)) return json(401, { error: 'UNAUTHORIZED', message: 'Missing or invalid credentials' });
    const ticket = randomBytes(32).toString('base64url');
    tickets.add(ticket);
    setTimeout(() => tickets.delete(ticket), 30_000).unref();
    return json(201, { ticket, expiresIn: 30 });
  }
  json(404, { error: 'NOT_FOUND', message: 'Not found' });
});

const wss = new WebSocketServer({ noServer: true });
http.on('upgrade', (req, socket, head) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname !== '/v1/relay') return socket.destroy();
  if (!tokenOf(req, url)) {
    // The real relay answers 401 before the upgrade when there is no credential.
    socket.write('HTTP/1.1 401 Unauthorized\r\nContent-Length: 0\r\nConnection: close\r\n\r\n');
    return socket.destroy();
  }
  wss.handleUpgrade(req, socket, head, (ws) => onConnect(ws, url));
});

function fail(ws, close, code, message) {
  ws.send(JSON.stringify({ type: 'error', code, message }));
  ws.close(close, code);
}

function onConnect(ws, url) {
  const role = url.searchParams.get('role');
  const sessionId = url.searchParams.get('sessionId') ?? '';
  if (!['hub', 'client'].includes(role) || !SESSION_ID.test(sessionId)) {
    return fail(ws, 1008, 'BAD_PARAMS', 'sessionId must be an id from POST /v1/relay/session');
  }
  let s = sessions.get(sessionId);
  if (!s) sessions.set(sessionId, (s = { hub: null, viewers: new Set() }));

  if (role === 'hub') {
    if (s.hub) fail(s.hub, 4010, 'SESSION_HUB_REPLACED', 'A newer hub took over this session');
    s.hub = ws;
    ws.on('message', (raw, isBinary) => {
      for (const v of s.viewers) if (v.readyState === 1) v.send(raw, { binary: isBinary });
    });
    ws.on('close', () => {
      if (s.hub !== ws) return;
      s.hub = null;
      const msg = JSON.stringify({ type: 'error', code: 'HUB_DISCONNECTED', message: 'BLE hub disconnected' });
      for (const v of s.viewers) if (v.readyState === 1) v.send(msg);
    });
    return;
  }

  if (s.viewers.size >= VIEWERS_PER_SESSION) return fail(ws, 4009, 'TOO_MANY_VIEWERS', 'This session has its maximum number of viewers');
  s.viewers.add(ws);
  ws.on('message', (raw, isBinary) => {
    if (raw.length > VIEWER_FRAME_BYTES) return fail(ws, 1009, 'FRAME_TOO_BIG', 'Messages to the hub are at most 4 KB');
    if (s.hub?.readyState === 1) s.hub.send(raw, { binary: isBinary });
  });
  ws.on('close', () => s.viewers.delete(ws));
}

http.listen(PORT, '127.0.0.1', () => console.log(`mock relay on http://127.0.0.1:${PORT}  (ws://127.0.0.1:${PORT}/v1/relay)`));
