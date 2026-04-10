import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Activity from './models/Activity.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/activity_monitor';

async function fixInconsistentSchema() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    // Check all documents
    const allDocs = await Activity.find().lean();
    console.log(`📊 Total Documents in Collection: ${allDocs.length}\n`);

    // Find documents without isDeleted field
    const docsWithoutField = allDocs.filter(doc => !('isDeleted' in doc));
    
    console.log(`\n🔍 DIAGNOSIS:`);
    console.log(`   Total Documents: ${allDocs.length}`);
    console.log(`   Documents WITH isDeleted field: ${allDocs.length - docsWithoutField.length}`);
    console.log(`   Documents WITHOUT isDeleted field: ${docsWithoutField.length}`);

    if (docsWithoutField.length > 0) {
      console.log(`\n⚠️  Found ${docsWithoutField.length} documents missing isDeleted field!`);
      console.log(`   Adding isDeleted: false to these documents...\n`);

      // Add isDeleted field to documents that don't have it
      const result = await Activity.updateMany(
        { isDeleted: { $exists: false } },
        { $set: { isDeleted: false } }
      );

      console.log(`✅ FIXED! Updated ${result.modifiedCount} documents\n`);
    } else {
      console.log(`\n✅ All documents already have isDeleted field!\n`);
    }

    // Verify all documents now have the field
    const verifyDocs = await Activity.find().select('title isDeleted').lean();
    console.log('📋 ALL DOCUMENTS AFTER FIX:\n');
    verifyDocs.forEach((doc, idx) => {
      console.log(`${idx + 1}. Title: "${doc.title}"`);
      console.log(`   isDeleted: ${doc.isDeleted}`);
    });

    console.log('\n' + '='.repeat(70));
    console.log('✨ Schema consistency check complete!');
    console.log('='.repeat(70) + '\n');

    await mongoose.connection.close();
  } catch (err) {
    console.error('❌ Error:', err.message);
  }
}

fixInconsistentSchema();
