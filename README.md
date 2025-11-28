# VARE  Verifiable A.I. Reputation Engine

> A reputation layer for AI agents, people, and content  with scores anchored as Knowledge Assets on the
> OriginTrail Decentralized Knowledge Graph (DKG), secured by NeuroWeb on Polkadot, and pro APIs gated via x402-style micropayments.

VARE (Verifiable A.I. Reputation Engine) turns raw subjects  URLs, handles, agents, people, orgs  into
**reputation scores** that are minted as **JSON-LD Knowledge Assets** on the OriginTrail DKG, secured by NeuroWeb on Polkadot.

Each score comes with:

- **Transparent signals** (DKG resolvability, provenance surface, reference surface, consensus prior)
- A **0100 reputation score** + label (Low / Medium / High)
- A **Knowledge Asset** reference on the DKG (asset ID + explorer URL)
- Public + MCP-style APIs for agents, and a **pro x402-style endpoint** for monetization

The project is structured explicitly around the **Agent  Knowledge  Trust** stack for the
"Scaling Trust in the Age of AI" hackathon.

---

## Monorepo structure

This is a pnpm workspace monorepo:

- **apps/web**  Next.js (App Router) app providing UI + HTTP APIs
- **packages/core**  shared reputation types, scoring logic, hashing
- **packages/dkg-client**  OriginTrail DKG Edge Node client
- **packages/x402-client**  x402-style micropayment helper
- **prisma/**  PostgreSQL schema + seed script

Root files:

- `package.json`  workspace scripts
- `pnpm-workspace.yaml`  workspaces config
- `tsconfig.base.json`  shared TS config + path aliases
- `.env.example`  environment template
- `docker-compose.yml` / `Dockerfile`  containerized setup

---

## Agent  Knowledge  Trust mapping

- **Agent layer (APIs + MCP)**
  - Next.js route handlers under `apps/web/app/api/*`:
    - `POST /api/reputation/score`
    - `POST /api/reputation/score-and-publish`
    - `GET  /api/reputation/[subjectId]`
    - `GET  /api/public/badge/[subjectId].svg`
    - `POST /api/pro/reputation/score-and-publish` (x402-style gated)
  - MCP-style endpoints under `apps/web/app/api/mcp/v1/tools/*`:
    - `GET  /api/mcp/v1/tools/vare.reputation.list.json`
    - `POST /api/mcp/v1/tools/vare.reputation.score_and_publish/execute`

- **Knowledge layer (OriginTrail DKG + Postgres)**
  - `packages/core`  pure TS domain model + scoring.
  - `packages/dkg-client`  wraps the **DKG Edge Node** to publish `VAREReputationAsset` JSON-LD.
  - `prisma/schema.prisma`  `ReputationSubject`, `ReputationScore`, `KnowledgeAsset`, `ApiKey`.
  - Every score is persisted to Postgres **and** minted as a DKG Knowledge Asset.

- **Trust & payments layer (reputation + x402)**
  - Deterministic, explainable scoring model (no hidden ML magic).
  - `packages/x402-client`  builds HTTP 402 responses with `x-402-*` headers.
  - `/api/pro/reputation/score-and-publish` demonstrates **x402-style micropayment gating**.

---

## Data model (Prisma)

Defined in [`prisma/schema.prisma`](./prisma/schema.prisma):

- **`ReputationSubject`**
  - `id` (cuid)
  - `type` (enum: `AGENT`, `PERSON`, `CONTENT`, `ORG`)
  - `externalId` (URL, handle, agent ID, optional)
  - `displayName`
  - `scores`  relation to `ReputationScore`
  - `assets`  relation to `KnowledgeAsset`

- **`ReputationScore`**
  - `id` (cuid)
  - `subjectId` (FK  `ReputationSubject`)
  - `score` (float 0100)
  - `label` (`Low` | `Medium` | `High` | `Unknown`)
  - `signals` (JSON  array of `ReputationSignal` objects)
  - `createdAt`

- **`KnowledgeAsset`**
  - `id` (cuid)
  - `subjectId` (FK)
  - `dkgAssetId` (string)  asset / graph ID from the DKG
  - `assetUrl` (string)  URL to view the asset (explorer / Edge Node)
  - `createdAt`

- **`ApiKey`** (for future/x402 extensions)
  - `id` (cuid)
  - `name`
  - `token` (unique)
  - `createdAt`

---

## Deterministic reputation scoring (packages/core)

The core scoring logic lives in [`packages/core`](./packages/core/src):

- **Types**
  - `ReputationSubjectType = 'agent' | 'person' | 'content' | 'org'`
  - `ReputationSignal` `{ name, weight, value, description? }`
  - `ReputationScoreResult` `{ score, label, signals, rationale }`

- **Scoring** (`scoring.ts`)

```ts
computeReputationScore({ subjectType, signals }): ReputationScoreResult
```

- Clamps each signal's `weight` and `value` to `[0, 1]`.
- Computes a **weighted average** (01), then scales to `0100`.
- Labels:
  - `< 40`  `Low`
  - `4069`  `Medium`
  - `>= 70`  `High`
  - `0` with no signals  `Unknown`
- Builds a human-readable `rationale` summarizing positive vs negative signals.

- **Hashing** (`hashing.ts`)
  - `hashReputationInput(input)`  SHA-256 over serialized input, used as part of Knowledge Asset provenance.

### OriginTrail-native signals (apps/web/src/lib/reputation.ts)

The `buildSignals` function constructs four key signals from the request:

- **`dkg_subject_resolvability`**
  - Weight: **0.3**
  - High if a **canonical URL/handle** is provided.
  - Intuition: easier to mint a stable DKG subject IRI when the subject has a global identifier.

- **`provenance_surface`**
  - Weight: **0.3**
  - Increases with **contentSnippet length**.
  - Intuition: more text > richer provenance to hash + store on the Knowledge Asset.

- **`reference_surface`**
  - Weight: **0.2**
  - Boosted when the snippet includes **URLs / arXiv / DOI / Wikipedia / GitHub**.
  - Intuition: more outgoing references > better graph connectivity.

- **`multi_agent_consensus_prior`**
  - Weight: **0.2**
  - Slightly higher prior for `agent` / `org` subjects.
  - Intuition: placeholder for future multi-agent consensus and cross-asset voting in the DKG.

These signals are intentionally **DKG / provenance flavored** so you can explain them clearly to judges.

---

## DKG Edge Node integration (packages/dkg-client)

`packages/dkg-client/src/index.ts` exposes:

- `publishReputationKnowledgeAsset(input, options?)`
  - Builds a `VAREReputationAsset` JSON-LD document:
    - `@context`: `https://schema.origintrail.io/vare/reputation/v1`
    - `@id`: `urn:vare:reputation:<subjectId>:<timestamp>`
    - `@type`: `VAREReputationAsset`
    - `subject`: `{ '@id': 'urn:vare:subject:<subjectId>', type, externalId?, displayName? }`
    - `score`: `{ value, label }`
    - `signals`: array of `ReputationSignal`
    - `provenance`: `{ createdAt, app: 'VARE', version: 'vare-v1', hashOfInput }`
  - Calls the DKG Edge Node REST API at `${DKG_EDGE_NODE_URL}/assets`.
  - Uses `DKG_API_KEY` if provided.
  - On success: returns `{ assetId, assetUrl }` from the response.
  - On failure or if `DKG_EDGE_NODE_URL` is not set:
    - Returns a **locally constructed assetId/URL** so the demo still flows.

- `getKnowledgeAsset(assetId)`
  - Helper to fetch a previously published Knowledge Asset from the Edge Node.

Environment variables (see `.env.example`):

```env
DKG_EDGE_NODE_URL="http://localhost:8900"
DKG_API_KEY="changeme-dkg-api-key"
```

> In a real deployment you would align the payload and endpoints with the latest OriginTrail DKG Edge Node docs.

---

## x402-style micropayments (packages/x402-client)

`packages/x402-client/src/index.ts` is a **pluggable x402 helper**:

- `buildX402Challenge(description, priceCents?, asset?)`
  - Returns an object with `paymentRequired: true` and `headers`:
    - `x-402-price`
    - `x-402-asset`
    - `x-402-description`
  - Used by pro endpoints to respond with **HTTP 402 Payment Required**.

- `verifyPaymentFromRequest(req)`
  - Hackathon stub that checks `x-demo-pro-token` header against `X402_DEMO_TOKEN`.
  - Returns `true` if token matches, otherwise `false`.

Environment variable:

```env
X402_DEMO_TOKEN="changeme-demo-token"
```

> In production this module would be swapped for a real x402 SDK / payment verification flow.

---

## Next.js app (apps/web)

The **web app** provides both UI and API.

- **Landing page** (`/(marketing)/page.tsx`)
  - Explains VARE, the hackathon context, and Agent/Knowledge/Trust.
  - CTAs: **Try the demo**, **View dashboard**.

- **Demo** (`/demo`)
  - Form:
    - `subjectType`: agent / person / content / org
    - `urlOrHandle`
    - `displayName` (optional)
    - `contentSnippet` (optional)
  - Calls `POST /api/reputation/score-and-publish`.
  - Renders:
    - `VAREScoreCard` (headline score, label, DKG link)
    - `VARESignalList` (OriginTrail-flavored signals)
    - Embed snippet for SVG badge.

- **Dashboard** (`/dashboard`)
  - Shows recent `ReputationScore` records with:
    - Subject displayName + externalId
    - Type, score, label, createdAt
    - Link to latest `KnowledgeAsset.assetUrl` (View on DKG).

- **Embeddable badge**
  - `GET /api/public/badge/[subjectId].svg`
  - Example usage:

    ```html
    <img src="/api/public/badge/<subjectId>.svg" alt="VARE Reputation Score" />
    ```

---

## Key API endpoints

### 1. Score only

`POST /api/reputation/score`

```bash
curl -X POST http://localhost:3000/api/reputation/score \
  -H "Content-Type: application/json" \
  -d '{
    "subjectType": "content",
    "urlOrHandle": "https://example.com/post/123",
    "contentSnippet": "Short snippet about the article...",
    "displayName": "Example article"
  }'
```

Returns:

```json
{
  "subject": { "id": "...", "displayName": "Example article", "type": "CONTENT", "externalId": "..." },
  "score": { "score": 82, "label": "High", "signals": [...], "rationale": "..." }
}
```

### 2. Score + publish to DKG

`POST /api/reputation/score-and-publish`

Same body as above. Returns:

```json
{
  "subject": { ... },
  "score": { ... },
  "asset": { "id": "...", "assetId": "...", "assetUrl": "..." }
}
```

### 3. Pro / x402-gated endpoint

`POST /api/pro/reputation/score-and-publish`

- **Without** payment token:

```bash
curl -X POST http://localhost:3000/api/pro/reputation/score-and-publish \
  -H "Content-Type: application/json" \
  -d '{ "subjectType": "content" }' -i
```

You should see:

- `HTTP/1.1 402 Payment Required`
- Headers: `x-402-price`, `x-402-asset`, `x-402-description`

- **With** demo payment token:

```bash
curl -X POST http://localhost:3000/api/pro/reputation/score-and-publish \
  -H "Content-Type: application/json" \
  -H "x-demo-pro-token: $X402_DEMO_TOKEN" \
  -d '{
    "subjectType": "content",
    "urlOrHandle": "https://example.com/pro-post",
    "contentSnippet": "Deeper analysis..."
  }'
```

Returns the same structure as `/api/reputation/score-and-publish`.

### 4. MCP-style tool

- Tool list:

```bash
curl http://localhost:3000/api/mcp/v1/tools/vare.reputation.list.json
```

- Execute tool:

```bash
curl -X POST http://localhost:3000/api/mcp/v1/tools/vare.reputation.score_and_publish/execute \
  -H "Content-Type: application/json" \
  -d '{
    "subjectType": "content",
    "urlOrHandle": "https://example.com/mcp",
    "contentSnippet": "Snippet for MCP agent demo."
  }'
```

Returns a compact payload ideal for agents:

```json
{
  "subject": { "id": "...", "displayName": "...", "type": "CONTENT", "externalId": "..." },
  "score": 80,
  "label": "High",
  "assetUrl": "https://..."
}
```

---

## Running locally

### 1. Prerequisites

- Node.js 20+
- pnpm (via `corepack enable`)
- Docker + Docker Compose (recommended for Postgres)
- OriginTrail DKG Edge Node running locally (optional but ideal)

### 2. Setup

From repo root:

```bash
cp .env.example .env
```

Update `.env` as needed:
 
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5433/vare"
DKG_EDGE_NODE_URL="http://localhost:8900"  # or your Edge Node URL
DKG_API_KEY="changeme-dkg-api-key"
X402_DEMO_TOKEN="changeme-demo-token"
```

### 3. Start Postgres (Docker)

```bash
docker compose up -d postgres
```

### 4. Install dependencies

```bash
pnpm install
```

### 5. Database migrations + seed

```bash
pnpm prisma:migrate
pnpm prisma:seed
```

### 6. Run the app

```bash
pnpm dev
```

Visit:

- `http://localhost:3000/`  landing page
- `http://localhost:3000/demo`  interactive scoring + DKG publishing
- `http://localhost:3000/dashboard`  recent scores & DKG links

---

## Docker deployment

To run both Postgres and the app in Docker:

```bash
docker compose up --build
```

This will:

- Start Postgres on port `5432`.
- Build the app image via `Dockerfile`.
- Run the Next.js app on port `3000`.

You still need to run migrations inside the container or beforehand.

---

## Hackathon framing

VARE is intentionally **thin but complete**:

- **Agent layer**  Next.js APIs + MCP-style endpoints that any AI agent can call.
- **Knowledge layer**  OriginTrail DKG Knowledge Assets + Postgres state.
- **Trust layer**  deterministic scoring + x402-style micropayments.

Use this repo to demo:

- Paste a URL/handle on `/demo`.
- Watch VARE compute a reputation score and mint a Knowledge Asset on the DKG.
- Embed a live badge for any `subjectId`.
- Hit the pro endpoint to see a **402 Payment Required** with `x-402-*` headers, then replay with a demo
  token to unlock full data.

This is the foundation for a **verifiable reputation oracle** for AI agents, social graphs, and content
platforms building on OriginTrail + NeuroWeb.
