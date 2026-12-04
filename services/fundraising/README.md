# Fundraising service

Campaigns and daily entries (anonymous amounts received). Totals are always computed, never stored.

## Run locally

```bash
cd services/fundraising
npm install
cp .env.example .env     # Windows PowerShell: copy .env.example .env  (then edit the values)
npm run dev              # http://localhost:4002
```

Requires Node.js 18+, a running MongoDB and the same `JWT_SECRET` as the Auth service.

## Environment variables

| Variable | Example | Description |
| --- | --- | --- |
| `PORT` | `4002` | Port of the service |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/careconnect_fundraising` | MongoDB connection string |
| `JWT_SECRET` | `change-me` | Same secret as the Auth service |

## Endpoints

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| GET | `/health` | public | Service status |
| GET | `/public/campaigns` | public | Open campaigns with `collected` and `percent` |
| POST | `/campaigns` | treasurer, admin | Create `{ title, targetAmount, description?, deadline?, missionId? }` |
| GET | `/campaigns` | treasurer, secretary, admin | List, optional `?status=open` |
| GET | `/campaigns/:id` | treasurer, secretary, admin | One campaign with `collected` and `percent` |
| PATCH | `/campaigns/:id` | treasurer, admin | Update title, description, targetAmount, deadline, status, missionId |
| POST | `/entries` | treasurer, admin | Record an amount `{ campaignId, amount, channel, date?, note? }` |
| GET | `/entries` | treasurer, secretary, admin | List, optional `?campaignId=` |
| GET | `/summary` | treasurer, secretary, admin | `{ totalCollected, entriesCount, openCampaigns }` |

`channel` is one of `orange_money`, `mtn_momo`, `cash`, `other`. Amounts are positive integers in FCFA.
Entries cannot be added to a closed campaign. Errors: `400` invalid input, `401` no or invalid token, `403` role not allowed, `404` not found.
