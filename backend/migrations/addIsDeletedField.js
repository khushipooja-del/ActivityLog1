import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Activity from '../models/Activity.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/activity_monitor';

async function addIsDeletedField() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    // Update all activities to add isDeleted field if it doesn't exist
    const result = await Activity.updateMany(
      { isDeleted: { $exists: false } },  // Find documents without isDeleted field
      { $set: { isDeleted: false } }       // Set isDeleted to false
    );

    console.log(`\n✅ Migration completed successfully!`);
    console.log(`Total documents updated: ${result.modifiedCount}`);
    console.log(`Total documents matched: ${result.matchedCount}`);

    // Verify by showing a few records
    const activities = await Activity.find().limit(3);
    console.log('\n🔍 Sample of updated activities:');
    activities.forEach((act, idx) => {
      console.log(`\n${idx + 1}. Title: ${act.title}`);
      console.log(`   isDeleted: ${act.isDeleted}`);
      console.log(`   ID: ${act._id}`);
    });

    console.log('\n✨ All existing activities now have isDeleted field set to false!');

    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('❌ Migration failed:', err.message);
    process.exit(1);
  }
}

addIsDeletedField();
