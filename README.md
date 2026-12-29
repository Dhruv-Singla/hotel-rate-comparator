
# StayScout — Hotel Rate Comparator

<p align="center">
  <strong>Compare. Choose. Stay.</strong>
  <br />
  A full-stack hotel rate comparison application powered by Temporal Workflows.
  <br /><br />
  Built with Next.js · React · TypeScript · Node.js · Express · Temporal
</p>

<p align="center">
  <img src="screenshots/application.png" alt="StayScout Hotel Comparison Application" width="90%" />
</p>

## Overview

StayScout compares hotel offers from multiple suppliers to identify the cheapest available option for a selected city and travel dates.

Built using **Next.js, TypeScript, Express, and Temporal**, the application demonstrates parallel supplier execution, workflow orchestration, automatic retries, timeout handling, and graceful failure recovery.

## Key Features

- **Parallel Supplier Execution** — Fetch offers from two suppliers concurrently.
- **Price Comparison** — Automatically identify the cheapest hotel.
- **Fault Tolerance** — Continue when one supplier fails.
- **Automatic Retries** — Retry failed activities using Temporal retry policies.
- **Timeout Handling** — Handle slow supplier responses.
- **Workflow Orchestration** — Coordinate execution through Temporal.
- **Automated Testing** — Eight workflow test scenarios.

## Application Screenshots

### Hotel Search and Comparison

![StayScout Application](screenshots/application.png)

### Additional Application View

![StayScout Application - Additional View](screenshots/application2.png)

### Temporal Workflow Execution

![Temporal Workflow Execution](screenshots/temporal-workflow.png)

### Automated Test Results

