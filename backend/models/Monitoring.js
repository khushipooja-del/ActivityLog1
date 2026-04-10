import mongoose from 'mongoose';

const monitoringSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['Online', 'Away', 'Offline'], default: 'Offline' },
  lastActiveAt: { type: Date, default: Date.now },
  deviceInfo: { type: String },
});

export default mongoose.model('Monitoring', monitoringSchema);
