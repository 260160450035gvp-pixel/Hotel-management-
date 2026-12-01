# Project Guide

## Architecture
```
Browser (React, port 5173)
   |  Axios: JSON or FormData + "Authorization: Bearer <JWT>"
   v
Express REST API (port 5000)
   route -> middleware (protect, adminOnly, upload) -> controller -> model
   |                                              errors -> errorHandler
   v
MongoDB (users, rooms, bookings, facilities, contacts)
```

## Folder structure and what each important file does

### backend/
| File | Purpose |
|---|---|
| `server.js` | Loads `.env`, connects to MongoDB, starts the server |
| `app.js` | CORS, `express.json()`, static uploads, routes, error handlers |
| `config/db.js` | Mongoose connection |
| `models/*.js` | User, Room, Booking, Facility, Contact schemas |
| `routes/*.js` | URL and HTTP method to controller mapping |
| `controllers/*.js` | Business logic for each feature |
| `middleware/auth.js` | `protect` verifies the JWT; `adminOnly` checks the role |
| `middleware/upload.js` | Multer image upload with type and size limits |
| `middleware/errorHandler.js` | Converts errors to JSON with status codes |
| `utils/booking.js` | Date validation, price calculation, overlap rule, status changes |
| `utils/validators.js` | Input validation |
| `utils/lock.js` | Stops two simultaneous bookings of one room |
| `utils/helpers.js` | `ApiError`, `asyncHandler`, search escaping, pagination |
| `utils/seed.js`, `seedData.js` | Sample data and the admin account |

### frontend/src/
| File or folder | Purpose |
|---|---|
| `main.jsx` | Mounts React with the router and context providers |
| `routes/AppRoutes.jsx` | All URLs |
| `routes/ProtectedRoute.jsx`, `AdminProtectedRoute.jsx` | Block guests and non-admins |
| `layouts/` | Public, User and Admin layouts |
| `context/AuthContext.jsx` | Auth/login context: user, login, register, logout |
| `context/NotificationContext.jsx` | Toast messages and confirmation dialog |
| `hooks/useFetch.js` | Data loading with loading and error states |
| `services/api.js` | Axios instance, token storage, interceptors |
| `components/` | Navbar, Footer, cards, chart, form fields, modal |
| `pages/public`, `pages/user`, `pages/admin` | The screens |

## Database relationships
`Booking.userId` references `User`, and `Booking.roomId` references `Room` (one user has many bookings; one room has many bookings).
`populate()` replaces the ID with the document. `roomSnapshot` keeps room details readable after a room is deleted.

## How a booking works
1. The booking page calls `POST /api/bookings/quote`; the server calculates the price from the room in MongoDB.
2. On confirm, `POST /api/bookings` validates dates, guest count and room status.
3. Overlap check: `existing.checkIn < newCheckOut AND existing.checkOut > newCheckIn` for Pending or Confirmed bookings.
4. A per-room lock makes simultaneous requests wait their turn.
5. The booking is saved as **Pending / Unpaid**.

Price = nights x room price, plus 12% tax and 5% service charge.

Status flow: `Pending -> Confirmed | Rejected | Cancelled`, and `Confirmed -> Completed | Cancelled`.

## How authentication works
1. Register: bcrypt hashes the password before saving. The role is always `user`.
2. Login: bcrypt compares the password; the server returns a signed JWT.
3. The browser sends the token with every request.
4. `protect` verifies it and reloads the user, so deactivated accounts are blocked immediately.
5. Logout removes the token from the browser.

"Remember me" stores the token in `localStorage`; otherwise `sessionStorage`. A production system would usually prefer an httpOnly cookie, which scripts cannot read.

## API summary
| Method and path | Access |
|---|---|
| POST `/api/auth/register`, `/login`, `/admin/login` | Public |
| GET `/api/auth/me`, PUT `/api/auth/password` | Logged in |
| GET `/api/users`, DELETE `/api/users/:id` | Admin |
| GET, PUT `/api/users/:id` | Admin or own account |
| GET `/api/rooms`, `/:id`, `/:id/availability` | Public |
| POST, PUT, DELETE `/api/rooms` | Admin |
| GET, POST `/api/bookings`, POST `/quote` | Logged in (users see only their own) |
| GET, PUT `/api/bookings/:id` | Owner (cancel only) or admin |
| DELETE `/api/bookings/:id` | Admin (closed bookings only) |
| GET `/api/facilities`, `/:id` | Public |
| POST, PUT, DELETE `/api/facilities` | Admin |
| POST `/api/contacts` | Public |
| GET, PUT, DELETE `/api/contacts` | Admin |
| GET `/api/admin/dashboard` | Admin |

Status codes: 200 OK, 201 Created, 400 invalid input, 401 not logged in, 403 not allowed, 404 not found, 409 conflict, 500 server error.
