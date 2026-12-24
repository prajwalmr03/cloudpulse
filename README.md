# CloudPulse

Service health and incident post-mortem tracker.

## Screenshots

![Dashboard](docs/dashboard.png)

![Incident with timeline and post-mortem](docs/incident.png)

## Features
- Login with JWT, with Admin and Engineer roles
- Health checks every 30 seconds; 3 failures in a row open an incident
- Incident lifecycle: Investigating → Identified → Monitoring → Resolved (no skipping)
- Timeline for each incident
- Post-mortem, allowed only after an incident is Resolved
- Average time to resolve for each service

## Tech stack
React (Vite), Node.js, Express, MongoDB Atlas

## Run locally
Needs Node.js and a MongoDB Atlas cluster with your IP address allowed.

Create `server/.env`:

```
PORT=5000
MONGO_URI=your_connection_string
CLIENT_URL=http://localhost:5173
JWT_SECRET=a_long_random_string
```

Start the server:

```
cd server
npm install
npm run dev
```

Start the client in a second terminal:

```
cd client
npm install
npm run dev
```

There is no sign-up page yet. Create the first account, which becomes Admin, in PowerShell:

```
$body = @{ name = "Admin"; email = "you@example.com"; password = "choose-a-password" } | ConvertTo-Json
Invoke-RestMethod -Uri http://localhost:5000/api/auth/register -Method Post -ContentType "application/json" -Body $body
```

## Tested by hand
- An Engineer cannot add a service
- Skipping a status is rejected, and an unknown status returns 400
- A second open incident for the same service is rejected
- A post-mortem is refused before the incident is Resolved
- A broken service opens an incident automatically

## AI assistance
I used Code0 to review my code (see CODE0_NOTES.md). Much of the code was written with help from another AI assistant, and I ran and tested it.

## Known limitations
- Anyone who can reach the API can register as an Engineer
- No automated tests, and not deployed
- Incident and service status can get out of sync if a save fails (no transactions)
- The health checker calls any URL an Admin enters
- The login token is kept in localStorage
- Resolved incidents cannot be reopened