# BidStream: Architecture

How the system is built and why. This file holds the decisions and their reasoning; the
[decisions/](decisions/) folder holds one record per decision, with the options that were rejected.

Related: [REQUIREMENTS.md](REQUIREMENTS.md) · [CAPACITY.md](CAPACITY.md) · [DATA_MODEL.md](DATA_MODEL.md) · [API.md](API.md) · [UI_PLAN.md](UI_PLAN.md)

---

## 1. Design goals, in priority order

1. **Correct under concurrency.** Bids, winners and money are never wrong, whatever the load.
2. **Survive failure.** Any single instance can die without losing data or stopping an auction.
3. **Real-time at scale.** Thousands of watchers per auction see changes in under 300 ms.
4. **Scale by adding instances.** No code changes, no single machine that must stay up.
5. **Simple to run and explain.** One codebase, few moving parts, no microservices.

When goals conflict, the higher one wins. For example, bids go through a MongoDB transaction even
though a Redis-only path would be faster (goal 1 beats goal 3), until measurements show we need more speed.

## 2. The big picture

```
                         Browser (React + Redux Toolkit + Socket.IO client)
                           │  REST /api/v1 (commands, queries)   │  Socket.IO (push only)
                           ▼                                     ▼
                 ┌──────────────────────── Load balancer (sticky not required) ──────────────┐
                 │                                                                            │
        ┌────────▼─────────┐        ┌──────────────────┐                ┌────────────────────▼┐
        │ Web instance 1   │        │ Web instance 2   │      ...       │ Web instance N      │
        │ Express + Socket.IO        │ Express + Socket.IO               │ Express + Socket.IO │
        └───┬───────────┬──┘        └───┬───────────┬──┘                └───┬───────────┬─────┘
            │           │               │           │                       │           │
            │      ┌────▼───────────────▼───────────▼───────────────────────▼────┐      │
            │      │                         Redis                                │      │
            │      │ pub/sub (live feed, cache invalidation) · Socket.IO adapter  │      │
            │      │ BullMQ queues · live auction state · cache · rate limits     │      │
            │      │ idempotency locks · viewer counts · leader locks             │      │
            │      └────▲──────────────────────────────────────────────▲─────────┘      │
            │           │                                              │                │
            │   ┌───────┴──────────┐                          ┌────────┴─────────┐      │
            │   │ Worker 1         │           ...            │ Worker M         │      │
            │   │ BullMQ workers   │                          │ BullMQ workers   │      │
            │   │ outbox relay*    │                          │                  │      │
            │   └───────┬──────────┘                          └────────┬─────────┘      │
            │           │                                              │                │
            └───────────┴──────────────────┬───────────────────────────┴────────────────┘
                                           ▼
                              MongoDB (replica set; Atlas in the cloud, Docker locally)
                              source of truth: users, auctions, bids, ledger, outbox ...

        * only one worker runs the outbox relay at a time (Redis leader lock)
        External: Cloudinary (images, uploaded straight from the browser) · Razorpay (test mode) · SMTP provider (email)
```

### Process types: one codebase, two entry points

| Process | Entry | Does | Scales by |
|---|---|---|---|
| **web** | `backend/src/web.js` | HTTP API, Socket.IO, publishes live updates | Adding instances behind the load balancer |
| **worker** | `backend/src/worker.js` | BullMQ jobs: start, close and settle auctions, notifications, emails, webhooks, thumbnails, sweepers, outbox relay | Adding instances (BullMQ shares jobs out) |

Both import the same modules. **A web request never waits for slow work.** It writes what must be
true now, and leaves the rest to a job.

On a free host where background workers cost money, the web process can also start the workers
with `RUN_WORKERS=true`. Same code, different switch. That flexibility is one benefit of a modular monolith.

### Why a modular monolith ([ADR 0001](decisions/0001-modular-monolith.md))
- One deploy, one repo, one language: realistic for one developer.
- Modules have hard boundaries (section 3), so any module could later be split out as a service.
- Horizontal scale comes from **stateless instances plus shared Redis and MongoDB**, not from microservices.

## 3. Modules and boundaries

```
backend/src/modules/
  auth  users  listings  auctions  bidding  autobid  wallet  payments
  notifications  watchlist  search  admin  realtime  media
```

