# EduManage — Student Management System

EduManage combines a React dashboard with one Express API for authentication,
profiles, users and students. The API uses ES modules and connects to MongoDB
before listening on port 5000 by default.

## Features and roles

Both roles can view analytics, filter the student directory, open records,
edit their own name and email, upload an avatar, change their password and
choose a light, dark or system theme. Administrators can also create, edit
and delete students, manage accounts, and activate or deactivate other users.
The API checks permissions independently of the browser. Administrators cannot
delete, deactivate or demote themselves. Public registration creates a regular user.

The dashboard uses the shared student query to compute totals and distributions.
Only numeric GPAs from 0 through 4 contribute to the average. The student
directory filters and paginates in the browser. User search uses exact name
and email matches with server-side filtering and pagination.

## Repository map

| Location | Responsibility |
| --- | --- |
| `backend/server.js`, `backend/src/app.js` | Startup, Express middleware, CORS and routing |
| `backend/src/{config,models,controllers,routes,middleware,services,utils}` | MongoDB, Mongoose, validation, JWT sessions, bcryptjs, Multer, Nodemailer and Cloudinary |
| `backend/scripts`, `backend/tests` | Initial administrator setup and Node test runner |
| `frontend/src/{pages,layouts,components}` | React, React Router, Tailwind CSS, Geist, Radix UI and Motion |
| `frontend/src/{config,providers,hooks,services,schemas,utils}` | Axios, TanStack Query, React Hook Form, Zod, themes and shared logic |
| `frontend/src/routes`, `frontend/src/**/*.test.jsx` | Access guards and Vitest regressions |
| `frontend/THIRD_PARTY_NOTICES.md` | Component sources, licenses and redistribution conditions |

## Run locally

Use a supported Node.js release compatible with both lockfiles and the backend
test runner (Node 26 was used for local verification). Use npm independently
in each package. Install only where dependency downloads are approved.

From the repository root, run `cd backend`. On a fresh checkout, run `npm install`
and copy `.env.example` to `.env`. Keep any existing private configuration.
Set `MONGO_URI` to a MongoDB URI with the database name `student_management`.
Provision a random private `JWT_SECRET` of at least 32 characters through your secret manager.
SMTP and Cloudinary settings are only needed for reset emails and avatar uploads.

Run `npm run dev` and open `http://localhost:5000/health`. Use `npm test` for the
integration test. It uses a temporary database on local MongoDB at port 27017,
removes it afterward and substitutes test doubles for email and avatar storage.

In a second terminal, open `frontend`, run `npm ci` on a fresh checkout,
and copy `.env.example` to `.env` only if needed. Start `npm run dev` and
open `http://localhost:5173`. Use development credentials and isolated data.

## Render backend

The [Render Blueprint](render.yaml) runs `npm install` in `backend` and starts
the API with `npm start`. Supply `MONGO_URI`, `JWT_SECRET` and the frontend
origin `CLIENT_URL` when creating the Blueprint.

For a service managed manually in Render, set Root Directory to `backend`,
Build Command to `npm install` and Start Command to `npm start`.

## Configuration

| Package | Variable names | Purpose |
| --- | --- | --- |
| Backend | `MONGO_URI`, `JWT_SECRET` | Required database connection and signing secret |
| Backend | `NODE_ENV`, `PORT`, `CLIENT_URL`, `JWT_EXPIRES_IN` | Production cookie policy, listener, exact web origin and access-token lifetime |
| Backend | `TRUSTED_PROXIES` | Optional comma-separated addresses or CIDRs of trusted reverse proxies |
| Backend | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` | Reset mail delivery. Configure both SMTP credential fields together when required. |
| Backend | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Server-side avatar storage |
| Frontend | `VITE_API_BASE_URL` | Public API URL including `/api`. Rebuild after changing it. |

Only public configuration belongs in Vite variables. Never include database,
signing, SMTP or storage secrets in a frontend build, repository or test report.

## React integration

Use `http://localhost:5000/api` from `http://localhost:5173`. Match `CLIENT_URL`
to the exact frontend origin. Use the same hostname for both apps and set
`credentials: 'include'` on every fetch, including login and registration.

