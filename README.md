# Ride Sharing & Car Rental Web Platform

University-friendly full-stack prototype that connects **drivers ↔ passengers** for ride sharing, **vehicle owners ↔ renters** for short-term rentals, and provides an **admin** view over users, listings, bookings, simulated payments, reviews, and complaints.

## Main features

- JWT authentication with BCrypt password hashing and role-based authorization.
- Ride listings with search filters and passenger seat bookings (pending → approved → payment → completion → reviews).
- Vehicle listings with rental date ranges, owner approvals, simulated payments, and vehicle/user reviews.
- Admin dashboard with aggregate statistics and moderation actions (suspend user, soft-delete user, cancel rides, remove vehicle listings, update complaint status).

## Technologies

| Layer    | Stack |
|---------|--------|
| Frontend | React (Vite), Tailwind CSS, React Router, Axios, lucide-react |
| Backend  | ASP.NET Core 8 Web API, EF Core, PostgreSQL (Npgsql), JWT Bearer, BCrypt.Net-Next |
| Database | PostgreSQL |

## Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/download)
- [Node.js 18+](https://nodejs.org/) and npm
- [PostgreSQL 14+](https://www.postgresql.org/download/)

## PostgreSQL setup

Create a database and user (example matches default connection string):

```sql
CREATE DATABASE ride_sharing_db;
CREATE USER postgres WITH PASSWORD 'postgres';
ALTER DATABASE ride_sharing_db OWNER TO postgres;
```

Or reuse your own credentials and update `backend/appsettings.json` under `ConnectionStrings:DefaultConnection`.

Default connection string shape:

`Host=localhost;Port=5432;Database=ride_sharing_db;Username=postgres;Password=postgres`

## Environment variables

| Variable | Purpose |
|----------|---------|
| `ConnectionStrings__DefaultConnection` | Overrides PostgreSQL connection string (production). |
| `Jwt__Key` | **Replace in production** — signing key (minimum 32 characters). |
| `Jwt__Issuer` / `Jwt__Audience` | JWT issuer and audience (defaults in `appsettings.json`). |
| `Cors__Origin` | Allowed SPA origin (default `http://localhost:5173`). |

Frontend optional:

| Variable | Purpose |
|----------|---------|
| `VITE_API_URL` | Absolute API base URL if not using the Vite dev proxy (e.g. `https://api.example.com`). Leave empty locally so `/api` proxies to the backend. |

## Backend setup

```powershell
cd backend
dotnet restore
dotnet build
```

### Database schema (prototype default)

This repo uses `EnsureCreatedAsync()` on startup so the schema is created **without** checking in generated EF migrations (ideal for quick demos). For coursework or production, prefer migrations:

```powershell
cd backend
dotnet ef migrations add InitialCreate -o Data/Migrations
dotnet ef database update
```

Then in `Program.cs`, replace `EnsureCreatedAsync()` with `MigrateAsync()` inside the startup scope.

### Run API

```powershell
cd backend
dotnet run
```

- HTTP API (default profile): `http://localhost:5000`
- Swagger UI (Development): `http://localhost:5000/swagger`

## Frontend setup

```powershell
cd frontend
npm install
npm run dev
```

- SPA: `http://localhost:5173`
- Dev server proxies `/api` → `http://localhost:5000` (see `frontend/vite.config.js`).

Production build:

```powershell
cd frontend
npm run build
npm run preview
```

## Default demo accounts

Password pattern: role name + `123!` except admin.

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@demo.com | Admin123! |
| Driver | driver1@demo.com | Driver123! |
| Driver | driver2@demo.com | Driver123! |
| Passenger | passenger1@demo.com | Passenger123! |
| Passenger | passenger2@demo.com | Passenger123! |
| Vehicle owner | owner1@demo.com | Owner123! |
| Vehicle owner | owner2@demo.com | Owner123! |
| Renter | renter1@demo.com | Renter123! |
| Renter | renter2@demo.com | Renter123! |

## Demo flows

### Demo 1 — Passenger books a ride

1. Login as **passenger1@demo.com**.
2. Open **Find rides**, search, book **1 seat** on an active listing.
3. Log out; login as **driver1@demo.com** (or the matching driver for that ride).
4. Open **Driver dashboard → Passenger requests**, **Approve** (and optionally **Complete** after trip).
5. Log back in as passenger; open **My bookings** → **Pay** on approved booking if unpaid.
6. After status **Completed**, open **Reviews** and submit feedback.

### Demo 2 — Renter reserves a vehicle

1. Login as **renter1@demo.com**.
2. **Rent a car** → pick dates → **Request rental**.
3. Log out; login as **owner1@demo.com**.
4. **Owner dashboard → Rental requests** → **Approve**, then **Complete** when finished.
5. Renter logs back in → **Payments** → pay simulated amount.

### Demo 3 — Admin monitoring

1. Login as **admin@demo.com**.
2. Open **Admin**: stats, users, rides, vehicles, bookings, payments, complaints.
3. Update a complaint status (e.g. **Resolved**).
4. **Suspend** or **Delete** a non-admin test account if needed.

## API summary (high level)

| Area | Endpoints |
|------|-----------|
| Auth | `POST /api/auth/register`, `POST /api/auth/login` |
| Users | `GET/PUT /api/users/me`, `GET /api/users`, `PUT /api/users/{id}/suspend`, `DELETE /api/users/{id}` |
| Rides | `POST/GET /api/rides`, `GET /api/rides/{id}`, `PUT /api/rides/{id}`, `DELETE /api/rides/{id}`, `GET /api/rides/my-rides` |
| Vehicles | `POST/GET /api/vehicles`, `GET /api/vehicles/{id}`, `GET /api/vehicles/my-vehicles`, `PUT /api/vehicles/{id}`, `DELETE /api/vehicles/{id}` |
| Bookings | `POST /api/bookings/ride`, `POST /api/bookings/rental`, `GET /api/bookings/my-bookings`, `GET /api/bookings/driver-requests`, `GET /api/bookings/owner-requests`, `PUT /api/bookings/{id}/approve\|reject\|cancel\|complete` |
| Payments | `POST /api/payments`, `GET /api/payments/my-payments`, `GET /api/payments` (admin) |
| Reviews | `POST /api/reviews`, `GET /api/reviews/user/{userId}`, `GET /api/reviews/vehicle/{vehicleId}` |
| Complaints | `POST /api/complaints`, `GET /api/complaints/my-complaints`, `GET /api/complaints`, `PUT /api/complaints/{id}/status` |
| Admin | `GET /api/admin/stats`, `GET /api/admin/recent-activity`, `GET /api/admin/rides`, `GET /api/admin/vehicles`, `GET /api/admin/bookings` |

## Assumptions made for the prototype

- One **primary role** per user at registration (no multi-role accounts).
- **EnsureCreated** instead of checked-in migrations by default (easy clone-and-run); migrations documented for stricter coursework requirements.
- **No date overlap checks** for concurrent rentals on the same vehicle.
- **Payments** always succeed when created (method recorded; status **Paid**).
- **Vehicle “available”** is toggled **false** when a rental is approved and restored when the booking is completed or cancelled after approval.
- **Reviews** require a **completed** booking involving both the reviewer and reviewed user; GET review endpoints are public for demo readability.

## Project structure

```
ride-sharing-car-rental/
├── backend/
│   ├── Controllers/
│   ├── Data/
│   ├── DTOs/
│   ├── Models/
│   ├── Services/
│   ├── Properties/
│   ├── Program.cs
│   ├── appsettings.json
│   └── RideSharingApi.csproj
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── README.md
└── .gitignore
```
"# ride-share" 
