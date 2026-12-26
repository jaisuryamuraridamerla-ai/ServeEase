# ServeEase - Local Service Booking Platform

ServeEase connects customers with local service providers (electricians, plumbers,
cleaners, appliance technicians and more) through clear availability, reliable
bookings, status tracking and role-based dashboards.

DevNest.code Full Stack Internship, Project 01. Built by Jai Surya Murari Damerla.

## Problem
Finding a local service still depends on word of mouth and phone calls. Prices,
availability and reviews are hard to see, and providers lose work to missed calls
and double-booked slots.

## Roles and features
| Role | What they can do |
|---|---|
| Customer | Search and filter providers, book a fixed slot, track status, cancel, review, raise complaints |
| Service provider | Manage services, prices, areas and slots, accept or reject requests, update work status |
| Admin | Approve providers, manage users and categories, monitor bookings, resolve complaints |

## Scope
- **Core:** one service per booking, fixed appointment slots, pay after service.
- **Extensions:** online payments, live location tracking, email or SMS notifications.

## Booking lifecycle and rules
`Requested -> Accepted -> In Progress -> Completed`, or `Rejected` / `Cancelled`.

- Only one booking can be accepted per slot; other requests for it are rejected.
- A customer can cancel an accepted booking up to 2 hours before the slot.
- Work can be started only on the booking date.
- One review per completed booking.

![Booking lifecycle](docs/booking-lifecycle.png)

## Tech stack
| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript, React, Vite, Tailwind CSS, React Router |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Authentication | JWT, bcrypt |
| Testing | Jest, Supertest, Postman |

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

## System design
React app -> Express REST API (JWT, role checks, validation) -> PostgreSQL.

![Architecture](docs/architecture.png)

## Database design
![ER diagram](docs/er-diagram.png)

Double booking is prevented by design with a database transaction, a row lock on the
slot and a partial unique index.

## API design (`/api/v1`)
| Module | Main endpoints |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| Discovery | `GET /categories`, `GET /providers`, `GET /providers/:id` |
| Provider | `/provider/services`, `/provider/slots`, `/provider/bookings` |
| Bookings | `POST /bookings`, `PATCH /bookings/:id/status`, review and complaint |
| Notifications | `GET /notifications` |
| Admin | `/admin/providers`, `/admin/users`, `/admin/categories`, `/admin/complaints` |

## Security and testing approach
- Hashed passwords, JWT login, role and ownership checks on the server, input validation.
- Tests for booking conflicts, access control, status changes and validation.

## Run the frontend
Needs Node.js 22 or newer. These steps start the React app with built-in sample data.
```bash
npm install
npm run dev
```
Open http://localhost:5173

Demo logins (password `demo1234`): `customer@demo.test`, `provider@demo.test`,
`admin@demo.test`. Use sample details only, not real passwords.
