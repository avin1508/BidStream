# BidStream: Capacity Estimation

Back-of-the-envelope numbers used to check the design before writing code.
These are **assumptions for a believable mid-size auction site**, not real business data.
Every number that matters gets checked again with a load test in the build phases.

## 1. Assumptions

| Item | Value |
|---|---|
| Registered users | 200,000 |
| Daily active users (DAU) | 20,000 |
| Peak concurrent users online | 5,000 |
| New auctions per day | 5,000 |
| Average auction length | 2 days |
| Average bids per auction | 30 |
| Auction page views per DAU per day | 30 |
| Peak traffic vs average | 10x |
| Hot auction (stress case) | 10,000 watchers, 1,000 bids/sec in the final minute |

## 2. Traffic

**Live auctions at any moment:** 5,000 new per day × 2 days = **about 10,000 live auctions**.

**Bids:**
- 5,000 auctions/day × 30 bids = 150,000 bids/day
- 150,000 / 86,400 s = **about 1.7 bids/sec on average**
- Peak (10x) = **about 17 bids/sec across the whole site**
- Hot spot: **1,000 bids/sec on a single auction**. This is the hard case, because all of it hits one document.

> Lesson: the site-wide load is small. The real problem is **contention on one hot record**, not total volume. That decides the design of the bid write path.

**Reads:**
- 20,000 DAU × 30 views = 600,000 auction views/day = about 7/sec on average, **about 70/sec at peak**
- List pages (home, browse) are about the same again
- Reads are cheap if the item details are cached and the live price comes from Redis.

## 3. Real-time fan-out (the number that shapes the real-time design)

Hot auction: 10,000 watchers, 1,000 bids/sec.

| Strategy | Messages per second | Bandwidth (about 250 bytes each) |
|---|---|---|
| Send every bid to every watcher | 1,000 × 10,000 = **10,000,000/s** | about 2.5 GB/s. Impossible. |
| Coalesce: send the latest state 4 times a second | 4 × 10,000 = **40,000/s** | about 10 MB/s (80 Mbps). Fine. |

> Lesson: watchers need the **latest price**, not every bid. Coalescing cuts fan-out by 250x. This is why the live feed sends throttled snapshots, plus a short list of the latest bids inside each snapshot.

**Sockets per instance:** a Node process holds roughly 10 to 20 KB per idle Socket.IO connection.
10,000 sockets is about 100 to 200 MB. Two web instances carry the stress case with room to spare.
The limit to watch is CPU for serializing and sending, not memory.

## 4. Storage (MongoDB)

| Data | Per day | Per year | Notes |
|---|---|---|---|
| Bids | 150,000 × about 400 B (with indexes) = 60 MB | about 22 GB | Append-only |
| Ledger transactions | about 2 per bid (hold, then release or capture) = 300,000 × 400 B = 120 MB | about 44 GB | **Grows fastest** |
| Auctions and listings | 5,000 × about 3 KB = 15 MB | about 5.5 GB | Photos live in Cloudinary, not in MongoDB |
| Notifications | about 100,000 × 300 B = 30 MB | about 11 GB | Can expire after 90 days with a TTL index |

> Lesson: the ledger, not bids, is the largest collection. At real scale, settled transactions older than a year would be archived to cheaper storage. For this project we only note it.

**Free-tier reality:** Atlas free is 512 MB. Load tests create millions of documents, so they run against **local MongoDB in Docker**, never against Atlas.

## 5. Redis memory

| Use | Estimate |
|---|---|
| Live state for 10,000 auctions (hash with price, seq, leader, end time) | 10,000 × about 300 B = 3 MB |
| Last 20 bids per live auction | 10,000 × 20 × about 120 B = 24 MB |
| Cached item details | 10,000 × about 2 KB = 20 MB |
| BullMQ jobs (start, close, ending-soon per auction) | 30,000 × about 1 KB = 30 MB |
| Rate limits, viewer counts, idempotency, locks | under 10 MB |
| **Total** | **under 100 MB** |

Free hosted Redis is often 25 to 30 MB, so the hosted demo runs with demo-sized data and load tests run locally.

## 6. The bottleneck to test first

1. **One hot auction document** taking 1,000 conditional writes per second. MongoDB locks at the document level, so these writes queue up behind each other. Expected: hundreds to a few thousand per second, depending on hardware and on whether a transaction wraps the write. **Measure it in the bidding phase.**
2. **Fan-out CPU** for 10,000 sockets. Measure it in the real-time phase.
3. Everything else (site-wide reads, storage, Redis) is comfortably within limits.

## 7. What changes at 10x

| Pressure | Response |
|---|---|
| 10x hot-auction bids (10,000/s on one item) | Move the hot path to a Redis Lua sequencer per auction, persisting to MongoDB asynchronously ([ADR 0003](decisions/0003-bid-write-path.md), option C) |
| 10x watchers (100,000 on one auction) | More web instances; lower the update rate for far-away clients; consider an edge pub/sub service |
| 10x storage | Archive old ledger and bids; shard by auction id |
| 10x reads | CDN for item pages and images; read replicas for history queries |
