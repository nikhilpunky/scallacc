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

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function callSPanelWithRetry(username, targetPackage, maxRetries = 3) {
  const postData = new URLSearchParams({
    token: SPANEL_API_TOKEN,
    action: 'accounts/changequota',
    username: username,
    package: targetPackage
  });

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000); // 12 seconds timeout

      const response = await fetch(SPANEL_API_URL, {
        method: 'POST',
        body: postData,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        signal: controller.signal
      });

      clearTimeout(timeoutId);
      const text = await response.text();
      const data = JSON.parse(text);

      if (data.result === 'success' || data.status === 'success') {
        return { success: true, message: data.msg || 'Package activated' };
      } else {
        return { success: false, error: data.msg || data.message || 'API error' };
      }
    } catch (err) {
      const isTimeout = err.name === 'AbortError';
      console.warn(`  - Attempt ${attempt}/${maxRetries} failed for ${username}: ${isTimeout ? 'Timeout' : err.message}`);
      if (attempt < maxRetries) {
        await sleep(2000); // Wait 2s before retrying
      } else {
        return { success: false, error: isTimeout ? 'Request timeout after retries' : err.message };
      }
    }
  }
}

async function run() {
  const dbPath = path.join(__dirname, '..', 'data', 'db.sqlite');
  const db = new Database(dbPath);
  
  console.log('Fetching accounts created on July 19th, 2026 from SQLite...');
  const accounts = db.prepare(`
    SELECT id, username, clientName, mangoName, spanelStatus, createdAt 
    FROM provisioning_logs 
    WHERE createdAt LIKE '2026-07-19%' AND spanelStatus = 'success'
  `).all();
  
  console.log(`Found ${accounts.length} successful accounts to process.\n`);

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

  const targetPackage = 'WordPressTurboPlan4Year';
  const targetMangoName = '4 Years Wordpress Hosting';
  
  let successCount = 0;
  let failCount = 0;
  let skippedCount = 0;

  for (let i = 0; i < accounts.length; i++) {
    const acc = accounts[i];
    const spanelPkg = spanelPackages[acc.username];
    
    console.log(`\n[${i + 1}/${accounts.length}] Processing user: ${acc.username} (${acc.clientName})`);
    
    if (!spanelPkg) {
      console.log(`- Skipped: Account not found on SPanel.`);
      skippedCount++;
      continue;
    }

    const needsSpanelUpdate = spanelPkg !== targetPackage;
    const needsDbUpdate = acc.mangoName !== targetMangoName;

    if (!needsSpanelUpdate && !needsDbUpdate) {
      console.log(`- Already correct on both SPanel and Database.`);
      skippedCount++;
      continue;
    }

    let spanelSuccess = !needsSpanelUpdate;

    if (needsSpanelUpdate) {
      console.log(`- Updating SPanel package from ${spanelPkg} to ${targetPackage}...`);
      const res = await callSPanelWithRetry(acc.username, targetPackage);
      if (res.success) {
        console.log(`- SPanel Success: ${res.message}`);
        spanelSuccess = true;
      } else {
        console.error(`- SPanel Failed: ${res.error}`);
        failCount++;
      }
    }

    if (spanelSuccess) {
      if (needsDbUpdate) {
        console.log(`- Updating Database mangoName to '${targetMangoName}'...`);
        const updateStmt = db.prepare(`
          UPDATE provisioning_logs 
          SET mangoName = ? 
          WHERE id = ?
        `);
        const info = updateStmt.run(targetMangoName, acc.id);
        if (info.changes > 0) {
          console.log(`- Database Success: updated mangoName.`);
        } else {
          console.error(`- Database Failed: could not update record.`);
        }
      }
      if (needsSpanelUpdate) {
        successCount++;
      } else {
        skippedCount++; // Only database updated, SPanel was already correct
      }
    }

    // 1.5 seconds sleep between updates to avoid hitting API limits
    await sleep(1500);
  }

  console.log('\n--- Package Migration Summary ---');
  console.log(`Total accounts: ${accounts.length}`);
  console.log(`Successfully updated SPanel & DB: ${successCount}`);
  console.log(`Failed updates: ${failCount}`);
  console.log(`Skipped / Already correct: ${skippedCount}`);
  
  db.close();
}

run().catch(console.error);
