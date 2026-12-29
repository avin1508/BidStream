# BidStream: Project Plan

A real-time auction platform built to learn and show SDE-2 level system design.

| | |
|---|---|
| **Owner and developer** | Avinash |
| **Manager and mentor** | Claude |
| **Planned start** | Mon 4 Jan 2027, after the Krikbuzz walkthrough. If the walkthrough is later, every date moves by the same amount. |
| **Planned end** | Sun 7 Mar 2027 (Week 0 plus 8 build weeks plus 1 buffer week) |
| **Status** | Not started |

---

## 1. Why this project exists

The goal is to learn how real production systems are designed, by building one end to end. This is not a CRUD app. Every phase has a hard problem at its centre: concurrent writes, durable timers, money, real-time fan-out or failure recovery.

Success means two things:
1. I can design, build, measure and explain a horizontally scalable system on my own.
2. The project and its numbers hold up in an SDE-2 system design interview.

## 2. Working agreement

These rules are what make this a learning project. The manager enforces them.

1. **I write the code.** The manager gives problems, questions, hints and reviews. The manager does not write feature code unless I ask for it explicitly, for one specific piece.
2. **Design before code.** Every major feature starts with a short design note: the problem, 2 or 3 options, the trade-offs, the choice and why. Notes live in `docs/decisions/`.
3. **Measure, don't guess.** Every performance claim needs a load-test number from before and after the change.
4. **Break it on purpose.** Every phase ends with a failure test: kill an instance, restart Redis, slow the database, or send duplicate requests.
5. **Stuck rule.** Try for 30 minutes on my own, then ask for a hint, not a solution.
6. **Explain it back.** At the end of each phase I explain what I built and why, in my own words. If I can't explain it, the phase isn't done.
7. **Weekly check-in** every Sunday: what got done, what's blocked, the plan for next week, and an update to the status table in section 10.
8. **Small commits** with clear messages. One feature per branch, merged through a pull request that the manager reviews.
9. **Never commit secrets.** Keys go in `.env`; `.env.example` holds placeholders.

## 3. Fixed decisions

These are already agreed and are not up for debate during the build:

| Area | Choice |
|---|---|
| Architecture | Modular monolith: one codebase, stateless web instances plus a worker process |
| Language | JavaScript only (no TypeScript) |
| Frontend | React, Vite, Redux Toolkit, React Router, Tailwind |
| Backend | Node.js, Express, Socket.IO |
| Database | MongoDB (Atlas), with multi-document transactions |
| Cache, pub/sub, queues | Redis |
| Background jobs | BullMQ |
| Real-time | Socket.IO with the Redis adapter |
| Payments | Razorpay in test mode |
| Load testing | k6 |
| CI | GitHub Actions |

Every other technical choice is decided during the build, in a design note.

## 4. Product scope

### Roles
- **Buyer:** browses and searches auctions, places bids, sets an auto-bid, manages a wallet, follows a watchlist, receives notifications.
- **Seller:** lists items with photos, schedules auctions, tracks sales and payouts.
- **Admin:** moderates users and auctions, watches the queues and system metrics.

### MVP (must have)
- Sign up and log in with access and refresh tokens
- Listings with images; schedule an auction with a start and an end time
- Live auction room: current price, bid history and countdown, all updating in real time
- Place a bid, with correct results under heavy concurrency
- Auctions close on time, with anti-sniping (a bid in the last 30 seconds extends the auction)
- Wallet: add money, hold funds on bid, release when outbid, capture on win
- Notifications: outbid, ending soon and won, both in-app and by email
- Admin view of queues and auctions

### Stretch (only after the MVP is done)
- Auto-bid ("bid for me up to ₹X")
- Search and filters with cursor pagination
- "Hot auctions" ranking
- Seller payouts
- Image thumbnails made by a background job

### Out of scope
- Microservices
- Native mobile apps
- Real money (test mode only)
- Shipping and logistics

## 5. The hard problems (what I am here to learn)

