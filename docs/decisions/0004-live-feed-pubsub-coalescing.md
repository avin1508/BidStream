# 0004. Live feed via Redis pub/sub with per-instance coalescing

- Status: Accepted
- Date: 2026-12-30

## Context
A hot auction has 10,000 watchers spread over several web instances, and bids land on any instance.
Sending every bid to every watcher means 10 million messages per second ([CAPACITY.md](../CAPACITY.md) section 3).

## Options
1. **Socket.IO Redis adapter for everything** (`io.to(room).emit` on the instance that took the bid). Simple, but each bid is broadcast separately. The instance that takes a bid can't merge it with bids that landed on other instances, so there's no way to coalesce.
2. **Coalesce on the instance that took the bid.** Same problem: each instance only sees its own share of the bids.
3. **Redis pub/sub channel per auction.** Every bid is published to `feed:<auctionId>`. **Every** web instance subscribes, keeps the latest state per room, and every 250 ms emits one snapshot to its **local** sockets only (`io.local`).

## Decision
Option 3 for the high-volume auction feed. The Socket.IO Redis adapter is still used for low-volume, user-targeted messages (`user:<id>` rooms).

## Consequences
- Fan-out drops from about 10 million to about 40,000 messages per second in the stress case.
- Clients get snapshots plus the latest few bids, not every bid. That is fine, because the latest price is what matters.
- Each instance subscribes only to channels for rooms it actually has sockets in, so subscriptions stay small.
- Pub/sub is fire-and-forget. A missed message is repaired by the next snapshot or by catch-up on reconnect.
