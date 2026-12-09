# CareConnect Web

React frontend for the CareConnect services.

## Run locally

```bash
cd web
npm install
cp .env.example .env
npm run dev
```

Requires the backend services running and the same `JWT_SECRET` across services.

## Environment variables

| Variable | Example | Description |
| --- | --- | --- |
| `VITE_AUTH_URL` | `http://localhost:4001` | Auth service URL |
| `VITE_FUNDRAISING_URL` | `http://localhost:4002` | Fundraising service URL |
| `VITE_MISSIONS_URL` | `http://localhost:4003` | Missions service URL |
| `VITE_PORTAL_URL` | `http://localhost:4004` | Portal service URL |

## Notes

- Public pages: home, campaign detail, login.
- Admin pages: dashboard, campaigns, missions, users, announcements, settings.
- The backend enforces permissions; the UI hides unauthorized actions.
