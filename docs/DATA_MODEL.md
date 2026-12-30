# BidStream: Data Model

MongoDB collections, grouped by the module that owns them, plus the Redis keys.
**Every index has a reason.** An index that no query uses only slows writes down.

Conventions:
- Money is an integer number of paise (`amountPaise`).
- Times are `Date` in UTC.
- Ids are ObjectIds unless noted.
- Every collection has `createdAt` (and `updatedAt` where documents change).

---

## auth / users

### users
| Field | Type | Notes |
|---|---|---|
| email | string | lowercase, trimmed |
| passwordHash | string | bcrypt; never returned by the API |
| name | string | 1 to 50 characters |
| role | `user` \| `admin` | signup always creates `user` |
| status | `active` \| `banned` | |
| avatarUrl | string? | |

| Index | Why |
|---|---|
| `{ email: 1 }` unique | Log in by email; stops duplicate accounts even when two signups race |

### refreshTokens
| Field | Type | Notes |
|---|---|---|
| userId | ObjectId | |
| familyId | string | All tokens produced by rotating one login share it |
| tokenHash | string | SHA-256 of the token; the raw token is never stored |
| expiresAt | Date | 30 days |
| usedAt | Date? | Set when it is rotated |
| revokedAt | Date? | |

| Index | Why |
|---|---|
| `{ tokenHash: 1 }` unique | Look up the presented token |
| `{ familyId: 1 }` | Revoke a whole family when reuse is detected |
| `{ expiresAt: 1 }` TTL (expireAfterSeconds 0) | MongoDB deletes expired tokens on its own |

## listings

### listings
| Field | Type | Notes |
|---|---|---|
| sellerId | ObjectId | |
| title | string | 3 to 100 characters |
| description | string | up to 5,000 characters |
| category | string | from a fixed list (`electronics`, `fashion`, `collectibles`, `home`, `sports`, `other`) |
| condition | `new` \| `like_new` \| `good` \| `fair` | |
| images | `[{ publicId, url, thumbUrl, width, height }]` | 1 to 6 |
| status | `draft` \| `active` \| `archived` | |

| Index | Why |
|---|---|
| `{ sellerId: 1, createdAt: -1 }` | Seller's "my listings" page, newest first |

## auctions

### auctions
| Field | Type | Notes |
|---|---|---|
| listingId | ObjectId | |
| sellerId | ObjectId | Copied from the listing so the bid check needs no lookup |
| title, coverImageUrl, category | | **Copied from the listing** for list pages (read-heavy, so we denormalize) |
| startingPricePaise | int | |
| minIncrementPaise | int | |
| currentPricePaise | int | starts equal to `startingPricePaise - minIncrementPaise`, so the first bid must be at least the starting price. Internal only: the API returns `null` until the first bid |
| leaderId | ObjectId? | Current highest bidder |
| leaderName | string? | Masked ("Ri***a") for public display |
| bidCount | int | |
| seq | int | Increases by 1 with each accepted bid; orders bids for clients |
| rev | int | Increases by 1 with every change to this document; clients use it to drop old data |
| startsAt, endsAt | Date | `endsAt` can move later because of anti-sniping |
| originalEndsAt | Date | For the 10-minute extension cap |
| status | `scheduled` \| `live` \| `ended` \| `settled` \| `unsold` \| `cancelled` | |
| winnerId | ObjectId? | Set on close |
| finalPricePaise | int? | |
| cancelReason | string? | Set on cancel; shown to users |
| closedAt, settledAt | Date? | |

| Index | Why |
|---|---|
| `{ status: 1, endsAt: 1 }` | "Ending soon" lists and the sweeper (live and past their end time) |
| `{ status: 1, startsAt: 1 }` | Sweeper: scheduled but past their start time |
| `{ listingId: 1 }` unique, partial (status is `scheduled`, `live`, `ended` or `settled`) | One auction per listing, so an item is never sold twice. After `unsold` or `cancelled` it can be auctioned again. `$in` in a partial index needs MongoDB 6.0 or later |
| `{ status: 1, category: 1, endsAt: 1 }` | Browse with a category filter, sorted by ending soon |
| `{ sellerId: 1, createdAt: -1 }` | Seller dashboard |
| `{ title: 'text' }` | Basic text search (Atlas Search is a stretch goal) |

The bid update filters on `_id` only, so it needs no extra index. Its other conditions are checked on the single matched document.

## bidding

### bids
| Field | Type | Notes |
|---|---|---|
| auctionId | ObjectId | |
| bidderId | ObjectId | |
| bidderName | string | masked |
| amountPaise | int | |
| seq | int | The auction's `seq` after this bid |
| source | `manual` \| `auto` | |
| idempotencyKey | string | From the request header |

Only **accepted** bids are stored. Rejected attempts are counted in metrics, not in the database.

| Index | Why |
|---|---|
| `{ auctionId: 1, seq: 1 }` unique | Bid history in order; catch-up "bids after seq X"; **a safety net** in case two writers ever produce the same seq |
| `{ bidderId: 1, createdAt: -1 }` | "My bids" page |
| `{ bidderId: 1, idempotencyKey: 1 }` unique | A retried request can never create a second bid |

### autoBids (stretch)
| Field | Type |
|---|---|
| auctionId, userId | ObjectId |
| maxPaise | int |
| active | bool |

| Index | Why |
|---|---|
| `{ auctionId: 1, userId: 1 }` unique | One auto-bid per user per auction |
| `{ auctionId: 1, active: 1, maxPaise: -1 }` | Find the strongest active auto-bidders for an auction |

## wallet

