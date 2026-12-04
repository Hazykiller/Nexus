# Vertex

A Next.js application for profiles, feeds, groups and messaging. Route handlers use Cypher to read and update a Neo4j graph.

## Local verification and account recovery

Use Node 24. Run `npm ci`, `node --test tests/*.test.mjs`, `npx tsc --noEmit` and `npm run build`. Run `npm run dev` for the local interface. Neo4j and authentication configuration are needed for account-backed operations. The retired database reset route returns HTTP 410.

Password recovery requires SMTP_URL, MAIL_FROM, NEXTAUTH_SECRET and an HTTPS NEXTAUTH_URL. A verified account receives a time-limited link by email. Check delivery in a staging mailbox before enabling recovery. Admin login requires explicit server-side configuration. Audit the separate registration and OTP flow before public deployment.

## Source layout

- `src/app` contains pages and API routes.
- `src/components` contains React views and shared controls.
- `src/lib` contains database clients, authentication and service integrations.
- `scripts` contains operator utilities. Inspect seed and maintenance scripts before running them against a database.

## Implementation flow

```mermaid
flowchart TD
    U["Browser"] --> H["Next.js route handlers"]
    H --> G["Neo4j graph"]
    H --> M["Configured recovery mailbox"]
    U --> A["Authenticator verification"]
    A --> G
```
