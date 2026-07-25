const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'data', 'db.sqlite');
const db = new Database(dbPath);

try {
  const rows = db.prepare(`
    SELECT id, "to", clientName, username, domain, spanelStatus, emailStatus 
    FROM provisioning_logs 
    WHERE spanelStatus = 'success'
  `).all();
  console.log(`Total successful SPanel accounts in database: ${rows.length}`);
  
  const statusCounts = {};
  for (const row of rows) {
    statusCounts[row.emailStatus] = (statusCounts[row.emailStatus] || 0) + 1;
  }
  console.log('Email statuses for these successful accounts:', statusCounts);
} catch (e) {
  console.error(e);
} finally {
  db.close();
}
