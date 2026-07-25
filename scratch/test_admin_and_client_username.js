const fs = require('fs');
const path = require('path');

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
  return await response.json();
}

async function getAccountDomain(username) {
  const data = await callSPanel({ action: 'accounts/listaccounts' });
  const acc = (data.data || []).find(a => a.user === username);
  return acc ? acc.domain : null;
}

async function run() {
  const username = 'tstchg52';
  
  // Try passing username as 'superadmin' (or reseller1) and accountuser as 'tstchg52'
  const admins = ['superadmin', 'reseller1', 'admin'];
  
  for (const admin of admins) {
    console.log(`\n--- Testing Admin: ${admin} ---`);
    try {
      const targetDomain = `adm.${admin}.${username}.deploidx.com`;
      const res = await callSPanel({
        action: 'accounts/changedomain',
        username: admin,
        accountuser: username,
        domain: targetDomain
      });
      console.log('Result:', res);
      
      const domain = await getAccountDomain(username);
      console.log('Domain in SPanel now:', domain);
      if (domain === targetDomain) {
        console.log(`SUCCESS! Changed domain using username: ${admin} and accountuser: ${username}`);
        return;
      }
    } catch (e) {
      console.error('Error:', e.message);
    }
  }
}

run().catch(console.error);
