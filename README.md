# ThandAlert

AI-powered cold-wave emergency assistance platform for Prayagraj, India. ThandAlert helps people find night shelters, request blankets, donate blankets, volunteer, and receive cold-wave SMS alerts, with a Hindi-first AI safety assistant and voice output.

> **Pilot status:** this is a hackathon pilot, not an official government service. Shelter records, pilot requests/donations, SMS deliveries and some weather data are clearly labelled **demo** data unless you connect AWS services. For emergencies always call **112** (or **108** for an ambulance).

---

## Features

| Route | Page | What it does |
| --- | --- | --- |
| `/` | Home | Live/demo weather risk overview, quick actions, how the pilot works, emergency numbers |
| `/dashboard` | Cold Wave Dashboard | City risk levels, temperature/wind/humidity, 7-day outlook, shelter + response stats, AI safety alert (Bedrock or curated offline library) |
| `/assistant` | AI Safety Assistant | Hindi/English chat for cold-wave guidance (Amazon Bedrock with offline fallback) plus read-aloud answers (Amazon Polly with browser voice fallback) |
| `/shelters` | Night Shelter Finder | Search, filter (beds available / open now) and Leaflet map with 18 synthetic Prayagraj shelter records; bed availability, facilities, timings and directions |
| `/request` | Request Blankets | Validated blanket request form (max 20) returning a `TA-XXXXXX` tracking ID and masked shareable summary |
| `/track`, `/track/:id` | Track Request | Track a request by ID, status timeline, masked contact details, demo ID shortcut |
| `/donate` | Donate Blankets | Blanket pledge form (no money), pledge reference `DN-XXXXXX`, recent masked pledges |
| `/volunteer` | Volunteer Dashboard | Pilot operations desk: approve/fulfil requests, mark donations collected/distributed, activity feed (no sign-in in this pilot) |
| `/alerts` | SMS Alert Subscription | Consent-based cold-wave SMS subscription (demo double opt-in or Amazon SNS), SMS preview in Hindi/English, unsubscribe |
| `*` | Not Found | Friendly 404 |

Everything is responsive, keyboard-accessible and written with honest labels: demo records, offline fallbacks and simulated SMS are always marked as such in the UI.

---

## Demo mode vs. live AWS services

Every AWS integration has a clearly labelled fallback so the whole app works offline with zero cloud setup.

| Capability | Default (demo) | Live option | Notes |
| --- | --- | --- | --- |
| AI safety assistant | Curated offline Hindi/English safety library | Amazon Bedrock Converse (`amazon.nova-lite-v1:0` by default) | Any Converse-compatible text model works via `BEDROCK_MODEL_ID`. Errors/timeouts fall back to the offline library, still labelled with its source. |
| Voice read-aloud | Browser `speechSynthesis` | Amazon Polly standard voices `Aditi` (hi-IN) / `Raveena` (en-IN) | Polly returns MP3 audio to the browser; if unavailable the UI switches to the browser voice and says so. |
| Cold-wave alert SMS | Simulated double opt-in, no real SMS | Amazon SNS topic subscription (`Protocol: sms`) | Backend calls `SubscribeCommand` / `UnsubscribeCommand`. `SNS_SENDER_ID` is reserved for campaign sending. |
| Storage | Local JSON file `backend/data/store.json` (seeded pilot data) | Amazon DynamoDB (4 tables) | `npm run tables` creates them. Pilot seed data is only inserted into the file store. |
| Weather | Open-Meteo live data (no API key) with labelled demo fallback | Open-Meteo live | Set `WEATHER_MODE=demo` to force the demo dataset. |
| Shelters | 18 synthetic Prayagraj shelters (`demo: true`, `verified: false`) | – | Not a live government shelter registry. |
| Map tiles | OpenStreetMap via Leaflet (no key) | Amazon Location Service proxied through the backend | `MAP_PROVIDER=amazon-location` + `LOCATION_MAP_NAME`; no AWS credentials or API keys ever reach the browser. See caveat below. |

`AWS_MODE` controls AWS usage:

- `demo` – never call AWS; use curated content and simulations (default in `.env.example`)
- `auto` – try the real AWS service first, fall back to the labelled demo path on any error
- `live` – prefer real AWS services (per-service fallbacks still apply where documented)

---

## Tech stack

