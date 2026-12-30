# BidStream: API Contract

The contract between frontend and backend. **The UI's mock layer follows this file exactly**, so
the real backend can replace the mocks without UI changes. Change this file first, then the code.

## Conventions

| Topic | Rule |
|---|---|
| Base path | `/api/v1` |
| Format | JSON. Money is integer paise (`amountPaise`). Times are ISO 8601 UTC strings. |
| Auth | `Authorization: Bearer <accessToken>`. The refresh token is an httpOnly cookie on `/api/v1/auth`. |
| Idempotency | `Idempotency-Key: <uuid>` is **required** on `POST /auctions/:id/bids`, `POST /wallet/topups` and `POST /auctions`. A retry with the same key returns the stored response. The same key with a different body returns `422 IDEMPOTENCY_KEY_REUSED`. |
| Pagination | `?limit=20&cursor=<opaque>` → `{ "items": [...], "nextCursor": "…" \| null }`. Cursors, never page numbers. |
| Request id | Every response has `X-Request-Id`. Error bodies include it too. |
| Rate limits | `429` with a `Retry-After` header and `error.details.retryAfterSeconds` in the body |

### Error shape
```json
{
  "error": {
    "code": "BID_TOO_LOW",
    "message": "Someone bid ₹1,500 first. The minimum bid is now ₹1,550.",
    "details": { "currentPricePaise": 150000, "minNextBidPaise": 155000 },
    "requestId": "a1b2c3"
  }
}
```

### Error codes
| HTTP | Code | When |
|---|---|---|
| 400 | `VALIDATION_FAILED` | Body or query fails the schema; `details.fields` lists the problems |
| 401 | `UNAUTHENTICATED` | Missing, invalid or expired access token |
| 401 | `INVALID_CREDENTIALS` | Wrong email or password (same message for both) |
| 401 | `REFRESH_REUSED` | A rotated refresh token was used again; the session family is revoked |
| 403 | `FORBIDDEN` | Logged in, but not allowed (not the owner, not an admin, banned) |
| 403 | `SELLER_CANNOT_BID` | Bidding on your own auction |
| 404 | `NOT_FOUND` | |
| 409 | `EMAIL_TAKEN` | Signup with an existing email |
| 409 | `BID_TOO_LOW` | Amount is below the current price plus the increment (including losing a race) |
| 409 | `ALREADY_LEADING` | You are already the highest bidder |
| 409 | `AUCTION_NOT_LIVE` | Not started, ended or cancelled; `details.status` says which |
| 409 | `INVALID_STATE` | The action does not fit the current state: a seller cancelling after the start, or anyone cancelling an auction that is settled, unsold or already cancelled |
| 409 | `LISTING_IN_USE` | The listing already has an auction that is scheduled, live, ended or settled |
| 402 | `INSUFFICIENT_FUNDS` | Not enough available balance; `details.availablePaise` and `details.neededPaise` |
| 422 | `IDEMPOTENCY_KEY_REUSED` | Same key, different body |
| 429 | `RATE_LIMITED` | |
| 500 | `INTERNAL` | Unexpected; details are only in the logs |

---

## Auth

| Method | Path | Auth | Body | Response |
|---|---|---|---|---|
| POST | `/auth/signup` | | `{ name, email, password }` | `201 { user, accessToken }` + refresh cookie |
| POST | `/auth/login` | | `{ email, password }` | `200 { user, accessToken }` + refresh cookie |
| POST | `/auth/refresh` | cookie | | `200 { user, accessToken }` + new refresh cookie |
| POST | `/auth/logout` | cookie | | `204`, clears the cookie, revokes the family |
| GET | `/auth/me` | ✓ | | `200 { user }` |

`user` = `{ id, name, email, role, avatarUrl }`

## Uploads

| Method | Path | Auth | Response |
|---|---|---|---|
| POST | `/uploads/sign` | ✓ | `{ cloudName, apiKey, timestamp, signature, folder }`. The browser uploads straight to Cloudinary with these. |

## Listings

| Method | Path | Auth | Body / query | Response |
|---|---|---|---|---|
| POST | `/listings` | ✓ | `{ title, description, category, condition, images: [{ publicId, url, width, height }] }` | `201 { listing }` |
| GET | `/listings/mine` | ✓ | `?cursor` | `{ items: [listing], nextCursor }` |
| GET | `/listings/:id` | ✓ owner | | `{ listing }` |
| PATCH | `/listings/:id` | ✓ owner | any listing field | `{ listing }`; refused while an auction for it is live |

