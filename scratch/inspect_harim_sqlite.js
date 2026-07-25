const Database = require('better-sqlite3');
const path = require('path');

async function run() {
  const dbPath = path.join(__dirname, '..', 'data', 'db.sqlite');
  const db = new Database(dbPath);

  try {
    const recordByUsername = db.prepare('SELECT * FROM provisioning_logs WHERE username = ?').all('harim');
    console.log('SQLite record for harim:', JSON.stringify(recordByUsername, null, 2));

    const recordsByEmail = db.prepare('SELECT * FROM provisioning_logs WHERE "to" = ?').all('hari.monaa@gmail.com');
    console.log('SQLite records by email:', JSON.stringify(recordsByEmail, null, 2));

    const recordsByDomain = db.prepare('SELECT * FROM provisioning_logs WHERE domain = ?').all('deploidx.com');
    console.log('SQLite records by domain (deploidx.com) count:', recordsByDomain.length);
  } catch (err) {
    console.error('SQLite error:', err);
  } finally {
    db.close();
  }
}

run().catch(console.error);
