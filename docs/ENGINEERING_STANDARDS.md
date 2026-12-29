# BidStream: Engineering Standards

The bar every pull request has to meet. These are the habits that separate a demo from an
SDE-2 level codebase.

## 1. Code organization

- JavaScript (ES modules), Node 22. No TypeScript; JSDoc on public service functions where types help.
- Backend layout:
  ```
  backend/src/
    web.js  worker.js          entry points
    config/                    env (validated at startup), logger, mongo, redis
    common/                    errors, validate, money, time, ids, asyncContext
    infra/                     eventBus, pubsub, queues, cache, rateLimit, idempotency, leaderLock
    modules/<name>/            <name>.routes.js  .controller.js  .service.js  .model.js
                               .schemas.js  .events.js  .jobs.js  __tests__/
  ```
- **Layers:**
  - Routes declare middleware only.
  - Controllers translate HTTP ↔ service calls and hold no logic.
  - Services hold the logic and know nothing about `req` or `res`.
  - Models are imported only by their own module.
- Module boundaries are enforced with an ESLint `no-restricted-imports` rule. Any `modules/*/*.model.js` import from another module fails the lint.
- Pure rules (price checks, state transitions, ledger line building) live in plain functions with no I/O, so they're trivially unit-tested.

## 2. Configuration

- All config comes from environment variables, validated with zod when the process starts. A missing or invalid variable **stops the process with a clear message** (fail fast).
- `.env.example` lists every variable with a placeholder. `.env` is never committed.

## 3. API design

- Follow [API.md](API.md): `/api/v1`, cursor pagination, one error shape, idempotency keys on money and bid routes.
- Validate every input at the edge with zod. Strip unknown fields.
- Correct status codes. Never return 200 with an error inside.

## 4. Errors

- Services throw `AppError(code, httpStatus, message, details)`. One error middleware turns it into the standard error shape.
- Unexpected errors are logged with a stack trace and the request id, and return `500 INTERNAL` with no internals.
- Never swallow an error silently. If an error is deliberately ignored, a comment says why.

## 5. Data and concurrency rules

- Money is integer paise. One `money.js` module formats and parses it. No floats anywhere near money.
- Any check-then-write on shared data is a **conditional update** or runs inside a **transaction**. "Read, decide in JS, then write" on shared data is rejected in review.
- Transactions use `session.withTransaction()` (which retries transient errors) with `writeConcern: majority`.
- Every state change is a transition from an **expected** state (`{ _id, status: 'live' }`), so repeating it does nothing.
- Every job and event consumer is idempotent. It uses a natural key, `eventId`, or a unique index.
- Time decisions that affect fairness use the database clock (`$$NOW`), not `Date.now()` on an instance.

## 6. Logging and observability

- pino JSON logs. Every line carries `requestId` (or `jobId` / `eventId` in workers).
- Log levels:
  - `error`: needs a human
  - `warn`: degraded but handled
  - `info`: business events (bid accepted, auction closed)
  - `debug`: development detail
- Never log passwords, tokens, full card or payment payloads, or `.env` values.
- New features add their metrics (counter for outcomes, histogram for latency).

## 7. Security checklist (every PR that touches input, auth or money)

- [ ] Input validated and size-limited
- [ ] Authorization checked on the server (ownership or role), not only in the UI
- [ ] Rate limit where abuse is possible
- [ ] No secrets in code, logs or responses
- [ ] Cookies: `httpOnly`, `Secure`, `SameSite=Strict`
- [ ] Webhooks verify signatures before doing anything

## 8. Testing strategy

| Level | Tool | What | Where it runs |
|---|---|---|---|
| Unit | Jest | Pure rules: bid validation, state transitions, ledger lines, money formatting, coalescer | CI, every push |
| Integration | Jest + supertest + mongodb-memory-server (**replica set**) + Redis in a Docker service | Routes end to end, transactions, idempotency, error codes | CI, every push |
| Concurrency | Jest, firing many requests with `Promise.all` | 200 simultaneous bids → exactly one winner per price step, ledger balanced | CI, every push |
| Contract | Jest | Responses match [API.md](API.md) shapes (zod schemas shared with the mocks) | CI |
| Frontend | Vitest + Testing Library | Components with tricky states (Countdown, BidPanel) | CI |
| End to end | Playwright | Sign up → add money → bid → get outbid → win | Before each release |
| Load | k6 | Targets in [PROJECT_PLAN.md](PROJECT_PLAN.md) section 8 | Locally, in Docker, per phase |
| Failure | Scripts in `ops/chaos/` | Kill a web instance, kill a worker, restart Redis, slow MongoDB | Per phase, results written down |

A bug fix starts with a failing test that reproduces it.

## 9. Git workflow

- `main` is always deployable. Work happens on branches: `feat/bidding-atomic`, `fix/countdown-drift`, `docs/adr-0003`.
- Commit messages follow Conventional Commits: `feat(bidding): add conditional update for bids`.
- Small commits, each one building and passing tests.
- Every merge goes through a pull request with the template below. CI must be green.

### Pull request template
```
## What
## Why
## How I tested it (commands, numbers)
## Trade-offs and what could break
## Checklist
- [ ] Tests added or updated
- [ ] Docs updated (API, data model, decisions)
- [ ] Security checklist (if input, auth or money)
- [ ] Mock handlers removed for any endpoint now served by the backend
- [ ] I can explain every line
```

## 10. CI (GitHub Actions)

On every push and pull request: install, lint, unit and integration tests (with Redis as a service container), frontend tests, build.
A failing check blocks the merge.

## 11. Performance habits

- No unbounded queries. Every list uses a limit and a cursor.
- Add an index together with the query that needs it, and write down why in [DATA_MODEL.md](DATA_MODEL.md). Check with `explain()`.
- No N+1 queries. Batch lookups, or denormalize what list pages need.
- Measure before optimizing. Write the numbers down.

## 12. Documentation habits

- A decision with real alternatives gets an ADR in [decisions/](decisions/).
- [ARCHITECTURE.md](ARCHITECTURE.md), [API.md](API.md) and [DATA_MODEL.md](DATA_MODEL.md) change in the same pull request as the code they describe.
- Load-test and failure-test results go in `docs/load-tests/` and `docs/failure-tests/` with the date, the machine and the exact command.
