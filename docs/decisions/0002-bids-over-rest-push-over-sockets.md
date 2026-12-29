# 0002. Bids over REST, sockets only push

- Status: Accepted
- Date: 2026-12-30

## Context
Bids could be sent as a socket message (the connection is already open) or as an HTTP request.

## Options
1. **Socket message with an acknowledgement.** Slightly lower latency, no new connection. But auth, validation, rate limits, idempotency, status codes, logging and load testing all have to be rebuilt for sockets.
2. **HTTP POST.** Every one of those already exists as middleware. Easy to test with supertest and k6. Works even while the socket is reconnecting.

## Decision
Option 2. Commands (bid, top-up, create) go over REST. The socket is **push only**: state and notifications from server to client.

## Consequences
- One well-tested path for every write.
- A few milliseconds more per bid. That doesn't matter, because bids are human-speed.
- A bid placed while the socket is down still works; the screen catches up on reconnect.
