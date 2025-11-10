# Invoice Generator Web App

Full-stack invoice management platform built with the MERN stack. The application lets small businesses manage clients, generate invoices, send PDF exports, and track revenue metrics in real time.

## Features

- Secure sign-up/login with hashed passwords, JWT auth guard, and profile management
- Client CRM to capture billing contacts, GST numbers, and notes
- Invoice builder with live totals, tax %, discount, currency, and reusable line items
- Automatic invoice number generation with downloadable PDF exports
- Dashboard analytics (totals by status, recent revenue chart, client count)
- Responsive React UI with protected routes, sidebar layout, and reusable components
- Axios-based service layer with persisted sessions and interceptors

## Project Structure

```
.
├── backend/                # Express + MongoDB REST API
│   ├── config/             # Database configuration
│   ├── controllers/        # Route handlers (auth, clients, invoices, reports)
│   ├── middleware/         # Auth and error handling middleware
│   ├── models/             # Mongoose schemas
│   ├── routes/             # API route definitions
│   ├── utils/              # JWT, invoice number, PDF helpers
│   ├── server.js           # Express server entry point
│   └── package.json
├── frontend/               # React + Vite single-page app
│   ├── src/
│   │   ├── components/     # Layout, tables, shared components
│   │   ├── context/        # Auth provider
│   │   ├── forms/          # Invoice form builder
│   │   ├── pages/          # Routed screens
│   │   └── services/       # Axios API wrapper
│   └── package.json
├── .gitignore
└── README.md
```

## Prerequisites

- Node.js 18+
- MongoDB instance (local or hosted)

## Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# edit .env with Mongo URI, JWT secret, SMTP credentials (optional)
npm run dev
```

Key environment variables:

| Variable        | Description                                   |
| --------------- | --------------------------------------------- |
| `PORT`          | API port (default `5000`)                     |
| `MONGO_URI`     | MongoDB connection string                     |
| `MONGO_DB_NAME` | Database name (default `invoice-generator`)   |
| `JWT_SECRET`    | Secret used to sign JWT access tokens         |
| `CLIENT_URL`    | Allowed frontend origins (comma-separated)    |
| `SMTP_*`        | Optional email settings for future expansion  |

API base URL defaults to `http://localhost:5000/api`. The backend exposes:

- `POST /api/auth/register` – create a user
- `POST /api/auth/login` – authenticate and receive JWT
- `GET /api/auth/me` – current user profile
- `PUT /api/auth/me` – update profile (name, company, password, etc.)
- `GET/POST/PUT/DELETE /api/clients` – CRUD client records
- `GET/POST/PUT/DELETE /api/invoices` – manage invoices
- `GET /api/invoices/:id/pdf` – download a generated PDF
- `GET /api/reports/dashboard` – dashboard stats and recent revenue

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The Vite dev server runs on `http://localhost:5173` by default. Update `VITE_API_URL` in a `.env` file if your backend runs elsewhere:

```
VITE_API_URL=http://localhost:5000/api
```

## Local Development (Recommended Ports)

To avoid clashes with other running projects, the development servers can be launched on custom ports (`5600` for the API and `5200` for the UI):

```bash
# Backend (terminal 1)
cd backend
PORT=5600 CLIENT_URL=http://localhost:5200 \
MONGO_URI=mongodb://127.0.0.1:27017 \
MONGO_DB_NAME=invoice-generator \
JWT_SECRET=devsecret \
npm run dev

# Frontend (terminal 2)
cd frontend
VITE_API_URL=http://localhost:5600/api npm run dev -- --port 5200
```

- API available at `http://localhost:5600/api` (health check: `/api/health`)
- Web app available at `http://localhost:5200`

Adjust the values if different ports are required in your environment.

## Available Scripts

Backend:

- `npm run dev` – start Express server with Nodemon
- `npm start` – run production server

Frontend:

- `npm run dev` – launch Vite dev server
- `npm run build` – create production build (already verified)
- `npm run preview` – preview the production build locally

## Testing the Workflow

1. Register a new user via the sign-up page.
2. Add clients from the Clients page.
3. Create an invoice with line items, tax, and discount.
4. Download the PDF to verify formatting.
5. Review dashboard metrics for revenue analytics.

## Future Enhancements

- Email delivery for invoices using the provided SMTP configuration.
- Payment reminders and scheduled status changes.
- File uploads for company logos and client documents.
- Unit and integration tests (Jest + React Testing Library / Supertest).

---

Created as part of the “Introduction to Full Stack Development” flexi credit course project submission.

