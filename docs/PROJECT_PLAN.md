# BidStream: Project Plan

A real-time auction platform, built to learn and show SDE-2 level system design.

| | |
|---|---|
| **Owner and developer** | Avinash |
| **Manager and mentor** | Claude |
| **Kickoff** | Wed 30 Dec 2026 |
| **Build starts** | Mon 4 Jan 2027. If the Krikbuzz walkthrough falls inside a week, that week and every later date move by the same amount. |
| **Planned end** | Sun 14 Mar 2027, plus a buffer week to 21 Mar |
| **Order** | **UI first** (against mocks that follow the API contract), then backend |
| **Status** | Planning done, Week 0 in progress |

---

## 1. Why this project exists

The goal is to learn how real production systems are designed, by building one end to end. This is not a CRUD app.
Every backend phase has a hard problem at its centre: concurrent writes, real-time fan-out, durable timers, money or failure recovery.

Success means:
1. I can design, build, measure and explain a horizontally scalable system.
2. The project, its numbers and its trade-offs hold up in an SDE-2 system design interview.

## 2. Documents

| Document | What it answers |
|---|---|
| [REQUIREMENTS.md](REQUIREMENTS.md) | What the system must do, how well, and how consistent each kind of data must be |
| [CAPACITY.md](CAPACITY.md) | How big: traffic, fan-out, storage, Redis memory, the first bottleneck |
| [ARCHITECTURE.md](ARCHITECTURE.md) | How it's built and why: processes, modules, life of a bid, real-time, timers, money, outbox, caching, failure modes |
| [DATA_MODEL.md](DATA_MODEL.md) | Every collection, field and index (with the reason for each), and every Redis key |
| [API.md](API.md) | The REST and Socket.IO contract, error codes, idempotency, pagination |
| [UI_PLAN.md](UI_PLAN.md) | Pages, the auction room states, frontend structure, mocks and how they get removed |
| [ENGINEERING_STANDARDS.md](ENGINEERING_STANDARDS.md) | The SDE-2 bar for code, tests, security, logging, git and CI |
| [decisions/](decisions/) | One record per decision, with the rejected options |

## 3. Working agreement

### Who writes what
The core logic is where the learning is, so I write it. Repetitive work can be handed to the manager, but
**I review every line and must be able to explain it.**

| I write it myself (core) | I can hand it to the manager (repetitive) |
|---|---|
| Bid write path and its concurrency handling | UI components and page layouts from [UI_PLAN.md](UI_PLAN.md) |
| Real-time layer: rooms, pub/sub feed, coalescer, catch-up | MSW mock handlers, fake socket simulation, seed data |
| BullMQ jobs: lifecycle, close, sweeper, settlement | Simple CRUD-style routes (listings, watchlist, notification list) |
| Ledger, holds and wallet transactions | zod schemas copied from [API.md](API.md) |
| Payment state machine and webhook handling | Test fixtures and boilerplate |
| Outbox relay and leader lock | docker-compose, ESLint, CI workflow, k6 script scaffolding |
| Idempotency middleware and rate limiter | Formatting and tidying docs |
| Refresh-token rotation with reuse detection | |

### Rules
1. **Design before code.** Before each backend phase, I re-read the matching section of [ARCHITECTURE.md](ARCHITECTURE.md). If I disagree with it, I write a new ADR first.
2. **Measure, don't guess.** Every performance claim has a load-test number from before and after.
3. **Break it on purpose.** Every backend phase ends with a failure test.
4. **Stuck rule.** Try for 30 minutes, then ask for a hint, not a solution.
5. **Explain it back.** At the end of each phase I explain what I built and why, in my own words. If I can't, the phase isn't done.
6. **Weekly check-in, every Sunday:** done, blocked, next week, and an update to the status tracker (section 12).
7. **Branches and pull requests.** One feature per branch; the manager reviews every pull request against [ENGINEERING_STANDARDS.md](ENGINEERING_STANDARDS.md).
8. **Never commit secrets.** Keys go in `.env`; `.env.example` holds placeholders.

## 4. What "SDE-2 level" means here

Working features are not enough. Every phase must also show:

