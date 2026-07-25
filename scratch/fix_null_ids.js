const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'data', 'db.sqlite');
const db = new Database(dbPath);

async function run() {
  console.log('Fetching all rows with null or empty ID or null createdAt...');
  // Since we cannot easily query SELECT * WHERE id IS NULL if it's primary key (sometimes it acts weird), 
  // we select all rows, find the ones with null/empty id or null createdAt, and update them.
  const rows = db.prepare("SELECT rowid, * FROM provisioning_logs").all();
  
  let fixCount = 0;
  
  const updateStmt = db.prepare(`
    UPDATE provisioning_logs 
    SET id = ?, _id = ?, createdAt = ? 
    WHERE rowid = ?
  `);

  const dbTransaction = db.transaction((rowsToFix) => {
    for (const row of rowsToFix) {
      const newId = Array.from({ length: 24 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
      const defaultDate = row.createdAt || '2026-07-17T08:00:00.000Z'; // default to July 17th
      
      updateStmt.run(newId, newId, defaultDate, row.rowid);
      fixCount++;
    }
  });

  const toFix = rows.filter(r => !r.id || r.id === 'null' || !r.createdAt);
  console.log(`Found ${toFix.length} rows to fix.`);

  if (toFix.length > 0) {
    dbTransaction(toFix);
    console.log(`Successfully fixed ${fixCount} records in the database.`);
  } else {
    console.log('No records found with null/empty ID or null createdAt.');
  }

  db.close();
}

run().catch(console.error);