- **Frontend:** React 18, Vite, Tailwind CSS, Framer Motion, React Router, Lucide icons, Leaflet
- **Backend:** Node.js (ES modules), Express, Helmet, CORS, Morgan, custom validators in `backend/utils/validators.js`
- **AWS SDK v3:** Bedrock Runtime, Polly, SNS, DynamoDB (DocumentClient), Location Service
- **No API keys in the frontend.** All third-party calls are made server-side, except OpenStreetMap tiles and Open-Meteo (keyless, public) and the optional browser speech fallback.

---

## Project structure

```
.
├── amplify.yml                  # AWS Amplify Hosting build spec (frontend)
├── package.json                 # npm workspaces + root scripts
├── backend/
│   ├── server.js                # API entry point (port 5000)
│   ├── app.js                   # Express app, helmet, CORS, routes, errors
│   ├── .env.example
│   ├── config/index.js          # Env-driven configuration
│   ├── controllers/             # Health, dashboard, shelters, requests, donations, alerts, assistant, volunteer
│   ├── routes/                  # /api router + sub-routers
│   ├── services/
│   │   ├── store.js             # File store or DynamoDB
│   │   ├── seed.js              # Pilot demo seed (file store only)
│   │   ├── shelters.js          # 18 synthetic shelter records
│   │   ├── weather.js           # Open-Meteo + demo fallback
│   │   ├── bedrock.js           # AI assistant
│   │   ├── polly.js             # Speech synthesis
│   │   ├── sns.js               # SMS subscribe/unsubscribe
│   │   ├── maps.js              # Amazon Location tile proxy
│   │   └── safetyContent.js     # Curated offline safety library
│   ├── utils/                   # http helpers, validators, id generator
│   ├── scripts/
│   │   ├── create-tables.js     # Creates the 4 DynamoDB tables
│   │   └── smoke-test.js        # End-to-end API test (isolated temp store)
│   └── data/shelters.js         # Synthetic shelter dataset
└── frontend/
    ├── vite.config.js           # Dev/preview proxy /api -> http://localhost:5000
    ├── .env.example
    └── src/
        ├── App.jsx              # Routes
        ├── layouts/AppLayout.jsx
        ├── pages/               # Home, Dashboard, Assistant, Shelters, RequestBlanket, Track, Donate, Volunteer, Alerts, NotFound
        ├── components/          # ui/ kit, shelters/ map + card, home/, dashboard/, assistant/, layout/
        ├── context/             # ToastContext, ServicesContext (/api/health)
        ├── hooks/useFetch.js
        ├── services/api.js      # Typed-ish API client
        └── utils/               # format.js, validation.js, constants.js
```

---

## Quick start

Requirements: **Node.js 18.17+** (Node 20+ recommended) and npm.

```bash
npm install

# backend env (Windows: copy backend\.env.example backend\.env)
cp backend/.env.example backend/.env

npm run dev
```

- API: `http://localhost:5000` (prints storage / AWS / weather mode on startup)
- Web: `http://localhost:5173` — Vite automatically picks the next free port (e.g. `5174`) if 5173 is taken; the `/api` proxy keeps working. Open the URL Vite prints.

No AWS account or credentials are needed for the default demo experience. You do not need `frontend/.env` in development — the Vite proxy forwards `/api` to `http://localhost:5000`.

### Root scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start API (`node --watch`) and web dev server together |
| `npm run dev:backend` / `npm run dev:frontend` | Start one side only |
| `npm run build` | Build the frontend into `frontend/dist` |
| `npm run preview` | Serve the production build on `http://localhost:4173` with `/api` proxied to the backend |
| `npm run start` | Start the API without watch (production) |
| `npm run tables` | Create the 4 DynamoDB tables (needs AWS credentials + permissions) |
| `npm test` | Run the backend API smoke test (isolated temporary store, no running server needed) |

---

## Configuration

