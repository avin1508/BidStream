# 0006. Double-entry ledger with holds

- Status: Accepted
- Date: 2026-12-30

## Context
Users top up a wallet, bids lock money, outbids unlock it, wins pay the seller minus a fee.
Money must never be created, lost or moved twice, including on retries and crashes.

## Options
1. **A `balance` field on the user, changed with `$inc`.** Simple, but no history and no way to prove the books are right. A bug leaves no trace.
2. **Single-entry transaction log plus balance.** History exists, but nothing guarantees that every debit has a matching credit.
3. **Double-entry ledger.** Every movement is a transaction whose lines sum to zero across accounts (`available`, `held`, `revenue`, `external`). Cached balances are updated in the same MongoDB transaction. Holds are a transfer from `available` to `held`.

## Decision
Option 3, with:
- integer paise
- conditional decrements so balances can't go below zero
- a unique `idempotencyKey` per transaction
- a sweeper audit that checks all balances sum to zero

## Consequences
- The books can be proven correct at any time, and every rupee has a trail.
- Two writes per movement plus a transaction. That's acceptable at our volume.
- The ledger becomes the fastest-growing collection ([CAPACITY.md](../CAPACITY.md) section 4). At real scale it would be archived by age.
