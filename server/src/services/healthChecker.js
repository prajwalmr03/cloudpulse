import Service from '../models/Service.js';
import Incident from '../models/Incident.js';

const INTERVAL_MS = 30000;
const TIMEOUT_MS = 5000;
const MAX_FAILURES = 3;

const isUp = async (url) => {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    return response.ok;
  } catch {
    return false;
  }
};

const checkService = async (service) => {
  const up = await isUp(service.url);
  const hasOpen = await Incident.exists({ service: service._id, isOpen: true });

  if (up) {
    const changes = { failureCount: 0, lastCheckedAt: new Date() };
    if (!hasOpen) changes.status = 'Healthy';
    await Service.updateOne({ _id: service._id }, changes);
    return;
  }

  const updated = await Service.findByIdAndUpdate(
    service._id,
    { $inc: { failureCount: 1 }, $set: { lastCheckedAt: new Date() } },
    { returnDocument: 'after' }
  );
  if (!updated || updated.failureCount < MAX_FAILURES || hasOpen) return;

  await Incident.create({
    service: service._id,
    title: `${service.name} is not responding`,
    severity: 'High',
    source: 'Automatic',
    timeline: [{ status: 'Investigating', note: 'Health check failed 3 times in a row' }],
  });
  await Service.updateOne({ _id: service._id }, { status: 'Down' });
  console.log(`Incident opened for ${service.name}`);
};

const runChecks = async () => {
  try {
    const services = await Service.find();
    const results = await Promise.allSettled(services.map(checkService));
    results
      .filter((result) => result.status === 'rejected')
      .forEach((result) => console.error('Health check error:', result.reason.message));
  } catch (error) {
    console.error('Health check error:', error.message);
  }

  // Schedule the next run only after this one finishes
  setTimeout(runChecks, INTERVAL_MS);
};

export const startHealthChecker = runChecks;