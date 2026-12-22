# Test Scenarios & Verification Checklist

Use this checklist with **Postman** and the browser UI to verify every required workflow before the live demonstration.

> **Sample data only:** Use the seeded accounts (`npm run seed`) or register throwaway test accounts. Do not enter real employee records.

## 1. Authentication & Security Scenarios
| ID | Scenario | Expected Result | Status |
|---|---|---|---|
| A1 | Register a new employee with valid name, email, department, password | `201 Created`, JWT returned, role is `employee`, password is stored hashed in MongoDB | [ ] |
| A2 | Register with duplicate email | `409 Conflict` with clear message | [ ] |
| A3 | Register sending `"role": "admin"` in request body (Postman) | Account is still created with `role: "employee"` | [ ] |
| A4 | Register with password shorter than 6 characters | `400 Bad Request` | [ ] |
| A5 | Login with valid credentials | `200 OK`, JWT returned, redirects to role dashboard | [ ] |
| A6 | Login with wrong password | `401 Unauthorized` — `"Invalid email or password"` | [ ] |
| A7 | Call `GET /api/auth/me` without Authorization header | `401 Unauthorized` | [ ] |
| A8 | Refresh page while logged in | Session persists via `GET /api/auth/me` | [ ] |

## 2. Role-Based Access Control (Backend Enforcement)
| ID | Scenario | Expected Result | Status |
|---|---|---|---|
| R1 | Employee token calls `GET /api/leaves` (admin list) | `403 Forbidden` | [ ] |
| R2 | Employee token calls `PATCH /api/leaves/:id/review` | `403 Forbidden` | [ ] |
| R3 | Admin token calls `POST /api/leaves` | `403 Forbidden` | [ ] |
| R4 | Employee A calls `PATCH /api/leaves/:employeeBLeaveId/cancel` | `403 Forbidden` | [ ] |
| R5 | Employee manually navigates to `/admin` in browser | Redirected back to `/dashboard` | [ ] |

## 3. Employee Leave Workflows
| ID | Scenario | Expected Result | Status |
|---|---|---|---|
| E1 | Submit valid Casual / Sick / Earned leave | `201 Created`, appears in Leave History as `Pending` with accurate `totalDays` | [ ] |
| E2 | Submit with `endDate` earlier than `startDate` | Blocked on UI and returns `400 Bad Request` from API | [ ] |
| E3 | Submit with reason shorter than 5 characters | Validation error shown | [ ] |
| E4 | Submit overlapping dates against existing `Pending` or `Approved` leave | `409 Conflict` — overlap error | [ ] |
| E5 | Cancel own `Pending` leave | Status updates to `Cancelled`; Cancel button disappears | [ ] |
| E6 | Try cancelling an `Approved` or `Rejected` leave (Postman) | `400 Bad Request` | [ ] |
| E7 | Filter employee history by status pills | Table displays only matching requests | [ ] |

## 4. Admin Leave Workflows
| ID | Scenario | Expected Result | Status |
|---|---|---|---|
| M1 | View all employee requests on `/admin` | Shows requests from all employees with summary counts | [ ] |
| M2 | Filter by Status, Leave Type, and Search text | Table narrows down accurately; Clear resets filters | [ ] |
| M3 | Approve a `Pending` request | Status becomes `Approved`, reviewer name & timestamp recorded | [ ] |
| M4 | Reject a `Pending` request with empty comment | Blocked by modal validation and returns `400` from API | [ ] |
| M5 | Reject a `Pending` request with valid comment | Status becomes `Rejected`, comment visible to both Admin and Employee | [ ] |
| M6 | Attempt to approve/reject a `Cancelled` or already reviewed request (Postman) | `400 Bad Request` | [ ] |

## 5. Responsive UI & Clean Repo Checks
| ID | Scenario | Expected Result | Status |
|---|---|---|---|
| U1 | Resize browser to mobile width (~375px) | Forms stack cleanly, tables scroll horizontally inside card | [ ] |
| U2 | Check GitHub repo for `.env` or secrets | Only `.env.example` files are committed; no secrets or `node_modules/` | [ ] |
