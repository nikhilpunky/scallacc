const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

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

const SPANEL_API_URL = process.env.SPANEL_API_URL;
const SPANEL_API_TOKEN = process.env.SPANEL_API_TOKEN;

const usernames = [
  'kalab', 'dudugumoksuser', 'meher', 'jdata', 'nimma', 'rajya', 'harim', 
  'itsma', 'onene', 'sures', 'drcha', 'bhavy', 'surya', 'vemul', 'geeth', 
  'navit', 'chait', 'divya', 'pidam', 'navee'
];

async function run() {
  const dbPath = path.join(__dirname, '..', 'data', 'db.sqlite');
  const db = new Database(dbPath);

  console.log('--- Database Check ---');
  const placeholders = usernames.map(() => '?').join(',');
  const dbRecords = db.prepare(`
    SELECT id, username, clientName, mangoName, spanelStatus, createdAt, "to"
    FROM provisioning_logs 
    WHERE username IN (${placeholders})
  `).all(...usernames);

  console.log(`Found ${dbRecords.length} of ${usernames.length} users in SQLite.`);
  dbRecords.forEach(r => {
    console.log(`- ${r.username}: Name="${r.clientName}", mangoName="${r.mangoName}", spanelStatus="${r.spanelStatus}", to="${r.to}"`);
  });

  const missing = usernames.filter(u => !dbRecords.some(r => r.username === u));
  if (missing.length > 0) {
    console.log('Missing in SQLite:', missing);
  }

  console.log('\n--- SPanel Check ---');
  try {
    const response = await fetch(SPANEL_API_URL, {
      method: 'POST',
      body: new URLSearchParams({
        token: SPANEL_API_TOKEN,
        action: 'accounts/listaccounts'
      }),
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
    const data = await response.json();
    if (data.data) {
      const spanelMap = {};
      data.data.forEach(acc => {
        spanelMap[acc.user] = acc;
      });

      usernames.forEach(u => {
        const acc = spanelMap[u];
        if (acc) {
          console.log(`- ${u}: SPanelPackage="${acc.package}", Domain="${acc.domain}", Owner="${acc.owner}"`);
        } else {
          console.log(`- ${u}: NOT FOUND on SPanel`);
        }
      });
    } else {
      console.log('No data returned from SPanel API', data);
    }
  } catch (err) {
    console.error('Error calling SPanel API:', err.message);
  }

  db.close();
}

run().catch(console.error);
