const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const envPath = path.join(__dirname, '..', '.env.local');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  envContent.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx > 0) {
      process.env[trimmed.slice(0, eqIdx).trim()] = trimmed.slice(eqIdx + 1).trim();
    }
  });
}

const dbPath = path.join(__dirname, '..', 'data', 'db.sqlite');
const db = new Database(dbPath);

async function audit() {
  console.log('=== AUDITING DATABASE LOGS FOR SPANEL DISCREPANCIES ===');
  
  const successRows = db.prepare("SELECT id, username, \"to\", clientName, spanelStatus, createdAt FROM provisioning_logs WHERE spanelStatus = 'success'").all();
  console.log(`Total database records marked as spanelStatus = 'success': ${successRows.length}`);

  let liveAccounts = [];
  try {
    const postData = new URLSearchParams({
      token: process.env.SPANEL_API_TOKEN,
      action: 'accounts/listaccounts'
    });

    const res = await fetch(process.env.SPANEL_API_URL, {
      method: 'POST',
      body: postData,
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });

    const data = await res.json();
    liveAccounts = data.data || [];
    console.log(`Total live accounts returned by SPanel API: ${liveAccounts.length}`);
  } catch (err) {
    console.error('SPanel API listaccounts call failed from this environment:', err.message);
  }

  if (liveAccounts.length > 0) {
    const missingInSpanel = [];
    successRows.forEach(row => {
      const exists = liveAccounts.some(acc => acc.user === row.username || acc.username === row.username);
      if (!exists) {
        missingInSpanel.push(row);
      }
    });

    console.log(`\nFound ${missingInSpanel.length} database record(s) marked 'success' but MISSING on SPanel!`);
    console.table(missingInSpanel.slice(0, 20));
  } else {
    console.log('\nCould not fetch live SPanel list directly (network connection timed out).');
  }

  db.close();
}

audit().catch(console.error);
