const fs = require('fs');
const path = require('path');
const { MongoClient } = require('mongodb');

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
    
    const record = await collection.findOne({ username: 'harim' });
    console.log('MongoDB record for harim:', JSON.stringify(record, null, 2));

    const recordsByEmail = await collection.find({ to: 'hari.monaa@gmail.com' }).toArray();
    console.log('MongoDB records by email:', JSON.stringify(recordsByEmail, null, 2));

  } catch (err) {
    console.error('MongoDB error:', err);
  } finally {
    await client.close();
  }
}

run().catch(console.error);
