# BidStream: Requirements

What the system must do (functional) and how well it must do it (non-functional).
Numbers behind the non-functional targets are in [CAPACITY.md](CAPACITY.md).

## 1. Users and roles

Every account is a **user**. Any user can buy and sell. A small number of users are **admins**.

| Role | Can do |
|---|---|
| Guest (not logged in) | Browse and search auctions, watch a live auction room |
| User as buyer | Bid, set an auto-bid, keep a watchlist, manage a wallet, get notifications |
| User as seller | Create listings with photos, schedule auctions, see results and earnings |
| Admin | Cancel auctions, ban users, see queues, metrics and system health |

## 2. Functional requirements

### Accounts
- F1. Sign up with name, email and password. Log in and log out.
- F2. Stay logged in across page reloads and across access-token expiry, without asking for the password again.
- F3. A banned user can't log in, bid or sell.

### Listings and auctions
- F4. A seller creates a listing: title, description, category, condition and 1 to 6 photos.
- F5. A seller schedules an auction for a listing: starting price, minimum increment, start time and end time.
  - Duration is 5 minutes to 7 days.
  - The start time is now or later.
  - A listing can have only one auction, unless the earlier one was cancelled or ended unsold.
- F6. A seller can cancel an auction before it starts. An admin can cancel at any time before it is settled. The reason is shown to users.
- F7. Auctions move through these states on their own at the right times: scheduled → live → ended → settled. An auction with no bids ends as unsold.

### Browsing
- F8. Home page shows live auctions, auctions ending soon and hot auctions.
- F9. Browse with filters (category, status, price range), sorting (ending soon, newest, most bids) and text search on the title.
- F10. Lists are paginated with cursors.

### Live auction room
- F11. Shows the item, current price, leading bidder (masked name), bid count, bid history, viewer count and a countdown.
- F12. All of it updates in real time without a page refresh.
- F13. After a network drop, the room catches up on its own and shows the correct current state.

### Bidding
- F14. A logged-in user places a bid. It is accepted only if all of these hold:
  - The auction is live and has not ended.
  - The amount is at least the current price plus the minimum increment (or at least the starting price if there are no bids).
  - The bidder is not the seller and is not already the leading bidder.
  - The bidder has enough available balance.
- F15. Under any amount of concurrency, the final winner is the highest valid bid, and no accepted bid is lost.
- F16. A bid placed in the last 30 seconds extends the end time to 30 seconds from that bid (anti-sniping). Total extensions are capped at 10 minutes per auction.
- F17. A rejected bid tells the user why, including the current price when they were outbid in a race.
- F18. Retrying the same bid request (same idempotency key) never creates a second bid.
- F19. (Stretch) Auto-bid: a user sets a maximum. The system bids the minimum needed on their behalf, up to that maximum.

### Wallet and money
- F20. A user adds money to their wallet through Razorpay (test mode).
- F21. A bid puts a hold on the bid amount. When the user is outbid, the hold is released. When they win, the hold is captured.
- F22. The wallet shows available balance, held balance and a transaction history.
- F23. On settlement, the seller receives the final price minus a platform fee (5%).
- F24. Money is never created, lost or charged twice, including on retries, duplicate webhooks and crashes.

### Notifications
- F25. In-app and email notifications for: outbid, auction ending soon (5 minutes, for bidders and watchers), won, lost, and sold (to the seller).
- F26. Outbid notifications are batched, so a user gets at most one per auction every 30 seconds.
- F27. Unread count in the header, live.

### Watchlist
- F28. A user can watch or unwatch an auction and see their watchlist.

### Admin
- F29. Overview: live auctions, bids per minute, connected sockets, queue depths and failed jobs.
- F30. Cancel an auction, ban or unban a user, retry a failed job.

## 3. Non-functional requirements

| # | Quality | Requirement |
|---|---|---|
| N1 | Correctness | Zero lost or wrong bids at 1,000 bids/sec on one auction. The ledger always balances to the paisa. |
| N2 | Latency | Bid API p99 under 150 ms at target load. Price update reaches watchers in under 300 ms p99. |
| N3 | Real-time scale | 10,000 or more concurrent sockets in one auction room, across at least 2 web instances. |
| N4 | Timeliness | An auction closes within 1 second of its end time, including after a worker crash. |
| N5 | Availability | Killing any single web or worker instance loses no data and stops no auction. Clients reconnect on their own. |
| N6 | Durability | A bid that the API reports as accepted is stored in MongoDB with majority write concern. |
| N7 | Idempotency | Every money-moving or bid-placing request accepts an `Idempotency-Key`. Webhooks are deduplicated. |
| N8 | Security | Passwords hashed with bcrypt. Short-lived access tokens; refresh tokens in httpOnly cookies with rotation and reuse detection. Every input validated. Rate limits on login, bids and top-ups. |
| N9 | Observability | Structured JSON logs with a request id on every line. Metrics endpoint. Queue dashboard. Liveness and readiness health checks. |
| N10 | Scalability | Web and worker instances are stateless and can be added without code changes. All shared state lives in MongoDB or Redis. |
| N11 | Maintainability | Modular monolith with enforced module boundaries. Tests run in CI on every push. |

## 4. Consistency needs by data

Not everything needs the same guarantees. Choosing where to relax is a key design skill.

| Data | Needs | Why |
|---|---|---|
| Accepted bids, auction price and winner | **Strong** | Money and fairness depend on it |
| Wallet balances and ledger | **Strong**, transactional | Money |
| Auction end time with anti-sniping | **Strong** | Decides who wins |
| Live price shown on screens | Eventually consistent, under 300 ms | A screen can be briefly behind; a snapshot on reconnect repairs it |
| Viewer count | Eventually consistent, about 5 s | Nice to have |
| Hot auctions and home lists | Stale up to 10 s is fine | Discovery, not decisions |
| Notifications | At-least-once, deduplicated | A late notification is fine; a duplicate is annoying |
