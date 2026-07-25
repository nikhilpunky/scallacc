const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'data', 'db.sqlite');
const db = new Database(dbPath);

console.log('Fetching logs from SQLite...');
try {
  const rows = db.prepare('SELECT id, "to", clientName, username, domain, phone, spanelStatus, mangoName, createdBy FROM provisioning_logs').all();
  console.log(`Total logs in database: ${rows.length}`);
  console.log('Sample logs:', rows.slice(-10));
} catch (e) {
  console.error('Error fetching logs:', e);
} finally {
  db.close();
}
