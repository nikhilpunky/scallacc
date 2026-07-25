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
  
  console.log(`Total successful SPanel accounts: ${rows.length}`);
  
  const statusCounts = {};
  for (const row of rows) {
    statusCounts[row.emailStatus] = (statusCounts[row.emailStatus] || 0) + 1;
  }
  console.log('Email status breakdown:', statusCounts);
  
  const notSent = rows.filter(r => r.emailStatus !== 'sent');
  console.log(`\nAccounts with emailStatus !== 'sent' (${notSent.length}):`);
  console.log(notSent.map(r => ({ id: r.id, name: r.clientName, email: r.to, emailStatus: r.emailStatus })));
  
} catch (e) {
  console.error('Error:', e);
} finally {
  db.close();
}
