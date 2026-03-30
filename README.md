# Expense Tracker (MVP)

Personal dashboard to monitor spending across Intesa Sanpaolo, BBVA, and Revolut accounts by plumbing them through an Open Banking aggregator (Nordigen by default). The Express backend fetches transactions, stores them in SQLite, and exposes a lightweight React dashboard served from `server/public`.

## Highlights

- **Aggregator-first**: `server/services/aggregatorService.js` talks to Nordigen via the sandbox token/transactions endpoints and normalizes the response.
- **SQLite hub**: `server/data/db.js` applies `server/migrations/initial.sql` on boot so everything is local.
- **Rules-based categorization**: `server/categories/ruleBook.js` matches merchant/description text to assign a category.
- **Fallback data**: If no aggregator credentials are present or the API fails, the seed file `server/seed/mockTransactions.json` populates the database so the UI always works.

## Folder layout

```
server/
├── aggregator/           # Nordigen client wrapper
├── categories/           # Simple rules for categorizing transactions
├── config/               # Shared config/environment helpers
├── data/                 # SQLite connection+schema
├── migrations/           # SQL schema scripts
├── routes/               # Express API routes
├── services/             # Business logic (transactions + aggregator orchestration)
├── seed/                 # Seed scripts + mock payloads
├── public/               # Static assets (React + styles)
└── index.js              # Express entry point
package.json
.env.example
```

## Setup

1. **Install dependencies** (creates `package-lock.json` and `node_modules`):  
   ```bash
   npm install
   ```

2. **Configure environment** – copy `.env.example` to `.env` and adjust:
   ```
   PORT=4000
   DATABASE_FILE=server/data/expenses.db
   NORDIGEN_SECRET_ID=your-sandbox-id
   NORDIGEN_SECRET_KEY=your-sandbox-secret
   NORDIGEN_ACCOUNT_IDS=intesa-123,bbva-002,revolut-003
   ```
   Replace the account IDs with the ones you created in the Nordigen sandbox (comma-separated). The names in the UI currently default to `Nordigen account <ID>` when using live data.

3. **Seed mock data (optional)**:  
   ```bash
   npm run seed:mock
   ```
   This forces a refresh via `refreshAccounts()` so the SQLite database has records before the first start. When live credentials are provided, `refreshAccounts()` will call the real aggregator and overwrite the mock data.

4. **Start the server**:  
   ```bash
   npm start         # production
   npm run dev       # development (requires nodemon)
   ```
   The React dashboard is available at `http://localhost:<PORT>/`. The Express API lives under `http://localhost:<PORT>/api`.

## Aggregator connectivity

This project targets Nordigen because it offers a free sandbox for testing. Provide the sandbox credentials above plus the comma-separated list of Nordigen account IDs you want to poll.

**Example sandbox token call**  
```
curl https://ob.nordigen.com/api/v2/token/new/ \
  -H "Content-Type: application/json" \
  -d '{"secret_id":"<sandbox-id>","secret_key":"<sandbox-secret>"}'
```

**Example transaction fetch** (replace `<token>` and `<account-id>`):
```
curl https://ob.nordigen.com/api/v2/accounts/<account-id>/transactions/?date_from=2026-01-01&date_to=2026-03-31 \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json"
```

The server already wraps the token call and the `/transactions/` + `/balances/` endpoints inside `server/aggregator/nordigenClient.js`. If Nordigen ever becomes unavailable, the app silently uses `server/seed/mockTransactions.json` so the dashboard continues to show data.

## API surface

| Endpoint | Description |
| --- | --- |
| `GET /api/transactions?limit=15` | Returns the latest transactions (joined with account metadata). |
| `GET /api/summary` | Returns `totalSpend`, category breakdown, and the account balances. |
| `POST /api/sync` | Manually trigger `refreshAccounts()` (calls Nordigen or falls back to mock data). |

## Running locally

1. Ensure `.env` is configured and dependencies are installed.
2. Seed mock data (`npm run seed:mock`) for an instant preview, or rely on live aggregator data.
3. Start the server: `npm start` (or `npm run dev`).
4. Visit `http://localhost:<PORT>/` to open the dashboard; the API clients can also hit `/api/summary` and `/api/transactions`.

## Railway deployment (one command)

1. **Create a GitHub repo** (e.g., `expense-tracker`), upload everything in this folder (you can drag-and-drop the files in the GitHub UI or clone/push from your machine). Docker files and build steps already exist (`railway.json`, `package.json`).
2. **Connect to Railway**: log in to [railway.app](https://railway.app), click “New Project”, choose “Deploy from GitHub”, and select your repo.
3. **Set environment variables** under the Railway dashboard (PORT is optional but defaults to `4000`, add `DATABASE_FILE=server/data/expenses.db`, `NORDIGEN_SECRET_ID`, `NORDIGEN_SECRET_KEY`, `NORDIGEN_ACCOUNT_IDS=intesa-001,bbva-002,revolut-003`).
4. **Click Deploy**; Railway uses `railway.json` to run `npm install` and `npm start`. Once deployed, the dashboard lives at the project URL and the health endpoint is at `/api/health`.

Railway runs the app on the port it provides (Railway injects `PORT`), and SQLite writes to `server/data/expenses.db` inside the build container, which is allowed on Railway for simple persisted state during a deployment session.

## Next steps (optional)

1. Add authentication (OAuth2) if you want to support per-user data.
2. Persist Nordigen account metadata (labels, logos) by extending the `accounts` table.
3. Improve categorization with ML-driven suggestions or user overrides.
