const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'data', 'db.sqlite');
const db = new Database(dbPath);

async function run() {
  const allSuccess = db.prepare("SELECT * FROM provisioning_logs WHERE spanelStatus = 'success'").all();
  
  const query = `
    SELECT * FROM provisioning_logs WHERE id IN (
      SELECT id FROM (
        SELECT id, ROW_NUMBER() OVER (
          PARTITION BY CASE WHEN username IS NOT NULL AND username != '' THEN username ELSE (CASE WHEN domain IS NOT NULL AND domain != '' AND domain != '.' THEN domain ELSE "to" END) END 
          ORDER BY createdAt DESC
        ) as rn
        FROM provisioning_logs
      ) WHERE rn = 1
    )
  `;
  const latestLogs = db.prepare(query).all();
  const latestSuccess = latestLogs.filter(l => l.spanelStatus === 'success');

  const latestSuccessIds = new Set(latestSuccess.map(l => l.id));

  console.log(`Comparing Success IDs: Total in DB: ${allSuccess.length}, Total in Latest: ${latestSuccessIds.size}`);
  
  const missing = allSuccess.filter(l => !latestSuccessIds.has(l.id));
  console.log(`\nFound ${missing.length} missing success logs:`);
  
  missing.forEach((m, i) => {
    console.log(`\n[${i + 1}] ID: ${m.id}`);
    console.log(`  Client: ${m.clientName} (${m.to})`);
    console.log(`  User: ${m.username}, Domain: ${m.domain}, Plan: ${m.mangoName}`);
    console.log(`  Date: ${m.createdAt}`);
    
    // Find all rows in DB for this partition key to see why it was excluded
    const key = m.username && m.username !== '' ? m.username : (m.domain && m.domain !== '' && m.domain !== '.' ? m.domain : m.to);
    const related = db.prepare(`
      SELECT id, username, domain, "to", spanelStatus, createdAt FROM provisioning_logs 
      WHERE username = ? OR domain = ? OR "to" = ?
    `).all(key, key, key);
    
    console.log(`  Related rows in DB (${related.length} rows):`);
    related.forEach(r => {
      console.log(`    - ID: ${r.id}, User: "${r.username}", Domain: "${r.domain}", Email: "${r.to}", Status: "${r.spanelStatus}", Date: ${r.createdAt}`);
    });
  });

  db.close();
}

run().catch(console.error);
