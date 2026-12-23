import mongoose from 'mongoose';

export const STATUSES = ['Investigating', 'Identified', 'Monitoring', 'Resolved'];

// One entry for each thing that happens during an incident
const timelineSchema = new mongoose.Schema(
  {
    status: { type: String, enum: STATUSES, required: true },
    note: { type: String, required: true, trim: true, maxlength: 500 },
    by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

const incidentSchema = new mongoose.Schema(
  {
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    severity: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], required: true },
    status: { type: String, enum: STATUSES, default: 'Investigating' },
    source: { type: String, enum: ['Manual', 'Automatic'], default: 'Manual' },
    isOpen: { type: Boolean, default: true },
    resolvedAt: Date,
    timeline: [timelineSchema],
  },
  { timestamps: true }
);

// A service can have only one open incident at a time
incidentSchema.index(
  { service: 1 },
  { unique: true, partialFilterExpression: { isOpen: true } }
);

export default mongoose.model('Incident', incidentSchema);