**Boundary rules (checked in code review, and with an ESLint import rule):**
1. A module owns its collections. **No other module imports its Mongoose models.**
2. Modules call each other only through the other module's `*.service.js` exports, or react to its **events**.
3. Shared building blocks live in `backend/src/infra/` (Redis, queues, event bus, cache, locks, rate limits) and `backend/src/common/` (errors, validation, money, time, logging).

| Module | Owns (collections) | Emits events | Reacts to |
|---|---|---|---|
| auth | users (credentials), refreshTokens | `user.signedUp` | |
| users | users (profile) | | |
| listings | listings | | |
| auctions | auctions | `auction.scheduled`, `auction.started`, `auction.extended`, `auction.ended`, `auction.settled`, `auction.cancelled` | `bid.accepted` (live state) |
| bidding | bids | `bid.accepted` | |
| autobid | autoBids | (places bids through bidding) | `bid.accepted` |
| wallet | accounts, ledgerTransactions, holds | `wallet.changed` | `auction.settled`, `auction.cancelled` |
| payments | payments, webhookEvents | `payment.captured`, `payment.failed` | |
| notifications | notifications | | `bid.accepted`, `auction.*`, `payment.*` |
| watchlist | watches | | |
| search | (read-only views of auctions) | | |
| realtime | none (Redis only) | | `bid.accepted`, `auction.*`, `wallet.changed`, notifications |
| media | none (Cloudinary) | | |
| admin | none (reads through other services) | | |

## 4. Life of one bid

The most important flow in the system. Example: Riya bids ₹1,500 on auction A, where the current price is ₹1,400.

```
Riya's browser           Web instance 2                      MongoDB                Redis                  Other instances
     │ POST /api/v1/auctions/A/bids {amount:150000}
     │ Idempotency-Key: 7f3c…        │                              │                      │                         │
     │──────────────────────────────▶│                              │                      │                         │
     │                       1. auth, validate body, rate limit ────────────────────────────▶│ (sliding window)       │
     │                       2. idempotency check ──────────────────────────────────────────▶│ SET NX idem:… (lock)    │
     │                       3. START TRANSACTION ─────────────────▶│                      │                         │
     │                          a. hold ₹1,500 from Riya's wallet   │ (conditional: available ≥ needed)               │
     │                          b. conditional auction update       │ (live, not ended, price+increment ≤ 1,500,      │
     │                             price=1,500, leader=Riya, seq+1, │  Riya not seller, not leader)                   │
     │                             maybe extend end time            │                      │                         │
     │                          c. insert bid {seq, amount}         │                      │                         │
     │                          d. release previous leader's hold   │                      │                         │
     │                          e. insert outbox event bid.accepted │                      │                         │
     │                          COMMIT (write concern majority) ───▶│                      │                         │
     │                       4. fast path: update live state ───────────────────────────────▶│ HSET live:A, LPUSH bids │
     │                          and PUBLISH feed:A ─────────────────────────────────────────▶│────────────────────────▶│
     │◀── 201 {bid, auction state} ──│                              │                      │      5. each instance   │
     │                                                              │                      │      coalesces and emits│
     │                                                              │                      │      to its own sockets │
     │                                                              │   6. outbox relay (worker) reads the event,     │
     │                                                              │      enqueues jobs: outbid notification for the │
     │                                                              │      previous leader, autobid check, hot ranking │
```

Two delivery paths, on purpose:
- **Fast path (step 4):** best effort, about 5 ms. Keeps screens live. If it's lost (crash right after commit), the next snapshot or a reconnect repairs the screen.
- **Reliable path (step 6):** the outbox. Guaranteed, at-least-once. Used for side effects that must happen (notifications, auto-bid, settlement). See section 9.

If any condition in step 3 fails, the whole transaction rolls back. The API returns a specific error
code (`BID_TOO_LOW` with the current price, `INSUFFICIENT_FUNDS`, `AUCTION_NOT_LIVE` and so on, see
[API.md](API.md)). The idempotency key then stores the response, so a retry gets the same answer.

## 5. The bid write path ([ADR 0003](decisions/0003-bid-write-path.md))

### The race we must prevent
Two bids of ₹1,500 arrive together. Both read "current price ₹1,400", both decide "valid", both write.
Result: two leaders, or a lost update. **Read, then decide, then write is always wrong under concurrency.**

### The fix: make the database check and write in one step
A conditional update only matches if the auction is still in the state we expect:

