# ZeroWasteX

**A community food rescue board for coordinating surplus offers and local pickups.**

[Try a rescue](https://zero-waste-x.vercel.app/demo) · [Home](https://zero-waste-x.vercel.app/) · [Account sign-in](https://zero-waste-x.vercel.app/login) · [Original walkthrough](Demo_Video/InShot_20260329_201638229.mp4)

## Try a handoff in one minute

1. Open the [interactive demo](https://zero-waste-x.vercel.app/demo). No password or location permission is needed.
2. Search for **Adyar** and reserve the 18 portions of lemon rice and poriyal.
3. Reload the page and open **Pickups**. Release the reservation to return it to Explore, or confirm collection to move it into History.
4. Choose **Offer food** to publish a fictional listing. Include the number of portions, a pickup area, a deadline and ingredient notes. Find it under **My offers**.

Each new board starts with six fictional Chennai offers. Deadlines use India Standard Time. After the initial offers expire, you can post another. A board resets 24 hours after the last change. Anyone using the same browser profile can see its demo data. Use fictional details only.

## Two ways to use the project

| Capability | Interactive demo | Account application |
| --- | --- | --- |
| Access | Browser-specific board | Email and password |
| Discovery | Area, food, dietary filter and deadline | Searchable map and pickup list, optional distance filter |
| Workflow | Offer, withdraw, reserve, release, confirm | Publish, request, mark picked, review activity |
| Impact | Sum of portions in completed pickups | Account dashboard and volunteer leaderboard |
| Storage | SQLite on a Railway volume | Flask with optional MongoDB or temporary development storage |

The demo lets one visitor try both sides of a handoff. It never contacts a donor, dispatches volunteers or writes to account records. Ingredient notes are supplied by the person entering an offer. A deadline describes the pickup window and makes no food safety guarantee.

## Architecture

```mermaid
flowchart LR
  A[React on Vercel] -->|Demo board| B[Node HTTP API on Railway]
  B --> D[(SQLite volume)]
  A -->|Accounts| C[Flask API on Render]
  C --> E[(MongoDB or development memory)]
```

The demo client stores a random board identifier locally. The server stores its hash and checks a version number on every change. When two tabs try to reserve the same item, the stale request receives HTTP 409. Refresh before retrying. The SQLite service runs as one process on a single volume.

Account requests use bearer tokens. In this source revision, the API checks the current listing state during a claim, limits draft visibility to the owner and excludes embedded email addresses from food responses. Account analytics use estimates derived from free-text quantities. They are unsuitable for audited impact reporting.

## Local setup

Use Node.js 22.13 or newer with built-in SQLite, npm and Python 3.11 or newer. Run each block from the repository root in a separate terminal.

### 1. Demo service

```sh
node demo/server.mjs
```

This starts the board on port 8080. Override the database file with `DB_PATH` and the port with `PORT`.

### 2. Account API

```sh
cd backend
python -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
cp .env.example .env
python app.py
```

The default local account store is in memory. Restarting it clears locally created accounts. Set a stable random `SECRET_KEY` for persistent sessions. See [deployment settings](backend/DEPLOYMENT.md) for MongoDB.

### 3. Web application

```sh
cd frontend
cp .env.example .env
npm ci
npm run dev
```

Open [localhost:5173/demo](http://localhost:5173/demo) for the sandbox or [localhost:5173](http://localhost:5173) for the homepage. The local environment file directs both APIs to your machine.

## Verify a change

```sh
node --test demo/server.test.mjs
(cd backend && .venv/bin/python -m unittest discover -s tests -p test_rescue.py)
(cd frontend && npm run build)
```

The demo tests cover isolation, competing reservations, release, duplicate collection, expiry, validation and withdrawal. The Flask tests use temporary accounts and cover login, draft privacy, coordinates, deadlines and handoff ownership.

## Deployment and scope

- [Frontend](https://zero-waste-x.vercel.app/) runs on Vercel from the frontend directory.
- [Demo health](https://zerowastex-rescue-production.up.railway.app/health) reports the service mode and storage engine. The trial deployment depends on Railway credit availability.
- [Account health](https://zerowastex-backend-h1k8.onrender.com/health/) should return version 2.0 after the updated Flask service is deployed. An older response indicates the account server has yet to pick up these changes.

Before using this for actual redistribution, verify account database persistence and restore procedures, add abuse controls and account recovery, and agree on food handling, eligibility and privacy procedures with participating organisations.
