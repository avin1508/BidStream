# 0003. Bid write path: transaction with a conditional update

- Status: **Proposed.** Confirmed or replaced by measurements in the bidding phase (and again when the wallet joins).
- Date: 2026-12-30

## Context
A hot auction can take 1,000 bids per second on **one document**. Each bid must:
- check that the auction is live and not ended
- check the amount, the seller and the current leader
- hold the bidder's money
- release the previous leader's hold
- record the bid

All of that must happen without lost updates. See [CAPACITY.md](../CAPACITY.md) section 6.

## Options
| | Option | Correct? | Speed on a hot spot | Complexity |
|---|---|---|---|---|
| A | Read, check in JS, write | **No.** Races give two leaders or lost bids. | Fast | Low |
| B | MongoDB transaction: conditional `findOneAndUpdate` on the auction (with `$$NOW`), hold and release in the wallet, insert the bid, write the outbox | Yes, strongly consistent | Serializes on the auction document; write conflicts cause retries | Medium |
| C | Redis Lua sequencer per auction: atomic check-and-set in Redis, append to a Redis Stream, worker persists to MongoDB | Yes, if Redis is durable enough | Much faster | High: two sources of truth, replay and recovery logic |

## Decision
Start with **B**.

Build **A** first on purpose and load-test it, to see the failure with real numbers. Then build B.
Build C as an experiment and compare. Keep C only if B misses the target (1,000 bids/sec with p99 under 150 ms) on the test setup.

## Consequences
- Correctness comes for free from the database; the code stays explainable.
- If B is too slow, the fallback is known and isolated behind `bidding.service.placeBid()`, so callers don't change.
- The measured results are linked here when this record becomes Accepted.
