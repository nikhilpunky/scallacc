const { MongoClient } = require('mongodb');
require('dotenv').config({ path: '.env.local' });

async function checkDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('MONGODB_URI not found');
    return;
  }
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db('GroEcom');
    const count = await db.collection('provisioning_logs').countDocuments();
    console.log(`Total records in provisioning_logs: ${count}`);
    const latest = await db.collection('provisioning_logs').find().sort({ createdAt: -1 }).limit(1).toArray();
    console.log('Latest record:', JSON.stringify(latest, null, 2));
  } catch (e) {
    console.error('DB Error:', e);
  } finally {
    await client.close();
  }
}

checkDb();
