# LeaveFlow — Employee Leave Management System

A full-stack **MERN** application where employees submit and track leave requests, and administrators filter, review, approve, or reject them with comments. Built with JWT authentication, `bcrypt` password hashing, and backend-enforced role-based access control (RBAC).

---

## Features Implemented

### Authentication & Authorization
- Employee registration and login with validation and clear error handling
- Passwords hashed with `bcryptjs` (never stored or returned in plaintext)
- Stateless JWT authentication (`Authorization: Bearer <token>`)
- Backend-enforced RBAC (`employee` vs `admin`) returning `401` (unauthenticated) and `403` (forbidden)
- Public registration always assigns `role: "employee"` to prevent privilege escalation

### Employee Dashboard (`/dashboard`)
- Profile card (name, email, department, role, joined date)
- Summary metric cards (Total, Pending, Approved, Rejected)
- Leave application form (`Casual`, `Sick`, `Earned`, start/end dates, live duration preview, reason with character counter)
- Leave history table with status filter pills
- Displays admin rejection comments and reviewer details
- Cancel action available only on own `Pending` requests

### Admin Dashboard (`/admin`)
- Summary metric cards across all leave requests
- Filter by status, leave type, and debounced search (name, email, department, or reason)
- One-click **Approve** action
- **Reject** modal requiring a rejection comment (min 3 characters)
- Reviewer name and timestamp stored on every decision

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, React Router, Tailwind CSS, Axios, Lucide Icons |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose |
| Auth & Security | JWT (`jsonwebtoken`), `bcryptjs`, CORS, dotenv |
| API Testing | Postman |

---

## Project Structure

```text
employee-leave-management/
├── backend/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── controllers/
│   │   ├── middleware/authMiddleware.js
│   │   ├── models/
│   │   ├── routes/
│   │   ├── scripts/seedUsers.js
│   │   ├── utils/generateToken.js
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/client.js
│   │   ├── components/
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/
│   │   ├── utils/format.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── docs/
│   ├── architecture.md
│   ├── test-scenarios.md
│   └── screenshots/
├── .gitignore
└── README.md
```

---

## Local Setup Instructions

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB (MongoDB Atlas free cluster **or** local MongoDB Community Server)
- Git

### 1. Clone the repository
```bash
git clone https://github.com/AbhishekKothari511/employee-leave-management.git
cd employee-leave-management
```

### 2. Set up the Backend
```bash
cd backend
npm install
```

Copy the environment template and fill in your values (never commit `.env`):
```bash
# Windows PowerShell
Copy-Item .env.example .env

# macOS / Linux
cp .env.example .env
```

Edit `backend/.env`:
```env
PORT=5000
MONGODB_URI=your_mongodb_atlas_or_local_uri
JWT_SECRET=a_long_random_secret_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

*(For local MongoDB, use `MONGODB_URI=mongodb://127.0.0.1:27017/leave_management`.)*

Optional — seed sample accounts (dev/demo data only, no real employee records):
```bash
npm run seed
```

Start the backend server:
```bash
npm run dev
```
Verify it is running by opening `http://localhost:5000/api/health`.

### 3. Set up the Frontend
Open a second terminal:
```bash
cd frontend
npm install
Copy-Item .env.example .env   # macOS/Linux: cp .env.example .env
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Sample Seeded Accounts (Demo Only)

| Role | Email | Password |
|---|---|---|
| Admin | `admin@leaveflow.local` | `Password@123` |
| Employee | `rohan@leaveflow.local` | `Password@123` |
| Employee | `ananya@leaveflow.local` | `Password@123` |

---

## REST API Reference

| Method | Endpoint | Auth / Role | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | API health check |
| POST | `/api/auth/register` | Public | Register a new employee account |
| POST | `/api/auth/login` | Public | Login and receive JWT |
| GET | `/api/auth/me` | Authenticated | Fetch current user profile |
| POST | `/api/leaves` | Employee | Submit a leave request |
| GET | `/api/leaves/my` | Employee | List own leave requests (`?status=`) |
| PATCH | `/api/leaves/:id/cancel` | Employee (owner) | Cancel a `Pending` request |
| GET | `/api/leaves` | Admin | List all requests (`?status=`, `?leaveType=`, `?search=`) |
| PATCH | `/api/leaves/:id/review` | Admin | Approve or reject a `Pending` request |

---

## Screenshots

Save screenshots of the running app inside `docs/screenshots/` and replace the placeholders below:

- `docs/screenshots/login.png` — Login & Registration screens
- `docs/screenshots/employee-dashboard.png` — Employee Dashboard & Leave Form
- `docs/screenshots/admin-dashboard.png` — Admin Leave Console & Filters
- `docs/screenshots/reject-modal.png` — Admin Rejection Comment Modal

---

## Testing & Design Docs
- Architecture, schemas & security notes: [docs/architecture.md](docs/architecture.md)
- Manual & Postman test scenarios: [docs/test-scenarios.md](docs/test-scenarios.md)

---

## Known Limitations
- Leave balance quotas (e.g., annual Casual/Sick/Earned allowance deduction) are not tracked in this version.
- Day counts are inclusive calendar days and do not exclude weekends or company holidays.
- No email notifications on status changes.
- Token storage uses `localStorage` for simplicity during local internship development.

## Optional Future Enhancements
- Annual leave balance tracking per leave type
- Email alerts on leave submission/approval/rejection
- Working-day calculation (skip weekends/holidays)
- CSV export & monthly leave analytics for admins
- Cloud deployment (Render/Railway + Vercel + MongoDB Atlas)
