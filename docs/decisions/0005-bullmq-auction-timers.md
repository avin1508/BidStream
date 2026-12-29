# 0005. BullMQ delayed jobs plus a sweeper for auction timers

- Status: Accepted
- Date: 2026-12-30

## Context
Thousands of auctions must start and close at exact times, even across crashes and restarts. Anti-sniping can move an end time later at any moment.

## Options
1. **`setTimeout` in a process.** Lost on restart; doesn't work across instances.
2. **Cron polling every few seconds** (find auctions past their end time). Simple and robust, but adds up to the polling interval of delay, plus a query load that grows with the number of auctions.
3. **BullMQ delayed jobs** (one close job per auction). Durable in Redis, precise, spreads across workers, retries on failure.
4. **Option 3 plus a slow sweeper** that rebuilds any missing work from MongoDB.

## Decision
Option 4.

- The close job **re-reads the stored end time when it fires**. If anti-sniping extended the auction, the job re-adds itself for the remaining time. Nothing has to cancel or move a job when a bid extends the auction, so there's no race between "move the job" and "the job fires".
- Every transition is conditional on the expected state, so a duplicate job does nothing.
- A sweeper runs every 60 s as the safety net.

## Consequences
- Normal closes happen within about 1 s of the end time.
- In the worst case (all Redis jobs lost), auctions close about 60 s late instead of never.
- BullMQ needs Redis persistence (AOF) set up in production-like environments.
