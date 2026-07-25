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
      console.warn(`- Attempt ${attempt}/${maxRetries} failed for ${username}: ${isTimeout ? 'Timeout' : err.message}`);
      if (attempt < maxRetries) {
        await sleep(2000); // Wait 2s before retrying
      } else {
        return { success: false, error: isTimeout ? 'Request timeout after retries' : err.message };
      }
    }
  }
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

  console.log('Starting robust program-based package alignment...');
  let successCount = 0;
  let failCount = 0;

  for (let i = 0; i < accounts.length; i++) {
    const acc = accounts[i];
    
    // Determine target package
    let targetPackage = 'WordPressTurbolitePlan1Year';
    if (acc.mangoName.toLowerCase().includes('4 year') || acc.mangoName.toLowerCase().includes('4-year')) {
      targetPackage = 'WordPressTurboPlan4Year';
    }

    console.log(`\n[${i + 1}/${accounts.length}] Aligning user: ${acc.username} (${acc.clientName})`);
    console.log(`- Plan: ${acc.mangoName}`);
    console.log(`- Target Package: ${targetPackage}`);

    const res = await callSPanelWithRetry(acc.username, targetPackage);
    if (res.success) {
      console.log(`- Success: ${res.message}`);
      successCount++;
    } else {
      console.error(`- Failed: ${res.error}`);
      failCount++;
    }

    // 1.5 seconds delay between accounts to prevent rate limits
    await sleep(1500);
  }

  console.log(`\n--- Package Alignment Completed ---`);
  console.log(`Successfully aligned: ${successCount}`);
  console.log(`Failed: ${failCount}`);
  db.close();
}

run().catch(console.error);
