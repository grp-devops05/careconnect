# Missions service

Missions ("descentes"), their expenses and reports. Spent amounts are always computed, never stored.

## Run locally

```bash
cd services/missions
npm install
cp .env.example .env     # Windows PowerShell: copy .env.example .env  (then edit the values)
npm run dev              # http://localhost:4003
```

Requires Node.js 18+, a running MongoDB and the same `JWT_SECRET` as the Auth service.

## Environment variables

| Variable | Example | Description |
| --- | --- | --- |
| `PORT` | `4003` | Port of the service |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/careconnect_missions` | MongoDB connection string |
| `JWT_SECRET` | `change-me` | Same secret as the Auth service |

## Endpoints

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| GET | `/health` | public | Service status |
| GET | `/public/missions` | public | Done missions: `title`, `cause`, `date` |
| POST | `/missions` | secretary, admin | Create `{ title, cause?, description?, location?, date?, budget?, campaignId? }` |
| GET | `/missions` | treasurer, secretary, admin | List with `spent` and `remaining`, optional `?status=` |
| GET | `/missions/:id` | treasurer, secretary, admin | One mission with `spent` and `remaining` |
| PATCH | `/missions/:id` | secretary, admin | Update fields and `status` (`planned`, `done`, `cancelled`) |
| POST | `/expenses` | treasurer, admin | Record `{ missionId, label, amount, date? }` |
| GET | `/expenses` | treasurer, secretary, admin | List, optional `?missionId=` |
| GET | `/expenses/summary` | treasurer, secretary, admin | `{ totalSpent, expensesCount }` |
| POST | `/reports` | secretary, admin | Create `{ type, title, content, date?, missionId? }`, `type` is `meeting` or `mission` |
| GET | `/reports` | treasurer, secretary, admin | List, optional `?type=` and `?missionId=` |

Amounts are positive integers in FCFA. Expenses cannot be added to a cancelled mission.
Errors: `400` invalid input, `401` no or invalid token, `403` role not allowed, `404` not found.
