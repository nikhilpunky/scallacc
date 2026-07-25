const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'data', 'db.sqlite');
const db = new Database(dbPath);

async function run() {
  // 1. Total absolute successful accounts
  const totalSuccess = db.prepare("SELECT COUNT(*) as count FROM provisioning_logs WHERE spanelStatus = 'success'").get().count;
  console.log(`Total Success logs in DB: ${totalSuccess}`);

  // 2. Run the getLatestLogs query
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
  console.log(`Latest logs total: ${latestLogs.length}`);
  console.log(`Latest logs Success count: ${latestSuccess.length}`);

  // 3. Find if there are any successful logs that were grouped together and thus excluded/collapsed
  // Let's group all successful logs by their partition key
  const successRows = db.prepare("SELECT id, username, domain, \"to\", mangoName, createdAt FROM provisioning_logs WHERE spanelStatus = 'success'").all();
  
  const partitions = {};
  successRows.forEach(row => {
    const key = row.username && row.username !== '' ? row.username : (row.domain && row.domain !== '' && row.domain !== '.' ? row.domain : row.to);
    if (!partitions[key]) {
      partitions[key] = [];
    }
    partitions[key].push(row);
  });

  console.log('\nChecking partition groups with multiple successful records (possible duplicates or multiple purchases by same client):');
  let duplicateCount = 0;
  for (const [key, rows] of Object.entries(partitions)) {
    if (rows.length > 1) {
      console.log(`\nPartition key: "${key}" (Contains ${rows.length} success rows):`);
      rows.forEach(r => {
        console.log(`  - ID: ${r.id}, User: ${r.username}, Domain: ${r.domain}, Email: ${r.to}, Plan: ${r.mangoName}, Date: ${r.createdAt}`);
      });
      duplicateCount += (rows.length - 1);
    }
  }
  console.log(`\nTotal success records collapsed/hidden due to sharing partition keys: ${duplicateCount}`);

  db.close();
}

run().catch(console.error);
