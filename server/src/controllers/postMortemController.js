import mongoose from 'mongoose';
import Incident from '../models/Incident.js';
import PostMortem from '../models/PostMortem.js';

const isText = (value) => typeof value === 'string' && value.trim() !== '';

export const getPostMortem = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: 'Invalid incident id' });
  }

  const report = await PostMortem.findOne({ incident: id }).populate('author', 'name');
  if (!report) return res.status(404).json({ message: 'Post-mortem not found' });

  res.json(report);
};

export const createPostMortem = async (req, res) => {
  const { id } = req.params;
  const { rootCause, impact, actionItems } = req.body ?? {};

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: 'Invalid incident id' });
  }
  if (
    !isText(rootCause) ||
    !isText(impact) ||
    !Array.isArray(actionItems) ||
    actionItems.length === 0 ||
    !actionItems.every(isText)
  ) {
    return res
      .status(400)
      .json({ message: 'Root cause, impact and at least one action item are required' });
  }

  const incident = await Incident.findById(id);
  if (!incident) return res.status(404).json({ message: 'Incident not found' });

  // The main rule: no report until the incident is fixed
  if (incident.status !== 'Resolved') {
    return res.status(409).json({ message: 'Resolve the incident before writing a post-mortem' });
  }

  if (await PostMortem.exists({ incident: id })) {
    return res.status(409).json({ message: 'This incident already has a post-mortem' });
  }

  const report = await PostMortem.create({
    incident: id,
    rootCause,
    impact,
    actionItems,
    author: req.user.id,
  });

  res.status(201).json(report);
};