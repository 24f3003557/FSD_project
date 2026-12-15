# CampusGigs

A campus-friendly micro-freelancing marketplace for students. Students can offer services, request gigs, trade skills, and build a reputation through completed orders.

**Stack:** MongoDB + Mongoose, Express, React, Node.js, Vite, Tailwind CSS. All marketplace records (users, gigs, orders, and reviews) are persisted in MongoDB. The browser stores only the signed-in JWT.

## Problem and objectives

Students need quick, affordable help with tutoring, design, writing, and other small tasks; nearby students often have those skills but lack a simple way to offer them. CampusGigs provides a campus-focused place to find student services, request work, or exchange skills.

The project’s objectives are to authenticate students, manage profiles and gigs, support a trustworthy order/review lifecycle, and compute a reputation score from measurable order outcomes. Its core architecture is React → Express REST API → Mongoose → MongoDB, with JWT and resource/role checks on protected operations.

## Implementation phases

1. **Setup:** workspaces, environment configuration, Git conventions, and client/server structure.
2. **Auth and profiles:** registration, login, password hashing, JWT middleware, student/freelancer roles, profile editing.
3. **Gigs:** Mongoose CRUD, ownership checks, search and filters, responsive React discovery and gig forms.
4. **Orders and reviews:** server-enforced transitions, dashboard, completed-order reviews.
5. **Innovative features:** paid/swap listing modes and calculated campus reputation.
6. **Delivery:** tests, demo script, viva preparation, and Vercel/Render/Atlas deployment configuration.

## What’s implemented

- Student/freelancer registration and JWT login.
- Editable profiles, skills, portfolio links, and public ratings/reputation.
- Gig create, edit, archive, browse, text search, category/mode/price/delivery filters.
- Paid and Skill Swap gig requests.
- Order request, accept, deliver, complete, cancel, and buyer review lifecycle.
- Responsive marketplace, public profiles, and buyer/seller dashboard.
- Server-side validation, role/resource checks, centralized errors, rate limiting, Helmet, and configured CORS.

No payment gateway or real escrow is included. This version deliberately excludes task bidding, chat, teams, and AI features.

## Project structure

```text
client/                   React + Vite + Tailwind frontend
  src/api/                Axios client
  src/components/         Shared layout and marketplace components
  src/context/            Authentication context
  src/pages/              Discover, auth, dashboard, profile, gig pages
server/
  src/config/             MongoDB connection
  src/controllers/        Request handling and business rules
  src/middleware/         JWT auth and centralized errors
  src/models/             Mongoose schemas
  src/routes/             REST route declarations
  src/utils/              Validation, errors, reputation calculation
  src/validators/         Zod request schemas
docs/                     Demo and viva preparation
```

## Run locally

### Requirements

- Node.js 20.19 or newer and npm.
- A MongoDB instance (local MongoDB or MongoDB Atlas).

### Start

1. Copy `server/.env.example` to `server/.env` and set `MONGODB_URI` and a private random `JWT_SECRET` of at least 32 characters.
2. Copy `client/.env.example` to `client/.env.local`. The default API URL works for local development.
3. From the repository root:

   ```bash
   npm install
   npm run dev
   ```

4. Open the Vite URL printed in the terminal (normally `http://localhost:5173`). The API runs on port `5000`; check `http://localhost:5000/health`.

To run separately, use `npm run dev -w server` and `npm run dev -w client`.

## Environment variables

| Variable | Used by | Description |
|---|---|---|
| `MONGODB_URI` | Server | MongoDB connection string; required |
| `JWT_SECRET` | Server | Private signing secret, at least 32 characters |
| `CLIENT_ORIGIN` | Server | Comma-separated allowed browser origin(s) |
| `PORT` | Server | API port; defaults to `5000` |
| `NODE_ENV` | Server | Set `production` when deployed |
| `VITE_API_URL` | Client | API base URL, ending in `/api/v1` |

Never commit `.env` files or put server secrets in `VITE_` variables.

## Data model and architecture

```text
React pages/components --Axios + JWT--> Express routes
       |                                     |
  Auth context                     validation/auth middleware
                                             |
                                      controllers
                                             |
                                      Mongoose models
                                             |
                                          MongoDB
```

- **User:** identity, password hash, role, college, bio, skills, portfolio links.
- **Gig:** seller, description/category/tags, paid/swap mode, price, swap request, delivery estimate, status.
- **Order:** buyer/seller/gig references, agreed transaction mode, requirements, delivery, due date, and lifecycle status.
- **Review:** completed order, buyer reviewer, seller reviewee, 1–5 rating, optional comment. A unique order/reviewer index prevents duplicate reviews.
- **Reputation:** computed server-side from rating (60%) and on-time delivery rate (40%); not client-editable. No score is shown before the first completed order.