### accounts
| Field | Type | Notes |
|---|---|---|
| _id | string | Readable id, for example `user:<userId>:available`, `platform:revenue` |
| ownerId | ObjectId? | null for platform and external accounts |
| kind | `available` \| `held` \| `revenue` \| `external` | |
| balancePaise | int | Cached balance, updated **in the same transaction** as each ledger transaction |
| allowNegative | bool | Only `external:*` may go below 0 |

| Index | Why |
|---|---|
| `_id` | Every lookup is by readable id |
| `{ ownerId: 1 }` | Load a user's accounts for the wallet page |

### ledgerTransactions
| Field | Type | Notes |
|---|---|---|
| type | `topup` \| `hold` \| `release` \| `capture` \| `refund` | |
| idempotencyKey | string | For example `bid:<bidId>:hold`, `payment:<providerPaymentId>` |
| lines | `[{ accountId, amountPaise }]` | Signed amounts; **must sum to 0** |
| ref | `{ kind, id }` | The bid, auction or payment that caused it |

| Index | Why |
|---|---|
| `{ idempotencyKey: 1 }` unique | The same money movement can never be applied twice |
| `{ 'lines.accountId': 1, createdAt: -1 }` | Transaction history for one account |

### holds
| Field | Type | Notes |
|---|---|---|
| userId, auctionId | ObjectId | |
| amountPaise | int | |
| status | `active` \| `released` \| `captured` | |

| Index | Why |
|---|---|
| `{ userId: 1, auctionId: 1 }` unique, partial `{ status: 'active' }` | At most one active hold per user per auction |
| `{ auctionId: 1, status: 1 }` | Release every hold when an auction is cancelled; sweeper checks |

## payments

### payments
| Field | Type | Notes |
|---|---|---|
| userId | ObjectId | |
| amountPaise | int | |
| provider | `razorpay` | |
| providerOrderId | string | |
| providerPaymentId | string? | |
| status | `created` \| `authorized` \| `captured` \| `credited` \| `failed` | Only forward transitions are allowed |
| idempotencyKey | string | |

| Index | Why |
|---|---|
| `{ providerOrderId: 1 }` unique | The webhook finds the payment by order id |
| `{ userId: 1, idempotencyKey: 1 }` unique | Double-clicking "Add money" creates one order |
| `{ userId: 1, createdAt: -1 }` | Payment history |

### webhookEvents
| Field | Type |
|---|---|
| providerEventId | string |
| type | string |
| payload | object |
| processedAt | Date? |

| Index | Why |
|---|---|
| `{ providerEventId: 1 }` unique | Drops duplicate deliveries |

## notifications

### notifications
| Field | Type |
|---|---|
| userId | ObjectId |
| type | `outbid` \| `ending_soon` \| `won` \| `lost` \| `sold` \| `topup` |
| data | object (auctionId, title, price, and so on) |
| readAt | Date? |
| eventId | string |

| Index | Why |
|---|---|
| `{ userId: 1, createdAt: -1 }` | Notification list |
| `{ userId: 1, readAt: 1 }` | Unread count |
| `{ userId: 1, eventId: 1 }` unique | At-least-once events can't create duplicates |
| `{ createdAt: 1 }` TTL 90 days | Old notifications clean themselves up |

## watchlist

### watches
| Index | Why |
|---|---|
| `{ userId: 1, auctionId: 1 }` unique | Watch once; "my watchlist" |
| `{ auctionId: 1 }` | Find watchers for "ending soon" notifications |

## infra

### outbox
| Field | Type | Notes |
|---|---|---|
| eventId | string (UUID) | Consumers deduplicate by this |
| type | string | `bid.accepted`, `auction.ended`, … |
| payload | object | |
| publishedAt | Date? | Set by the relay |

| Index | Why |
|---|---|
| `{ publishedAt: 1, createdAt: 1 }` | Polling fallback: unpublished events, oldest first |
| `{ createdAt: 1 }` TTL 7 days, partial on published events | Published events are cleaned up |

### idempotencyRecords
| Field | Type | Notes |
|---|---|---|
| key | string | `<userId>:<route>:<Idempotency-Key>` |
| requestHash | string | Same key with a different body returns 422 |
| status | `in_progress` \| `done` | |
| response | `{ status, body }` | Replayed on retry |

| Index | Why |
|---|---|
| `{ key: 1 }` unique | One record per request |
| `{ createdAt: 1 }` TTL 24 h | Keys only need to live as long as retries do |

---

## Redis keys

| Key | Type | TTL | Purpose |
|---|---|---|---|
| `live:<auctionId>` | hash | none while live; 1 h after end | Current price, leader, seq, rev, end time, bid count (fast path) |
| `bids:<auctionId>` | list | same as above | Last 20 bids (LPUSH + LTRIM) for catch-up |
| `feed:<auctionId>` | pub/sub channel | | Live feed to every web instance |
| `cache:invalidate` | pub/sub channel | | Tells every instance to drop an L1 cache entry |
| `cache:auction:<id>` | string (JSON) | 10 min | Item details (L2) |
| `cache:home:<list>` | string (JSON) | 5 s | Home page lists |
| `hot:auctions` | sorted set | | Hot ranking |
| `viewers:<auctionId>` | hash `instanceId → count\|ts` | 60 s | Viewer count across instances |
| `rate:<scope>:<id>` | sorted set | window length | Sliding-window rate limits |
| `idem:<key>` | string | 30 s | Short lock while a request with that key is in progress |
| `lock:outbox-relay` | string | 10 s, renewed | One outbox relay at a time |
| `bull:*` | BullMQ | | Queues: `auction-lifecycle`, `settlement`, `notifications`, `email`, `payments`, `media`, `maintenance`, `events` |
| `socket.io#*` | adapter channels | | Socket.IO Redis adapter |
