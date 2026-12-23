# Week 10 – DG Interns Hub

Advanced React continuation: role-aware candidate/recruiter/admin workspaces, application management, filters, debounced search and admin metrics.

## Stack
- React 18, Vite, React Router, Axios
- Node.js, Express, MongoDB, Mongoose
- JWT authentication, bcrypt password hashing, Helmet, CORS allowlist and rate limiting

## Run locally
1. Install Node.js 18.18+ and MongoDB (local or Atlas).
2. In `server`, copy `.env.example` to `.env`, set `MONGODB_URI`, a unique random `JWT_SECRET`, and `CLIENT_ORIGIN`. Run `npm install` then `npm run dev`.
3. In `client`, copy `.env.example` to `.env`, run `npm install` then `npm run dev`.
4. Open the Vite URL (normally http://localhost:5173). API health: http://localhost:5000/health.

## Roles
Public registration creates candidate accounts. Recruiter and admin accounts must be provisioned by an administrator directly in the database or through a controlled admin process. Never expose privileged role assignment in public registration.

## API base
`/api/v1` – auth, jobs, applications, profile, recruiter applications and admin overview. Responses use `{success, message, data}` with pagination metadata for job lists.

## Security notes
- `.env` is ignored; commit only `.env.example`.
- Use a long random JWT secret and HTTPS in production.
- Configure exact frontend origins in `CLIENT_ORIGIN`.
- Rate limiting, Helmet headers, request-size limits and hashed passwords are enabled.
- This starter does not include file upload, email delivery or real-time notifications.

## Validation checklist
- [ ] Register and sign in as candidate
- [ ] Search and filter jobs
- [ ] Apply once to an active job
- [ ] Verify application status in candidate dashboard
- [ ] Test recruiter and admin routes with provisioned roles
- [ ] Test mobile layout at 390px and desktop at 1366px
- [ ] Run client production build (`npm run build`)
