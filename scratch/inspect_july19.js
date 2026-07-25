const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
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
  // SQLite
  const dbPath = path.join(__dirname, '..', 'data', 'db.sqlite');
  const db = new Database(dbPath);
  const sqliteLogs = db.prepare("SELECT id, username, spanelStatus, mangoName, createdAt FROM provisioning_logs WHERE createdAt LIKE '2026-07-19%'").all();
  console.log(`SQLite: Found ${sqliteLogs.length} logs.`);
  db.close();

  // MongoDB
  const uri = process.env.MONGODB_URI;
  if (uri) {
    const client = new MongoClient(uri);
    try {
      await client.connect();
      const mdb = client.db('GroEcom');
      const mongoLogs = await mdb.collection('provisioning_logs').find({
        createdAt: { $regex: '^2026-07-19' }
      }).toArray();
      console.log(`MongoDB: Found ${mongoLogs.length} logs.`);
      
      // Compare sets of IDs/usernames
      const sqliteUsers = new Set(sqliteLogs.map(l => l.username));
      const mongoUsers = new Set(mongoLogs.map(l => l.username));
      
      const inSqliteOnly = [...sqliteUsers].filter(u => !mongoUsers.has(u));
      const inMongoOnly = [...mongoUsers].filter(u => !sqliteUsers.has(u));
      
      console.log(`Usernames in SQLite but not MongoDB: ${inSqliteOnly.length}`, inSqliteOnly);
      console.log(`Usernames in MongoDB but not SQLite: ${inMongoOnly.length}`, inMongoOnly);
    } catch (err) {
      console.error('MongoDB error:', err.message);
    } finally {
      await client.close();
    }
  }
}

run().catch(console.error);
