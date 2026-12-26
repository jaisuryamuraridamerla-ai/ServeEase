# ServeEase - Frontend

Local service booking platform (electricians, plumbers, cleaners and more).
DevNest.code Full Stack Internship, Project 01, frontend task.

## Tech used
React 19, Vite, Tailwind CSS 4, React Router, lucide-react icons.

## Run it
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```
Needs Node.js 22 or newer.

## Demo logins (password: demo1234)
| Role | Email |
|---|---|
| Customer | customer@demo.test |
| Provider | provider@demo.test |
| Admin | admin@demo.test |

The login page also has one-click demo buttons.

## Pages
| Route | Page | Access |
|---|---|---|
| `/` | Home, search, categories, top providers | Public |
| `/providers` | Search, filters, sorting, pagination | Public |
| `/providers/:id` | Services, reviews, slot picker, booking | Public (booking: customer) |
| `/login`, `/register` | Auth with form validation | Public |
| `/bookings` | Status history, cancel, review, complaint | Customer |
| `/provider` | Requests, services, slots, profile | Provider |
| `/admin` | Approvals, users, categories, bookings, complaints | Admin |
| `/notifications` | In-app notifications | Logged in |

## Booking rules in the demo
- Requested -> Accepted -> In Progress -> Completed (or Rejected / Cancelled).
- Only one booking can be accepted per slot; other requests are rejected.
- A customer can cancel an accepted booking up to 2 hours before the slot.
- Work can be started only on the booking date.
- One review per completed booking. Payment is after service.

## Current status and limits
This is the **frontend only**. There is no server yet: data is sample data stored
in the browser (`localStorage`), and the checks in `src/lib/store.jsx` and the
route guard are for demonstration, not security. The backend (Node, Express,
PostgreSQL, JWT) will replace the store actions with API calls.
Use "Reset demo data" in the footer to start again. Do not enter real passwords.

## Planning and layout
Made during the planning stage. The frontend follows this layout; the backend and
database parts are the plan for the next phase and are not built yet.

### Screen wireframes
![Wireframes](docs/wireframes.png)

### Booking lifecycle
![Booking lifecycle](docs/booking-lifecycle.png)

### Planned system architecture
![Architecture](docs/architecture.png)

### Planned database design
![ER diagram](docs/er-diagram.png)

## Folder structure
```
src/
  components/  Layout, ProviderCard, shared UI
  pages/       one file per screen
  lib/         mock store, sample data, date helpers
docs/          planning diagrams
```

## Deploy
Import the repository in Vercel (framework: Vite) and deploy. Hash routing is
used, so no rewrite rules are needed.