## Auctions

| Method | Path | Auth | Body / query | Response |
|---|---|---|---|---|
| POST | `/auctions` | ✓ | `{ listingId, startingPricePaise, minIncrementPaise, startsAt, endsAt }` | `201 { auction }` |
| GET | `/auctions` | | `?status=live\|scheduled\|ended&category=&q=&minPricePaise=&maxPricePaise=&sort=ending_soon\|newest\|most_bids&cursor=&limit=` | `{ items: [auctionCard], nextCursor }` |
| GET | `/auctions/home` | | | `{ live: [auctionCard], endingSoon: [auctionCard], hot: [auctionCard] }` |
| GET | `/auctions/:id` | | | `{ auction, serverTime }` |
| GET | `/auctions/:id/bids` | | `?afterSeq=&cursor=&limit=` | `{ items: [bid], nextCursor }` |
| POST | `/auctions/:id/cancel` | ✓ seller (before start) or admin (until settled) | `{ reason }` | `{ auction }` |

`auctionCard` = `{ id, rev, title, coverImageUrl, category, startingPricePaise, currentPricePaise, bidCount, status, startsAt, endsAt }`

`auction` = everything in `auctionCard` plus:
`{ description, images, condition, seller: { id, name }, minIncrementPaise, minNextBidPaise, leaderName, seq, winnerName, finalPricePaise, cancelReason, viewerCount, isLeading, isWinner, isWatching, myHoldPaise }`
(`isLeading`, `isWinner`, `isWatching` and `myHoldPaise` only appear when logged in.)

- `rev` goes up by 1 on every change to the auction; `seq` only on an accepted bid ([ADR 0012](decisions/0012-auction-rev.md)).
- `currentPricePaise` is `null` until the first bid. `minNextBidPaise` is then the starting price. Price filters use the starting price for these auctions.
- `status` is one of `scheduled`, `live`, `ended`, `settled`, `unsold`, `cancelled`. In `GET /auctions`, `status=ended` returns ended, settled and unsold auctions. Cancelled auctions are not listed there, but `GET /auctions/:id` still works. The seller and admin lists accept any single status.
- `cancelReason` is `null` unless the auction is cancelled.

## Bidding

| Method | Path | Auth | Body | Response |
|---|---|---|---|---|
| POST | `/auctions/:id/bids` | ✓ + `Idempotency-Key` | `{ amountPaise }` | `201 { bid, auction }` |
| GET | `/me/bids` | ✓ | `?status=leading\|outbid\|won\|lost&cursor` | `{ items: [{ auction: auctionCard, myTopBidPaise, state }], nextCursor }` |
| PUT | `/auctions/:id/autobid` | ✓ | `{ maxPaise }` | `{ autoBid }` (stretch) |
| DELETE | `/auctions/:id/autobid` | ✓ | | `204` (stretch) |

`bid` = `{ id, seq, amountPaise, bidderName, source, createdAt }`

Errors: `BID_TOO_LOW`, `ALREADY_LEADING`, `AUCTION_NOT_LIVE`, `SELLER_CANNOT_BID`, `INSUFFICIENT_FUNDS`, `RATE_LIMITED`.

## Watchlist

| Method | Path | Auth | Response |
|---|---|---|---|
| PUT | `/auctions/:id/watch` | ✓ | `204` |
| DELETE | `/auctions/:id/watch` | ✓ | `204` |
| GET | `/me/watchlist` | ✓ | `{ items: [auctionCard], nextCursor }` |

## Wallet and payments

| Method | Path | Auth | Body | Response |
|---|---|---|---|---|
| GET | `/wallet` | ✓ | | `{ availablePaise, heldPaise, holds: [{ auction: auctionCard, amountPaise }] }` |
| GET | `/wallet/transactions` | ✓ | `?cursor` | `{ items: [{ id, type, amountPaise, balanceAfterPaise, ref, title, createdAt }], nextCursor }` |
| POST | `/wallet/topups` | ✓ + `Idempotency-Key` | `{ amountPaise }` (₹100 to ₹1,00,000) | `201 { paymentId, razorpayOrderId, razorpayKeyId, amountPaise }` |
| POST | `/wallet/topups/:paymentId/verify` | ✓ | `{ razorpayPaymentId, razorpaySignature }` | `{ status }`. The wallet is credited by the webhook, not by this call. |
| POST | `/webhooks/razorpay` | HMAC signature | Razorpay event | `200` straight away |

