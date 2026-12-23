## Activity 1: Error-handling review of the Express server

**What I asked Code0:** Review server.js for error-handling problems without changing the code.

**How it helped:** It pointed out that port errors were not handled and that the health route did not check the database.

**What I verified:** I started a second server on port 5000. It wrongly reported that it was running.

**Outcome:** I fixed both issues (code written with help from another AI assistant). The second server now fails with EADDRINUSE, and /api/health reports the database as connected.

**Not done yet:** Graceful shutdown and MONGO_URI validation. The disconnected database case is untested.

## Activity 2: Review of incident creation and status rules

**What I asked Code0:** Find bugs and edge cases in incidentController.js and statusRules.js without changing the code.

**What I verified:** Sending the status "Bogus" returned 409 instead of 400.

**Outcome:** I added a check for unknown statuses (code written with help from another AI assistant). The same request now returns 400 with the list of allowed statuses.

**Also fixed:** A duplicate incident returned "This record already exists". It now returns "This service already has an open incident".

**Still open:** The incident and service status can get out of sync if the second save fails, because I don't use transactions.