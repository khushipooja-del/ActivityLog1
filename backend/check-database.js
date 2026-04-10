import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Activity from './models/Activity.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/activity_monitor';

async function checkDatabase() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB\n');

    // Get all activities (both active and deleted)
    const allActivities = await Activity.find().lean();
    
    console.log('📊 COMPLETE DATABASE ACTIVITY COUNT:', allActivities.length);
    console.log('\n' + '='.repeat(80));

    const activeCount = allActivities.filter(a => a.isDeleted === false || a.isDeleted === undefined).length;
    const deletedCount = allActivities.filter(a => a.isDeleted === true).length;

    console.log(`\n✅ ACTIVE ACTIVITIES (isDeleted: false): ${activeCount}`);
    console.log(`🗑️  DELETED ACTIVITIES (isDeleted: true): ${deletedCount}`);

    console.log('\n' + '='.repeat(80));
    console.log('\n📝 ALL ACTIVITIES IN DATABASE:\n');

    allActivities.forEach((act, idx) => {
      const status = act.isDeleted === true ? '🗑️  DELETED' : '✅ ACTIVE';
      console.log(`${idx + 1}. [${status}] ${act.title}`);
      console.log(`   ID: ${act._id}`);
      console.log(`   isDeleted: ${act.isDeleted}`);
      console.log(`   Status: ${act.status}`);
      console.log('');
    });

    console.log('='.repeat(80));
    console.log('\n✨ DATABASE CHECK COMPLETE\n');

    // Show what the API would return
    console.log('📡 WHAT THE API RETURNS:\n');
    const apiActivities = await Activity.find({ isDeleted: false }).lean();
    console.log(`Active Activities returned by GET /api/activities: ${apiActivities.length}`);

    await mongoose.connection.close();
  } catch (err) {
    console.error('❌ Error:', err.message);
  }
}

checkDatabase();
