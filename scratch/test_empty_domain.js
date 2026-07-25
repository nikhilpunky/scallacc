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

async function run() {
  const rand = Math.floor(Math.random() * 100000);
  const username = `tstemp${rand}`.slice(0, 8); // username must be max 8 chars
  const password = `Pass${rand}!123`;

  console.log(`Creating SPanel account for username: ${username} with EMPTY domain.`);

  const postDataParams = {
    token: SPANEL_API_TOKEN,
    action: 'accounts/wwwacct',
    username: username,
    password: password,
    quota: '10240',
    inodes: '10000',
    emails: '0',
    databases: '0',
  };

  const postData = new URLSearchParams(postDataParams);
  postData.append('permissions[email]', 'all');
  postData.append('permissions[domain][]', 'domains');
  postData.append('permissions[domain][]', 'redirects');

  console.log('Sending post data to SPanel:', postData.toString());

  const response = await fetch(SPANEL_API_URL, {
    method: 'POST',
    body: postData,
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  });

  const text = await response.text();
  console.log('Raw SPanel Response:', text);
}

run().catch(console.error);
