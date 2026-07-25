const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'data', 'db.sqlite');
const db = new Database(dbPath);

async function run() {
  const query = `
    SELECT * FROM (
      SELECT *, ROW_NUMBER() OVER (
        PARTITION BY CASE WHEN username IS NOT NULL AND username != '' THEN username ELSE (CASE WHEN domain IS NOT NULL AND domain != '' AND domain != '.' THEN domain ELSE "to" END) END 
        ORDER BY createdAt DESC
      ) as rn
      FROM provisioning_logs
    )
  `;
  const allRowsWithRn = db.prepare(query).all();

  // Find partition keys where the latest (rn = 1) is failed, but there is a success row (rn > 1) in that same partition!
  const partitions = {};
  allRowsWithRn.forEach(row => {
    const key = row.username && row.username !== '' ? row.username : (row.domain && row.domain !== '' && row.domain !== '.' ? row.domain : row.to);
    if (!partitions[key]) {
      partitions[key] = [];
    }
    partitions[key].push(row);
  });

  console.log('Checking partitions where latest is NOT success but a success exists previously:');
  let count = 0;
  for (const [key, rows] of Object.entries(partitions)) {
    const latest = rows.find(r => r.rn === 1);
    const hasSuccess = rows.some(r => r.spanelStatus === 'success');
    if (latest.spanelStatus !== 'success' && hasSuccess) {
      console.log(`\nPartition: "${key}"`);
      rows.forEach(r => {
        console.log(`  - RN: ${r.rn}, Status: ${r.spanelStatus}, Plan: ${r.mangoName}, Date: ${r.createdAt}, Error: ${r.spanelError}`);
      });
      count++;
    }
  }
  console.log(`\nTotal overwritten/hidden successes: ${count}`);

  db.close();
}

run().catch(console.error);