| Habit | Evidence in the repo |
|---|---|
| Requirements and capacity numbers before code | [REQUIREMENTS.md](REQUIREMENTS.md), [CAPACITY.md](CAPACITY.md) |
| Decisions with alternatives and trade-offs | [decisions/](decisions/) |
| Correctness under concurrency, proven by tests | Concurrency tests in CI, k6 reports |
| Failure handling, proven by breaking things | `docs/failure-tests/` |
| Observability | Request ids in logs, `/metrics`, queue dashboard, health checks |
| Security by default | Token rotation, validation, rate limits, signed webhooks |
| Clean boundaries | Module rules enforced by lint |
| Automated quality | CI on every push |

## 5. Fixed decisions

| Area | Choice |
|---|---|
| Architecture | Modular monolith: stateless web instances plus worker instances, one codebase |
| Language | JavaScript only (no TypeScript) |
| Frontend | React, Vite, Redux Toolkit (`createAsyncThunk`), React Router, Tailwind, Socket.IO client |
| Backend | Node.js 22, Express, Socket.IO (Redis adapter), Mongoose |
| Database | MongoDB replica set (Atlas in the cloud, Docker locally), with transactions |
| Redis | Pub/sub, cache, rate limits, locks, live state, BullMQ |
| Jobs | BullMQ |
| Payments | Razorpay, test mode |
| Images | Cloudinary, signed direct uploads |
| Testing | Jest, supertest, mongodb-memory-server, Vitest, Playwright, k6 |
| CI | GitHub Actions |

## 6. Scope

Full list in [REQUIREMENTS.md](REQUIREMENTS.md).

- **MVP:** accounts with token refresh; listings with photos; scheduled auctions; live auction room; concurrency-safe bidding with anti-sniping; wallet with holds; Razorpay top-ups; notifications; watchlist; admin.
- **Stretch:** auto-bid, hot ranking, search with filters.
- **Out of scope:** microservices, mobile apps, real money, shipping.

## 7. The hard problems

| # | Problem | Concept | Phase |
|---|---|---|---|
| P1 | 1,000 bids per second on one item, exactly one valid winner, no lost update | Conditional updates, transactions, Redis Lua, hot-spot contention | 4 |
| P2 | 10,000 watchers per auction across instances, updates under 300 ms | Pub/sub, per-instance coalescing, Socket.IO adapter, catch-up | 5 |
| P3 | Auctions close on time across crashes, with anti-sniping | BullMQ delayed jobs, self-rescheduling, state machines, sweeper | 6 |
| P4 | Side effects that must happen exactly once in effect | Transactional outbox, at-least-once delivery, idempotent consumers | 6 |
| P5 | Money never created, lost or double-charged | Double-entry ledger, holds, transactions, invariants | 7 |
| P6 | Webhooks that repeat or arrive out of order | Signatures, dedupe, forward-only state machine | 8 |
| P7 | Reliable notifications without spam | Retries, backoff, dead-letter queue, debounce | 8 |
| P8 | Fast reads with correct invalidation across instances | Two-level cache, pub/sub invalidation, stampede protection | 9 |
| P9 | Two auto-bidders without an endless fight | Algorithm design under concurrency | 9 (stretch) |

## 8. Success targets

Targets only. The resume shows measured results, never targets.

| Test | Target |
|---|---|
| Concurrent bids on one auction | 1,000 bids/sec, 0 lost updates, 0 wrong winners |
| Bid API latency | p99 under 150 ms at target load |
| Sockets in one auction room | 10,000 or more across 2 web instances; update p99 under 300 ms |
| Auction close accuracy | Within 1 s of the end time, including after a worker crash |
| Duplicate payment or webhook | 100 duplicates give exactly 1 credit |
| Ledger | Balances to the paisa after a randomized stress test |
| Instance killed mid-auction | No lost bid, no stuck auction |

## 9. Phases

### Week 0: Planning review and setup (30 Dec 2026 to 3 Jan 2027)
- Read every document in section 2. Explain the life of one bid ([ARCHITECTURE.md](ARCHITECTURE.md) section 4) back to the manager.
- Repo skeleton: `frontend/`, `backend/`, `docs/`, `ops/`; ESLint and Prettier; `docker-compose.yml` (MongoDB replica set, Redis); CI running lint.
- **Done when:** I can explain the architecture diagram and every ADR in my own words, and CI is green on an empty project.

**Order inside the UI phases (agreed 30 Dec 2026):** first build every page as working UI (forms, tabs, filters,
dialogs, loading and error states) with sample data in the [API.md](API.md) shapes. Then add the slices, API calls,
MSW handlers, tokens and the fake socket. Components take data as props, so only the source of the data changes.
Phases 1 and 2 finish together, against the same "done when" lists.

