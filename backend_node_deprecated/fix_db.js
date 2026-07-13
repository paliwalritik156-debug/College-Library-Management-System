const mongoose = require('mongoose');

async function fixDb() {
  await mongoose.connect('mongodb://localhost:27017/libraryDB');
  const db = mongoose.connection.db;
  
  try {
    await db.collection('students').dropIndex('rollNo_1');
    console.log('Dropped rollNo_1 index');
  } catch (e) {
    console.log('Index rollNo_1 might not exist or already dropped:', e.message);
  }

  try {
    // Also drop email_1 if it causes issues, but email is still there.
    // Ensure new indexes
    await mongoose.connection.models.Student.syncIndexes();
    console.log('Synced indexes successfully');
  } catch (e) {
    console.log('Error syncing indexes:', e.message);
  }
  
  process.exit(0);
}

fixDb();
