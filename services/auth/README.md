Comptes et connexion
# Auth service

Handles accounts, login and roles for CareConnect. Other services trust the JWT it issues.

## Run locally

```bash
cd services/auth
npm install
cp .env.example .env     # Windows PowerShell: copy .env.example .env  (then edit the values)
npm run seed             # creates the first admin from ADMIN_* variables
npm run dev              # http://localhost:4001
```

Requires Node.js 18+ and a running MongoDB.

## Environment variables

| Variable | Example | Description |
| --- | --- | --- |
| `PORT` | `4001` | Port of the service |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/careconnect_auth` | MongoDB connection string |
| `JWT_SECRET` | `change-me` | Secret used to sign tokens. Shared by all services, never committed |
| `JWT_EXPIRES_IN` | `1d` | Token lifetime |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | | First admin created by `npm run seed` |

## Roles

| Role | Description |
| --- | --- |
| `admin` | The president. Manages accounts and can act in place of any other role |
| `treasurer` | Records fundraising entries and expenses |
| `secretary` | Plans missions and writes reports |

## Endpoints

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| GET | `/health` | public | Service status |
| POST | `/auth/login` | public | Body `{ email, password }`, returns `{ token, user }` |
| POST | `/auth/register` | admin | Create an account `{ name, email, password, role }` |
| GET | `/auth/me` | any logged-in user | Current user |
| GET | `/users` | admin | List users |
| GET | `/users/:id` | admin | One user |
| PATCH | `/users/update/:id` | admin | Update `name`, `email`, `role`, `newPassword` |
| DELETE | `/users/delete/:id` | admin | Delete a user |

Errors: `400` invalid input, `401` missing or invalid token / wrong credentials, `403` role not allowed, `404` not found.

## The token

Send it on every protected request: `Authorization: Bearer <token>`.
It contains `{ "sub": "<user id>", "role": "treasurer" }` and expires after `JWT_EXPIRES_IN`.

## Verify the token in another service

Install `jsonwebtoken`, use the same `JWT_SECRET` in your `.env`, and add this middleware:

```js
const jwt = require('jsonwebtoken');
module.exports = function authenticate(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  try {
    const p = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: p.sub, role: p.role };
    next();
  } catch {
    res.status(401).json({ message: 'Unauthorized' });
  }
};
```

Rule for every service: routes of a role also accept `admin` (the president replaces absent members), and every record stores `createdBy` and `createdByRole` taken from `req.user`.
