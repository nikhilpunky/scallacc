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
  
  // Test A: username + newdomain with a standard primary domain name
  console.log('\n--- Test A: { username, newdomain: "testchange123.com" } ---');
  try {
    const res = await callSPanel({
      action: 'accounts/changedomain',
      username: username,
      newdomain: 'testchange123.com'
    });
    console.log('API Response:', res);
    const domain = await getAccountDomain(username);
    console.log('Domain in SPanel after Test A:', domain);
    if (domain === 'testchange123.com') {
      console.log('SUCCESS with Test A!');
      return;
    }
  } catch (e) {
    console.error('Error in Test A:', e.message);
  }

  // Test B: username + domain with a standard primary domain name
  console.log('\n--- Test B: { username, domain: "testchange456.com" } ---');
  try {
    const res = await callSPanel({
      action: 'accounts/changedomain',
      username: username,
      domain: 'testchange456.com'
    });
    console.log('API Response:', res);
    const domain = await getAccountDomain(username);
    console.log('Domain in SPanel after Test B:', domain);
    if (domain === 'testchange456.com') {
      console.log('SUCCESS with Test B!');
      return;
    }
  } catch (e) {
    console.error('Error in Test B:', e.message);
  }
}

run().catch(console.error);
