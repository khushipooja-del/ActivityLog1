import mongoose from 'mongoose';

const meetingSchema = new mongoose.Schema({
  agendaItem: { type: String, required: true },
  date: { type: String, required: true },
  attendees: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['Not Started', 'In Progress', 'Completed', 'Blocked', 'On Hold'], 
    default: 'Not Started' 
  },
  outcome: { type: String, default: '' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Meeting', meetingSchema);
