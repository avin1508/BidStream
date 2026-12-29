# 0010. UI first, against mocks that follow the API contract

- Status: Accepted
- Date: 2026-12-30

## Context
The developer wants to finish the UI before starting the backend, the same way as Krikbuzz. That worked well for understanding the product. But Krikbuzz left an unused fake server in the repo afterwards.

## Options
1. **Hard-coded dummy data inside components.** Fast, but every screen needs rewriting when the backend arrives.
2. **A custom fake API module.** Works, but it's easy to drift from the real contract and easy to forget to delete.
3. **MSW (Mock Service Worker) plus a fake socket, both following [API.md](../API.md) exactly**, including error codes.

## Decision
Option 3.
- The frontend calls real URLs through async thunks and one API client; MSW intercepts them in the browser while `VITE_USE_MOCKS=true`.
- When a backend module lands, its handlers are deleted **in the same pull request**. A Definition of Done checkbox enforces it.

## Consequences
- Switching to the real backend is a change to one environment variable, not to the UI.
- The API contract gets tested by the UI before any backend code exists, so design mistakes show up early.
- The mock socket's simulation is extra work, but it also becomes the way to demo hard states (race lost, reconnect, extension).
