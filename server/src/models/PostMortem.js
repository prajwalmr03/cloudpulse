import mongoose from 'mongoose';

const postMortemSchema = new mongoose.Schema(
  {
    // unique means one report per incident
    incident: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Incident',
      required: true,
      unique: true,
    },
    rootCause: {
      type: String,
      required: [true, 'Root cause is required'],
      trim: true,
      maxlength: 2000,
    },
    impact: {
      type: String,
      required: [true, 'Impact is required'],
      trim: true,
      maxlength: 2000,
    },
    actionItems: {
      type: [{ type: String, trim: true, required: true }],
      validate: [(items) => items.length > 0, 'Add at least one action item'],
    },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export default mongoose.model('PostMortem', postMortemSchema);