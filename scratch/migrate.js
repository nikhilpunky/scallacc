const fs = require('fs');
const path = require('path');
const { MongoClient } = require('mongodb');

// Helper to manually parse .env.local since we might not have dotenv
function loadEnv() {
  const envPath = path.join(__dirname, '..', '.env.local');
  if (!fs.existsSync(envPath)) {
    console.log('No .env.local file found');
    return {};
  }
  const content = fs.readFileSync(envPath, 'utf8');
  const env = {};
  content.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const parts = trimmed.split('=');
    if (parts.length >= 2) {
      const key = parts[0].trim();
      const val = parts.slice(1).join('=').trim();
      env[key] = val;
    }
  });
  return env;
}

async function runMigration() {
  const env = loadEnv();
  const uri = env.MONGODB_URI;
  if (!uri) {
    console.error('Error: MONGODB_URI not found in .env.local');
    process.exit(1);
  }

  console.log('Connecting to MongoDB...');
  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log('Connected successfully to MongoDB.');
    const db = client.db('GroEcom');
    
    console.log('Fetching provisioning_logs...');
    const records = await db.collection('provisioning_logs')
      .find({})
      .sort({ createdAt: 1 }) // sort oldest first so appending order is consistent
      .toArray();
      
    console.log(`Fetched ${records.length} records.`);

    // Map _id to string for JSON serialization
    const serializedRecords = records.map(r => {
      const newRecord = { ...r };
      if (newRecord._id) {
        newRecord._id = newRecord._id.toString();
      }
      if (!newRecord.id && newRecord._id) {
        newRecord.id = newRecord._id;
      }
      return newRecord;
    });

    const dataDir = path.join(__dirname, '..', 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    const dbPath = path.join(dataDir, 'db.json');
    fs.writeFileSync(dbPath, JSON.stringify(serializedRecords, null, 2), 'utf8');
    console.log(`Successfully migrated ${serializedRecords.length} records to ${dbPath}`);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  } finally {
    await client.close();
  }
}

runMigration();