```js
db.auctions.findOneAndUpdate(
  {
    _id: auctionId,
    status: 'live',
    $expr: { $and: [
      { $gt: ['$endsAt', '$$NOW'] },                                   // database clock, not app clock
      { $lte: [{ $add: ['$currentPrice', '$minIncrement'] }, amount] }  // amount is high enough
    ] },
    sellerId: { $ne: userId },
    leaderId: { $ne: userId },
  },
  [ /* pipeline update: set price, leader, seq + 1, rev + 1, bidCount + 1, and extend endsAt if under 30 s left */ ],
  { returnDocument: 'after' }
)
```

- `null` result → someone else got there first, or the auction ended. Re-read and return a precise error.
- **`$$NOW` (the database server's clock)** decides "has it ended?". If each web instance used its own clock, two instances a few hundred ms apart could disagree about a bid at the final second.
- `seq` on the auction is a per-auction sequence number. Each accepted bid gets the next one. Clients use it to order bids and spot gaps.
- `rev` goes up on every change to the auction, not only bids. Clients use it to drop old data ([ADR 0012](decisions/0012-auction-rev.md)).

### Plan: measure three options in the bidding phase
| Option | How | Strength | Weakness |
|---|---|---|---|
| A. Naive | read, check in JS, write | Simple | **Broken.** Built on purpose to watch it fail under k6. |
| B. Transaction with conditional update | The flow in section 4 | Strong consistency for bid and money together | Every bid serializes on the hot auction document. Transactions may hit write conflicts and retry. |
| C. Redis Lua sequencer | A Lua script checks and updates auction state in Redis atomically. A worker persists bids to MongoDB from a Redis Stream. | Much faster on a hot spot | Two sources of truth. A Redis failure before persistence can lose acknowledged bids unless AOF is set to `always`. |

**Default: B.** It is correct first. Switch to C only if B misses the target (1,000 bids/sec, p99 under 150 ms)
**and** the trade-off is written down. Either way, the before-and-after numbers go into `docs/load-tests/`.

## 6. Real-time design ([ADR 0002](decisions/0002-bids-over-rest-push-over-sockets.md), [ADR 0004](decisions/0004-live-feed-pubsub-coalescing.md))

### REST for commands, sockets for push
Bids go through `POST` (HTTP), never through a socket message. HTTP already gives us auth middleware,
status codes, idempotency keys, rate limits, logs and easy load testing. Sockets only **push** state to clients.

### Rooms
- `auction:<id>`: everyone watching an auction, guests included.
- `user:<id>`: one user's private updates (outbid, wallet, notifications). Joined only with a valid access token.

### Two fan-out mechanisms, each where it fits
| Traffic | Mechanism | Why |
|---|---|---|
| Live auction feed (high volume) | **Redis pub/sub channel `feed:<auctionId>`.** Every web instance subscribes, **coalesces locally**, and emits to its **own** sockets only (`io.local`). | Bids for one auction land on many instances. Only a per-instance coalescer can collapse 1,000 bids/sec into 4 snapshots/sec for its own sockets. |
| User-targeted and low-volume messages | **Socket.IO Redis adapter** (`io.to('user:42').emit(...)`) | The adapter routes the message to whichever instance holds that user's socket. Simple and correct. |

### Coalescing (CAPACITY.md section 3)
Each instance keeps a small buffer per auction room. On every `feed:<id>` message it stores the newest
state (highest `rev` wins) and adds the bid to a short list. Every 250 ms, if something changed, it emits one
`auction:state` with the latest snapshot plus the bids since the last emit (at most 10).

### Reconnect and catch-up
An auction's state is a **snapshot** (latest price wins), not a stream that must be replayed in full.
- On join the client sends `{ auctionId, lastSeq }`.
- The server replies with the full current snapshot from Redis `live:<id>`, falling back to MongoDB.
  It also sends the bids newer than `lastSeq` from the Redis list of the last 20, or MongoDB if there are more.
- The client ignores any auction data with a lower `rev` than it already has, and skips bids whose `seq` it already has.

### Countdown that agrees with the server
Every snapshot carries `serverTime`. The client keeps `offset = serverTime - Date.now()` (smoothed)
and runs the countdown on `Date.now() + offset`. A phone with a wrong clock still shows the correct
time left, and the end-time extension appears straight away.

### Viewer count (cross-instance, eventually consistent)
Every 5 s each instance writes its local count for each room it holds into the hash `viewers:<auctionId>`,
field `<instanceId>` = `count|timestamp`. Readers sum the fields fresher than 15 s, so a dead instance
drops out on its own.

### Socket hardening
- Token in the handshake `auth` field, never in the URL.
- On access-token expiry the client refreshes and reconnects.
- Max payload 1 KB from clients.
- Joins rate-limited per socket.
- Heartbeats with the Socket.IO defaults.

## 7. Auction lifecycle and timers ([ADR 0005](decisions/0005-bullmq-auction-timers.md))

```
 (new) ──schedule──▶ scheduled ──startsAt──▶ live ──endsAt──▶ ended ──settle──▶ settled
                        │                     │                 │
                        └──────cancel─────────┴──(admin)────────┴──▶ cancelled (holds released)
                                                  ended with no bids ──▶ unsold
```

`draft` is a listing status, not an auction status: an auction starts as `scheduled`.

Every transition is a **conditional update from the expected state** (`{ _id, status: 'live' } → ended`).
A job that runs twice, or two workers racing, can't apply the same transition twice. That's idempotency by state machine.

| Job (queue `auction-lifecycle`) | Scheduled | Does |
|---|---|---|
| `start:<id>` | delayed until `startsAt` | scheduled → live; writes live state to Redis |
| `close:<id>` | delayed until `endsAt` | If `endsAt` is still in the future (it was extended), re-adds itself for the remaining time. Otherwise live → ended, and emits `auction.ended`. |
| `ending-soon:<id>` | delayed until `endsAt - 5 min` | Emits notifications to bidders and watchers |
| `settle:<id>` | on `auction.ended` | Ledger transaction: capture the winner's hold, credit the seller, take the fee. ended → settled. |

**Anti-sniping without moving jobs around:** a bid in the last 30 s extends `endsAt` inside the bid update itself.
The close job **checks the stored end time when it fires**. If the auction was extended, it reschedules itself.
So there is no race between "move the job" and "the job fires".

**Safety net, the sweeper** (repeatable job, every 60 s):
- live auctions with `endsAt` more than 5 s in the past → enqueue `close`
- scheduled auctions with `startsAt` in the past → enqueue `start`
- active holds on settled or cancelled auctions → release them
- ledger audit: the sum of all balances must be 0; if not, log an alert

Because the sweeper rebuilds missing work from MongoDB, **even losing every Redis job** only delays auctions by about a minute.

## 8. Money ([ADR 0006](decisions/0006-ledger-and-holds.md))

### Rules
- Money is an **integer number of paise**. ₹1,500 is `150000`. Never a float.
- Balances are never edited directly. Every movement is a **ledger transaction** whose lines sum to zero (double entry).

### Accounts
| Account | Meaning |
|---|---|
| `user:<id>:available` | Money the user can bid with |
| `user:<id>:held` | Money locked by the user's leading bids |
| `platform:revenue` | Fees earned |
| `external:razorpay` | Money that came in from outside (goes negative as users top up) |

### Flows (each one is a single MongoDB transaction)
| Event | Lines |
|---|---|
| Top-up ₹1,000 | external:razorpay −1,000 · user:available +1,000 |
| Bid ₹1,500 (no earlier hold on this auction) | user:available −1,500 · user:held +1,500 |
| Raise own hold from ₹1,500 to ₹1,800 | user:available −300 · user:held +300 |
| Outbid (release) | user:held −1,500 · user:available +1,500 |
| Win ₹1,800, 5% fee | winner:held −1,800 · seller:available +1,710 · platform:revenue +90 |

### Invariants (tested, and audited by the sweeper)
1. Every transaction's lines sum to 0, so the sum of all account balances is always 0.
2. No `available` or `held` balance ever goes below 0. The conditional `$inc` refuses it.
3. At most one active hold per user per auction (a unique partial index).
4. Each transaction has a unique `idempotencyKey` (for example `bid:<bidId>:hold`), so replaying an event can't move money twice.

## 9. Events and the outbox ([ADR 0007](decisions/0007-outbox-for-side-effects.md))

**Problem:** after committing a bid we must notify the outbid user. If we commit and then crash before
enqueueing the job, the notification is lost. If we enqueue first and then the commit fails, we notify about a bid that doesn't exist.

**Fix:** write the event into an `outbox` collection **inside the same transaction** as the data.
A relay in the worker reads new outbox rows using a MongoDB change stream, with polling as a fallback.
It enqueues BullMQ jobs for each consumer, then marks the row as published.

- Exactly one relay runs at a time, using a Redis leader lock (the same TTL-plus-renew pattern as Krikbuzz).
- Delivery is **at-least-once**. Every consumer is idempotent: it keys its work by `eventId`.
- Inside one process, modules also use a small in-memory event bus for things that don't need durability.

| Event | Consumers |
|---|---|
| `bid.accepted` | notifications (outbid, debounced), autobid, hot ranking |
| `auction.started` / `auction.extended` | realtime (snapshot) |
| `auction.ended` | settlement job, notifications (won, lost, sold) |
| `auction.cancelled` | wallet (release holds), notifications |
| `payment.captured` | wallet (credit), notifications |

## 10. Payments ([API.md](API.md), wallet section)

```
created ──(checkout opened)──▶ authorized ──▶ captured ──(credit wallet)──▶ credited
   │                              │
   └──────────▶ failed ◀──────────┘
```

1. `POST /wallet/topups` with an `Idempotency-Key` creates a Razorpay order and a `payments` row (`created`).
2. The browser completes checkout. It calls `verify` with the signature, which gives fast feedback to the user.
3. **The webhook is the source of truth.** `POST /webhooks/razorpay`:
   - checks the HMAC signature
   - stores the event by its provider event id (unique index, so duplicates are dropped)
   - replies 200 immediately
   - enqueues `payments:process`
4. The job applies the state transition (conditional on the current state, so out-of-order events can't move it backwards). It then credits the wallet with idempotency key `payment:<providerPaymentId>`.

## 11. Caching

| What | Where | Freshness | Invalidation |
|---|---|---|---|
| Live auction state (price, leader, seq, rev, end time, bid count) | Redis hash `live:<id>` | Always current: written on every accepted bid | Written in the fast path; rebuilt from MongoDB if missing |
| Item details (title, photos, description) | L1 in-process LRU (30 s) → L2 Redis (10 min) | Changes rarely | On edit: delete L2 and **publish `cache:invalidate`** so every instance drops its L1 |
| Home lists (live, ending soon, hot) | Redis, 5 s TTL | Stale up to 5 s is fine | TTL only |
| Hot ranking | Redis sorted set `hot:auctions`, score decays over time | About 10 s | Updated by the `bid.accepted` consumer |

The pattern is cache-aside with request coalescing. If 500 requests miss the same key at once, only one
reloads it (a per-key promise in each instance), and the rest wait for that result. This stops a cache stampede.

## 12. Notifications

- Queue `notifications` with `attempts: 5` and exponential backoff. After that the job stays in the failed set (our dead-letter queue), visible and retryable in the admin panel.
- **Outbid debounce:** job id `outbid:<userId>:<auctionId>` with a 30 s delay. If a job with that id is already waiting, a new outbid does not add another, so the user gets one message with the latest price.
- Channels: in-app (saved in MongoDB, pushed to `user:<id>`) and email (nodemailer through an SMTP provider's free tier). Email has its own queue, so a slow email provider never delays in-app delivery.

## 13. Auth and security ([ADR 0008](decisions/0008-auth-tokens.md))

- **Access token:** JWT, HS256 pinned, 15 minutes. Kept in memory (Redux), never in localStorage.
- **Refresh token:** random 256-bit value, stored hashed in MongoDB. Sent as an `httpOnly`, `Secure`, `SameSite=Strict` cookie scoped to `/api/v1/auth`. **Rotated on every use.**
- **Reuse detection:** each refresh token belongs to a family. If an already-used token comes back, someone stole it, so the whole family is revoked and the user must log in again.
- bcrypt for passwords (cost 10). Same error and same timing for wrong email and wrong password.
- Every request body validated with zod schemas at the edge. Unknown fields are stripped.
- helmet; CORS allows only the frontend origin; request body limit 100 KB.
- Rate limits (Redis sliding window): login 5/min per IP and email, bids 10 per 10 s per user, top-ups 5/min per user.
- Images go **straight from the browser to Cloudinary** with a signed upload. Our server never handles file bytes.
- Admin routes need `role: admin`, checked on the server. Hiding a button in the UI is not security.

## 14. Scaling plan

| Component | How it scales | First bottleneck | Next step |
|---|---|---|---|
| Web | Add instances. Stateless, no sticky sessions needed (Socket.IO uses WebSocket-only transport). | CPU for socket fan-out | More instances; lower the update rate for large rooms |
| Worker | Add instances. BullMQ hands each job to one worker. | Email throughput | Raise concurrency per queue |
| MongoDB | One replica set | Hot auction document | Option C (Redis sequencer); shard by auction id at real scale |
| Redis | One instance | Pub/sub and adapter traffic | Separate Redis instances for queues and for pub/sub; Redis Cluster |

## 15. Failure modes

| Failure | What happens | Why it is safe |
|---|---|---|
| A web instance dies | Its sockets disconnect and reconnect to another instance | Join sends `lastSeq`; snapshot plus missed bids repair state |
| A worker dies mid-job | BullMQ marks the job stalled and another worker retries it | Jobs are idempotent (state-machine transitions, ledger idempotency keys) |
| Redis restarts | Live feed pauses; queues resume from AOF; live state rebuilds from MongoDB | MongoDB is the source of truth; the sweeper re-creates missing jobs |
| MongoDB primary fails over | Writes fail for a few seconds and then retry (retryable writes) | Transactions either commit fully or not at all |
| Crash between commit and fast-path publish | Screens miss one update | The next update or a reconnect brings the snapshot |
| Duplicate bid request (double click, retry) | Second request gets the stored response | Idempotency key |
| Duplicate or out-of-order webhook | Ignored, or rejected by the state machine | Unique event id; conditional transitions |
| Close job lost | Auction closes about 60 s late | Sweeper |
| Two outbox relays start | Only the lock holder publishes | Redis leader lock; consumers dedupe by `eventId` anyway |
| Clock drift between instances | No effect on who wins | Every end-time check uses `$$NOW` |

## 16. Observability

- **Logs:** pino, JSON, one line per event. A `requestId` on every line through AsyncLocalStorage, also returned in the `X-Request-Id` header. Jobs log their `jobId` and `eventId`.
- **Metrics:** `/metrics` in Prometheus format (prom-client):
  - `http_request_duration_seconds` (by route and status)
  - `bids_accepted_total`, `bids_rejected_total{reason}`, `bid_write_duration_seconds`
  - `socket_connections`, `feed_emits_total`
  - `queue_waiting{queue}`, `queue_failed{queue}`
  - `ledger_audit_imbalance`
- **Queues:** bull-board mounted at `/admin/queues` (admin only).
- **Health:** `/health/live` (process is up) and `/health/ready` (MongoDB and Redis reachable). The load balancer uses readiness.
- **Graceful shutdown:** on SIGTERM, stop accepting connections, finish in-flight requests, close the workers (current job finishes), release leader locks, then close MongoDB and Redis.

## 17. Environments and deployment

| | Local dev | Load and failure tests | Hosted demo |
|---|---|---|---|
| App | `npm run dev` (web plus worker) | 2 web + 1 worker in Docker behind nginx | 1 web service with `RUN_WORKERS=true` |
| MongoDB | Docker, single-node replica set | Docker, replica set | Atlas free tier |
| Redis | Docker | Docker with AOF on | Hosted free Redis |
| Data | Seed script | Generated by k6 setup | Seed script, demo-sized |

`docker-compose.yml` runs MongoDB as a replica set (transactions and change streams need one), Redis, and nginx as the load balancer.

## 18. Frontend architecture (summary; full plan in [UI_PLAN.md](UI_PLAN.md))

- React + Vite, Redux Toolkit. **`createAsyncThunk`** for server data, stored in slices; auctions are normalized by id with `createEntityAdapter` ([ADR 0011](decisions/0011-async-thunks-server-state.md)).
- One socket client. Incoming events **dispatch slice actions** that update the auction by id, so every screen showing an auction updates from one place.
- Bids are **not optimistic**. The button shows "placing…" until the server answers, because only the server knows who won the race.
- The countdown uses the server time offset (section 6).
- The UI is built first against a mock layer that follows [API.md](API.md) exactly. The mock layer is removed when the backend lands ([ADR 0010](decisions/0010-ui-first-with-contract-mocks.md)).