| # | Problem | Concept | Phase |
|---|---|---|---|
| P1 | 500 people bid on the same item in the same second. Exactly one valid highest bid wins and no update is lost. | Concurrency, atomic conditional updates, Redis Lua, optimistic vs pessimistic locking | 2 |
| P2 | Thousands of people watch one auction. Every price change reaches all of them fast, across instances. | Socket.IO rooms, Redis adapter, throttling and coalescing, reconnect recovery | 3 |
| P3 | An auction must close at the right time, even if the server crashes, and the anti-sniping rule can push the end time back. | BullMQ delayed jobs, rescheduling, idempotent jobs, separate worker process | 4 |
| P4 | Money must never be created, lost or double-charged. | Double-entry ledger, holds, MongoDB transactions, integer money, idempotency keys | 5 |
| P5 | Payment webhooks arrive twice, late, or out of order. | Webhook signatures, state machines, job queues, idempotency | 6 |
| P6 | Notifications must be reliable but never spam a user. | Retries, exponential backoff, dead-letter queue, batching and debounce | 6 |
| P7 | Modules and instances must react to the same events without being tightly coupled. | Event bus, Redis pub/sub, cache invalidation | 7 |
| P8 | Two auto-bidders must not fight in an endless loop. | Algorithm design under concurrency | 7 (stretch) |

## 6. Phases

Each phase lists what gets built, what I have to decide in a design note, and how we know it's done.

### Week 0: Design (4 Jan to 10 Jan 2027)
**Build:** no code.
**Write:**
- `docs/REQUIREMENTS.md`: users, features, MVP vs stretch, in my own words
- `docs/CAPACITY.md`: estimates for users, bids per second at peak, sockets per hot auction, data per day, and Redis memory
- `docs/API.md`: first draft of the REST endpoints and Socket.IO events
- `docs/DATA_MODEL.md`: collections, fields, indexes, and why each index exists
- `docs/ARCHITECTURE.md`: first diagram of web instances, worker, Redis and MongoDB

**Done when:** the manager has reviewed all five, and I can explain the full life of one bid from click to every screen.

### Week 1: Foundation (11 Jan to 17 Jan)
**Build:** repo structure by module, config and environment loading, error handling, structured logs with request ids, auth (access and refresh tokens with rotation), users, listings with image upload, a minimal frontend, CI running tests on every push.
**Decide:** where refresh tokens are stored and how rotation catches a stolen token; how images get uploaded without passing through my server.
**Done when:** a user can sign up, log in, stay logged in across a token refresh, and create a listing with photos. CI is green.

### Week 2: Bidding and concurrency ⭐ (18 Jan to 24 Jan)
**Build:** v1 bidding the naive way (read, compare, write). Load test it with k6 and record the lost or wrong updates. Then fix it with an atomic approach. Build a second approach (Redis Lua) and compare both with numbers.
**Decide:** which approach to keep and why, using the measured results; minimum bid increment rules; what the client sees when a bid loses the race.
**Done when:** at 1,000 bids per second on one auction there are 0 lost updates and 0 wrong winners, and a before/after report exists in `docs/load-tests/`.

### Week 3: Real-time (25 Jan to 31 Jan)
**Build:** Socket.IO auction rooms, the Redis adapter, two instances behind a load balancer, throttled price updates, recovery after reconnect.
**Decide:** throttle interval; reconnect strategy (Socket.IO state recovery vs a sequence-number replay); what goes over sockets and what stays on REST.
**Done when:** 10,000 sockets in one room get price updates within 300 ms (p99), across two instances, and a client that drops for 10 seconds catches up correctly.

### Week 4: Durable timers ⭐ (1 Feb to 7 Feb)
**Build:** the worker process, a BullMQ delayed job that closes each auction, anti-sniping rescheduling, idempotent close, a queue dashboard.
**Decide:** job ids and how rescheduling avoids duplicate jobs; what happens if the close job runs twice; what a "late" bid exactly at close time means.
**Done when:** auctions close within 1 second of their end time; killing the worker mid-auction loses nothing; anti-sniping works under load.

### Week 5: Money ⭐ (8 Feb to 14 Feb)
**Build:** wallet, double-entry ledger, holds on bid, release on outbid, capture on win, all inside MongoDB transactions.
**Decide:** ledger schema; how a balance is derived and cached; what happens to holds when an auction is cancelled.
**Done when:** a test fires thousands of random bids, outbids and wins, and the ledger still balances to the paisa, with no negative balances.

### Week 6: Payments and notifications (15 Feb to 21 Feb)
**Build:** Razorpay test-mode top-ups, webhook endpoint with signature check, payment state machine, idempotency keys, notification queues with retries, backoff and a dead-letter queue, outbid batching.
**Decide:** payment states and allowed transitions; idempotency key storage and expiry; notification batching window.
**Done when:** sending the same webhook 100 times credits the wallet once; double-clicking "Pay" charges once; a failing email provider ends in the dead-letter queue without blocking anything else.

