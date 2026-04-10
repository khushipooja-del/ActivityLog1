import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema({
  title: { type: String, required: true },
  assignee: { type: String, required: true },
  deadline: { type: String, required: true },
  status: { type: String, enum: ['To-Do', 'In Progress', 'Completed'], default: 'To-Do' },
  category: { type: String, required: true },
  color: { type: String, required: true },
  priority: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
  subtask: { type: String, default: '' },
  remarks: { type: String, default: '' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  isDeleted: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('Activity', activitySchema);