### Phase 1: UI, part 1 (4 to 10 Jan)
- Design tokens and the `components/ui` kit; app layout and header.
- API client and store with async thunks, MSW setup, fake socket.
- Pages: Login, Signup, Home, Browse, **Auction room** with live fake bidding.
- **Done when:** the auction room works in mock mode with live updates, countdown, extension and race-lost states.

### Phase 2: UI, part 2 (11 to 17 Jan)
- Pages: My bids, Watchlist, Wallet with Add money, Notifications, Seller dashboard, Create listing wizard, Admin pages.
- The Dev tools panel (drop socket, lose race, empty wallet, end auction now).
- Component tests.
- **Done when:** the checklist in [UI_PLAN.md](UI_PLAN.md) section 8 is complete.

### Phase 3: Backend foundation (18 to 24 Jan)
- `web.js` and `worker.js` entry points; config validation; pino with request ids; error middleware; zod validation; health checks.
- Auth: signup, login, refresh rotation with reuse detection, logout; Socket.IO auth handshake.
- Listings with Cloudinary signed uploads.
- Integration tests in CI with a MongoDB replica set and Redis.
- Remove the MSW handlers for auth and listings.
- **Done when:** the real backend serves the auth and listing screens, and a token reuse test revokes the family.

### Phase 4: Bidding and concurrency ⭐ (25 to 31 Jan)
- Auction creation and reads. Build bid option A, load-test it, and record the failures.
- Build option B (transaction plus conditional update, `$$NOW`, anti-sniping inside the update). Idempotency middleware; bid rate limit.
- Experiment with option C (Redis Lua); compare. Update [ADR 0003](decisions/0003-bid-write-path.md) with the numbers.
- **Done when:** 1,000 bids/sec on one auction with 0 lost and 0 wrong, and the report is in `docs/load-tests/`.

### Phase 5: Real-time (1 to 7 Feb)
- Socket rooms; `feed:<id>` pub/sub; per-instance coalescer; live state in Redis; catch-up on join; viewer count; Redis adapter for `user:<id>`.
- Two web instances behind nginx.
- **Done when:** 10,000 sockets across 2 instances, update p99 under 300 ms; a client dropped for 10 s catches up correctly; a killed web instance's clients recover.

### Phase 6: Timers and the outbox ⭐ (8 to 14 Feb)
- Lifecycle queue: start, close (self-rescheduling), ending-soon; sweeper; bull-board.
- Outbox collection; relay with change streams and a leader lock; event consumers.
- **Done when:** closes within 1 s of the end time; killing the worker mid-auction loses nothing; deleting all Redis jobs only delays closes until the next sweep.

### Phase 7: Money ⭐ (15 to 21 Feb)
- Accounts, ledger transactions, holds. Bid transaction now holds and releases money. Settlement job. Cancellation releases holds. Ledger audit.
- **Done when:** a randomized stress test of thousands of bids, outbids, wins and cancels leaves every balance correct and the total at exactly 0.

### Phase 8: Payments and notifications (22 to 28 Feb)
- Razorpay top-ups with idempotency; verify call; webhook with signature check, dedupe and job processing; payment state machine.
- Notification and email queues with retries, backoff, the failed set as a dead-letter queue, and outbid debounce.
- **Done when:** 100 duplicate webhooks give 1 credit; double-clicking "Add money" makes 1 order; a failing email provider never blocks in-app notifications.

### Phase 9: Cache, events and stretch (1 to 7 Mar)
- Two-level cache with pub/sub invalidation and stampede protection; home lists; hot ranking.
- Stretch, in order: auto-bid, search with filters.
- **Done when:** an edit on one instance is visible on all instances within 1 s, and a cache stampede test shows one database read per key.

### Phase 10: Proof and launch (8 to 14 Mar)
- Full k6 suite and failure runbook with results. `/metrics`. Graceful shutdown test. Playwright end-to-end flow.
- Deploy the demo. Final README and ARCHITECTURE.
- **Mock layer fully deleted.**
- **Done when:** every target in section 8 has a measured result, the demo is live, and I can give a 15-minute walkthrough without notes.

### Buffer (15 to 21 Mar)
Anything that slipped.

## 10. Definition of done (every pull request)