Wallet transactions:
- `amountPaise` is signed from the user's side: negative for `hold` and for the buyer's `capture`, positive for `topup`, `release`, `refund` and the seller's `capture`.
- `balanceAfterPaise` is the available balance. A buyer's `capture` takes held money, so it does not change it.
- `title` is the auction's title, or `null` for a `topup`.

## Notifications

| Method | Path | Auth | Body | Response |
|---|---|---|---|---|
| GET | `/notifications` | ✓ | `?cursor` | `{ items: [notification], nextCursor }` |
| GET | `/notifications/unread-count` | ✓ | | `{ count }` |
| POST | `/notifications/read` | ✓ | `{ ids: [...] }` or `{ all: true }` | `204` |

`notification` = `{ id, type, data, readAt, createdAt }`

| `type` | `data` |
|---|---|
| `outbid` | `{ auctionId, title, pricePaise }` (the new current price) |
| `ending_soon` | `{ auctionId, title }` |
| `won`, `lost`, `sold` | `{ auctionId, title, pricePaise }` (the final price) |
| `topup` | `{ amountPaise }` |

## Seller

| Method | Path | Auth | Response |
|---|---|---|---|
| GET | `/seller/summary` | ✓ | `{ liveCount, scheduledCount, soldCount, earningsPaise }` |
| GET | `/seller/auctions` | ✓ | `?status&cursor` → `{ items: [auctionCard + { winnerName, finalPricePaise }], nextCursor }` |

## Admin (role `admin`)

Admins cancel an auction with `POST /auctions/:id/cancel`.

| Method | Path | Body | Response |
|---|---|---|---|
| GET | `/admin/overview` | | `{ liveAuctions, bidsPerMinute, sockets, queues: [{ name, waiting, active, failed }] }` |
| GET | `/admin/auctions` | `?status&q&cursor` | paginated auctions |
| GET | `/admin/users` | `?q&cursor` | paginated users |
| PATCH | `/admin/users/:id` | `{ status: 'active' \| 'banned' }` | `{ user }` |
| POST | `/admin/jobs/:queue/:jobId/retry` | | `204` |
| GET | `/admin/queues` | | bull-board UI (HTML) |

## Health and metrics

| Method | Path | Response |
|---|---|---|
| GET | `/health/live` | `200 { status: 'ok' }` while the process runs |
| GET | `/health/ready` | `200` when MongoDB and Redis respond, otherwise `503` with which one failed |
| GET | `/metrics` | Prometheus text. Protected by a token; not public. |

---

## Socket.IO

Connect to the same origin with `io({ transports: ['websocket'], auth: { token } })`. The token is
optional: guests can watch auctions, but only logged-in users get a `user:<id>` room.

### Client → server (with acknowledgement)
| Event | Payload | Ack |
|---|---|---|
| `auction:join` | `{ auctionId, lastSeq }` | `{ ok: true, state, missedBids: [bid] }` or `{ ok: false, error: { code } }` |
| `auction:leave` | `{ auctionId }` | `{ ok: true }` |

### Server → client
| Event | Room | Payload | When |
|---|---|---|---|
| `auction:state` | `auction:<id>` | `{ auctionId, rev, seq, currentPricePaise, minNextBidPaise, leaderName, bidCount, endsAt, status, cancelReason, viewerCount, serverTime, newBids: [bid] }` | At most every 250 ms while bids arrive; immediately on start, extension, end and cancel |
| `auction:ended` | `auction:<id>` | `{ auctionId, rev, status, winnerName, finalPricePaise }` | On close |
| `auction:viewers` | `auction:<id>` | `{ auctionId, viewerCount }` | Every 5 s when the count changed |
| `bid:outbid` | `user:<id>` | `{ auctionId, rev, title, currentPricePaise, minNextBidPaise }` | Straight away when you lose the lead (the in-app notification comes later, debounced) |
| `wallet:changed` | `user:<id>` | `{ availablePaise, heldPaise }` | After any ledger change for this user |
| `notification:new` | `user:<id>` | `notification` | New notification |
| `session:expired` | socket | `{}` | Access token expired; the client refreshes and reconnects |

**Client rules:**
- Ignore any auction data, from a socket or REST, whose `rev` is lower than the one you have.
- Add a bid from `newBids` or `missedBids` only if you do not already have its `seq`.
- Room messages are the same for everyone, so they do not carry `isLeading`. Take it from the bid response, and set it to `false` on `bid:outbid`. When the auction ends, the leader is the winner.
- On reconnect, call `auction:join` again with your `lastSeq`. If logged in, also refetch the auction, because a `bid:outbid` may have been missed.
