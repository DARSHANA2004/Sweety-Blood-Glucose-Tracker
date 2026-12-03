# Sweety — Blood Glucose Tracker

Sweety is a full-stack web application where a diabetes patient can sign up, log in, record up to 4 blood glucose readings per day, edit or delete their readings, and view **Daily**, **Month-to-date**, and **Monthly** (previous month) summary reports.

## Tech Stack

- **Backend:** Node.js + Express (`server/`)
- **Database:** PostgreSQL (`pg`, SQL schema in `server/src/db/schema.sql`)
- **Frontend:** React + Vite (`client/`), `Recharts` line chart for the monthly trend
- **Auth & Security:** `bcrypt` password hashing + JWT Bearer authentication
- **Tests:** server — Node's built-in test runner (`node --test`), `supertest`, `pg-mem`;
  UI — `Vitest` + React Testing Library (`jsdom`)

## Quick Start

```bash
npm run install:all   # install dependencies for server/ and client/
npm run db:init        # create the database tables
npm run db:seed        # optional: demo user + sample readings
npm run dev            # API on http://localhost:4000, client on http://localhost:5173
```

`npm run dev` also tries to start the local PostgreSQL service if it is not already running.
Open <http://localhost:5173> and sign up for a new account.

See the detailed walkthrough below for environment variables and database setup.

## Project Structure

```
.
├── package.json          # root scripts: install:all, db:init, db:seed, dev, test
├── dev.js                # starts PostgreSQL + API + client together for `npm run dev`
├── README.md
├── server/
│   ├── package.json
│   ├── .env.example
│   ├── src/
│   │   ├── app.js
│   │   ├── index.js
│   │   ├── db/
│   │   │   ├── pool.js
│   │   │   ├── schema.sql
│   │   │   ├── init.js
│   │   │   └── seed.js
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   └── errorHandler.js
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── readings.js
│   │   │   └── reports.js
│   │   └── utils/
│   │       ├── validation.js
│   │       └── reports.js
│   └── tests/
│       ├── validation.test.js
│       └── api.test.js
└── client/
    ├── package.json
    ├── .env.example
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── App.jsx
        ├── constants.js
        ├── index.css
        ├── main.jsx
        ├── components/
        │   ├── AuthForm.jsx
        │   ├── ConsistencyCalendar.jsx
        │   ├── GlucoseSummary.jsx
        │   ├── GuidancePanel.jsx
        │   ├── Header.jsx
        │   ├── InsightsPanel.jsx
        │   ├── ReadingCard.jsx
        │   ├── ReadingForm.jsx
        │   ├── ReadingProgress.jsx
        │   ├── Sidebar.jsx
        │   └── WeeklyChart.jsx
        ├── layouts/
        │   └── DashboardLayout.jsx
        ├── pages/
        │   ├── AddReading.jsx
        │   ├── History.jsx
        │   ├── Home.jsx
        │   ├── Landing.jsx
        │   ├── Profile.jsx
        │   └── Reports.jsx
        ├── services/
        │   └── readingService.js
        └── utils/
            └── guidance.js
```

## Setup & Running Locally

### 1. Start PostgreSQL and create the database

If you are using the local PostgreSQL 17 binaries installed at `C:\Users\Admin\AppData\Local\Programs\PostgreSQL\pgsql\bin`, start PostgreSQL with:

```powershell
& "C:\Users\Admin\AppData\Local\Programs\PostgreSQL\pgsql\bin\pg_ctl.exe" -D "C:\Users\Admin\AppData\Local\Programs\PostgreSQL\data" -l "C:\Users\Admin\AppData\Local\Programs\PostgreSQL\postgres.log" -o "-p 5432" start
```

Create a database named `sweety` in PostgreSQL (already created if you followed the local setup):

```sql
CREATE DATABASE sweety;
```

### 2. Configure environment variables

Copy `server/.env.example` to `server/.env` and update values if needed:

```env
PORT=4000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/sweety
JWT_SECRET=change-this-to-a-secure-random-secret
CLIENT_ORIGIN=http://localhost:5173
```

### 3. Install dependencies & initialize the schema

Single-line install, schema init, and optional sample previous-date seeding:

```bash
npm run install:all && npm run db:init && npm run db:seed
```

`db:seed` creates a demo user with sample readings for previous dates and the previous month.

*(On Windows PowerShell if `npm.ps1` is blocked by execution policy, use `npm.cmd run install:all; npm.cmd run db:init`.)*

### 4. Start the API and React frontend

Run both backend (`http://localhost:4000`) and frontend (`http://localhost:5173`) in a single command:

```bash
npm run dev
```

Or run them separately in two terminals:

```bash
# Terminal 1 — Backend API (http://localhost:4000)
npm --prefix server run dev

# Terminal 2 — Frontend React app (http://localhost:5173)
npm --prefix client run dev
```

Open `http://localhost:5173` in your browser.

### 5. Run tests

```bash
npm test                      # API tests + UI tests
npm --prefix server test      # API / integration tests only
npm --prefix client test      # React Testing Library tests only
npm --prefix client run test:watch  # re-run UI tests on save
```

The API suite covers auth, per-user isolation, all five validation rules, CRUD and the
three reports. The UI suite renders `ReadingForm` and exercises its five validation
messages, the four time slots, the submit/saving states and edit mode, plus the month
chart's data pipeline and the `Reports` page wiring.

## Features & Validation Rules

