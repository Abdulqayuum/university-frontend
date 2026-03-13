# UniManage Frontend Integration Guide

This project now uses the local Node.js + MySQL backend in `server/`.

## Quick start

1. Install backend dependencies:
   `cd server && npm install`
2. Create the database and auth tables:
   `mysql -u root -p < sql/001_auth_tables.sql`
3. Create the application tables:
   `mysql -u root -p university_erp < ../docs/MYSQL_SCHEMA.sql`
4. Seed demo data:
   `npm run seed`
5. Start the API:
   `npm run dev`
6. In the project root `.env`, set:
   `VITE_API_BASE_URL=http://localhost:4000/api`
7. Start the frontend:
   `npm install && npm run dev`

## Frontend client

The app talks to the backend through these files:

| File | Purpose |
| --- | --- |
| `src/lib/apiClient.ts` | Typed REST client for auth, profile, and module CRUD |
| `src/lib/backendClient.ts` | Lightweight query-style adapter used by existing pages |
| `src/hooks/useAuth.ts` | Loads the current user from the REST API and tracks login state |
| `src/hooks/useNotifications.ts` | Polls `/api/notifications` and manages read state |
| `src/config/api.ts` | Reads `VITE_API_BASE_URL` |

## Auth flow

- Login: `POST /api/auth/login`
- Session restore: `GET /api/auth/me`
- Logout: `POST /api/auth/logout`
- Password change: `PUT /api/profile/password`

Tokens are stored in local storage:

- `ums_access_token`
- `ums_refresh_token`
- `ums_user`
- `ums_role`

## Profile and avatar

- Profile update: `PUT /api/profile`
- Avatar upload: `POST /api/profile/avatar`

Avatar uploads are stored on the Node server and served from:

- `/uploads/avatars/<filename>`

## Demo accounts

The MySQL seeder creates 12 demo users. Default password:

- `Admin1234!`

Examples:

- `admin@university.edu.pk`
- `registrar@university.edu.pk`
- `student@university.edu.pk`
- `finance@university.edu.pk`

## Notes

- The frontend no longer depends on the old cloud backend.
- The backend is the source of truth for auth, profile, notifications, and module data.
- For endpoint details, see `docs/API_DOCUMENTATION.md`.
