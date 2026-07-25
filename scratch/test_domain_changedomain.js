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
  
  const current = await getAccountDomain(username);
  console.log(`Current domain of ${username} before test: ${current}`);
  
  // Try domain/changedomain
  console.log('\n--- Trying action: "domain/changedomain" with username + domain ---');
  try {
    const res = await callSPanel({
      action: 'domain/changedomain',
      username: username,
      domain: `d1.${username}.deploidx.com`
    });
    console.log('Result:', res);
  } catch (e) {
    console.error('Error:', e.message);
  }

  // Try domain/changedomain with accountuser + domain
  console.log('\n--- Trying action: "domain/changedomain" with accountuser + domain ---');
  try {
    const res = await callSPanel({
      action: 'domain/changedomain',
      accountuser: username,
      domain: `d2.${username}.deploidx.com`
    });
    console.log('Result:', res);
  } catch (e) {
    console.error('Error:', e.message);
  }

  const domain = await getAccountDomain(username);
  console.log('\nDomain in SPanel now:', domain);
}

run().catch(console.error);