![All 8 Workflow Tests Passed](screenshots/tests-passes.png)

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Application Screenshots](#application-screenshots)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [How It Works](#how-it-works)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation and Setup](#installation-and-setup)
- [Running the Application](#running-the-application)
- [Testing](#testing)
- [Mock Supplier Configuration](#mock-supplier-configuration)
- [Workflow Behaviour](#workflow-behaviour)
- [Assignment Scenarios](#assignment-scenarios)
- [Assumptions and Limitations](#assumptions-and-limitations)


---

## Features

- Search hotels by city, check-in date, and check-out date.
- Fetch hotel offers from two independent mock suppliers.
- Execute supplier requests concurrently using Temporal activities.
- Compare hotel prices and identify the cheapest offer.
- Handle individual supplier failures without losing successful results from the other supplier.
- Retry failed activities using a configurable retry policy.
- Handle slow suppliers through activity timeouts.
- Display appropriate messages when no hotels are available or both suppliers fail.
- Test workflow behaviour using Jest and Temporal's testing environment.

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Backend | Node.js, Express, TypeScript |
| Workflow orchestration | Temporal TypeScript SDK |
| Workflow execution | Temporal Worker |
| Testing | Jest, Temporal Testing SDK |
| Package management | npm |

---

## Architecture

The application follows a separation of responsibilities between the frontend, backend, workflow, and supplier activities.

```text
                 USER
                   |
                   v
          Next.js Frontend
           (localhost:3000)
                   |
                   v
           Express API
           (localhost:4000)
                   |
                   v
          Temporal Client
                   |
                   v
          Temporal Server
           (localhost:7233)
                   |
                   v
          Temporal Worker
                   |
                   v
          compareHotelRates
             Workflow
                   |
          +--------+--------+
          |                 |
          v                 v
     Supplier A         Supplier B
      Activity            Activity
          |                 |
          v                 v
      Hotel Offers      Hotel Offers
          |                 |
          +--------+--------+
                   |
                   v
          Compare and Sort
             Hotel Prices
                   |
                   v
          Return Best Hotel
                   |
                   v
           Express API
                   |
                   v
          Next.js Frontend
```

### Main Components

**1. Frontend — Next.js**

- Collects the city, check-in date, and check-out date.
- Sends search requests to the backend API.
- Displays hotel offers and the cheapest available hotel.
- Shows messages for empty results and supplier failures.

**2. Backend — Express API**

- Receives and validates search requests.
- Uses the Temporal Client to start the hotel comparison workflow.
- Waits for the workflow result and returns it to the frontend.
- Handles workflow cancellation when the client disconnects, as implemented in the API.

**3. Temporal Workflow**

The `compareHotelRates` workflow coordinates the complete comparison process.

- Schedules Supplier A and Supplier B activities concurrently.
- Waits for both supplier responses.
- Handles successful and failed supplier responses.
- Compares the returned hotel prices.
- Selects the cheapest hotel.

**4. Temporal Activities**

Each supplier request is implemented as an activity. Activities represent external or potentially unreliable operations and are executed by the Temporal Worker.

In this assignment, both suppliers are simulated using local mock functions rather than real hotel-provider APIs.

---

## How It Works

1. The user enters a city, check-in date, and check-out date in the frontend.
2. The frontend sends the search request to the Express API.
3. The API validates the input and starts the `compareHotelRates` workflow.
4. The Temporal Server places the workflow task on the `hotel-search` task queue.
5. A separate Temporal Worker picks up and executes the workflow.
6. The workflow schedules Supplier A and Supplier B activities concurrently using `Promise.allSettled`.
7. Each activity attempts to retrieve hotel offers from its respective mock supplier.
8. Temporal applies the configured activity timeout and retry policy.
9. The workflow processes the supplier responses and collects all successful hotel offers.
10. The offers are sorted by price, and the cheapest hotel is returned to the API.
11. The frontend displays the comparison results.

If both suppliers return the same price, Supplier A is selected as the tie-breaker to keep the result deterministic.

---

## Project Structure

```text
hotel-rate-comparator/
│
├── apps/
│   ├── api/
│   │   ├── src/
│   │   │   ├── activities.ts
│   │   │   ├── workflows.ts
│   │   │   ├── worker.ts
│   │   │   ├── suppliers.ts
│   │   │   ├── types.ts
│   │   │   └── ...
│   │   │
│   │   ├── test/
│   │   │   └── workflows.test.ts
│   │   │
│   │   └── package.json
│   │
│   └── web/
│       ├── app/
│       ├── package.json
│       └── ...
│
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

The API contains the Temporal workflow, activities, worker, supplier mocks, and workflow tests. The web application contains the Next.js frontend.

---

## Prerequisites

Install the following before running the application:

- **Node.js:** 20.9 or newer (Node.js 22 LTS recommended).
- **npm:** Version 10 or newer.
- **Temporal CLI:** Required to run a local Temporal development server.

Docker is not required when using the Temporal CLI development server.

---

## Installation and Setup

Clone the repository:

```bash
git clone https://github.com/Dhruv-Singla/hotel-rate-comparator.git
cd hotel-rate-comparator
```

Install dependencies from the repository root:

```bash
npm install
```

---

## Running the Application

The application uses four separate processes. Run each command in a different terminal, from the repository root.

### Terminal 1 — Start Temporal Server

```bash
temporal server start-dev
```

The local Temporal development server starts on:

- Temporal Server: http://localhost:7233
- Temporal Web UI: http://localhost:8233

Keep this terminal running.

### Terminal 2 — Start the Express API

```bash
npm run dev:api
```

The API runs on:

```text
http://localhost:4000
```

Health check:

```text
http://localhost:4000/health
```

### Terminal 3 — Start the Temporal Worker

```bash
npm run dev:worker
```

The worker polls the `hotel-search` task queue and executes the workflows and activities.

### Terminal 4 — Start the Next.js Frontend

```bash
npm run dev:web
```

Open the application:

```text
http://localhost:3000
```

You can now search for hotels and compare supplier offers.

---

## Testing

The project includes workflow tests using Jest and Temporal's testing environment.

The tests verify:

| Test Scenario | Expected Behaviour |
|---|---|
| Supplier A is cheaper | Select Supplier A |
| Supplier B is cheaper | Select Supplier B |
| Both suppliers have equal prices | Select Supplier A |
| Supplier A fails | Use Supplier B's results |
| Supplier B fails | Use Supplier A's results |
| Both suppliers fail | Return an appropriate error message |
| Both suppliers return empty lists | Return `No hotels found.` |
| One supplier is empty | Use the available supplier's results |

Run the tests:

```bash
NODE_OPTIONS=--experimental-vm-modules npm test
```

Run TypeScript checks:

```bash
npm run typecheck
```

Create a production build:

```bash
npm run build
```

All eight workflow tests pass in the current implementation.

---

## Mock Supplier Configuration

The application uses two mock suppliers to simulate different real-world supplier responses.

The following environment variables control their behaviour:

| Variable | Supported Values |
|---|---|
| `SUPPLIER_A_MODE` | `normal`, `slow`, `error`, `empty`, `flaky` |
| `SUPPLIER_B_MODE` | `normal`, `slow`, `error`, `empty`, `flaky` |

Set these variables when starting the API.

### Example 1 — Normal Behaviour

```bash
npm run dev:api
```

Both suppliers return their normal mock hotel offers.

### Example 2 — Supplier A Fails

```bash
SUPPLIER_A_MODE=error npm run dev:api
```

Supplier A fails while Supplier B can still return hotel offers.

### Example 3 — Supplier A Is Slow

```bash
SUPPLIER_A_MODE=slow npm run dev:api
```

The slow supplier waits seven seconds, exceeding the five-second activity timeout.

### Example 4 — Supplier A Is Empty

```bash
SUPPLIER_A_MODE=empty npm run dev:api
```

Supplier A returns an empty list of hotels.

### Example 5 — Both Suppliers Fail

```bash
SUPPLIER_A_MODE=error SUPPLIER_B_MODE=error npm run dev:api
```

Both suppliers fail. After the configured activity retries are exhausted, the workflow returns an appropriate error message.

### Example 6 — Flaky Supplier Behaviour

```bash
SUPPLIER_A_MODE=flaky npm run dev:api
```

The flaky supplier simulates two temporary failures before succeeding. Restart the API to reset its counter.

**Important:** Restart the API whenever you change supplier environment variables. Keep the Temporal Server, worker, and frontend running.

---

## Workflow Behaviour

### Parallel Execution

The workflow uses `Promise.allSettled` to execute both supplier activities concurrently.

This allows the workflow to collect a successful response even if the other supplier fails.

### Retry Policy

Each supplier activity is configured with:

- Start-to-close timeout: 5 seconds.
- Maximum attempts: 3.
- Initial retry interval: 300 milliseconds.
- Backoff coefficient: 1.

### Failure Handling

- If both suppliers succeed, their hotel offers are combined and compared.
- If one supplier fails, the successful supplier's results are still used.
- If both suppliers fail, the workflow returns a structured error result.
- If both suppliers return empty lists, the workflow returns `No hotels found.`

### Price Comparison

Hotel offers are sorted by ascending price. The first hotel in the sorted list is selected as the best offer.

For equal prices, Supplier A wins the tie.

---

## Assignment Scenarios

The implementation demonstrates:

- Full-stack communication between Next.js and Express.
- Starting and executing Temporal workflows.
- Separating workflow logic from activity implementation.
- Concurrent execution of supplier activities.
- Activity retries and timeout handling.
- Graceful handling of partial supplier failures.
- Workflow testing using Jest and Temporal's testing environment.
- Workflow cancellation when the browser disconnects, as handled by the API.

The UI intentionally remains minimal so that the workflow orchestration and backend logic are easy to understand and demonstrate.

---

## Assumptions and Limitations

- Supplier A and Supplier B are local mock implementations, not real hotel-provider integrations.
- Hotel prices are illustrative INR prices per night.
- Prices exclude applicable taxes and additional fees.
- No database or persistent hotel inventory is included.
- Authentication, guest count, room selection, and real-time availability are outside the assignment scope.
- The project is designed for local demonstration and educational purposes, not production deployment.
