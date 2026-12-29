# StayScout — Hotel Rate Comparator

A deliberately small full-stack TypeScript project for the hotel-rate-comparator assignment. The Next.js page sends a city/date search to an Express API. The API starts a Temporal workflow. A separate Temporal worker runs the workflow, which calls two mock supplier activities in parallel and returns the cheapest hotel.

## Stack
- Next.js + React + TypeScript (frontend)
- Node.js + Express + TypeScript (backend)
- Temporal TypeScript SDK (workflow, activities, worker and client)
- Jest + Temporal test environment (workflow tests)

## Requirements
- Node.js 20.9+ (Node 22 LTS recommended)
- npm 10+
- Temporal CLI (Docker is not required)

## Run locally
Run each command in a separate terminal, from the repository root.

Terminal 1 — start Temporal's local development server:
```bash
temporal server start-dev
```
Temporal UI: http://localhost:8233. Keep it running.

Terminal 2 — install dependencies once and start the API:
```bash
npm install
npm run dev:api
```
API health: http://localhost:4000/health

Terminal 3 — start the Temporal worker:
```bash
npm run dev:worker
```

Terminal 4 — start the frontend:
```bash
npm run dev:web
```
Open http://localhost:3000.

## Test and build
```bash
npm run typecheck
npm test
npm run build
```

## How the project works
1. User submits city, check-in and check-out dates in the Next.js form.
2. Express validates the input and starts `compareHotelRates` on task queue `hotel-search`.
3. The Temporal worker picks up the workflow.
4. The workflow schedules Supplier A and Supplier B activities concurrently with `Promise.allSettled`.
5. Each activity has a five-second timeout and up to three attempts.
6. The workflow ignores an individual supplier failure if the other supplier returns hotels. If both fail, it returns an error. If both return empty lists, it returns `No hotels found.`
7. Offers are sorted by price; Supplier A wins an equal-price tie deterministically.

## Mock supplier behaviour
Set these environment variables before starting the API:
- `SUPPLIER_A_MODE=normal|slow|error|empty|flaky`
- `SUPPLIER_B_MODE=normal|slow|error|empty|flaky`

Examples:
```bash
SUPPLIER_A_MODE=error npm run dev:api
SUPPLIER_A_MODE=slow npm run dev:api
```
`flaky` simulates two temporary failures before success (restart the API to reset its counter). The slow supplier waits seven seconds, exceeding the five-second activity timeout; the other supplier can still return its result.

## Assignment scenarios covered
The workflow tests cover A cheaper, B cheaper, equal-price tie, A failure/B success, B failure/A success, both fail, one empty, and both empty. The activity retry and timeout policies implement the advanced retry and slow-supplier behaviours. If the browser disconnects while a search is running, the API requests cancellation of that Temporal workflow. The minimal UI does not include a separate cancel button.

## Assumptions and limitations
- Supplier APIs are local mock functions, not real hotel providers.
- Prices are illustrative INR per night and exclude taxes/fees.
- No database, authentication, guest count, room selection or real inventory is included because the assignment does not require them.
- The app is intended for local demonstration, not production deployment.

## Submission
Push this repository to GitHub and grant read access to `kaushal@tripare.com`. Include the repository URL in the placement-cell submission. Be prepared to explain the API → workflow → worker → activities flow and demonstrate a supplier failure or timeout.
