const fs = require('fs');
const path = require('path');
const { MongoClient } = require('mongodb');

// Load environment variables manually
const envPath = path.join(__dirname, '..', '.env.local');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  envContent.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx > 0) {
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed.slice(eqIdx + 1).trim();
      process.env[key] = val;
    }
  });
}

async function run() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('MONGODB_URI not found');
    return;
  }
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db('GroEcom');
    const collection = db.collection('provisioning_logs');
    
    const count = await collection.countDocuments();
    console.log(`Total documents in MongoDB provisioning_logs: ${count}`);
    
    const latest = await collection.find().sort({ _id: -1 }).limit(5).toArray();
    console.log('Latest 5 records in MongoDB:', JSON.stringify(latest, null, 2));
    
    // Check one record's createdAt type
    if (latest.length > 0) {
      console.log('createdAt field type:', typeof latest[0].createdAt);
    }
  } catch (err) {
    console.error('MongoDB error:', err);
  } finally {
    await client.close();
  }
}

run().catch(console.error);
