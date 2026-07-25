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

async function runTest() {
  console.log('Testing package modification for user: annapurn');
  
  const postData = new URLSearchParams({
    token: SPANEL_API_TOKEN,
    action: 'accounts/changequota',
    username: 'annapurn',
    package: 'WordPressTurbolitePlan1Year'
  });

  const response = await fetch(SPANEL_API_URL, {
    method: 'POST',
    body: postData,
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  });

  const text = await response.text();
  console.log('SPanel API Response text:', text);
  try {
    const data = JSON.parse(text);
    console.log('SPanel API JSON Response:', data);
  } catch (e) {
    console.error('Failed to parse JSON response');
  }
}

runTest().catch(console.error);
