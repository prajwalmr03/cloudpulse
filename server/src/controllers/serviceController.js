import mongoose from 'mongoose';
import Service from '../models/Service.js';
import Incident from '../models/Incident.js';

export const listServices = async (req, res) => {
  const services = await Service.find().sort({ name: 1 });

  // Average time from opening to resolving, grouped by service
  const stats = await Incident.aggregate([
    { $match: { status: 'Resolved' } },
    { $group: { _id: '$service', avgMs: { $avg: { $subtract: ['$resolvedAt', '$createdAt'] } } } },
  ]);
  const averages = new Map(stats.map((s) => [String(s._id), Math.round(s.avgMs / 60000)]));

  res.json(
    services.map((service) => ({
      ...service.toObject(),
      avgResolveMinutes: averages.get(String(service._id)) ?? null,
    }))
  );
};
export const createService = async (req, res) => {
  // Take only these two fields, so nobody can set the status by hand
  const { name, url } = req.body ?? {};

  if (typeof name !== 'string' || typeof url !== 'string') {
    return res.status(400).json({ message: 'Name and URL are required' });
  }

  const service = await Service.create({ name, url });
  res.status(201).json(service);
};

export const deleteService = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: 'Invalid service id' });
  }

  // Keep the incident history safe
  if (await Incident.exists({ service: id })) {
    return res.status(409).json({ message: 'This service has incidents and cannot be deleted' });
  }

  const service = await Service.findByIdAndDelete(id);
  if (!service) {
    return res.status(404).json({ message: 'Service not found' });
  }

  res.status(204).end();
};