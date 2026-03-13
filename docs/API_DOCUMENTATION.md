# UniManage REST API

Base URL: `http://localhost:4000/api`

All protected routes require:

`Authorization: Bearer <access_token>`

## Auth

| Method | Endpoint | Notes |
| --- | --- | --- |
| `POST` | `/auth/login` | Returns `accessToken`, `refreshToken`, `user` |
| `POST` | `/auth/register` | Creates a user and role |
| `POST` | `/auth/refresh` | Rotates refresh/access tokens |
| `POST` | `/auth/logout` | Clears the stored refresh token hash |
| `GET` | `/auth/me` | Returns the current signed-in user |
| `POST` | `/auth/change-password` | Changes password for the authenticated user |

## Profile

| Method | Endpoint | Notes |
| --- | --- | --- |
| `GET` | `/profile` | Returns the current user profile and role |
| `PUT` | `/profile` | Updates `name`, `avatar`, `department`, `student_id`, `employee_id`, `program`, `semester` |
| `POST` | `/profile/avatar` | Multipart upload for avatar image |
| `PUT` | `/profile/password` | Requires `currentPassword`, `newPassword`, `confirmPassword` |

## Module routes

| Resource | Endpoints |
| --- | --- |
| Students | `GET/POST /students`, `GET/PUT/DELETE /students/:id` |
| Employees | `GET/POST /employees`, `GET/PUT/DELETE /employees/:id` |
| Leave requests | `GET/POST /leave-requests`, `GET/PUT/DELETE /leave-requests/:id`, `PATCH /leave-requests/:id/status` |
| Applications | `GET/POST /applications`, `PUT/DELETE /applications/:id` |
| Attendance | `GET/POST /attendance/courses`, `GET/POST /attendance/records` |
| Books | `GET/POST /books/books`, `GET/PUT/DELETE /books/books/:id` |
| Issue records | `GET/POST /issue-records/issue-records`, `PATCH /issue-records/issue-records/:id/return`, `DELETE /issue-records/issue-records/:id` |
| Invoices | `GET/POST /invoices`, `GET /invoices/summary`, `GET/PUT/DELETE /invoices/:id` |
| Exams | `GET/POST /exams/schedule`, `GET/PUT/DELETE /exams/schedule/:id`, `GET/POST /exams/results`, `PUT/DELETE /exams/results/:id` |
| Timetable | `GET/POST /timetable`, `PUT/DELETE /timetable/:id` |
| Hostel | `GET/POST /hostel/rooms`, `PUT/DELETE /hostel/rooms/:id`, `GET/POST /hostel/assignments`, `PUT/DELETE /hostel/assignments/:id` |
| Transport | `GET/POST /transport`, `GET/PUT/DELETE /transport/:id` |
| Notifications | `GET/POST /notifications`, `PATCH /notifications/:id/read`, `POST /notifications/read-all` |
| Reports | `GET /reports/export/:module` |

## Pagination

The paginated endpoints return this shape:

```json
{
  "data": [],
  "total": 0,
  "page": 1,
  "limit": 50,
  "totalPages": 0
}
```

Common query params:

- `page`
- `limit`
- `search`
- `status`
- `department`
- `from`
- `to`

## Example requests

Login:

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@university.edu.pk",
  "password": "Admin1234!"
}
```

Create a student:

```http
POST /api/students
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Sara Khan",
  "email": "sara.khan@university.edu.pk",
  "department": "Computer Science",
  "program": "BSCS",
  "semester": 5,
  "enrolled_date": "2026-03-12"
}
```

Update your profile:

```http
PUT /api/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Admin User",
  "department": "Administration"
}
```

Export a report:

```http
GET /api/reports/export/invoices?from=2026-01-01&to=2026-03-12
Authorization: Bearer <token>
```

## Demo data

Run `npm run seed` inside `server/` after the schema has been created.
