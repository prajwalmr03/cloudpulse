import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    // We store a scrambled (hashed) password, never the real one
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['Admin', 'Engineer'], default: 'Engineer' },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);