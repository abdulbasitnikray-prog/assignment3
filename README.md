# Northern Areas Itinerary Planner: Assignment 3 (MERN)

**Assigned idea:** #41 Northern Areas Itinerary Planner
**Assigned rule/variant:** None assigned by the instructor.
**Student:** Abdul Basit Nikray (_[ID]_)  |  **Live URLs:** client _[URL]_, API _[URL]_ (or "demonstrated locally in class")

Extends Assignments 1 (browser app) and 2 (PHP + SQLite) with **React** (Vite), **Express** and **MongoDB** (Mongoose), JWT authentication, and role-aware access.

## What is new compared with Assignment 2
- User accounts: register and log in; passwords hashed with bcrypt; JWT bearer tokens.
- Roles: `traveller` (own trips) and `admin` (all trips, manage destinations).
- **New feature 1:** summary dashboard built with a MongoDB aggregation (totals, average days, most chosen destinations; admins see all users).
- **New feature 2:** admin screen to add, edit and delete destinations.
- Search and filter: name, region, maximum cost and "open in my travel month".

## Requirements
Node.js 20 or newer, and MongoDB (local Community Server, or a free MongoDB Atlas cluster).

## Run it locally (two terminals)
```
# 1. API
cd server
npm install
cp .env.example .env          # Windows PowerShell: Copy-Item .env.example .env
# edit .env: set MONGODB_URI and a long random JWT_SECRET
npm run seed                  # 8 destinations + 2 demo users
npm run dev                   # http://localhost:5000

# 2. Client
cd client
npm install
npm run dev                   # http://localhost:5173  (proxies /api to port 5000)
```
Demo accounts (created by the seed; passwords come from `SEED_ADMIN_PASSWORD` / `SEED_USER_PASSWORD` in `.env`, otherwise the defaults in `.env.example`): `admin@example.com` and `traveller@example.com`. Use these for demos only.

## Tests (22 tests, real MongoDB test database)
```
cd server
npm test                      # uses TEST_MONGODB_URI (default mongodb://127.0.0.1:27017/northern_planner_test); the test database is dropped afterwards
```

## Project structure
```
server/  src/app.js (middleware, routes) · config.js · models/{User,Destination,Trip}.js
         routes/{auth,destinations,trips,summary}.js · middleware/auth.js · lib/{validate,plan}.js · seed.js · tests/api.test.js
client/  src/App.jsx · api.js · lib/plan.js · components/{Auth,Destinations,DestinationCard,TripBuilder,SavedTrips,Dashboard,AdminDestinations,Alerts,Status}.jsx
```

## REST API (all bodies are JSON)
| Method and path | Access | Success | Errors |
|---|---|---|---|
| `GET /api/health` | public | 200 | |
| `POST /api/auth/register` | public | 201 | 409, 422 |
| `POST /api/auth/login` | public | 200 | 400, 401 |
| `GET /api/auth/me` | logged in | 200 | 401 |
| `GET /api/destinations?q=&region=&maxCost=&month=` | public | 200 | |
| `POST /api/destinations` | admin | 201 | 401, 403, 409, 422 |
| `PUT /api/destinations/:id` | admin | 200 | 400, 403, 404, 422 |
| `DELETE /api/destinations/:id` | admin | 200 | 400, 403, 404, 409 (used in a trip) |
| `GET /api/trips` (`?all=1` for admin) | logged in | 200 | 401 |
| `POST /api/trips` | logged in | 201 | 401, 422 |
| `PUT /api/trips/:id` | owner or admin | 200 | 400, 403, 404, 422 |
| `DELETE /api/trips/:id` | owner or admin | 200 | 400, 403, 404 |
| `GET /api/summary` | logged in | 200 | 401 |

## Role matrix
| Action | Visitor | Traveller | Admin |
|---|---|---|---|
| View and filter destinations | yes | yes | yes |
| Create, edit, delete own trips | no | yes | yes |
| View, edit, delete anyone's trips | no | no | yes |
| Manage destinations | no | no | yes |
| Dashboard | no | own data | all data |

## Mapping from the PHP data model (Assignment 2) to MongoDB
| PHP / SQLite | MongoDB (Mongoose) | Notes |
|---|---|---|
| `destinations` table | `destinations` collection | `months` text "4,5,6" becomes an array of numbers; snake_case becomes camelCase (`drive_hours` to `driveHours`); `id` becomes `_id` (ObjectId) |
| `trips` table | `trips` collection | `owner` (session string) becomes an ObjectId reference to `users`; `start_date` text becomes a Date; `created_at` becomes timestamps |
| `trip_stops` join table | `stops` array of destination ObjectIds inside each trip | many-to-many replaced by an array of references, read with `populate` and `$lookup` |
| (none: anonymous session owner) | `users` collection | new: name, unique email, bcrypt `passwordHash`, `role` |
| PHP session + CSRF token | JWT in the `Authorization` header | no cookies are used, so CSRF does not apply |
| PDO prepared statements | Mongoose parameterised queries + strict type checks | non-string input such as `{"$gt":""}` is rejected |

## Security and safe configuration
Passwords hashed with bcrypt (cost 12); roles read from the database on every request (not from the token); role cannot be set through registration; secrets only in `.env` (listed in `.gitignore`, `.env.example` has no real values); `helmet` headers; CORS limited to `CLIENT_ORIGIN`; rate limit on login/register; request size limit; generic 500 errors; server validation on every write (browser validation is only a convenience); React escapes all output.
Token storage: the JWT is kept in `sessionStorage` (cleared when the tab closes). This is simple but readable by scripts, so a production system would use an httpOnly cookie plus CSRF protection.

## Deploy (optional)
MongoDB Atlas (database) + Render or Railway (API: build `npm install`, start `npm start`, set `MONGODB_URI`, `JWT_SECRET`, `CLIENT_ORIGIN`) + Netlify or Vercel (client: build `npm run build`, publish `dist`, set `VITE_API_URL=https://<api-host>/api`). If hosting is not used, demonstrate locally with the steps above.

## Screenshots
_[add screenshots: logged-out view, login, saved trips, dashboard, admin screen, mobile layout, test output]_

## AI assistance and attribution
An AI assistant (Claude, by Anthropic) generated the initial code, tests and documentation for this stage. _[Add what you reviewed, tested or changed yourself.]_ Libraries (all open source, installed with npm): React, Vite, Express, Mongoose, bcryptjs, jsonwebtoken, cors, helmet, express-rate-limit, dotenv, Jest, Supertest. Destination data is approximate sample data; photos are the student's own Assignment 1 files.
