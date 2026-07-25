const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'data', 'db.sqlite');
const db = new Database(dbPath);

try {
  const rows = db.prepare(`
    SELECT id, "to", clientName, username, domain, spanelStatus, emailStatus 
    FROM provisioning_logs 
  `).all();
  
  console.log(`Total records: ${rows.length}`);
  
  const statusCounts = {};
  for (const row of rows) {
    const key = `${row.spanelStatus || 'null'}/${row.emailStatus || 'null'}`;
    statusCounts[key] = (statusCounts[key] || 0) + 1;
  }
  console.log('SPanel/Email status breakdown:', statusCounts);

  // Print all rows with spanelStatus === 'success' and emailStatus !== 'sent'
  const targetRows = rows.filter(r => r.spanelStatus === 'success' && r.emailStatus !== 'sent');
  console.log(`\nSuccessful SPanel accounts with emailStatus !== 'sent' (${targetRows.length}):`);
  for (const r of targetRows) {
    console.log(`- ID: ${r.id}, Name: ${r.clientName}, Email: ${r.to}, Username: ${r.username}, Domain: ${r.domain}, EmailStatus: ${r.emailStatus}`);
  }
  
} catch (e) {
  console.error('Error:', e);
} finally {
  db.close();
}