### Backend (`backend/.env`)

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `5000` | API port |
| `NODE_ENV` | `development` | Node environment |
| `CORS_ORIGIN` | `*` (example sets `http://localhost:5173`) | Comma-separated allowed frontend origins. Set this to your Amplify domain in production. |
| `DB_MODE` | `file` | `file` (JSON store) or `dynamodb` |
| `SEED_DEMO_DATA` | `true` | Seed pilot demo records when creating the file store |
| `DATA_FILE` | `backend/data/store.json` | Override the JSON store path |
| `DYNAMODB_TABLE_REQUESTS` | `thandalert-requests` | Requests table |
| `DYNAMODB_TABLE_DONATIONS` | `thandalert-donations` | Donations table |
| `DYNAMODB_TABLE_SUBSCRIPTIONS` | `thandalert-subscriptions` | SMS subscriptions table |
| `DYNAMODB_TABLE_ACTIVITIES` | `thandalert-activities` | Activity feed table |
| `AWS_MODE` | `demo` in example (`auto` if unset) | `demo` / `auto` / `live` |
| `AWS_REGION` | `ap-south-1` | AWS region for all services |
| `BEDROCK_MODEL_ID` | `amazon.nova-lite-v1:0` | Bedrock Converse model |
| `POLLY_HINDI_VOICE` / `POLLY_ENGLISH_VOICE` | `Aditi` / `Raveena` | Polly standard voices |
| `SNS_TOPIC_ARN` | empty | Enables live SMS subscriptions when set and `AWS_MODE != demo` |
| `SNS_SENDER_ID` | `ThandAlert` | Reserved label for future campaign sender ID (not sent by the subscribe call) |
| `WEATHER_MODE` | `auto` | `auto` (Open-Meteo + fallback) or `demo` |
| `WEATHER_TIMEOUT_MS` | `6000` | Upstream weather timeout |
| `MAP_PROVIDER` | `osm` | `osm` or `amazon-location` |
| `LOCATION_MAP_NAME` | empty | Amazon Location map resource name (required for `amazon-location`) |

Credentials are read through the standard AWS chain (environment variables, `~/.aws/credentials`, or an IAM role). Never commit credentials or real `.env` files.

### Frontend (`frontend/.env`)

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | empty → `/api` | Full backend API base **including** `/api`, e.g. `https://api.example.com/api`. Set this for Amplify / cross-origin hosting. |
| `VITE_PROXY_TARGET` | `http://localhost:5000` | Dev/preview proxy target |

---

## API reference

