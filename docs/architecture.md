# Architecture & Design Notes

## 1. Objective
Employee Leave Management System (MERN Stack) where employees submit and track leave requests, and admins review, filter, approve, or reject them with comments.

## 2. User Roles & Permissions
| Action | Employee | Admin |
|---|---|---|
| Register / Login | Yes | Yes |
| View own profile (`/api/auth/me`) | Yes | Yes |
| Apply for leave | Yes | No |
| View own leave requests | Yes | No |
| Cancel own `Pending` leave | Yes | No |
| View & filter all leave requests | No | Yes |
| Approve / reject leave with comment | No | Yes |

*Note: Authorization is enforced on backend API middleware, not just hidden in the UI.*

## 3. MongoDB Collections (Mongoose)

### `users`
- `name`: String (required, trimmed)
- `email`: String (required, unique, lowercase)
- `password`: String (required, bcrypt-hashed, excluded from queries by default)
- `role`: String enum `["employee", "admin"]` (default: `"employee"`)
- `department`: String (default: `"General"`)
- `createdAt`, `updatedAt`: timestamps

### `leaveRequests`
- `employee`: ObjectId ref `User` (required)
- `leaveType`: String enum `["Casual", "Sick", "Earned"]` (required)
- `startDate`: Date (required)
- `endDate`: Date (required, must be >= `startDate`)
- `totalDays`: Number (computed server-side, inclusive of start & end dates)
- `reason`: String (required, trimmed)
- `status`: String enum `["Pending", "Approved", "Rejected", "Cancelled"]` (default: `"Pending"`)
- `rejectionComment`: String (default: `""`, required when admin rejects)
- `reviewedBy`: ObjectId ref `User` (default: `null`)
- `reviewedAt`: Date (default: `null`)
- `createdAt`, `updatedAt`: timestamps

## 4. REST API Endpoints

### Auth (`/api/auth`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register a new employee account |
| POST | `/api/auth/login` | Public | Authenticate user and return JWT |
| GET | `/api/auth/me` | Authenticated | Return logged-in user profile |

### Leaves (`/api/leaves`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/leaves` | Employee | Submit a new leave request |
| GET | `/api/leaves/my` | Employee | List logged-in employee's leave requests |
| PATCH | `/api/leaves/:id/cancel` | Employee (owner) | Cancel a `Pending` leave request |
| GET | `/api/leaves` | Admin | List all requests (supports `?status=`, `?leaveType=`, `?search=`) |
| PATCH | `/api/leaves/:id/review` | Admin | Approve or reject a `Pending` request (comment required on reject) |

## 5. Planned Screens
1. **Login** (`/login`) — email + password form, validation & error banners
2. **Register** (`/register`) — name, email, department, password
3. **Employee Dashboard** (`/dashboard`) — profile card, quick stats, apply leave form, leave history table with cancel button for `Pending` requests
4. **Admin Dashboard** (`/admin`) — summary counts, status/type/search filters, all-requests table, approve/reject controls with rejection comment modal

## 6. Security Decisions
- Passwords hashed with `bcryptjs` (salt rounds: 10); never stored or returned in plaintext
- Stateless auth using JWT (`Authorization: Bearer <token>`)
- Self-registration always assigns `role: "employee"`; admin accounts are created via a local seed script using sample data
- Server-side validation for dates, leave types, overlaps, and state transitions
- Secrets live in local `.env` files ignored by Git; `.env.example` documents required keys
