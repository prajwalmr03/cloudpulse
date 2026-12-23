import { STATUSES } from '../models/Incident.js';

// An incident can move only one step forward:
// Investigating -> Identified -> Monitoring -> Resolved
export const canMove = (from, to) => {
  const current = STATUSES.indexOf(from);
  return current !== -1 && STATUSES.indexOf(to) === current + 1;
};