### Authentication
- Users register with `name`, `email`, and `password` (minimum 6 characters).
- Passwords are hashed with `bcrypt` (`10` salt rounds); plain text passwords are never stored.
- Authenticated users receive a JWT and only view, edit, or delete their own readings.

### Readings
Each reading includes a `date` (`YYYY-MM-DD`), a `slot` (`Morning (fasting)`, `After breakfast`, `After lunch`, `After dinner`), and a `value` (`mg/dl`).

Validation enforced on both the React UI and Express API:
- **Value required:** `"Please enter a glucose value."`
- **Whole number 40–600:** `"Value must be between 40 and 600 mg/dl."`
- **One reading per slot per day:** e.g. `"You already have an After lunch reading for this date."`
- **Maximum 4 readings per day:** `"You can add only 4 readings per day."`
- **No future dates:** `"Date cannot be in the future."`

### Pagination (bonus)

`GET /api/readings` accepts optional `page` and `limit` query parameters:

| Request | Behaviour |
| --- | --- |
| `GET /api/readings` | Every reading — the original behaviour, no `pagination` object |
| `GET /api/readings?page=1&limit=20` | Page 1, at most 20 readings, plus a `pagination` object |
| `GET /api/readings?page=2` | Page 2 using the default `limit` of 20 |

- `page` must be a whole number of at least 1; `limit` must be a whole number from 1 to 100.
  Invalid values return `400` with a clear message (e.g. `"Page must be a whole number of at least 1."`).
- Ordering happens **in SQL** — newest day first, then slot order, then `id` — so consecutive
  pages never overlap or skip a reading.
- The `date` filter composes with pagination, and `total` is counted for that filtered set.
- A page beyond the end returns an empty `readings` array with honest totals rather than an error.

```json
{
  "readings": [{ "id": 45, "date": "2026-10-15", "slot": "morning", "slotLabel": "Morning (fasting)", "value": 100 }],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 44,
    "totalPages": 3,
    "hasPrev": false,
    "hasNext": true
  }
}
```

The React client still calls the endpoint without parameters, so the dashboard, history,
charts and calendar keep receiving the full dataset they aggregate over.

### Reports
Given a selected date (e.g., `15 Oct 2026`):
- **Daily** (`15 Oct 2026`): highest, lowest, average (1 decimal), count, and ordered readings with slot labels.
- **Month-to-date** (`1 Oct – 15 Oct 2026`): highest, lowest, average (1 decimal), and count.
- **Monthly (Previous)** (`1 Sep – 30 Sep 2026`): highest, lowest, average (1 decimal), and count for the full previous calendar month.
- Friendly empty states are displayed when a period has no readings.

### Month trend chart (bonus)

The Reports page renders a **Recharts line chart** of every reading in the month of the
selected date, so a patient can see the month's shape instead of only its averages.

- One point per reading, x-axis = day of month, y-axis = mg/dL; the four daily slots are
  placed at plausible times (07:00, 09:00, 14:00, 21:00) so several readings on one date
  spread out rather than stacking.
- The y-axis is rounded to a clean, evenly spaced scale (50/100/150/…) rather than raw
  data bounds, and the shaded band marks the personal `beforeMealMin`–`afterMealMax`
  target range from **Profile & Goals**.
- Subtitle reports the count, average, lowest and highest for the month; a friendly empty
  state appears for a month with no readings.
- `Recharts` (~430 kB) is **lazy-loaded**, so it is fetched only when Reports is opened —
  the initial bundle stays at ~60 kB gzipped.

## Notes

### Assumptions

1. **Local calendar dates (`YYYY-MM-DD`):** Readings represent calendar dates without time-of-day timestamps, stored as PostgreSQL `DATE`. Future-date checks compare against the server's local calendar date (assuming patient and server share the same local date in local/single-region deployment).
2. **Sign-up then log-in flow:** Registering creates the user account and redirects the user to the Log in tab to sign in with their credentials, matching the assignment flow.
3. **Authentication via JWT in `localStorage`:** Keeps local API/proxy setup simple for a fresher-level project; for hardened production, HTTP-only cookies could be used.
4. **In-memory PostgreSQL for automated tests:** Tests use `pg-mem` loaded with `server/src/db/schema.sql` so `npm test` runs reliably without wiping a live database.
5. **Only today's date can be picked in the UI:** The add form locks its date to the current day, so the app offers no way to backfill a previous date; when editing an existing reading the original date is shown but is fixed. The API still accepts past dates (only future dates are rejected with `"Date cannot be in the future."`), which the specification requires.
6. **Duplicate checks run after the 4-per-day check:** With only 4 slots, a 5th attempt for a day is always also a duplicate; checking the daily limit first keeps both error messages reachable, matching the two rows in the specification table.

### What I would improve with more time

- **Persist care settings server-side** (`user_settings` + `GET/PUT /api/settings`) so
  personal targets and the weekly goal follow the account across devices instead of
  living in `localStorage`.
- **Infinite scroll or server-side filtering for the History page**, using the pagination
  parameters `GET /api/readings` now supports.
- **Docker Compose** with a `postgres` service so the database does not need a local install.
- **Redis caching** of report results, invalidated whenever a reading changes.
- **Background jobs** with BullMQ, e.g. a daily reminder for users with fewer than 4 readings.
- **Refresh tokens / HTTP-only cookies** instead of a JWT in `localStorage`.
- **A doctor role** that can view reports for patients assigned to them.
