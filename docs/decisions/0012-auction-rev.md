# 0012. A `rev` number on every auction change

- Status: Accepted
- Date: 2026-12-30

## Context
Clients must drop old data: socket messages can repeat, and a slow REST response can arrive after a newer socket message.
The first design used `seq` for this. But `seq` only goes up when a bid is accepted, so a start or a cancel
carries the same `seq` as before and the client would ignore it.

## Options
1. **Raise `seq` on every change.** One number, but bid history then has gaps, and clients could not tell a missed bid from a status change.
2. **Compare `seq` and `status` together.** No new field, but the client needs to know the order of statuses, and any future change without a bid breaks it again.
3. **A second number, `rev`**, that goes up by 1 on every change to the auction. `seq` keeps ordering bids only.

## Decision
Option 3.
- Every update to an auction document adds 1 to `rev` in the same conditional update.
- Every payload that carries auction state includes `rev`.
- The client ignores a payload whose `rev` is **lower** than the one it has. An equal `rev` is the same state, so applying it again is harmless.
- New bids are still deduplicated by `seq`.

## Consequences
- One rule covers REST responses, socket messages and reconnects.
- Every new auction update must remember to raise `rev`. This is checked in review.
- `viewerCount` is not part of the auction document, so it does not change `rev`.
