# BookMyStay

Production-ready full-stack booking platform inspired by Airbnb.

## Tech Stack

- Frontend: React (Vite), Tailwind CSS, React Router, Redux Toolkit, Redux Persist, Axios, Formik + Yup, React Query, React Hot Toast
- Backend: Node.js, Express.js, MongoDB (Mongoose), JWT auth, bcryptjs, express-validator, Helmet, CORS, rate limiting

## Project Structure

```
Root/
  frontend/
  backend/
```

## Features

- JWT authentication with roles (`user`, `host`, `admin`)
- Short-lived access tokens + HTTP-only refresh cookies (rotated on refresh) using `JWT_REFRESH_SECRET`
- Single active session per user using JWT `tokenVersion` invalidation
- Self-service signup cannot create admins; optional `ADMIN_BOOTSTRAP_*` env creates the first admin
- User panel (`/user/*`): listings, search, details, booking, booking history, wishlist, profile
- Host panel (`/host/*`): dashboard, property create/delete, booking visibility
- Admin panel (`/admin/*`): dashboard, users/hosts/listings/bookings management, property approval
- Booking overlap prevention with date range validation
- Redux Toolkit slices: `authSlice`, `propertySlice`, `bookingSlice`, `userSlice`
- Persisted auth state only
- Axios interceptors for token injection, silent refresh on `401`, then auto-logout if refresh fails
- Lazy-loaded protected routes
- Dev server proxies `/api` and `/uploads` to the backend so cookies and static uploads work on one origin

## Backend Setup

1. Go to backend:
   - `cd backend`
2. Install dependencies:
   - `npm install`
3. Create env:
   - copy `.env.example` to `.env`
4. Run backend:
   - `npm run dev`

Backend base URL: `http://localhost:5000`

## Frontend Setup

1. Go to frontend:
   - `cd frontend`
2. Install dependencies:
   - `npm install`
3. Create env:
   - copy `.env.example` to `.env`
4. Run frontend:
   - `npm run dev`

Frontend URL: `http://localhost:5173`

Keep `VITE_API_URL=/api` for local development so the Vite proxy can attach HTTP-only refresh cookies to the frontend origin.

## Testing

- Backend (Jest + Supertest + mongodb-memory-server):
  - `cd backend && npm test`
- Frontend (Vitest + React Testing Library):
  - `cd frontend && npm test`

## API Endpoints

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh` (HTTP-only cookie + JSON access token)
- `POST /api/auth/logout`

### User
- `GET /api/users/profile`
- `PUT /api/users/profile`

### Property
- `GET /api/properties`
- `GET /api/properties/mine` (host/admin)
- `GET /api/properties/:id`
- `POST /api/properties` (host/admin)
- `PUT /api/properties/:id` (host/admin)
- `DELETE /api/properties/:id` (host/admin)

### Booking
- `POST /api/bookings`
- `GET /api/bookings/user`
- `GET /api/bookings/host`

### Admin
- `GET /api/admin/dashboard`
- `GET /api/admin/users`
- `PATCH /api/admin/users/:id`
- `DELETE /api/admin/users/:id`
- `GET /api/admin/properties`
- `PATCH /api/admin/properties/:id/approve`
- `GET /api/admin/bookings`
