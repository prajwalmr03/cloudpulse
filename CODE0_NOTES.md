## Activity 1: Error-handling review of the Express server

**What I asked Code0:** Review server.js for error-handling problems without changing the code.

**How it helped:** It pointed out that port errors were not handled and that the health route did not check the database.

**What I verified:** I started a second server on port 5000. It wrongly reported that it was running.

**Outcome:** I fixed both issues (code written with help from another AI assistant). The second server now fails with EADDRINUSE, and /api/health reports the database as connected.

**Not done yet:** Graceful shutdown and MONGO_URI validation. The disconnected database case is untested.