Money is stored in integer paise. A Skill Swap order records the exchange proposal; it does not transfer money.

## API overview

Prefix: `/api/v1`; protected endpoints use `Authorization: Bearer <JWT>`.

| Method | Route | Access / effect |
|---|---|---|
| `POST` | `/auth/register` | Public; create account |
| `POST` | `/auth/login` | Public; receive JWT |
| `GET` | `/auth/me` | Signed-in user |
| `GET`, `PATCH` | `/users/me` | Read/update own profile |
| `GET` | `/users/:id` | Public profile, reviews, reputation |
| `GET` | `/gigs?q=&category=&mode=&minPrice=&maxPrice=&deliveryDays=` | Public search/filter |
| `GET` | `/gigs/:id` | Public gig detail |
| `GET` | `/gigs/mine` | Freelancer’s own gigs |
| `POST` | `/gigs` | Freelancer creates a gig |
| `PATCH`, `DELETE` | `/gigs/:id` | Owner edits/archives |
| `POST` | `/gigs/:gigId/orders` | Signed-in user requests paid or swap order |
| `GET` | `/orders` | Signed-in user’s orders |
| `GET` | `/orders/:id` | Order participant |
| `POST` | `/orders/:id/accept` | Seller accepts |
| `POST` | `/orders/:id/deliver` | Seller submits delivery |
| `POST` | `/orders/:id/complete` | Buyer confirms completion |
| `POST` | `/orders/:id/cancel` | Buyer or seller cancels a pending request |
| `POST` | `/orders/:id/reviews` | Buyer reviews a completed order |
| `GET` | `/dashboard` | Own gigs, orders, and status totals |
| `GET` | `/health` | Deployment health check |

### Order state flow

```text
requested → accepted → delivered → completed → review
     └────→ cancelled
```

The server checks ownership and valid state transitions; hiding a button in React is not treated as authorization.

## Tests and build

```bash
npm test                 # server unit tests
npm run build            # production React bundle
npm run start -w server  # run API (with server environment configured)
```

For manual API testing, register a user, copy the returned token as a Bearer token, create a freelancer account and gig, then try the routes above. Example JSON bodies:

```json
// POST /api/v1/auth/register
{ "name": "A Student", "email": "student@example.edu", "password": "campuspass123", "role": "freelancer", "collegeName": "North Campus" }

// POST /api/v1/gigs
{ "title": "I will explain calculus concepts", "description": "A friendly one-to-one session covering the topic you choose.", "category": "Tutoring", "tags": ["math", "calculus"], "transactionMode": "both", "pricePaise": 15000, "swapDescription": "Open to a design portfolio review", "deliveryDays": 2 }

// POST /api/v1/gigs/:gigId/orders
{ "transactionMode": "paid", "requirements": "Please cover integration by parts." }
```

## Git workflow

- Keep `main` deployable; create short feature branches such as `feature/auth` or `feature/gig-search`.
- Use Conventional Commit prefixes: `feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:`.
- Make focused commits, run tests/build before merging, and review the diff.
- Never commit environment files, credentials, or real student data.

## Deployment

The repo includes a Render Blueprint (`render.yaml`) for the API and a Vercel config (`vercel.json`) for the React client.

1. Create a MongoDB Atlas cluster and database user. Set network access to the narrowest available range; if using a broad allow-list for a temporary classroom demo, use a strong unique database password and remove that access afterward.
2. Push this repository to a Git provider and connect it to Render using the Blueprint. Set `MONGODB_URI` and `CLIENT_ORIGIN` in the Render service environment. Render generates `JWT_SECRET`.
3. Deploy the client on Vercel from the repository root. Set `VITE_API_URL` to `https://<your-render-service>.onrender.com/api/v1` and redeploy.
4. Set Render’s `CLIENT_ORIGIN` to the exact Vercel site origin (for example `https://campusgigs.vercel.app`), save, and redeploy/restart the API.
5. Test `/health`, registration, login, create gig, and the complete order lifecycle on the deployed site. Verify records appear in the Atlas collections.

**Live production URL:** not available yet. No hosting account, Git provider authorization, or MongoDB Atlas credentials were supplied in this workspace, so deployment cannot be completed or truthfully linked from here. Do not put credentials in the repository; provide/configure them through the hosting dashboards to publish.

## Demo data

With `MONGODB_URI` set, run `npm run seed` from the repository root. The script is idempotent and adds eight demo students plus five demo gigs. Demo accounts use the password `Demo@123`; account emails are generated from each student's name, for example `aarav.sharma@demo.campusgigs`.

## Course demo and viva

- [Demo script](docs/DEMO_SCRIPT.md)
- [Viva questions and MERN cheat sheet](docs/VIVA_PREP.md)
