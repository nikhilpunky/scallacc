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
  
  // Try parameter variations for identifying the user
  const variations = [
    { label: 'user + domain', params: { user: username, domain: `u1.${username}.deploidx.com` } },
    { label: 'username + domain', params: { username: username, domain: `u2.${username}.deploidx.com` } },
    { label: 'account + domain', params: { account: username, domain: `u3.${username}.deploidx.com` } },
    { label: 'accountuser + domain', params: { accountuser: username, domain: `u4.${username}.deploidx.com` } },
    { label: 'user_id + domain', params: { user_id: username, domain: `u5.${username}.deploidx.com` } },
    { label: 'userid + domain', params: { userid: username, domain: `u6.${username}.deploidx.com` } },
    { label: 'user + newdomain', params: { user: username, newdomain: `u7.${username}.deploidx.com` } },
    { label: 'username + newdomain', params: { username: username, newdomain: `u8.${username}.deploidx.com` } }
  ];

  for (const item of variations) {
    console.log(`\n--- Testing variation: ${item.label} ---`);
    console.log('Params:', item.params);
    try {
      const res = await callSPanel({
        action: 'accounts/changedomain',
        ...item.params
      });
      console.log('API Response:', res);
      const domain = await getAccountDomain(username);
      console.log('Domain in SPanel now:', domain);
      if (domain && domain.startsWith('u')) {
        console.log(`SUCCESS! Variation "${item.label}" successfully updated the domain in SPanel!`);
        return;
      }
    } catch (e) {
      console.error('Error:', e.message);
    }
  }
}

run().catch(console.error);
