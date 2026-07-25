const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

// 1. Load environment variables manually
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

if (!SPANEL_API_URL || !SPANEL_API_TOKEN) {
  console.error('Error: SPANEL_API_URL and SPANEL_API_TOKEN must be defined in .env.local');
  process.exit(1);
}

// Helper to send request to SPanel
async function callSPanel(params) {
  const postData = new URLSearchParams({
    token: SPANEL_API_TOKEN,
    ...params
  });
  
  const response = await fetch(SPANEL_API_URL, {
    method: 'POST',
    body: postData,
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  });
  
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error(`Failed to parse SPanel response: ${text}`);
  }
}

async function run() {
  const rand = Math.floor(Math.random() * 100000);
  const username = `tstchg${rand}`.slice(0, 8); // Max 8 chars
  const initialDomain = `${username}.deploidx.com`;
  const password = `Pass${rand}!123`;
  
  console.log('--- STEP 1: Creating SPanel Account ---');
  console.log(`Username: ${username}`);
  console.log(`Initial Domain: ${initialDomain}`);
  
  const createResult = await callSPanel({
    action: 'accounts/wwwacct',
    username,
    password,
    domain: initialDomain,
    quota: '10240',
    inodes: '10000',
    emails: '0',
    databases: '0',
    'permissions[email]': 'all',
    'permissions[domain][]': 'domains',
  });
  
  console.log('SPanel Create Result:', createResult);
  if (createResult.result !== 'success' && createResult.status !== 'success') {
    console.error('Failed to create account on SPanel.');
    process.exit(1);
  }
  
  console.log('\n--- STEP 2: Saving to Local SQLite DB ---');
  const dbPath = path.join(__dirname, '..', 'data', 'db.sqlite');
  const db = new Database(dbPath);
  
  const id = Array.from({ length: 24 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
  const createdAt = new Date().toISOString();
  
  const insert = db.prepare(`
    INSERT INTO provisioning_logs (
      id, _id, createdAt, "to", clientName, panelUrl, username, password,
      serverIp, yourWebsite, domain, phone, spanelStatus, spanelError, emailStatus, mangoName, createdBy
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?, ?, ?
    )
  `);
  
  insert.run(
    id,
    id,
    createdAt,
    `${username}@example.com`,
    `Test Change Domain Client`,
    'https://cloud-02951c.managed-vps.net/spanel/',
    username,
    password,
    '213.163.199.230',
    initialDomain,
    initialDomain,
    '1234567890',
    'success',
    '',
    'not_sent',
    '1 Year Wordpress Hosting',
    'system'
  );
  
  console.log(`Saved log row with ID: ${id}`);
  
  // Verify DB state before change
  const initialRow = db.prepare('SELECT domain, yourWebsite FROM provisioning_logs WHERE id = ?').get(id);
  console.log('DB State before Change:', initialRow);
  
  console.log('\n--- STEP 3: Changing Domain on SPanel ---');
  const newDomain = `new${username}.deploidx.com`;
  console.log(`New Domain: ${newDomain}`);
  
  const changeResult = await callSPanel({
    action: 'accounts/changedomain',
    username,
    domain: newDomain
  });
  
  console.log('SPanel Change Result:', changeResult);
  if (changeResult.result !== 'success' && changeResult.status !== 'success') {
    console.error('Failed to change domain on SPanel server.');
    db.close();
    process.exit(1);
  }
  
  console.log('\n--- STEP 4: Updating Database ---');
  // Update database (matching our updateAccountDomain logic)
  const updateStmt = db.prepare('UPDATE provisioning_logs SET domain = ?, yourWebsite = ? WHERE id = ?');
  const updateInfo = updateStmt.run(newDomain, newDomain, id);
  console.log(`Database update changes: ${updateInfo.changes}`);
  
  console.log('\n--- STEP 5: Verifying Updated Database Entry ---');
  const finalRow = db.prepare('SELECT domain, yourWebsite FROM provisioning_logs WHERE id = ?').get(id);
  console.log('DB State after Change:', finalRow);
  
  db.close();
  
  if (finalRow.domain === newDomain && finalRow.yourWebsite === newDomain) {
    console.log('\nSUCCESS: End-to-end Change Domain workflow verified. SPanel responded with success, and the database was successfully updated!');
  } else {
    console.error('\nFAILURE: Database state does not match the new domain.');
    process.exit(1);
  }
}

run().catch(err => {
  console.error('Error during execution:', err);
  process.exit(1);
});
