# Deployment guide

## Backend (Render / similar Node host)
- Root directory: this week's `server` folder. Build: `npm install`. Start: `npm start`.
- Set `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_ORIGIN`, `PORT` (host usually supplies PORT).
- Add `/health` as the health-check path.

## Frontend (Vercel / Netlify / similar static host)
- Root directory: this week's `client` folder. Build: `npm run build`. Output: `dist`.
- Set `VITE_API_URL` to the deployed API base ending in `/api/v1`.
- Configure SPA fallback to `index.html` for client-side routes.

## Before production
- Rotate any credentials ever committed or shared.
- Restrict MongoDB network access and create a least-privilege DB user.
- Use HTTPS, exact CORS origins, strong secrets and production database backups.
- Review logs for personal data; configure monitoring and alerting.
- Verify all role routes with separate candidate, recruiter and admin accounts.
- Do not publish a demo account with admin privileges.
