# 0009. RTK Query for server state on the frontend

- Status: Superseded by [0011](0011-async-thunks-server-state.md)
- Date: 2026-12-30

## Context
Many screens show the same server data (an auction appears on Home, Browse, the Auction room and My bids), and sockets change it in real time.

## Options
1. **Hand-written thunks and slices** (what Krikbuzz did). Full control, but loading, error, caching, deduplication and refetching are rewritten for every endpoint.
2. **TanStack Query.** Excellent, but a second state system next to Redux.
3. **RTK Query.** Part of Redux Toolkit, so one store. It caches by endpoint and arguments, deduplicates requests, uses tags to invalidate, and `updateQueryData` lets socket events patch cached data.

## Decision
Option 3 for server data. Plain slices only for client state (session, socket status, toasts, clock offset).

## Consequences
- Socket events update one cache entry, and every screen showing that data re-renders.
- Less boilerplate; loading and error states come out consistent.
- One more concept to learn: tags and cache lifetimes.
