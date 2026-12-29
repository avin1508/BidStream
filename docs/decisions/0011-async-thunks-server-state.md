# 0011. createAsyncThunk and slices for server state on the frontend

- Status: Accepted. Supersedes [0009](0009-rtk-query-server-state.md).
- Date: 2026-12-30

## Context
ADR 0009 chose RTK Query. Before any frontend code was written, the developer chose `createAsyncThunk`
with normal slices instead. The need has not changed: the same auction appears on Home, Browse,
the Auction room and My bids, and sockets change it in real time.

## Options
1. **RTK Query** (ADR 0009). Caching, request deduplication and refetching are built in. But the same auction is cached once per endpoint and arguments, so a socket event has to patch several cache entries.
2. **`createAsyncThunk` with one slice per screen.** Simple, but the same auction is copied into many slices and the copies drift apart.
3. **`createAsyncThunk` with a normalized auctions slice** (`createEntityAdapter`). Each auction is stored once by id; lists hold only ids.

## Decision
Option 3.
- One `api/client.js` wraps `fetch`: adds the token, handles "401 → refresh → retry once", and parses the error shape. Requests that get a 401 at the same time share one refresh call.
- Thunks call the client and use `rejectWithValue`, so the UI gets the real error `code` and `details`.
- Each request tracks `status` (`idle`, `loading`, `succeeded`, `failed`) and `error`.
- The thunk `condition` option skips a request that is already running.
- Socket events dispatch normal slice actions.

## Consequences
- One socket event updates one record, and every screen showing that auction re-renders.
- Every step from request to state is visible in our own code.
- More code per endpoint. Loading and error state, deduplication, refetching after a change, and dropping stale data are now our job.
- A slow REST response can arrive after a newer socket event. Reducers must not let older data overwrite newer data. This needs `seq` wherever live auction fields are returned; `auctionCard` in [API.md](../API.md) does not have it yet, so that must be settled before Phase 1.
- Revisit if the hand-written caching code becomes a regular source of bugs.
