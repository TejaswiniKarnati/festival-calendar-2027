import mongoose from 'mongoose';
import { LIMITS } from '../../shared/options.js';

const loginCodeSchema = new mongoose.Schema({
  owner: { type: String, required: true, unique: true },
  codeHash: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  sentAt: { type: Date, required: true },
  // MongoDB removes the record by itself once this time passes.
  expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
});

const userSchema = new mongoose.Schema(
  {
    owner: { type: String, required: true, unique: true },
    email: { type: String, required: true },
    name: { type: String, default: '', maxlength: LIMITS.name },
    lastLoginAt: Date,
  },
  { timestamps: true },
);

const pageSchema = new mongoose.Schema({
  owner: { type: String, required: true },
  month: { type: Number, required: true, min: 1, max: 12 },
  photo: Buffer, // what the person uploaded
  art: Buffer, // what the AI painted from it
  artType: String,
  state: { type: String, enum: ['idle', 'working'], default: 'idle' },
  startedAt: Date,
  tries: { type: Number, default: 0 },
  version: { type: Number, default: 0 },
});
pageSchema.index({ owner: 1, month: 1 }, { unique: true });

// AI pictures made per day, for the daily limit.
const dayCountSchema = new mongoose.Schema({ _id: String, pictures: { type: Number, default: 0 } });

export const User = mongoose.model('User', userSchema);
export const LoginCode = mongoose.model('LoginCode', loginCodeSchema);
export const Page = mongoose.model('Page', pageSchema);
export const DayCount = mongoose.model('DayCount', dayCountSchema);
