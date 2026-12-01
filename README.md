# The Aurelia Grand: Hotel Management System

A full-stack hotel booking and management web application (MCA Full Stack Web Development Lab, Practicals 6 to 14).
The hotel, its reviews, history and contact details are fictional sample content.

**Stack:** React 18 + Vite, React Router, Axios, Context API, Bootstrap 5, React Icons | Node.js, Express 4, JWT, bcryptjs, Multer | MongoDB, Mongoose

## Features
- Guests: browse, search, filter and sort rooms; check availability; book; cancel; manage profile and password; send contact messages
- Admin: dashboard with statistics and charts; manage users, rooms (with image upload), bookings, facilities and messages
- Security: hashed passwords, JWT, role-based access, server-side validation and pricing, double-booking prevention

## Requirements
Node.js 20 or newer, MongoDB Community Server (or a MongoDB Atlas connection string), and MongoDB Compass (optional).

## Installation and running

Unzip, open the `hotel-management-system` folder in VS Code, and use two terminals.

### Terminal 1: backend
```bash
cd backend
npm install
copy .env.example .env        # Windows   (macOS/Linux: cp .env.example .env)
```
Open `.env`, set `JWT_SECRET` to a long random string and choose your admin and guest passwords. Then:
```bash
npm run seed      # sample rooms, facilities, bookings, admin and guest
npm run dev       # http://localhost:5000
```

### Terminal 2: frontend
```bash
cd frontend
npm install
npm run dev       # http://localhost:5173
```
`frontend/.env` is only needed if the backend runs on another address (see `.env.example`).

### Logins
| Role | URL | Email / password |
|---|---|---|
| Admin | http://localhost:5173/admin/login | `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `backend/.env` |
| Guest | http://localhost:5173/login | `DEMO_USER_EMAIL` / `DEMO_USER_PASSWORD` |

The sample data has 15 rooms and 15 facilities. `npm run seed:add` adds any missing ones to an existing database without deleting anything. `npm run seed:reset` **erases all data** and seeds again. `npm test` runs the booking-rule tests (no database needed).

## Dependencies (installed by `npm install`)
To create the same setup from an empty folder:
```bash
npm create vite@latest frontend -- --template react
cd frontend && npm install axios bootstrap react-icons react-router-dom@6
cd ../backend && npm init -y && npm install express@4 mongoose bcryptjs@2 jsonwebtoken cors dotenv multer
```

## Troubleshooting
| Problem | Fix |
|---|---|
| `Could not connect to MongoDB` | Start the MongoDB service, or correct `MONGO_URI` |
| `Missing MONGO_URI or JWT_SECRET` | Create `backend/.env` from `.env.example` |
| "Cannot reach the server" in the browser | Start the backend; `CLIENT_URL` must match the frontend address |
| Admin login gives 401 | Run `npm run admin:reset`, then log in with the `.env` values. Put quotes around a password containing `#` |
| No rooms shown | Run `npm run seed` |
| Port already in use | Close the other program, or change `PORT` (and `VITE_API_URL`) |

## Documentation
- [Project explanation and architecture](docs/PROJECT_GUIDE.md)
- [Practical 6 to 14 mapping, Postman and Git steps](docs/PRACTICALS.md)
- [Viva questions and answers](docs/VIVA.md)
- [Screenshot checklist](docs/SCREENSHOTS.md)

## Limitations
- No online payment: payment status stays *Unpaid* until the admin records payment at the hotel.
- The booking lock works for a single server process.
- No email verification, password reset by email, or login rate limiting.
- The 12% tax and 5% service charge are demo values.
- Room and facility pictures are simple illustrations; upload real photos from the admin panel.
