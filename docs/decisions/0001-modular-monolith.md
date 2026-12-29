# 0001. Modular monolith with web and worker processes

- Status: Accepted
- Date: 2026-12-30

## Context
One developer, about 10 weeks, and a goal of showing horizontal scalability and clean architecture.
The system has real-time traffic, background jobs and money.

## Options
1. **Microservices** (bidding, wallet, notifications as separate services). Independent scaling, but network calls between services, distributed transactions, many deploys and much more to operate. Too much for one person, and it hides the core lessons under infrastructure.
2. **Plain monolith** (one process, modules calling each other freely). Fast to start, but it turns into tangled code, and slow jobs compete with HTTP requests.
3. **Modular monolith, two process types.** One codebase with strict module boundaries. Stateless `web` instances serve HTTP and sockets; `worker` instances run BullMQ jobs. All shared state lives in MongoDB and Redis.

## Decision
Option 3.

## Consequences
- Scale by adding web or worker instances; no code changes.
- One deploy and one language. Transactions stay local to one database.
- Boundaries must be enforced (lint rule plus review), or it decays into option 2.
- A module can be split into a service later. Its events and service functions already act like an API.
