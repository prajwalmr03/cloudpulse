import mongoose from 'mongoose';
import Incident, { STATUSES } from '../models/Incident.js';
import Service from '../models/Service.js';
import { canMove } from '../services/statusRules.js';

const isText = (value) => typeof value === 'string' && value.trim() !== '';

export const listIncidents = async (req, res) => {
  const incidents = await Incident.find().populate('service', 'name').sort({ createdAt: -1 });
  res.json(incidents);
};

export const getIncident = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid incident id' });
  }

  const incident = await Incident.findById(req.params.id)
    .populate('service', 'name')
    .populate('timeline.by', 'name');

  if (!incident) return res.status(404).json({ message: 'Incident not found' });
  res.json(incident);
};

export const createIncident = async (req, res) => {
  const { serviceId, title, severity, note } = req.body ?? {};

  if (!mongoose.isValidObjectId(serviceId) || !isText(title) || !isText(note)) {
    return res.status(400).json({ message: 'Service, title and note are required' });
  }

  const service = await Service.findById(serviceId);
  if (!service) return res.status(404).json({ message: 'Service not found' });
  if (await Incident.exists({ service: serviceId, isOpen: true })) {
    return res.status(409).json({ message: 'This service already has an open incident' });
  }
  // The database index rejects a second open incident for the same service
  const incident = await Incident.create({
    service: serviceId,
    title,
    severity,
    timeline: [{ status: 'Investigating', note, by: req.user.id }],
  });

  service.status = ['High', 'Critical'].includes(severity) ? 'Down' : 'Degraded';
  await service.save();

  res.status(201).json(incident);
};

export const updateStatus = async (req, res) => {
  const { id } = req.params;
  const { status, note } = req.body ?? {};

  if (!mongoose.isValidObjectId(id) || !isText(note)) {
    return res.status(400).json({ message: 'A valid incident id and a note are required' });
  }

    if (!STATUSES.includes(status)) {
    return res.status(400).json({ message: `Status must be one of: ${STATUSES.join(', ')}` });
  }
  const current = await Incident.findById(id);
  if (!current) return res.status(404).json({ message: 'Incident not found' });

  if (!canMove(current.status, status)) {
    return res.status(409).json({ message: `Cannot move from ${current.status} to ${status}` });
  }

  const changes = { status };
  if (status === 'Resolved') {
    changes.isOpen = false;
    changes.resolvedAt = new Date();
  }

  // Matching the old status stops two people applying the same step twice
  const incident = await Incident.findOneAndUpdate(
    { _id: id, status: current.status },
    { $set: changes, $push: { timeline: { status, note, by: req.user.id } } },
    { returnDocument: 'after', runValidators: true }
  );

  if (!incident) {
    return res.status(409).json({ message: 'Incident was already updated. Please refresh' });
  }

  if (status === 'Resolved') {
    await Service.findByIdAndUpdate(incident.service, { status: 'Healthy', failureCount: 0 });
  }

  res.json(incident);
};