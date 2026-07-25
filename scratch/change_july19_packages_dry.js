const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

// Load environment variables manually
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

async function run() {
  const dbPath = path.join(__dirname, '..', 'data', 'db.sqlite');
  const db = new Database(dbPath);
  
  console.log('Fetching accounts created on July 19th, 2026 from SQLite...');
  const accounts = db.prepare(`
    SELECT id, username, clientName, mangoName, spanelStatus, createdAt 
    FROM provisioning_logs 
    WHERE createdAt LIKE '2026-07-19%' AND spanelStatus = 'success'
  `).all();
  
  console.log(`Found ${accounts.length} successful accounts in database.\n`);
  
  console.log('Fetching actual SPanel packages for verification...');
  let spanelPackages = {};
  try {
    const postData = new URLSearchParams({
      token: SPANEL_API_TOKEN,
      action: 'accounts/listaccounts'
    });
    
    const response = await fetch(SPANEL_API_URL, {
      method: 'POST',
      body: postData,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
    
    const data = await response.json();
    if (data.data) {
      data.data.forEach(acc => {
        spanelPackages[acc.user] = acc.package;
      });
    }
  } catch (err) {
    console.error('Error fetching SPanel accounts:', err.message);
  }

  let toUpdateCount = 0;
  let alreadyCorrectCount = 0;
  let missingOnSpanelCount = 0;
  
  const planDetails = [];

  accounts.forEach((acc, idx) => {
    const spanelPkg = spanelPackages[acc.username];
    const isSpanelCorrect = spanelPkg === 'WordPressTurboPlan4Year';
    const isDbCorrect = acc.mangoName === '4 Years Wordpress Hosting';
    
    let action = 'No action';
    if (!spanelPkg) {
      action = 'SKIP (User not found on SPanel)';
      missingOnSpanelCount++;
    } else if (!isSpanelCorrect || !isDbCorrect) {
      action = `UPDATE to WordPressTurboPlan4Year (SPanel package was: ${spanelPkg || 'unknown'}, DB mangoName was: '${acc.mangoName}')`;
      toUpdateCount++;
    } else {
      action = 'Already correct';
      alreadyCorrectCount++;
    }
    
    planDetails.push({
      num: idx + 1,
      username: acc.username,
      clientName: acc.clientName,
      dbPlanName: acc.mangoName,
      spanelPackage: spanelPkg || 'NOT_FOUND',
      action: action
    });
  });

  console.table(planDetails);
  
  console.log('\n--- Dry Run Summary ---');
  console.log(`Total accounts: ${accounts.length}`);
  console.log(`Will update: ${toUpdateCount}`);
  console.log(`Already correct on both: ${alreadyCorrectCount}`);
  console.log(`Missing on SPanel: ${missingOnSpanelCount}`);
  
  db.close();
}

run().catch(console.error);
