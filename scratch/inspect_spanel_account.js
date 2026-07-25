const fs = require('fs');
const path = require('path');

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

async function checkAccount() {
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
  
  const text = await response.text();
  const data = JSON.parse(text);
  
  console.log('Total accounts found on SPanel:', data.data ? data.data.length : 0);
  
  // Find tstchg52
  const target = (data.data || []).find(acc => acc.username === 'tstchg52');
  if (target) {
    console.log('Found account tstchg52 on SPanel:', target);
  } else {
    console.log('Account tstchg52 NOT found on SPanel.');
    console.log('Sample accounts:', (data.data || []).slice(0, 5));
  }
}

checkAccount().catch(console.error);
