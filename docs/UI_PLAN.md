# BidStream: UI Plan

The UI is built **first**, against a mock layer that follows [API.md](API.md) exactly.
This settles the product before any backend exists, and every screen state (loading, empty, error,
race lost, reconnecting) gets designed on purpose instead of discovered late.

## 1. Stack

| Concern | Choice |
|---|---|
| Build | Vite + React |
| Styling | Tailwind CSS, with design tokens in one place |
| Routing | React Router |
| Server data | `createAsyncThunk` with slices; auctions normalized by id with `createEntityAdapter` ([ADR 0011](decisions/0011-async-thunks-server-state.md)) |
| Client state | Redux Toolkit slices (auth session, socket status, toasts, server clock offset) |
| Real-time | `socket.io-client`; events dispatch slice actions |
| Forms | React Hook Form + zod (the same schemas idea as the backend) |
| Mocks | MSW (Mock Service Worker) for REST, plus a fake socket that emits the real event names |
| Tests | Vitest + React Testing Library for components and hooks; Playwright for 3 to 5 key flows |

## 2. Folder structure

```
frontend/src/
  app/                  store.js, router.jsx, providers.jsx, AppLayout.jsx
  api/
    client.js           fetch wrapper (adds token, refreshes on 401, parses the error shape)
    socket.js           one socket client, join/leave helpers, dispatches events to slices
    mocks/              MSW handlers + fake socket + seed data   ← deleted when the backend lands
  features/
    auth/               LoginPage, SignupPage, authSlice
    auctions/           HomePage, BrowsePage, AuctionRoomPage, auctionsSlice, Countdown, BidPanel, BidHistory
    bidding/            bidsSlice, MyBidsPage
    wallet/             WalletPage, AddMoneyDialog, walletSlice
    notifications/      NotificationsPage, NotificationBell, notificationsSlice
    watchlist/          WatchlistPage, WatchButton
    seller/             SellerDashboardPage, CreateListingWizard, ImageUploader
    admin/              AdminOverviewPage, AdminAuctionsPage, AdminUsersPage
  components/auction/   AuctionCard, AuctionStatusBadge, price label (shared by several features, no store)
  components/ui/        Button, Input, Select, Dialog, Toast, Skeleton, Badge, Tabs, Avatar,
                        EmptyState, ErrorState, Price, RelativeTime, Spinner
  hooks/                useServerClock, useOnlineStatus, useDocumentTitle, useMediaQuery
  utils/                money.js (paise ↔ ₹ formatting), time.js, mask.js
```

Rule: a feature folder can import from `components/`, `hooks/`, `utils/` and `api/`, but **not from another feature's internals**. Shared state, such as the auctions slice, is exported through the feature's `index.js`. This mirrors the backend module boundaries.

## 3. Pages

| Route | Page | Who | Key contents |
|---|---|---|---|
| `/` | Home | everyone | Live now, Ending soon, Hot; each a row of auction cards |
| `/auctions` | Browse | everyone | Filters (category, status, price), sort, search, infinite scroll by cursor |
| `/auctions/:id` | **Auction room** | everyone | Photos, details, live price, countdown, bid panel, bid history, viewers, watch button |
| `/login`, `/signup` | Auth | guests | Forms with field errors |
| `/me/bids` | My bids | user | Tabs: Leading, Outbid, Won, Lost |
| `/me/watchlist` | Watchlist | user | Auction cards |
| `/wallet` | Wallet | user | Available and held balance, holds per auction, transactions, Add money |
| `/notifications` | Notifications | user | List, mark as read |
| `/sell` | Seller dashboard | user | Summary numbers, my auctions by status |
| `/sell/new` | Create listing | user | Wizard: details → photos → auction settings → review |
| `/admin` | Admin overview | admin | Live auctions, bids per minute, sockets, queue health |
| `/admin/auctions`, `/admin/users` | Admin lists | admin | Search, cancel, ban |
| `*` | Not found | everyone | |

The header has: logo, search, Sell button, wallet balance, notification bell with live unread count, and the user menu.

## 4. The auction room in detail (the most important screen)

```
┌──────────────────────────────────────────────┬──────────────────────────────┐
│  Photo gallery                               │  ● LIVE        👁 1,284 watching│
│                                              │  Vintage HMT Watch, 1978     │
│                                              │                              │
│                                              │  Current bid                 │
│                                              │  ₹4,250   (Ri***a leads)     │
│                                              │  23 bids                     │
│                                              │                              │
│                                              │  Ends in  00:00:27  ← red    │
│                                              │  "Extended by 30s" flash     │
│                                              │                              │
│                                              │  [ ₹4,300 ] [+50][+100][+500]│
│                                              │  [        Place bid        ] │
│                                              │  Available ₹12,000 · Held ₹0 │
├──────────────────────────────────────────────┤                              │
│  Description · Condition · Seller            │  Bid history (live)          │
│                                              │  #23 Ri***a  ₹4,250  2s ago  │
│                                              │  #22 Ka***r  ₹4,200  5s ago  │
└──────────────────────────────────────────────┴──────────────────────────────┘
```

