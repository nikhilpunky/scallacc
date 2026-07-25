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

const dbPath = path.join(__dirname, '..', 'data', 'db.sqlite');
const db = new Database(dbPath);

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function run() {
  console.log('Fetching all accounts created today (2026-07-19) from database...');
  const accounts = db.prepare("SELECT username, clientName, \"to\", mangoName FROM provisioning_logs WHERE spanelStatus = 'success' AND createdAt LIKE '2026-07-19%'").all();
  console.log(`Found ${accounts.length} accounts created today.`);

  if (accounts.length === 0) {
    console.log('No accounts found to process.');
    db.close();
    return;
  }

  console.log('Starting program-based package alignment...');
  let alignedCount = 0;

  for (let i = 0; i < accounts.length; i++) {
    const acc = accounts[i];
    
    // Determine the correct package name based on the plan
    let targetPackage = 'WordPressTurbolitePlan1Year';
    if (acc.mangoName.toLowerCase().includes('4 year') || acc.mangoName.toLowerCase().includes('4-year')) {
      targetPackage = 'WordPressTurboPlan4Year';
    }

    console.log(`\n[${i + 1}/${accounts.length}] Aligning user: ${acc.username} (${acc.clientName})`);
    console.log(`- Plan: ${acc.mangoName}`);
    console.log(`- Target Package: ${targetPackage}`);

    const postData = new URLSearchParams({
      token: SPANEL_API_TOKEN,
      action: 'accounts/changequota',
      username: acc.username,
      package: targetPackage
    });

    try {
      const response = await fetch(SPANEL_API_URL, {
        method: 'POST',
        body: postData,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });

      const text = await response.text();
      const data = JSON.parse(text);

      if (data.result === 'success' || data.status === 'success') {
        console.log(`- Success: ${data.msg}`);
        alignedCount++;
      } else {
        console.error(`- Error response: ${text}`);
      }
    } catch (err) {
      console.error(`- SPanel Request Failed: ${err.message}`);
    }

    // 1 second sleep between updates
    await sleep(1000);
  }

  console.log(`\n--- Package Alignment Finished. Total successfully aligned: ${alignedCount}/${accounts.length} ---`);
  db.close();
}

run().catch(console.error);
