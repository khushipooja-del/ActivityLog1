import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import Activity from './models/Activity.js';
import User from './models/User.js';
import Monitoring from './models/Monitoring.js';
import Meeting from './models/Meeting.js';
import Category from './models/Category.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  console.log(`${new Date().toLocaleTimeString()} - REQ: ${req.method} ${req.url}`);
  next();
});

const PORT = process.env.PORT || 5005;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/activity_monitor';

// Connect to MongoDB
mongoose.connect(MONGO_URI)
  .then(() => console.log('Connected to MongoDB local database'))
  .catch((err) => console.error('MongoDB connection error:', err));

// API Routes
app.get('/api/activities', async (req, res) => {
  try {
    const activities = await Activity.find({ isDeleted: false })
      .populate('createdBy', 'username email')
      .sort({ createdAt: -1 });
    res.json(activities);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get deleted activities
app.get('/api/activities/deleted/all', async (req, res) => {
  try {
    const deletedActivities = await Activity.find({ isDeleted: true })
      .populate('createdBy', 'username email')
      .sort({ createdAt: -1 });
    res.json(deletedActivities);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/activities', async (req, res) => {
  try {
    const { title, assignee, deadline, status, category, color, priority, userId, subtask, remarks } = req.body;
    const newActivity = new Activity({ title, assignee, deadline, status, category, color, priority, subtask, remarks, createdBy: userId });
    const savedActivity = await newActivity.save();
    const populatedActivity = await Activity.findById(savedActivity._id).populate('createdBy', 'username email');
    res.status(201).json(populatedActivity);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.put('/api/activities/:id', async (req, res) => {
  console.log("PUT request received for ID:", req.params.id);
  try {
    const { title, assignee, deadline, status, category, color, priority, subtask, remarks } = req.body;
    const updated = await Activity.findByIdAndUpdate(
      req.params.id,
      { title, assignee, deadline, status, category, color, priority, subtask, remarks },
      { new: true }
    ).populate('createdBy', 'username email');
    if (!updated) return res.status(404).json({ message: 'Activity not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.delete('/api/activities/:id', async (req, res) => {
  try {
    console.log(`\n🔍 DELETE REQUEST for activity ID: ${req.params.id}`);
    
    // First, get the activity before deleting
    const activityBefore = await Activity.findById(req.params.id);
    console.log(`📋 Activity before delete:`, {
      title: activityBefore?.title,
      isDeleted: activityBefore?.isDeleted
    });

    // Soft delete: mark as deleted
    const deleted = await Activity.findByIdAndUpdate(
      req.params.id,
      { isDeleted: true },
      { new: true }
    ).populate('createdBy', 'username email');
    
    console.log(`✅ SOFT DELETE SUCCESSFUL - Activity marked as deleted`);
    console.log(`📋 Activity after delete:`, {
      title: deleted?.title,
      isDeleted: deleted?.isDeleted,
      id: deleted?._id
    });

    // Verify it's actually in the database
    const verify = await Activity.findById(req.params.id);
    console.log(`🔐 VERIFICATION - Record still in DB:`, {
      exists: !!verify,
      isDeleted: verify?.isDeleted
    });
    
    if (!deleted) return res.status(404).json({ message: 'Activity not found' });
    res.json({ message: 'Activity deleted successfully', activity: deleted });
  } catch (err) {
    console.error('❌ DELETE ERROR:', err.message);
    res.status(500).json({ message: err.message });
  }
});

// Restore deleted activity
app.post('/api/activities/:id/restore', async (req, res) => {
  try {
    const restored = await Activity.findByIdAndUpdate(
      req.params.id,
      { isDeleted: false },
      { new: true }
    ).populate('createdBy', 'username email');
    if (!restored) return res.status(404).json({ message: 'Activity not found' });
    res.json({ message: 'Activity restored successfully', activity: restored });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Permanently delete activity from database
app.delete('/api/activities/:id/permanent', async (req, res) => {
  try {
    console.log(`\n⚠️  PERMANENT DELETE REQUEST for activity ID: ${req.params.id}`);
    
    const activityBefore = await Activity.findById(req.params.id);
    console.log(`📋 Activity being permanently deleted:`, {
      title: activityBefore?.title,
    });

    const deleted = await Activity.findByIdAndDelete(req.params.id);
    
    console.log(`🚨 PERMANENT DELETE SUCCESSFUL - Activity removed from database`);
    
    if (!deleted) return res.status(404).json({ message: 'Activity not found' });
    res.json({ message: 'Activity permanently deleted from database' });
  } catch (err) {
    console.error('❌ PERMANENT DELETE ERROR:', err.message);
    res.status(500).json({ message: err.message });
  }
});

// Meeting Routes
app.get('/api/meetings', async (req, res) => {
  try {
    const meetings = await Meeting.find()
      .populate('createdBy', 'username email')
      .sort({ createdAt: -1 });
    res.json(meetings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/meetings', async (req, res) => {
  console.log("POST /api/meetings payload:", req.body);
  try {
    const { agendaItem, date, attendees, status, outcome, userId } = req.body;
    if (!userId) {
      console.error("DEBUG: userId is missing from meeting payload!");
      return res.status(400).json({ message: "User association is required." });
    }
    const newMeeting = new Meeting({ agendaItem, date, attendees, status, outcome, createdBy: userId });
    const savedMeeting = await newMeeting.save();
    console.log("DEBUG: Meeting saved successfully:", savedMeeting._id);
    const populatedMeeting = await Meeting.findById(savedMeeting._id).populate('createdBy', 'username email');
    res.status(201).json(populatedMeeting);
  } catch (err) {
    console.error("DEBUG: Meeting save error:", err.message);
    res.status(400).json({ message: err.message });
  }
});

app.put('/api/meetings/:id', async (req, res) => {
  try {
    const { agendaItem, date, attendees, status, outcome } = req.body;
    const updated = await Meeting.findByIdAndUpdate(
      req.params.id,
      { agendaItem, date, attendees, status, outcome },
      { new: true }
    ).populate('createdBy', 'username email');
    if (!updated) return res.status(404).json({ message: 'Meeting not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.delete('/api/meetings/:id', async (req, res) => {
  try {
    const deleted = await Meeting.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Meeting not found' });
    res.json({ message: 'Meeting deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Category Routes
app.get('/api/categories', async (req, res) => {
  try {
    const categories = await Category.find();
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/categories', async (req, res) => {
  try {
    const { name, color, userId } = req.body;
    const newCategory = new Category({ name, color, createdBy: userId });
    await newCategory.save();
    res.status(201).json(newCategory);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: "User already exists with this email." });

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = new User({ username, email, passwordHash });
    const savedUser = await newUser.save();
    
    res.status(201).json({ _id: savedUser._id, username: savedUser.username, email: savedUser.email });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid credentials." });

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials." });

    user.lastLogin = new Date();
    await user.save();

    res.status(200).json({ _id: user._id, username: user.username, email: user.email });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/monitoring', async (req, res) => {
  try {
    const monitoringData = await Monitoring.find().populate('userId', 'username');
    res.json(monitoringData);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Start Server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});