All responses are JSON: `{ "ok": true, "data": ... }` or `{ "ok": false, "error": { "message": "...", "fields": { ... } } }`.

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/health` | Service status + feature modes (incl. `maps` tile config for the frontend) |
| GET | `/api/cities` | Supported cities |
| GET | `/api/dashboard?city=prayagraj` | Weather risk, 7-day outlook, shelter and response stats, AI safety alert |
| GET | `/api/stats` | Aggregate pilot stats |
| GET | `/api/shelters` | 18 synthetic shelter records with beds/facilities/timings |
| POST | `/api/requests` | Create blanket request → `TA-XXXXXX` tracking ID |
| GET | `/api/requests` | List requests (newest first) |
| GET | `/api/requests/:id` | Public tracking view with **masked** name and phone (last 4 digits visible) |
| PATCH | `/api/requests/:id/status` | `pending → approved → fulfilled` only (illegal transitions return 400) |
| POST | `/api/donations` | Create blanket donation pledge → `DN-XXXXXX` reference |
| GET | `/api/donations` | List donations |
| GET | `/api/donations/recent` | Latest pledges, masked, capped at 6 |
| PATCH | `/api/donations/:id/status` | `pledged → collected → distributed` only |
| GET | `/api/volunteer/overview` | Requests, donations, activity feed, counts, pilot notice |
| POST | `/api/assistant` | Generate a cold-wave safety alert for a `language` (`hi`/`en`) and `topic`; returns text + source label + safety notice |
| POST | `/api/assistant/speech` | Text-to-speech; Polly MP3 or `{ available: false }` so the client uses the browser voice |
| GET | `/api/alerts/sample?language=hi\|en` | Example cold-wave alert SMS |
| POST | `/api/alerts/subscribe` | Consent-based subscribe → pending confirmation token (demo) or SNS pending |
| POST | `/api/alerts/confirm/:token` | Confirm demo double opt-in |
| POST | `/api/alerts/unsubscribe` | Unsubscribe by phone |
| GET | `/api/maps/tiles/:z/:x/:y` | Amazon Location tile proxy (only when `MAP_PROVIDER=amazon-location`) |

### Data and privacy notes

- Public tracking and recent-donation responses mask names and phone numbers; the full values stay server-side.
- **The volunteer dashboard has no authentication in this pilot** and returns full contact details so volunteers can act on requests. Do not expose it publicly with real personal data without adding auth (for example Amazon Cognito) and rate limiting.
- SMS subscription requires an explicit consent checkbox; unsubscribe is self-service.
- Input validation and status transition rules are enforced server-side, not just in the UI.

---

## Resetting the demo data

The file store is created and seeded on first backend start.

1. Stop the backend.
2. Delete `backend/data/store.json`.
3. Start the backend again (with `SEED_DEMO_DATA=true`).

The 18 shelter records come from `backend/data/shelters.js` and are always available. With `DB_MODE=dynamodb` the pilot tables start empty and fill as people use the app.

---

## Testing

```bash
npm test
```

Runs `backend/scripts/smoke-test.js` against an isolated temporary data file with `AWS_MODE=demo`: it starts the Express app in-process and exercises health, dashboard, shelters, request creation/validation/tracking/status transitions, donations, volunteer overview, AI assistant, speech fallback and the full alerts subscribe/confirm/unsubscribe flow.

Manual browser checks were also performed against a real headless Chrome across all 11 routes and the main interactive flows (request → track, donate, volunteer actions, alerts opt-in/out, shelter search/filter/map selection, 404).

---

## Deploying on AWS

The intended production shape: **Amplify Hosting** serves the Vite frontend, and the Express API runs on any Node host (App Runner, ECS Fargate, Elastic Beanstalk or Lambda behind API Gateway) with IAM permissions for the AWS services below.

### 1. DynamoDB (storage)

```bash
# with AWS credentials that can create tables
npm run tables
```

Set in the backend environment:

```
DB_MODE=dynamodb
AWS_REGION=ap-south-1
DYNAMODB_TABLE_REQUESTS=thandalert-requests
DYNAMODB_TABLE_DONATIONS=thandalert-donations
DYNAMODB_TABLE_SUBSCRIPTIONS=thandalert-subscriptions
DYNAMODB_TABLE_ACTIVITIES=thandalert-activities
```

Tables are on-demand (`PAY_PER_REQUEST`), keyed by `id` (subscriptions by `phone`). Runtime access needs `dynamodb:GetItem`, `dynamodb:PutItem`, `dynamodb:Scan` on those tables. The store scans and filters in memory, which is fine for a pilot; add GSIs/queries before large-scale use.

### 2. Amazon Bedrock (AI assistant)

1. In the Bedrock console (region `ap-south-1` by default), enable model access for `amazon.nova-lite-v1:0` (or set `BEDROCK_MODEL_ID` to another Converse-compatible model available in your region).
2. Set `AWS_MODE=auto` or `live` on the backend.
3. IAM: `bedrock:InvokeModel`.

If Bedrock is unavailable, the backend logs a warning and serves the curated offline library with an explicit source label.

### 3. Amazon Polly (voice)

Standard-engine voices `Aditi` (`hi-IN`) and `Raveena` (`en-IN`) are used; change via `POLLY_HINDI_VOICE` / `POLLY_ENGLISH_VOICE`. IAM: `polly:SynthesizeSpeech`. The backend returns base64 MP3; if Polly fails, the API responds `{ available: false }` and the frontend uses the browser voice, labelled as such.

### 4. Amazon SNS (SMS alerts)

1. Create a **Standard** SNS topic and set `SNS_TOPIC_ARN` on the backend (`AWS_MODE=auto` or `live`).
2. IAM: `sns:Subscribe`, `sns:Unsubscribe` on that topic ARN.
3. The backend subscribes the phone number with `Protocol: sms`. New AWS accounts are in the **SMS sandbox**: verify destination numbers or request production access. For SMS in India, AWS requires SMS preferences (origination number, spend limit) and DLT/TRAI registration for commercial sender IDs; plan for this before any real campaign.
4. The SNS subscription stays pending until the recipient completes AWS's confirmation step. The UI treats `pending confirmation` as pending and says so.
5. **Sending the actual alert campaign is an operator step** (for example `aws sns publish --topic-arn <arn> --message "..."`), not automated by this pilot. `SNS_SENDER_ID` is a reserved label only.

### 5. Amazon Location Service (optional map tiles)

1. Create a map resource in Amazon Location Service and set `MAP_PROVIDER=amazon-location` and `LOCATION_MAP_NAME=<map-name>` on the backend (restart; the frontend picks the tile URL up from `/api/health`, no rebuild required).
2. IAM: `geo:GetMapTile` on the map resource.
3. The backend proxies tiles via `@aws-sdk/client-location` `GetMapTileCommand` using IAM credentials, so no API key is exposed to the browser.

**Important compatibility caveat:** Leaflet renders raster image tiles. This backend integration uses the legacy `GetMapTile` Maps API and expects the map resource to return raster image tiles; AWS's current prebuilt styles (Standard, Monochrome, Hybrid, Satellite) are vector styles rendered with MapLibre GL and return MVT tiles that Leaflet cannot draw. Use `MAP_PROVIDER=osm` (the default) unless you have verified a raster-capable map configuration in your account/region, or replace Leaflet in `ShelterMap.jsx` with a vector renderer against the newer Maps v2 `GetTile` API. This path is implemented but has not been verified against a live AWS account in this repo.

### 6. AWS Amplify Hosting (frontend)

`amplify.yml` at the repo root builds the frontend workspace and serves `frontend/dist` with an SPA rewrite to `/index.html`.

1. Push the repo to GitHub/GitLab/Bitbucket and connect it in Amplify Hosting (monorepo, root directory `/`).
2. Set the Amplify environment variable `VITE_API_URL` to your API base **including** `/api` (e.g. `https://<your-api-host>/api`) for the branch, then trigger a build.
3. On the backend, set `CORS_ORIGIN` to your Amplify domain (e.g. `https://<branch>.<app-id>.amplifyapp.com`), comma-separated if you have multiple.
4. Serve the backend over HTTPS so the Amplify page can call it without mixed-content issues.

