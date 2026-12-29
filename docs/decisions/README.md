# Architecture Decision Records

One short file per decision that had real alternatives. It records what was chosen, what was
rejected, and why, so the reasoning survives after the code changes.

| # | Decision | Status |
|---|---|---|
| [0001](0001-modular-monolith.md) | Modular monolith with web and worker processes | Accepted |
| [0002](0002-bids-over-rest-push-over-sockets.md) | Bids over REST, sockets only push | Accepted |
| [0003](0003-bid-write-path.md) | Bid write path: transaction with a conditional update | Proposed, to be measured |
| [0004](0004-live-feed-pubsub-coalescing.md) | Live feed via Redis pub/sub with per-instance coalescing | Accepted |
| [0005](0005-bullmq-auction-timers.md) | BullMQ delayed jobs plus a sweeper for auction timers | Accepted |
| [0006](0006-ledger-and-holds.md) | Double-entry ledger with holds | Accepted |
| [0007](0007-outbox-for-side-effects.md) | Transactional outbox for side effects | Accepted |
| [0008](0008-auth-tokens.md) | Short access token plus rotating refresh cookie | Accepted |
| [0009](0009-rtk-query-server-state.md) | RTK Query for server state on the frontend | Superseded by 0011 |
| [0010](0010-ui-first-with-contract-mocks.md) | UI first, against mocks that follow the API contract | Accepted |
| [0011](0011-async-thunks-server-state.md) | createAsyncThunk and slices for server state on the frontend | Accepted |
| [0012](0012-auction-rev.md) | A `rev` number on every auction change | Accepted |

## Template

```markdown
# NNNN. Title

- Status: Proposed | Accepted | Superseded by NNNN
- Date: YYYY-MM-DD

## Context
What problem, and what forces (load, correctness, cost, time).

## Options
1. ...
2. ...

## Decision
What we chose.

## Consequences
What gets easier, what gets harder, and when we would revisit this.
```