| Request | Result |
| --- | --- |
| POST /auth/register or /auth/login | Sets HTTP-only cookies and returns `user`. Production browser responses omit the access token. |
| POST /auth/forgotpassword | Request a reset code by email |
| PUT /auth/resetpassword/:resettoken | Submit a new password with a single-use code valid for ten minutes |
| GET /auth/me | Returns the current profile in `data` |
| POST /auth/refresh | Rotates the refresh cookie and renews the access token |
| POST /auth/logout | Revokes the session and clears cookies |
| PUT /auth/updatedetails | Alternative authenticated name/email update |
| PUT /auth/updatepassword | Submit `currentPassword` and `newPassword`. Issues a new session and invalidates older sessions. |
| GET or PUT /users/profile/me | Read or edit name and email |
| PUT /users/avatar | Send a FormData field named `avatar`, JPEG, PNG or WebP up to 2 MiB |
| GET /students | Returns an array in `data` |
| GET /students/:id | Read one student |
| POST /students, PUT or DELETE /students/:id | Admin write operations |
| GET or POST /users, GET, PUT or DELETE /users/:id | Admin account management. PUT accepts a boolean `isActive` for status changes. |

The browser can use cookies alone. Access tokens default to 15 minutes.
On a protected request returning 401, share one refresh request across pending
calls, then retry each active request once. A refresh 401 ends the session.
Throttling and temporary failures allow a later retry. Sessions last up to
seven days and each account retains the ten most recently created sessions.
Read errors from `message`. A 204 response has no JSON body.

All table paths are relative to `/api`. The independent health check is
`GET /health`. The user list supports `page`, `limit`, `sort`, `select`,
`name`, `email`, `role` and `isActive`. The student list has no server pagination.

## Testing and release checks

- In `frontend`, run `npm run lint`, `npm test` and `npm run build`.
  Vitest uses simulated API responses and server-rendered markup. Browser
  testing is a separate check. The standard build writes `dist` and copies the notices.
- In `backend`, run `npm test` with a disposable local MongoDB instance.
  The integration suite binds a temporary API to loopback and creates and
  drops a uniquely named test database. It does not use the application's
  configured database. Provider tests use mocks. Do not point tests at production.
- Verify the production bundle, direct navigation and keyboard operation
  on desktop, tablet and mobile. Exercise role guards, session expiry,
  uploads and recovery only in an approved isolated environment.

## Deployment prerequisites and known limitations

1. Serve the frontend over HTTPS and rewrite client-side routes to `index.html`.
   Use `npm start` in `backend` and configure production mode, the exact web
   origin, a protected database, secrets and approved provider accounts.
2. Prefer a same-origin API proxy or same-site HTTPS hosts. Cookies use
   `SameSite=Lax` and are secure in production. Cross-site cookie requests
   can fail even with credentials and CORS enabled. Preserve `/api/auth` for
   refresh cookies and verify proxy origin handling before rollout.
3. Verify the [Phase 9.5 limits and release checks](PHASE-9.5.md) against
   the intended network and replica count. Do not log authentication response
   bodies, cookies, authorization headers or reset-code URL segments.
4. Confirm indexes, backup and restore procedures, monitoring, SMTP delivery,
   avatar storage and the initial administrator. Monitor student list size
   because the complete collection is transferred to each reader.
5. Preserve component notices in distributed builds. Check restricted source
   redistribution terms before publishing any source repository publicly.
   A sandbox-only unminified build is insufficient for release approval.

## Follow a student request

1. `server.js` loads the environment and calls `src/config/db.js`.
2. `src/app.js` parses the request and sends `/api/students` to `src/routes/studentRoutes.js`.
3. `middleware/auth.js` checks the JWT and loads the active user. Students can be read by
   either role. Only admins can write student records or manage other users.
4. `middleware/validate.js` checks request fields and MongoDB IDs.
5. `controllers/studentController.js` calls `services/studentService.js`, which uses
   `models/Student.js` to query the `students` collection. Accounts live in `users`.
6. The controller sends the response. Errors go through `middleware/errorHandler.js`.

## Manual checks in Postman

Use `http://localhost:5000` as the base URL and JSON for request bodies.
Use a development database for write tests.

1. With no cookies or token, request `GET /api/students`. Expect 401.
2. Send `POST /api/auth/register` with a name, email and password. Registration
   creates a regular user. Use the returned token as a Bearer token.
3. Try `GET /api/students` (200) and `POST /api/students` (403).
4. To set up the first administrator, register your own account and copy the
   returned `user.id`. In `backend` run `npm run first-admin -- <user.id>` with
   that ID. This local command refuses to run if an active admin exists. Sign in at
   `POST /api/auth/login` with its email and password and switch to its token.
5. Send `POST /api/students` with the following body and save the returned `data._id`.

```json
{"name":"Sam Lee","email":"sam@example.org","age":20,"course":"Math","gpa":3.5}
```

6. Send `PUT /api/students/<id>` with `{"age":21}`. Restart the server and
   use `GET /api/students/<id>` to verify the change persisted. Delete the test
   record with `DELETE /api/students/<id>` (204). A subsequent GET should return 404.