### States the room must handle
| State | What the user sees |
|---|---|
| Loading | Skeleton for gallery and panel |
| Scheduled | "Starts in 2h 10m", bid button disabled, Watch button prominent |
| No bids yet (`currentPricePaise` is `null`) | "Starting price ₹1,000" and "Be the first to bid" instead of a current bid |
| Live, guest | "Log in to bid" button |
| Live, you are leading | Green "You're the highest bidder" banner; bid button disabled. Uses `isLeading`; the server also refuses with `ALREADY_LEADING` |
| You were just outbid | Toast "You've been outbid: ₹4,300"; the amount box jumps to the new minimum |
| Placing a bid | Button shows "Placing…"; the input is locked. **Not optimistic.** |
| Lost the race (`BID_TOO_LOW`) | Inline: "Someone bid ₹4,300 first. Minimum is now ₹4,350." The box updates to the new minimum. |
| Not enough money (`INSUFFICIENT_FUNDS`) | Inline with an "Add money" button that opens the dialog |
| Last 60 s | Countdown turns red; under 30 s it pulses |
| Extended | "+30s, extended" flash next to the countdown |
| Ended, you won (`isWinner`) | Confetti-free, clear: "You won for ₹4,500. Paid from your held balance." |
| Ended, you lost or watched | Final price and winner name |
| Cancelled | Banner with `cancelReason`; holds released |
| Reconnecting | Small amber "Reconnecting…" badge; the price is greyed until the snapshot arrives |
| Offline | Top banner; bid button disabled |
| Rate limited | "Slow down, try again in 3s" with a countdown |

### Bid input rules
- Default value = `minNextBidPaise`. Quick buttons add the increment, 2× the increment or ₹500.
- Typed in rupees, converted to paise only in one function in `utils/money.js`.
- A fresh `Idempotency-Key` is made when the user presses the button. A retry of **that same press** reuses it.

## 5. Real-time on the client

- One socket for the whole app, created after the session is restored.
- `useAuctionRoom(auctionId)`:
  - joins on mount with `lastSeq`
  - applies `auction:state` to that auction in `auctionsSlice`, ignoring a lower `rev`
  - prepends `newBids` to the bid history in the store, skipping any `seq` already there
  - leaves on unmount
- `bid:outbid`, `wallet:changed` and `notification:new` update their slices and show toasts from one place in `socket.js`.
- On reconnect: rejoin every room in use with the latest `lastSeq`, and refetch the auction if logged in.
- `useServerClock()`: keeps a smoothed `offset` from `serverTime`; the `Countdown` component uses it.

## 6. Mock layer (and how it gets removed)

- `VITE_USE_MOCKS=true` starts MSW in the browser and swaps in the fake socket.
- MSW handlers implement every endpoint in [API.md](API.md), with the **real error codes**. For example, a bid below the minimum returns `409 BID_TOO_LOW` with `details`.
- The fake socket runs a small simulation: bots bid on live auctions every 1 to 4 s, auctions extend under 30 s, auctions end, and `auction:viewers` changes. It emits **the real event names and payloads**.
- A "Dev tools" panel (only in mock mode) can: drop the socket for 10 s, make the next bid lose a race, set the wallet to ₹0, and end an auction now.
- **Removal plan (lesson from Krikbuzz, where an unused fake server was left in the repo):** when each backend module lands, its MSW handlers are deleted in the same pull request. When the last one goes, `api/mocks/` is deleted and `VITE_USE_MOCKS` is removed. This is a checkbox in the Definition of Done.

## 7. Design rules

- Mobile first. The auction room stacks into one column on phones, with the bid panel sticky at the bottom.
- Dark theme by default with one accent colour. Tokens for colour, spacing and radius live in the Tailwind config.
- Prices always use `₹` with Indian digit grouping (`₹1,00,000`), through one `Price` component.
- Every list has skeleton, empty and error states. No blank screens.
- Accessibility:
  - every control reachable by keyboard
  - visible focus
  - colour is never the only signal
  - the live price has an `aria-live="polite"` region announcing only important changes (outbid, extended, ended)
- Numbers that change animate briefly (a short highlight), so the eye notices live updates.

## 8. UI phase done when

- [ ] Every page in section 3 works in mock mode on desktop and on a phone-width screen
- [ ] Every state in section 4 can be triggered with the Dev tools panel or mock data
- [ ] Auth flow works with token refresh (mocked 401 → refresh → retry)
- [ ] The create-listing wizard validates each step and shows field errors
- [ ] Lighthouse accessibility score of 90 or more on Home and Auction room
- [ ] Component tests for `Countdown`, `BidPanel`, `Price` and `money.js`
- [ ] No feature imports another feature's internals