- [ ] Matches the design docs, or an ADR explains the change
- [ ] Unit tests for rules; integration tests against real MongoDB and Redis
- [ ] Concurrency or failure test where it applies
- [ ] Errors use the standard shape; logs carry the request id
- [ ] Inputs validated; rate limits where abuse is possible; security checklist done if it touches input, auth or money
- [ ] Docs updated (API, data model, architecture, decisions)
- [ ] Mock handlers deleted for any endpoint the backend now serves
- [ ] CI green
- [ ] I can explain every line

## 11. Risks

| Risk | Impact | Plan |
|---|---|---|
| Scope too big, momentum fades | Unfinished project | Each phase is useful alone. Stretch goes first. Phases 3 to 7 are the core story. |
| UI phases take too long | Backend learning gets squeezed | UI is time-boxed to 2 weeks. Polishing waits until Phase 10. Repetitive UI work can go to the manager. |
| Stuck for days | Schedule slips | 30-minute rule, then a hint; raise it at the check-in |
| Free-tier limits | Load tests or the demo get blocked | Load tests run locally in Docker; the hosted demo uses demo-sized data |
| Laptop load tests aren't realistic | Weak numbers | Record the machine and setup with every number; compare before and after on the same setup |
| Copying without understanding | No real learning | Explain-it-back rule; "why" questions in every review |

## 12. Status tracker

Updated at every Sunday check-in.

| Phase | Dates | Status | Notes |
|---|---|---|---|
| Planning docs | 30 Dec | ✅ Done | All documents and 12 ADRs written |
| Week 0: Review and setup | 30 Dec to 3 Jan | In progress | |
| 1: UI part 1 | 4 to 10 Jan | Not started | |
| 2: UI part 2 | 11 to 17 Jan | Not started | |
| 3: Backend foundation | 18 to 24 Jan | Not started | |
| 4: Bidding ⭐ | 25 to 31 Jan | Not started | |
| 5: Real-time | 1 to 7 Feb | Not started | |
| 6: Timers and outbox ⭐ | 8 to 14 Feb | Not started | |
| 7: Money ⭐ | 15 to 21 Feb | Not started | |
| 8: Payments and notifications | 22 to 28 Feb | Not started | |
| 9: Cache, events, stretch | 1 to 7 Mar | Not started | |
| 10: Proof and launch | 8 to 14 Mar | Not started | |
| Buffer | 15 to 21 Mar | | |

## 13. Decision log

Full records are in [decisions/](decisions/).

| # | Date | Decision |
|---|---|---|
| 0001 | 30 Dec 2026 | Modular monolith with web and worker processes |
| 0002 | 30 Dec 2026 | Bids over REST; sockets only push |
| 0003 | 30 Dec 2026 | Bid write path: transaction with a conditional update (proposed, to be measured) |
| 0004 | 30 Dec 2026 | Live feed via Redis pub/sub with per-instance coalescing |
| 0005 | 30 Dec 2026 | BullMQ delayed jobs plus a sweeper for auction timers |
| 0006 | 30 Dec 2026 | Double-entry ledger with holds |
| 0007 | 30 Dec 2026 | Transactional outbox for side effects |
| 0008 | 30 Dec 2026 | Short access token plus rotating refresh cookie |
| 0009 | 30 Dec 2026 | RTK Query for server state (superseded by 0011) |
| 0010 | 30 Dec 2026 | UI first, against mocks that follow the API contract |
| 0011 | 30 Dec 2026 | `createAsyncThunk` and normalized slices for server state |
| 0012 | 30 Dec 2026 | A `rev` number on every auction change |
| | 30 Dec 2026 | Project name: BidStream |
| | 30 Dec 2026 | All pages as UI with sample data first; slices and API calls after (section 9) |

## 14. What goes on the resume

Written only after the measurements are real. Draft:

> **BidStream**: Real-time Auction Platform · React, Node.js, Socket.IO, MongoDB, Redis, BullMQ
> - Horizontally scalable modular monolith handling _N_ bids/sec on a single auction with zero lost updates (k6-verified)
> - Live bidding for _N_ concurrent sockets per auction, using Redis pub/sub with per-instance coalescing
> - Auction closes on BullMQ delayed jobs with anti-sniping and a crash-safe sweeper; side effects through a transactional outbox
> - Double-entry wallet ledger with holds, idempotent payments and deduplicated webhooks
