# Waymate

Waymate is an adults-only travel companion discovery website. The initial repository contains two applications:

- `apps/web`: responsive Next.js website for phone and laptop screens.
- `apps/api`: Node.js and Express API, structured as a modular monolith.

Product and technical design drafts are in [`docs/`](docs/).

## Requirements

- Node.js 20 or later
- npm 10 or later

## Local setup

1. Copy `apps/web/.env.example` to `apps/web/.env.local` and `apps/api/.env.example` to `apps/api/.env`.
2. Keep placeholder values until you configure local services. No cloud services are required by the starter scaffold.
3. Install dependencies from the repository root with `npm install`.
4. Start both apps with `npm run dev`.

The website uses `http://localhost:4000/api/v1` as its default API base URL. The API listens on port `4000` by default. The current build includes email/password signup, 18+ self-attestation, local phone-code verification, profile setup, login, HTTP-only sessions, and signed-in trip manifest creation and management. Government ID verification is shown as not started; it is not connected to an identity provider yet. Phone-verified adults can publish a trip manifest; connection requests still require identity verification.

Trip manifests can be saved as drafts or published, edited, paused, and deleted at `/trips`. They store broad public transit hubs rather than map coordinates; a map/routing provider has not been selected, and public discovery is a later feature.

You can also start either app separately with `npm run dev:web` or `npm run dev:api`.

## Environment configuration

The `.env.example` files contain placeholder values only. Local `.env` and `.env.local` files are ignored by Git. Variables prefixed with `NEXT_PUBLIC_` are exposed to the browser and must never contain secrets. Map style URL is a placeholder; select a tile/style provider and confirm its usage terms before using it beyond local development.

See [`docs/Waymate-System-Design.md`](docs/Waymate-System-Design.md) and [`docs/Waymate-API-Design.md`](docs/Waymate-API-Design.md) for the current design proposals and open decisions.

### Local account development

- Without `MONGODB_URI`, the API uses an in-memory development store. Accounts and sessions are cleared when the API restarts.
- The development signup flow returns a one-time phone code only to a request coming from the local computer. No SMS is sent.
- To keep accounts between restarts, set `MONGODB_URI` and a stable `AUTH_SESSION_SECRET` in `apps/api/.env`. The API creates the required indexes on startup.
- Production requires MongoDB and an `AUTH_SESSION_SECRET` of at least 32 characters. Signup remains unavailable until an SMS delivery provider is configured.
