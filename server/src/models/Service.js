import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Service name is required'],
      unique: true,
      trim: true,
      maxlength: 60,
    },
    url: {
      type: String,
      required: [true, 'Health check URL is required'],
      trim: true,
      match: [/^https?:\/\/.+/, 'URL must start with http:// or https://'],
    },
    status: {
      type: String,
      enum: ['Healthy', 'Degraded', 'Down'],
      default: 'Healthy',
    },
    // Used by the health checker to open an incident after 3 failures
    failureCount: { type: Number, default: 0 },
    lastCheckedAt: Date,
  },
  { timestamps: true }
);

export default mongoose.model('Service', serviceSchema);