### 7. Example IAM policy (backend role)

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["bedrock:InvokeModel"],
      "Resource": "arn:aws:bedrock:ap-south-1::foundation-model/amazon.nova-lite-v1:0"
    },
    {
      "Effect": "Allow",
      "Action": ["polly:SynthesizeSpeech"],
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Action": ["sns:Subscribe", "sns:Unsubscribe"],
      "Resource": "<your-sns-topic-arn>"
    },
    {
      "Effect": "Allow",
      "Action": ["geo:GetMapTile"],
      "Resource": "arn:aws:geo:ap-south-1:<account-id>:map/<map-name>"
    },
    {
      "Effect": "Allow",
      "Action": ["dynamodb:GetItem", "dynamodb:PutItem", "dynamodb:Scan"],
      "Resource": "arn:aws:dynamodb:ap-south-1:<account-id>:table/thandalert-*"
    }
  ]
}
```

`npm run tables` additionally needs `dynamodb:CreateTable` / `dynamodb:DescribeTable` (run it once with administrative credentials).

---

## Known limitations (by design in this pilot)

- **No authentication or roles.** The volunteer dashboard is open and shows full contact details for pilot records. Add Cognito (or similar) and authorization before handling real personal data.
- **Synthetic shelter registry.** The 18 shelters in Prayagraj are demo records marked `demo: true`, `verified: false` with placeholder phone numbers. They are not verified real shelters.
- **Seed records are demo data.** Any request, donation, subscription or activity created through the UI is stored as a pilot record; demo seed records are flagged `demo: true`.
- **AI guidance is not medical advice.** Answers avoid dosage/medical claims, always show their source (Bedrock vs offline library), and the UI points to 112/108 for emergencies.
- **SMS delivery is simulated by default.** Live sending requires SNS configuration plus the operator steps above; the app never claims a real SMS was sent in demo mode.
- **No rate limiting or abuse protection** on public POST endpoints; put the API behind API Gateway/WAF or add middleware before public launch.
- **OpenStreetMap tile policy.** The default OSM tile endpoint is fine for demos and low traffic; use a commercial tile provider or Amazon Location with a vector renderer for production scale.
- **Weekly weather forecast** is whatever Open-Meteo returns for Prayagraj and is shown with its source; when the upstream fails, the labelled demo dataset is shown instead.
- **Localization** is Hindi/English only.

---

## Emergency numbers

- **112** – National emergency helpline (police, fire, ambulance)
- **108** – Ambulance (where available)

If someone is in immediate danger, call 112 first. ThandAlert is a coordination aid, not an emergency dispatch service.
