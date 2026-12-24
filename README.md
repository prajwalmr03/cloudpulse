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

## Architecture
React app → REST API (Express) → MongoDB Atlas. A health checker runs inside the server.

```
client/src
  api/          one function for all API requests
  pages/        Login, Dashboard, IncidentDetail
  components/   forms
server/src
  config/       database connection
  models/       User, Service, Incident, PostMortem
  routes/       API endpoints
  controllers/  request handling and validation
  middleware/   login and role checks
  services/     status rules and health checker
```

## Code0 usage
Code0 was useful for finding cases I had not tested. I checked a finding myself before recording the result. Much of the code was written with help from another AI assistant, and I ran and tested it.

### 1. Server error handling
- **How it helped:** pointed out that port errors were not handled and the health route did not check the database.
- **What I verified:** a second server on port 5000 wrongly reported that it was running.
- **Outcome:** fixed both. The second server now fails with an error.

### 2. Incident status rules
- **How it helped:** reviewed incident creation and status changes for edge cases.
- **What I verified:** an unknown status returned 409, and a duplicate incident gave an unclear message.
- **Outcome:** unknown status now returns 400, and the duplicate message is clear.

### 3. Health checker
- **How it helped:** noted that a recovered service stays unhealthy while its incident is open.
- **What I verified:** I started a test server for a Down service. It received health checks, but the service stayed Down.
- **Outcome:** kept as intended. An engineer should confirm the fix by resolving the incident.

## Known limitations
- Anyone who can reach the API can register as an Engineer
- No automated tests, and not deployed
- Incident and service status can get out of sync if a save fails (no transactions)
- The health checker calls any URL an Admin enters
- The login token is kept in localStorage
- Resolved incidents cannot be reopened