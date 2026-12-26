# ServeEase - Local Service Booking Platform
 
ServeEase connects customers with local service providers (electricians, plumbers,
cleaners, appliance technicians and more) through clear availability, reliable
bookings, status tracking and role-based dashboards.
 
DevNest.code Full Stack Internship, Project 01. Built by Jai Surya Murari Damerla.
 
## Problem
Finding a local service still depends on word of mouth and phone calls. Prices,
availability and reviews are hard to see, and providers lose work to missed calls
and double-booked slots.
 
## Project status
| Part | Technology | Status |
|---|---|---|
| Planning and design | Wireframes, architecture, ER diagram | Completed |
| Frontend | React, Vite, Tailwind CSS | Completed (runs on sample data) |
| Backend API | Node.js, Express.js | Planned |
| Database | PostgreSQL | Planned |
| Authentication | JWT, bcrypt | Planned |
| Testing | Jest, Supertest, Postman | Planned |
| Deployment | Vercel, Render, Neon | Planned |
 
## Roles and features
| Role | What they can do |
|---|---|
| Customer | Search and filter providers, book a fixed slot, track status, cancel, review, raise complaints |
| Service provider | Manage services, prices, areas and slots, accept or reject requests, update work status |
| Admin | Approve providers, manage users and categories, monitor bookings, resolve complaints |
 
## Scope
- **Core:** one service per booking, fixed appointment slots, pay after service.
- **Optional later:** online payments, live location tracking, email or SMS notifications.
 
## Booking lifecycle and rules
`Requested -> Accepted -> In Progress -> Completed`, or `Rejected` / `Cancelled`.
 
- Only one booking can be accepted per slot; other requests for it are rejected.
- A customer can cancel an accepted booking up to 2 hours before the slot.
- Work can be started only on the booking date.
- One review per completed booking.
 
![Booking lifecycle](docs/booking-lifecycle.png)
 
## Screens
![Wireframes](docs/wireframes.png)
 
| Route | Page | Access |
|---|---|---|
| `/` | Home, search, categories, top providers | Public |
| `/providers` | Search, filters, sorting, pagination | Public |
| `/providers/:id` | Services, reviews, slot picker, booking | Public (booking: customer) |
| `/login`, `/register` | Authentication | Public |
| `/bookings` | Customer bookings, reviews, complaints | Customer |
| `/provider` | Requests, services, slots, profile | Provider |
| `/admin` | Approvals, users, categories, bookings, complaints | Admin |
| `/notifications` | In-app notifications | Logged in |
 
## Architecture (planned for the full system)
React app -> Express REST API (JWT, role checks, validation) -> PostgreSQL.
 
![Architecture](docs/architecture.png)
 
## Database design (planned)
![ER diagram](docs/er-diagram.png)
 
Double booking will be prevented with a database transaction, a row lock on the
slot and a partial unique index.
 
## API plan (`/api/v1`)
| Module | Main endpoints |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| Discovery | `GET /categories`, `GET /providers`, `GET /providers/:id` |
| Provider | `/provider/services`, `/provider/slots`, `/provider/bookings` |
| Bookings | `POST /bookings`, `PATCH /bookings/:id/status`, review and complaint |
| Notifications | `GET /notifications` |
| Admin | `/admin/providers`, `/admin/users`, `/admin/categories`, `/admin/complaints` |
 
## Security and testing plan
- Hashed passwords, JWT login, role and ownership checks on the server, input validation.
- Tests for booking conflicts, access control, status changes and validation.
 
## Run the project
Needs Node.js 22 or newer. Currently this starts the frontend.
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```
 
Demo logins (password `demo1234`): `customer@demo.test`, `provider@demo.test`,
`admin@demo.test`. The login page also has one-click buttons.
 
## Current limits
There is no server yet. Data is sample data stored in the browser, and the checks
are for demonstration, not security. Do not enter real passwords.
 
## Folder structure
```
src/
  components/  shared UI
  pages/       one file per screen
  lib/         mock store, sample data, date helpers
docs/          planning diagrams
```
Backend code will be added to this same repository.
 
