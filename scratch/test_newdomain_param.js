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
  
  let current = await getAccountDomain(username);
  console.log(`Current domain of ${username} before test: ${current}`);
  
  const targetNewDomain = `changedtstchg${Math.floor(Math.random() * 100)}.deploidx.com`;
  console.log(`Targeting new domain: ${targetNewDomain}`);
  
  console.log('\n--- Calling accounts/changedomain with username and newdomain ---');
  const res = await callSPanel({
    action: 'accounts/changedomain',
    username: username,
    newdomain: targetNewDomain
  });
  
  console.log('API Response:', res);
  
  const domainAfter = await getAccountDomain(username);
  console.log('Domain in SPanel after test:', domainAfter);
  
  if (domainAfter === targetNewDomain) {
    console.log('SUCCESS! The domain name was actually updated in SPanel using "newdomain" parameter!');
  } else {
    console.log('FAILURE: The domain did not change.');
  }
}

run().catch(console.error);
