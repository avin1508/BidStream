# 0008. Short access token plus rotating refresh cookie

- Status: Accepted
- Date: 2026-12-30

## Context
Users must stay logged in for weeks, a stolen token must have limited value, and the app uses both REST and sockets.

## Options
1. **One long-lived JWT in localStorage** (what Krikbuzz did). Simple. But any XSS can read it, and it can't be revoked before it expires.
2. **Server sessions in Redis with a cookie.** Revocable, but every request needs a Redis lookup, and socket auth needs extra wiring.
3. **15-minute JWT access token kept in memory, plus a refresh token in an `httpOnly` cookie, rotated on each use, with reuse detection by token family.**

## Decision
Option 3. The refresh token is stored as a SHA-256 hash, and the cookie is `Secure`, `SameSite=Strict` and scoped to `/api/v1/auth`.

## Consequences
- JavaScript can't read the refresh token. A stolen access token dies in 15 minutes.
- If a rotated token is used again, that's a sign of theft: the whole family is revoked.
- The client must handle "401 → refresh → retry once" in one place (the API client, `api/client.js`), and reconnect the socket with the new token.
- Logout and ban take effect within 15 minutes for access tokens, and immediately for refresh.
