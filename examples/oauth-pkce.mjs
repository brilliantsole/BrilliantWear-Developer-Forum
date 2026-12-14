#!/usr/bin/env node
// PKCE (RFC 7636, method S256) for "Continue with BrilliantWear". Node 18+, no dependencies, no network.
//   node examples/oauth-pkce.mjs
// It checks the S256 transform against the test vector in RFC 7636 appendix B, then builds a real authorize URL
// with a fresh verifier, challenge and state.
import { createHash, randomBytes } from 'node:crypto';

const b64url = (buf) => buf.toString('base64url');

/** A code verifier: 43 to 128 characters from A-Z a-z 0-9 - . _ ~ (here 43 characters from 32 random bytes). */
export const newVerifier = () => b64url(randomBytes(32));

/** code_challenge = BASE64URL(SHA-256(ASCII(code_verifier))) */
export const challengeFor = (verifier) => b64url(createHash('sha256').update(verifier, 'ascii').digest());

export function authorizeUrl({ clientId, redirectUri, scopes, state, challenge }) {
  const url = new URL('https://api.brilliantwear.com/v1/oauth/authorize');
  url.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: scopes.join(' '),
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
  }).toString();
  return url.toString();
}

// Self-test: RFC 7636 appendix B.
const vector = {
  verifier: 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk',
  challenge: 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
};
const got = challengeFor(vector.verifier);
if (got !== vector.challenge) {
  console.error(`FAIL: RFC 7636 appendix B expected ${vector.challenge}, got ${got}`);
  process.exit(1);
}
console.log('PASS: S256 challenge matches the RFC 7636 appendix B test vector');

const verifier = newVerifier();
const state = b64url(randomBytes(16));
console.log(`verifier length ${verifier.length} (keep it secret, send it only to /v1/oauth/token)`);
console.log('authorize URL:');
console.log(authorizeUrl({
  clientId: '<app-id>',
  redirectUri: 'http://127.0.0.1:8765/callback',
  scopes: ['RECORDINGS_READ', 'PROFILE_READ'],
  state,
  challenge: challengeFor(verifier),
}));
