# 0007. Transactional outbox for side effects

- Status: Accepted
- Date: 2026-12-30

## Context
After a bid commits, other things must happen: notify the outbid user, run auto-bid, update the hot ranking. After an auction ends, settlement must run.
If we commit and then crash before enqueueing, the side effect is lost. If we enqueue first and the commit fails, we act on something that never happened. This is the dual-write problem.

## Options
1. **Enqueue after commit, hope nothing crashes in between.** Simple, and occasionally wrong.
2. **Enqueue inside the transaction.** Not possible: Redis isn't part of a MongoDB transaction.
3. **Outbox.** Insert an event row into `outbox` in the same transaction. A relay reads new rows (change stream, with polling as a fallback), enqueues BullMQ jobs, and marks the rows as published.

## Decision
Option 3 for every side effect that must happen. The real-time fast path (publish to `feed:<id>` right after commit) stays best-effort, because screens self-repair ([ADR 0004](0004-live-feed-pubsub-coalescing.md)).

## Consequences
- Side effects are guaranteed, at-least-once. Every consumer must be idempotent (keyed by `eventId`).
- One extra insert per transaction, and a relay process to run. The relay uses a Redis leader lock so exactly one runs.
- A few tens of milliseconds of delay for side effects, which is fine for notifications and settlement.