### Week 7: Events, cache and stretch (22 Feb to 28 Feb)
**Build:** internal event bus, Redis pub/sub for cross-instance events, cached listing pages with invalidation. Then stretch items in this order: auto-bid, search with cursor pagination, hot auctions.
**Decide:** event names and payloads; cache keys and TTLs; the auto-bid algorithm.
**Done when:** a price change clears the cache on every instance, and modules talk only through services or events.

### Week 8: Proof and polish (1 Mar to 7 Mar)
**Build:** the full load-test suite, a failure-test runbook, metrics endpoint, deploy, final README and ARCHITECTURE docs.
**Done when:** every target in section 7 has a measured result, the app is live, and I can give a 15-minute walkthrough of the whole system without notes.

**Buffer week:** 8 Mar to 14 Mar, for anything that slipped.

## 7. Success targets

These are targets. The resume only ever shows the measured results.

| Test | Target |
|---|---|
| Concurrent bids on one auction | 1,000 bids/sec, 0 lost updates, 0 wrong winners |
| Bid API latency | p99 under 150 ms at target load |
| Sockets in one auction room | 10,000 or more, price update p99 under 300 ms |
| Auction close accuracy | Within 1 second of end time, including after a worker crash |
| Duplicate payment or webhook | 100 duplicates give exactly 1 credit |
| Ledger correctness | Balances to the paisa after a randomized stress test |
| Instance killed mid-auction | No lost bid, no stuck auction |

## 8. Definition of done (every feature)

- [ ] Design note written and reviewed (for major features)
- [ ] Code reviewed through a pull request
- [ ] Unit tests for the rules; integration tests against real MongoDB and Redis
- [ ] Concurrency or failure test where it applies
- [ ] Errors handled and logged with a request id
- [ ] Inputs validated; rate limited where abuse is possible
- [ ] Docs updated (API, data model, decisions)
- [ ] I can explain every line

## 9. Risks

| Risk | Impact | Plan |
|---|---|---|
| Scope too big, I lose momentum | Project never finishes | Phases are ordered so each one is useful alone. Stretch items are cut first. Weeks 1 to 5 are the real MVP. |
| Stuck for days on one problem | Schedule slips | 30-minute stuck rule, then a hint. Raise it at the weekly check-in. |
| Free-tier limits (hosting, Redis, email) | Load tests or deploy blocked | Run heavy load tests locally with Docker. Use the deployed version only for the demo. |
| Load tests on a laptop aren't realistic | Numbers don't mean much | Document the machine and setup next to every number. Compare before and after on the same setup. |
| Copying code without understanding it | No real learning | The explain-it-back rule. The manager asks "why" questions in every review. |

## 10. Status tracker

Updated at every weekly check-in.

| Phase | Dates | Status | Notes |
|---|---|---|---|
| Week 0: Design | 4 to 10 Jan | Not started | |
| Week 1: Foundation | 11 to 17 Jan | Not started | |
| Week 2: Bidding ⭐ | 18 to 24 Jan | Not started | |
| Week 3: Real-time | 25 to 31 Jan | Not started | |
| Week 4: Timers ⭐ | 1 to 7 Feb | Not started | |
| Week 5: Money ⭐ | 8 to 14 Feb | Not started | |
| Week 6: Payments and notifications | 15 to 21 Feb | Not started | |
| Week 7: Events and stretch | 22 to 28 Feb | Not started | |
| Week 8: Proof | 1 to 7 Mar | Not started | |
| Buffer | 8 to 14 Mar | Not started | |

## 11. Decision log

Every design decision gets a line here and a full note in `docs/decisions/NNN-title.md`.

| # | Date | Decision | Note |
|---|---|---|---|
| 001 | 30 Dec 2026 | Modular monolith on the Krikbuzz stack, with Socket.IO, Redis pub/sub and BullMQ | Agreed at kickoff |
| 002 | 30 Dec 2026 | Project name: BidStream | Agreed at kickoff |

## 12. What goes on the resume

Written only after the measurements are real. Draft shape:

> **BidStream**: Real-time Auction Platform · React, Node.js, Socket.IO, MongoDB, Redis, BullMQ
> - Horizontally scalable modular monolith handling _N_ bids/sec on one auction with zero lost updates (k6-verified)
> - Auction closes scheduled with BullMQ delayed jobs and anti-sniping, surviving instance crashes
> - Double-entry wallet with idempotent payments and webhook handling
> - Live bidding for _N_ concurrent sockets per auction via the Socket.IO Redis adapter
