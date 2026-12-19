# InternTrack

InternTrack tracks internship applications with a React client and an Express/MongoDB API.

## Run locally

1. In `server`, copy `.env.example` to `.env`. Set `MONGO_URI` to your MongoDB connection string and replace `JWT_SECRET` with a long, random value. Keep `.env` private and never commit it.
2. Start the API with `npm run dev` from `server` (default: `http://localhost:5000`).
3. Optionally copy `client/.env.example` to `client/.env.local` and set `VITE_API_URL` if the API is hosted somewhere other than `http://localhost:5000/api`.
4. Start the frontend with `npm run dev` from `client` (Vite's default: `http://localhost:5173`). Set the server's `CLIENT_URL` to the exact frontend origin.

The browser session uses a JWT in an HttpOnly cookie; the client does not store or read the token. The API accepts credentialed requests only from `CLIENT_URL`. In production, serve the client and API over HTTPS.

## API

All successful responses include `success: true`. Authentication responses and application resources are wrapped in `data`. Errors use `{ "success": false, "message": "..." }`.

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Register with `{ "name", "email", "password" }`; sets the session cookie and returns `{ "data": { "user": { "id", "name", "email" } } }`. |
| `POST` | `/api/auth/login` | Sign in with `{ "email", "password" }`; sets the same cookie and returns the user. |
| `GET` | `/api/auth/me` | Return the signed-in user's `id`, `name`, and `email`; requires the session cookie. |
| `POST` | `/api/auth/logout` | Clear the session cookie. |
| `GET` | `/api/applications` | List this user's applications. Optional query parameters: `search`, `status`, and `sort` (`newest`, `oldest`, or `company`). Returns `{ "data": { "applications": [] } }`. |
| `POST` | `/api/applications` | Create an application from its editable fields; ownership is assigned from the session, not the request body. Returns `{ "data": { "application": {} } }`. |
| `GET` | `/api/applications/:id` | Read one of this user's applications. |
| `PUT` | `/api/applications/:id` | Update editable application fields, including `status`. |
| `DELETE` | `/api/applications/:id` | Delete one of this user's applications. |

Application fields are `companyName`, `jobRole`, `location`, `applicationDate`, `jobType`, `status`, `interviewDate`, `jobLink`, and `notes`. Status values are `Applied`, `Interviews`, `Selected`, and `Rejected`; job types are `Full-time`, `Part-time`, `Contract`, and `Remote`. All application endpoints require authentication and scope reads, updates, and deletes to the signed-in user. A record not owned by that user is returned as not found.

## Checks

From the repository root:

- `npm --prefix client run build`
- `npm --prefix client run lint`
- `npm --prefix server test`

The backend tests use isolated model stubs for authorization and ownership checks. To verify the complete persistence workflow, also run the API with a configured MongoDB and exercise registration, login, application create/list/edit/status/delete, and logout from the client.
