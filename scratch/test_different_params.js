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
  
  // Verify current domain first
  let current = await getAccountDomain(username);
  console.log(`Current domain of ${username} before tests: ${current}`);
  if (!current) {
    console.error(`Test account ${username} not found! Run the previous test flow script first to create it.`);
    process.exit(1);
  }
  
  // Test 1: Passing accountuser instead of username
  console.log('\n--- Trying Test 1: { action: "accounts/changedomain", accountuser: "tstchg52", domain: "test1.tstchg52.deploidx.com" } ---');
  try {
    const res = await callSPanel({
      action: 'accounts/changedomain',
      accountuser: username,
      domain: `test1.${username}.deploidx.com`
    });
    console.log('Result:', res);
    const domain = await getAccountDomain(username);
    console.log('Domain in SPanel now:', domain);
    if (domain === `test1.${username}.deploidx.com`) {
      console.log('SUCCESS with Test 1!');
      return;
    }
  } catch (e) {
    console.error('Test 1 error:', e.message);
  }

  // Test 2: Passing BOTH accountuser and username
  console.log('\n--- Trying Test 2: { action: "accounts/changedomain", accountuser: "tstchg52", username: "tstchg52", domain: "test2.tstchg52.deploidx.com" } ---');
  try {
    const res = await callSPanel({
      action: 'accounts/changedomain',
      accountuser: username,
      username: username,
      domain: `test2.${username}.deploidx.com`
    });
    console.log('Result:', res);
    const domain = await getAccountDomain(username);
    console.log('Domain in SPanel now:', domain);
    if (domain === `test2.${username}.deploidx.com`) {
      console.log('SUCCESS with Test 2!');
      return;
    }
  } catch (e) {
    console.error('Test 2 error:', e.message);
  }

  // Test 3: Maybe SPanel needs 'accountuser' and 'newdomain'?
  console.log('\n--- Trying Test 3: { action: "accounts/changedomain", accountuser: "tstchg52", newdomain: "test3.tstchg52.deploidx.com" } ---');
  try {
    const res = await callSPanel({
      action: 'accounts/changedomain',
      accountuser: username,
      newdomain: `test3.${username}.deploidx.com`
    });
    console.log('Result:', res);
    const domain = await getAccountDomain(username);
    console.log('Domain in SPanel now:', domain);
    if (domain === `test3.${username}.deploidx.com`) {
      console.log('SUCCESS with Test 3!');
      return;
    }
  } catch (e) {
    console.error('Test 3 error:', e.message);
  }

  // Test 4: Maybe SPanel needs 'username' and 'newdomain'?
  console.log('\n--- Trying Test 4: { action: "accounts/changedomain", username: "tstchg52", newdomain: "test4.tstchg52.deploidx.com" } ---');
  try {
    const res = await callSPanel({
      action: 'accounts/changedomain',
      username: username,
      newdomain: `test4.${username}.deploidx.com`
    });
    console.log('Result:', res);
    const domain = await getAccountDomain(username);
    console.log('Domain in SPanel now:', domain);
    if (domain === `test4.${username}.deploidx.com`) {
      console.log('SUCCESS with Test 4!');
      return;
    }
  } catch (e) {
    console.error('Test 4 error:', e.message);
  }
  
  console.log('\nAll parameter combinations tested. None of them changed the domain in SPanel.');
}

run().catch(console.error);
