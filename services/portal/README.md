Pages publiques
# Portal service

Public information about the association: site settings and announcements.

## Run locally

```bash
cd services/portal
npm install
cp .env.example .env     # Windows PowerShell: copy .env.example .env  (then edit the values)
npm run dev              # http://localhost:4004
```

Requires Node.js 18+, a running MongoDB and the same `JWT_SECRET` as the Auth service.

## Environment variables

| Variable | Example | Description |
| --- | --- | --- |
| `PORT` | `4004` | Port of the service |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/careconnect_portal` | MongoDB connection string |
| `JWT_SECRET` | `change-me` | Same secret as the Auth service |

## Endpoints

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| GET | `/health` | public | Service status |
| GET | `/site` | public | `{ associationName, about, contactEmail, contactPhone, tiktokUrl }` (empty strings if not set yet) |
| PUT | `/site` | admin | Update any of those fields (only the fields sent are changed) |
| GET | `/announcements` | public | Published announcements: `title`, `content`, `publishedAt` |
| GET | `/announcements/all` | admin | All announcements, drafts included |
| POST | `/announcements` | admin | Create `{ title, content?, isPublished? }` |
| PATCH | `/announcements/:id` | admin | Update `title`, `content`, `isPublished` |
| DELETE | `/announcements/:id` | admin | Delete |

`publishedAt` is set the first time an announcement is published.
Errors: `400` invalid input, `401` no or invalid token, `403` role not allowed, `404` not found.
